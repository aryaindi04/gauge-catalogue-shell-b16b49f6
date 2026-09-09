-- Seed the 8 prototype products and deactivate Test Product.
-- This is a re-run of the seed since the previous migration may not have been applied.

-- Step 1: Deactivate Test Product
UPDATE public.products SET active = false WHERE name = 'Test Product';

-- Step 2: Insert/upsert the 8 approved prototype products
INSERT INTO public.products (
  id, slug, name, category_id,
  short_description, detailed_description,
  images, specifications, featured, active
) VALUES
(
  '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
  'bone-china-tea-set',
  'Bone China Tea Set',
  (SELECT id FROM public.categories WHERE slug = 'hotelware' LIMIT 1),
  'Premium bone china tea set with teapot, cups and saucers for luxury hotel room service and fine dining.',
  'An elegant bone china tea set designed for hotel in-room dining and restaurant table service. Includes a teapot, cups, saucers and a sugar bowl with a refined gold-rim finish. Chip-resistant and suitable for commercial dishwashers.',
  ARRAY['/assets/products/bone-china-tea-set.jpg'],
  E'Material: bone china\nFinish: gold rim\nSet: teapot, 6 cups & saucers, sugar bowl\nDishwasher safe: yes',
  true, true
),
(
  '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'stainless-steel-room-service-tray',
  'Stainless Steel Room Service Tray',
  (SELECT id FROM public.categories WHERE slug = 'hotelware' LIMIT 1),
  'Polished stainless steel room service tray with cloche cover for hotel guest-room food delivery.',
  'A premium room service tray with a mirror-polished cloche cover. Designed for hotel room dining, this tray features ergonomic handles and a non-slip base. Available in multiple sizes to suit different service standards.',
  ARRAY['/assets/products/room-service-tray.jpg'],
  E'Material: 18/10 stainless steel\nFinish: mirror polish\nCloche: included\nSizes: available on request',
  false, true
),
(
  '2b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'porcelain-dinner-plate-set',
  'Porcelain Dinner Plate Set',
  (SELECT id FROM public.categories WHERE slug = 'dinnerware' LIMIT 1),
  'Reinforced white porcelain dinner plates for high-turnover restaurant and banquet service.',
  'Commercial-grade porcelain dinner plates with a rolled edge profile for chip resistance. The glazed white finish is suitable for commercial dishwashers and maintains its appearance over thousands of cycles. Available in 10-inch and 12-inch diameters.',
  ARRAY['/assets/products/dinner-plate-set.jpg'],
  E'Material: porcelain\nFinish: glazed white\nDiameters: 10-inch, 12-inch\nPack size: on request',
  true, true
),
(
  '3b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'ceramic-soup-bowl-collection',
  'Ceramic Soup Bowl Collection',
  (SELECT id FROM public.categories WHERE slug = 'dinnerware' LIMIT 1),
  'Stackable ceramic soup bowls in multiple sizes for restaurant, buffet and banquet use.',
  'A versatile collection of ceramic soup bowls designed for commercial hospitality settings. The stackable design saves storage space, while the heavy-duty construction withstands daily commercial use. Available in 12 oz and 16 oz capacities.',
  ARRAY['/assets/products/soup-bowl-collection.jpg'],
  E'Material: ceramic\nFinish: glazed white\nCapacity: 12 oz, 16 oz\nStackable: yes',
  false, true
),
(
  '4b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'rectangular-chafing-dish',
  'Rectangular Chafing Dish',
  (SELECT id FROM public.categories WHERE slug = 'serveware' LIMIT 1),
  'Stainless steel chafing dish with roll-top lid and fuel holders for buffet and banquet food holding.',
  'A commercial-grade rectangular chafing dish with a roll-top lid for elegant buffet service. Features dual fuel holders, a removable water pan and food pan, and a sturdy folding frame. Ideal for breakfast buffets, banquet halls and outdoor catering setups.',
  ARRAY['/assets/products/chafing-dish.jpg'],
  E'Material: stainless steel\nCapacity: 9L / full-size GN pan\nLid: roll-top\nFuel holders: 2',
  true, true
),
(
  '5b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'stainless-steel-serving-platter',
  'Stainless Steel Serving Platter',
  (SELECT id FROM public.categories WHERE slug = 'serveware' LIMIT 1),
  'Large oval serving platter in mirror-polished stainless steel for buffet displays and table service.',
  'A premium oval serving platter in mirror-polished 18/10 stainless steel. The generous surface area suits main course presentations, appetiser displays and carving stations. The rolled rim provides strength and an elegant finish.',
  ARRAY['/assets/products/serving-platter.jpg'],
  E'Material: 18/10 stainless steel\nFinish: mirror polish\nShape: oval\nSizes: available on request',
  false, true
),
(
  '6b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'commercial-stainless-steel-stockpot',
  'Commercial Stainless Steel Stockpot',
  (SELECT id FROM public.categories WHERE slug = 'kitchenware' LIMIT 1),
  'Heavy-duty stainless steel stockpot with encapsulated base for commercial kitchen use.',
  'A professional-grade stockpot designed for high-volume commercial kitchens. The tri-ply encapsulated base ensures even heat distribution, while the riveted handles and tight-fitting lid make it suitable for soups, stocks and large-batch cooking.',
  ARRAY['/assets/products/stockpot.jpg'],
  E'Material: 18/10 stainless steel\nBase: tri-ply encapsulated\nCapacity: 20L, 40L, 60L\nInduction compatible: yes',
  true, true
),
(
  '7b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  'professional-chefs-knife-set',
  'Professional Chefs Knife Set',
  (SELECT id FROM public.categories WHERE slug = 'kitchenware' LIMIT 1),
  'High-carbon stainless steel chefs knife set for professional kitchen preparation.',
  'A comprehensive set of professional chefs knives forged from high-carbon stainless steel. Includes a chefs knife, santoku, bread knife, utility knife, paring knife and honing steel. Ergonomic handles provide comfort during extended use.',
  ARRAY['/assets/products/chefs-knife-set.jpg'],
  E'Material: high-carbon stainless steel\nHandle: ergonomic composite\nSet: 6 knives + honing steel\nBlock: optional',
  false, true
)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description,
  detailed_description = EXCLUDED.detailed_description,
  images = EXCLUDED.images,
  specifications = EXCLUDED.specifications,
  featured = EXCLUDED.featured,
  active = EXCLUDED.active;
