import { generateText, Output } from "ai"
import { z } from "zod"

export const StyleProfileSchema = z.object({
  body_type: z
    .string()
    .describe("Concise body shape descriptor, e.g. 'athletic', 'rectangle', 'hourglass', 'pear', 'broad-shoulders'"),
  skin_tone: z.string().describe("Warm/cool/neutral undertone plus depth, e.g. 'warm medium', 'cool deep', 'neutral fair'"),
  recommended_colors: z.array(z.string()).describe("4-6 flattering color names that suit the skin tone"),
  style_keywords: z.array(z.string()).describe("4-6 style descriptors, e.g. 'minimal', 'streetwear', 'tailored', 'earthy'"),
  fit_advice: z.string().describe("One or two sentences of practical fit guidance for this person"),
  summary: z.string().describe("A friendly 1-2 sentence overview of their style identity"),
})

export type StyleProfile = z.infer<typeof StyleProfileSchema>

/** Raw image data fed directly to the model (private blobs can't be fetched by URL). */
export type ImageInput = { data: Uint8Array; mediaType: string }

const VISION_MODEL = "openai/gpt-5.4"
const IMAGE_MODEL = "google/gemini-3.1-flash-image"

export async function analyzeSelfie(selfie: ImageInput): Promise<StyleProfile> {
  const { experimental_output } = await generateText({
    model: VISION_MODEL,
    system:
      "You are FitMuse, an expert personal fashion stylist and color analyst. " +
      "Analyze the person in the photo respectfully and professionally, focusing only on attributes useful for clothing recommendations: " +
      "apparent body shape, skin undertone, and the styles/colors that would flatter them. " +
      "Never comment on attractiveness, weight, or anything sensitive. Be encouraging and specific.",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "Analyze this person for personalized fashion styling and color recommendations." },
          { type: "image", image: selfie.data, mediaType: selfie.mediaType },
        ],
      },
    ],
    experimental_output: Output.object({ schema: StyleProfileSchema }),
  })

  return experimental_output
}

/**
 * Generate a virtual try-on composite: place the garment onto the person from the selfie.
 * Returns a data URL (base64 PNG) of the generated image.
 */
export async function generateTryOn(selfie: ImageInput, garment: ImageInput, garmentName: string): Promise<string> {
  const result = await generateText({
    model: IMAGE_MODEL,
    providerOptions: {
      google: { responseModalities: ["IMAGE"] },
    },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text:
              `Create a realistic virtual try-on image. Take the person in the first image and dress them in the ` +
              `clothing item from the second image ("${garmentName}"). Keep the person's face, body, pose, skin tone, ` +
              `and hair identical. Replace only the relevant clothing with the garment, fitting it naturally to their ` +
              `body with realistic folds, lighting, and shadows. Output a clean full-body fashion photo.`,
          },
          { type: "image", image: selfie.data, mediaType: selfie.mediaType },
          { type: "image", image: garment.data, mediaType: garment.mediaType },
        ],
      },
    ],
  })

  const file = result.files?.find((f) => f.mediaType?.startsWith("image/"))
  if (!file) {
    throw new Error("No image returned from try-on model")
  }
  return `data:${file.mediaType};base64,${file.base64}`
}

/**
 * Combine a user's uploaded garment with a complementary outfit suggestion image.
 */
export async function combineOutfit(garment: ImageInput, prompt: string): Promise<string> {
  const result = await generateText({
    model: IMAGE_MODEL,
    providerOptions: {
      google: { responseModalities: ["IMAGE"] },
    },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text:
              `Style a complete head-to-toe outfit built around this clothing item the user already owns. ` +
              `${prompt}. Show the full styled look as a single editorial fashion photo on a model, ` +
              `keeping the original item clearly featured. Neutral studio background.`,
          },
          { type: "image", image: garment.data, mediaType: garment.mediaType },
        ],
      },
    ],
  })

  const file = result.files?.find((f) => f.mediaType?.startsWith("image/"))
  if (!file) {
    throw new Error("No image returned from combine model")
  }
  return `data:${file.mediaType};base64,${file.base64}`
}
