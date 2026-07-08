-- Seed categories and products for FitMuse AI

INSERT INTO categories (name, slug, description) VALUES
  ('Tops', 'tops', 'Shirts, tees and knits'),
  ('Outerwear', 'outerwear', 'Coats, jackets and blazers'),
  ('Bottoms', 'bottoms', 'Trousers, jeans and shorts'),
  ('Dresses', 'dresses', 'Day and evening dresses'),
  ('Footwear', 'footwear', 'Sneakers, boots and more')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (title, slug, description, price, brand, category_id, images, sizes, colors, tags, rating, review_count, trending)
SELECT v.title, v.slug, v.description, v.price, v.brand, c.id, v.images, v.sizes, v.colors, v.tags, v.rating, v.review_count, v.trending
FROM (
  VALUES
    ('Oversized Cotton Tee', 'oversized-cotton-tee', 'A relaxed-fit heavyweight cotton tee with dropped shoulders. The everyday foundation of a minimal streetwear wardrobe.', 48.00, 'Muse Basics', 'tops', ARRAY['/products/oversized-tee.png'], ARRAY['XS','S','M','L','XL'], ARRAY['Beige','Black','White'], ARRAY['minimal','streetwear','neutral','relaxed'], 4.7, 128, true),
    ('Silk Button-Up Shirt', 'silk-button-up-shirt', 'A fluid cream silk shirt with mother-of-pearl buttons. Effortless polish for relaxed tailoring.', 145.00, 'Atelier Noir', 'tops', ARRAY['/products/silk-shirt.png'], ARRAY['XS','S','M','L'], ARRAY['Cream','Black'], ARRAY['elevated','neutral','silk'], 4.6, 64, false),
    ('Tailored Wool Blazer', 'tailored-wool-blazer', 'A sharp single-breasted blazer in Italian wool. Structured shoulders, clean lapels, fully lined.', 320.00, 'Atelier Noir', 'outerwear', ARRAY['/products/tailored-blazer.png'], ARRAY['S','M','L','XL'], ARRAY['Black','Charcoal'], ARRAY['tailored','minimal','monochrome'], 4.8, 92, true),
    ('Camel Wool Overcoat', 'camel-wool-overcoat', 'A timeless long overcoat in warm camel wool. Drops just below the knee with a relaxed silhouette.', 460.00, 'Maison Field', 'outerwear', ARRAY['/products/wool-coat.png'], ARRAY['S','M','L','XL'], ARRAY['Camel','Grey'], ARRAY['neutral','relaxed','luxury'], 4.9, 71, true),
    ('Relaxed Indigo Denim', 'relaxed-indigo-denim', 'Relaxed straight-leg jeans in rigid indigo denim. A versatile mid-rise everyday staple.', 110.00, 'Muse Basics', 'bottoms', ARRAY['/products/relaxed-denim.png'], ARRAY['28','30','32','34','36'], ARRAY['Indigo','Black'], ARRAY['denim','relaxed','streetwear'], 4.5, 203, true),
    ('Utility Cargo Pants', 'utility-cargo-pants', 'Relaxed olive cargo pants with tonal hardware and a tapered ankle. Streetwear with a clean finish.', 128.00, 'Muse Basics', 'bottoms', ARRAY['/products/cargo-pants.png'], ARRAY['28','30','32','34','36'], ARRAY['Olive','Black'], ARRAY['streetwear','relaxed','utility'], 4.4, 87, false),
    ('Ribbed Knit Midi Dress', 'ribbed-knit-midi-dress', 'A body-skimming ribbed knit midi dress in warm taupe. Soft, stretchy and quietly elegant.', 165.00, 'Maison Field', 'dresses', ARRAY['/products/knit-dress.png'], ARRAY['XS','S','M','L'], ARRAY['Taupe','Black'], ARRAY['elevated','neutral','knit'], 4.7, 56, false),
    ('Minimal Leather Sneakers', 'minimal-leather-sneakers', 'Clean low-top sneakers in full-grain white leather with a tonal sole. The finishing touch to any look.', 135.00, 'Atelier Noir', 'footwear', ARRAY['/products/leather-sneakers.png'], ARRAY['37','38','39','40','41','42','43','44'], ARRAY['White','Black'], ARRAY['minimal','neutral','everyday'], 4.6, 149, true)
) AS v(title, slug, description, price, brand, category_slug, images, sizes, colors, tags, rating, review_count, trending)
JOIN categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO NOTHING;

INSERT INTO reviews (product_id, author, rating, body)
SELECT p.id, r.author, r.rating, r.body
FROM (
  VALUES
    ('oversized-cotton-tee', 'Jordan M.', 5, 'Perfect weight and drape. Bought it in all three colors.'),
    ('oversized-cotton-tee', 'Priya S.', 4, 'Great quality, runs slightly large which I liked.'),
    ('tailored-wool-blazer', 'Daniel K.', 5, 'Fits like it was made for me. Incredible structure.'),
    ('relaxed-indigo-denim', 'Mia R.', 5, 'The fit is exactly what I wanted, not too baggy.'),
    ('minimal-leather-sneakers', 'Alex T.', 4, 'Clean and comfortable, leather is genuinely nice.'),
    ('camel-wool-overcoat', 'Sofia L.', 5, 'Worth every penny. The camel color is gorgeous.')
) AS r(slug, author, rating, body)
JOIN products p ON p.slug = r.slug;
