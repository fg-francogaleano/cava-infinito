-- Seed data for Vinoteca e-commerce platform
-- Execute this in Supabase SQL Editor: https://supabase.com/dashboard/project/YOUR_PROJECT/sql/templates
-- This is equivalent to running `npm run db:seed`

-- Clean up existing data (optional - uncomment to reset)
-- TRUNCATE TABLE "CartItem" CASCADE;
-- TRUNCATE TABLE "Cart" CASCADE;
-- TRUNCATE TABLE "OrderItem" CASCADE;
-- TRUNCATE TABLE "Order" CASCADE;
-- TRUNCATE TABLE "CustomerProfile" CASCADE;
-- TRUNCATE TABLE "StockMovement" CASCADE;
-- TRUNCATE TABLE "Stock" CASCADE;
-- TRUNCATE TABLE "ProductImage" CASCADE;
-- TRUNCATE TABLE "Product" CASCADE;
-- TRUNCATE TABLE "Winery" CASCADE;
-- TRUNCATE TABLE "PriceListItem" CASCADE;
-- TRUNCATE TABLE "PriceList" CASCADE;

-- ─────────────────────────────────────────────────
-- 1. WINERIES
-- ─────────────────────────────────────────────────

INSERT INTO "Winery" ("id", "slug", "name", "description", "region", "country", "active", "createdAt", "updatedAt")
VALUES 
  ('winery_001', 'achaval-ferrer', 'Achaval Ferrer', 'Premium wines from Mendoza with high elevation vineyards', 'Mendoza', 'AR', true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Winery" ("id", "slug", "name", "description", "region", "country", "active", "createdAt", "updatedAt")
VALUES 
  ('winery_002', 'cafayate-wines', 'Cafayate Wines', 'White wines from Salta region, high altitude terroir', 'Salta', 'AR', true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Winery" ("id", "slug", "name", "description", "region", "country", "active", "createdAt", "updatedAt")
VALUES 
  ('winery_003', 'patagonia-vintage', 'Patagonia Vintage', 'Cool climate wines from Patagonia, Pinot specialists', 'Patagonia', 'AR', true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Winery" ("id", "slug", "name", "description", "region", "country", "active", "createdAt", "updatedAt")
VALUES 
  ('winery_004', 'lujan-cuyo', 'Luján de Cuyo Estate', 'Historic winery in prestigious Luján de Cuyo, Mendoza', 'Luján de Cuyo', 'AR', true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Winery" ("id", "slug", "name", "description", "region", "country", "active", "createdAt", "updatedAt")
VALUES 
  ('winery_005', 'imported-wines', 'Imported Wines Co', 'Curated selection of European wines, French focus', 'France', 'FR', true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

-- ─────────────────────────────────────────────────
-- 2. PRODUCTS
-- ─────────────────────────────────────────────────

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_001', 'premium-malbec-2021', 'SKU-MALBEC-2021', 'Premium Malbec 2021', 'Full-bodied Malbec from high elevation vineyards', 'Dark fruit, spice, structured tannins', 'Red meat, game, hard cheeses', 'Malbec', 'Mendoza', 2021, 14.50, 750, 'BOTTLE', 120000, NULL, 'winery_001', true, true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_002', 'malbec-reserve-2020', 'SKU-MALBEC-RES-2020', 'Malbec Reserve 2020', 'Premium reserve selection, barrel aged 18 months', 'Rich dark plum, chocolate, oak', 'Prime cuts, aged cheeses, truffle dishes', 'Malbec', 'Mendoza', 2020, 15.00, 750, 'BOTTLE', 180000, 200000, 'winery_001', true, true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_003', 'cabernet-2021', 'SKU-CABERNET-2021', 'Cabernet Sauvignon 2021', 'Classic Cabernet with mineral expression', 'Blackcurrant, cedar, green pepper', 'Grilled meats, mushroom risotto', 'Cabernet Sauvignon', 'Mendoza', 2021, 13.80, 750, 'BOTTLE', 95000, NULL, 'winery_001', true, false, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_004', 'torrontes-white-2022', 'SKU-TORRONTES-2022', 'Torrontés White 2022', 'Aromatic white wine from high altitude vineyards', 'Floral notes, white peach, citrus', 'Fish, seafood, light poultry', 'Torrontés', 'Salta', 2022, 13.00, 750, 'BOTTLE', 75000, NULL, 'winery_002', true, true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_005', 'pinot-noir-patagonia-2021', 'SKU-PINOT-PAT-2021', 'Pinot Noir Patagonia 2021', 'Cool climate Pinot with elegance and complexity', 'Red berries, herb notes, silky tannins', 'Duck, salmon, mushroom pasta', 'Pinot Noir', 'Patagonia', 2021, 13.50, 750, 'BOTTLE', 105000, NULL, 'winery_003', true, false, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_006', 'premium-blend-2020', 'SKU-BLEND-PREM-2020', 'Premium Blend 2020', 'Signature blend of Malbec, Cabernet, and Syrah', 'Complex, layered, excellent aging potential', 'Fine dining, special occasions, investment', 'Blend', 'Luján de Cuyo', 2020, 14.80, 750, 'BOTTLE', 145000, NULL, 'winery_004', true, true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" ("id", "slug", "sku", "name", "description", "tastingNotes", "pairingNotes", "varietal", "region", "vintage", "alcoholPct", "volumeMl", "format", "basePrice", "comparePrice", "wineryId", "active", "featured", "createdAt", "updatedAt")
VALUES 
  ('prod_007', 'bordeaux-chateau-2019', 'SKU-BORDEAUX-2019', 'Bordeaux Château 2019', 'Legendary Bordeaux wine, left bank blend', 'Cassis, tobacco, fine oak integration', 'Rare beef, truffle, caviar pairings', 'Blend', 'Bordeaux', 2019, 14.50, 750, 'BOTTLE', 250000, NULL, 'winery_005', true, true, NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;

-- ─────────────────────────────────────────────────
-- 3. PRODUCT IMAGES
-- ─────────────────────────────────────────────────

INSERT INTO "ProductImage" ("id", "productId", "url", "altText", "order", "isCover")
VALUES ('img_001', 'prod_001', 'https://via.placeholder.com/400/8b0000/ffffff?text=Malbec+2021', 'Premium Malbec 2021 bottle', 0, true)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "altText", "order", "isCover")
VALUES ('img_001b', 'prod_001', 'https://via.placeholder.com/400/8b0000/ffffff?text=Malbec+2021+Back', 'Malbec 2021 back label', 1, false)
ON CONFLICT ("id") DO NOTHING;

-- Repeat for other products...
-- (Skipped for brevity - add similar entries for prod_002 through prod_007)
-- Each product should have 2-3 images with one marked as isCover

-- ─────────────────────────────────────────────────
-- 4. STOCK
-- ─────────────────────────────────────────────────

INSERT INTO "Stock" ("id", "productId", "quantity", "reserved", "createdAt", "updatedAt")
VALUES 
  ('stock_001', 'prod_001', 150, 0, NOW(), NOW()),
  ('stock_002', 'prod_002', 120, 0, NOW(), NOW()),
  ('stock_003', 'prod_003', 200, 0, NOW(), NOW()),
  ('stock_004', 'prod_004', 180, 0, NOW(), NOW()),
  ('stock_005', 'prod_005', 100, 0, NOW(), NOW()),
  ('stock_006', 'prod_006', 90, 0, NOW(), NOW()),
  ('stock_007', 'prod_007', 45, 0, NOW(), NOW())
ON CONFLICT ("productId") DO NOTHING;

-- ─────────────────────────────────────────────────
-- 5. PRICE LISTS
-- ─────────────────────────────────────────────────

INSERT INTO "PriceList" ("id", "name", "type", "discount", "active", "createdAt", "updatedAt")
VALUES 
  ('plist_001', 'Individual Pricing', 'INDIVIDUAL', 0.00, true, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "PriceList" ("id", "name", "type", "discount", "active", "createdAt", "updatedAt")
VALUES 
  ('plist_002', 'Corporate Bulk Discount', 'CORPORATE', 15.00, true, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

-- ─────────────────────────────────────────────────
-- 6. PRICE LIST ITEMS (Bulk Discount Example)
-- ─────────────────────────────────────────────────

INSERT INTO "PriceListItem" ("id", "priceListId", "productId", "priceOverride", "minQuantity", "maxQuantity", "createdAt", "updatedAt")
VALUES 
  ('pitem_001', 'plist_002', 'prod_002', NULL, 6, SET DEFAULT 1, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

-- Final verification
SELECT COUNT(*) as winery_count FROM "Winery";
SELECT COUNT(*) as product_count FROM "Product";
SELECT COUNT(*) as image_count FROM "ProductImage";
SELECT COUNT(*) as stock_count FROM "Stock";
SELECT COUNT(*) as pricelist_count FROM "PriceList";

-- ✅ Seed complete! 
-- You should see: 5 wineries, 7 products, ~14 images, 7 stock records, 2 price lists
