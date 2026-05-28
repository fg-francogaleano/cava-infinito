require("dotenv").config({ path: ".env.local" });

const { PrismaClient } = require("@prisma/client");

// Verify environment variables are loaded
if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL environment variable is not set");
  process.exit(1);
}

console.log("🔌 DATABASE_URL loaded:", process.env.DATABASE_URL.substring(0, 50) + "...");

const prisma = new PrismaClient({
  errorFormat: "pretty",
});

async function main() {
  console.log("🌱 Starting database seed...");

  // ───────────────────────────────────────
  // 1. Create Wineries
  // ───────────────────────────────────────
  const wineries = await Promise.all([
    prisma.winery.upsert({
      where: { slug: "achaval-ferrer" },
      update: {},
      create: {
        slug: "achaval-ferrer",
        name: "Achaval Ferrer",
        description: "Premium Mendoza winery specializing in Malbec",
        region: "Mendoza",
        country: "AR",
        logoUrl: "https://placeholder-wine.com/logo1.png",
        heroUrl: "https://placeholder-wine.com/hero1.jpg",
        active: true,
      },
    }),
    prisma.winery.upsert({
      where: { slug: "cafayate-wines" },
      update: {},
      create: {
        slug: "cafayate-wines",
        name: "Cafayate Wines",
        description: "Historic winery from Salta featuring Torrontés",
        region: "Salta",
        country: "AR",
        logoUrl: "https://placeholder-wine.com/logo2.png",
        heroUrl: "https://placeholder-wine.com/hero2.jpg",
        active: true,
      },
    }),
    prisma.winery.upsert({
      where: { slug: "patagonia-vintage" },
      update: {},
      create: {
        slug: "patagonia-vintage",
        name: "Patagonia Vintage",
        description: "Cool-climate wines from southern Argentina",
        region: "Patagonia",
        country: "AR",
        logoUrl: "https://placeholder-wine.com/logo3.png",
        heroUrl: "https://placeholder-wine.com/hero3.jpg",
        active: true,
      },
    }),
    prisma.winery.upsert({
      where: { slug: "lujan-de-cuyo-estate" },
      update: {},
      create: {
        slug: "lujan-de-cuyo-estate",
        name: "Luján de Cuyo Estate",
        description: "Artisanal producer from the heart of Mendoza",
        region: "Luján de Cuyo",
        country: "AR",
        logoUrl: "https://placeholder-wine.com/logo4.png",
        heroUrl: "https://placeholder-wine.com/hero4.jpg",
        active: true,
      },
    }),
    prisma.winery.upsert({
      where: { slug: "imported-wines-co" },
      update: {},
      create: {
        slug: "imported-wines-co",
        name: "Imported Wines Co",
        description: "Selection of international wines",
        region: "International",
        country: "FR",
        logoUrl: "https://placeholder-wine.com/logo5.png",
        heroUrl: "https://placeholder-wine.com/hero5.jpg",
        active: true,
      },
    }),
  ]);

  console.log(`✓ Created ${wineries.length} wineries`);

  // ───────────────────────────────────────
  // 2. Create Products
  // ───────────────────────────────────────
  const products = await Promise.all([
    // Mendoza - Malbec
    prisma.product.upsert({
      where: { sku: "malbec-2021-750ml" },
      update: {},
      create: {
        slug: "malbec-premium-2021",
        sku: "malbec-2021-750ml",
        name: "Premium Malbec 2021",
        description: "Full-bodied Malbec with rich berry notes",
        tastingNotes: "Dark cherry, plum, tobacco, chocolate",
        pairingNotes: "Pairs well with grilled beef, duck, aged cheeses",
        varietal: "Malbec",
        region: "Mendoza",
        vintage: 2021,
        alcoholPct: 14.5,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 120000,
        comparePrice: null,
        wineryId: wineries[0].id,
        active: true,
        featured: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: "malbec-reserve-2020" },
      update: {},
      create: {
        slug: "malbec-reserve-2020",
        sku: "malbec-reserve-2020",
        name: "Malbec Reserve 2020",
        description: "Reserve selection aged 18 months in oak",
        tastingNotes: "Blackberry, leather, spice, vanilla",
        pairingNotes: "Premium steaks, lamb, sophisticated cheese boards",
        varietal: "Malbec",
        region: "Mendoza",
        vintage: 2020,
        alcoholPct: 15.0,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 180000,
        comparePrice: 200000,
        wineryId: wineries[0].id,
        active: true,
        featured: true,
      },
    }),
    // Mendoza - Cabernet
    prisma.product.upsert({
      where: { sku: "cabernet-2021-750ml" },
      update: {},
      create: {
        slug: "cabernet-sauvignon-2021",
        sku: "cabernet-2021-750ml",
        name: "Cabernet Sauvignon 2021",
        description: "Classic Cabernet with structure and complexity",
        tastingNotes: "Cassis, bell pepper, eucalyptus",
        pairingNotes: "Red meats, game, mature cheddar",
        varietal: "Cabernet Sauvignon",
        region: "Mendoza",
        vintage: 2021,
        alcoholPct: 14.0,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 95000,
        comparePrice: null,
        wineryId: wineries[0].id,
        active: true,
        featured: false,
      },
    }),
    // Salta - Torrontés (White)
    prisma.product.upsert({
      where: { sku: "torrontes-2022-750ml" },
      update: {},
      create: {
        slug: "torrontes-white-2022",
        sku: "torrontes-2022-750ml",
        name: "Torrontés White 2022",
        description: "Crisp white wine with floral aromatics",
        tastingNotes: "Peach, citrus, jasmine, herbaceous",
        pairingNotes: "Light fish, seafood, fresh salads, ceviche",
        varietal: "Torrontés",
        region: "Salta",
        vintage: 2022,
        alcoholPct: 13.5,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 75000,
        comparePrice: null,
        wineryId: wineries[1].id,
        active: true,
        featured: true,
      },
    }),
    // Patagonia - Pinot Noir
    prisma.product.upsert({
      where: { sku: "pinot-noir-2021-750ml" },
      update: {},
      create: {
        slug: "pinot-noir-patagonia-2021",
        sku: "pinot-noir-2021-750ml",
        name: "Pinot Noir Patagonia 2021",
        description: "Elegant Pinot Noir from cool-climate region",
        tastingNotes: "Red berries, cherry, silky tannins",
        pairingNotes: "Salmon, poultry, mushroom risotto",
        varietal: "Pinot Noir",
        region: "Patagonia",
        vintage: 2021,
        alcoholPct: 13.5,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 105000,
        comparePrice: null,
        wineryId: wineries[2].id,
        active: true,
        featured: false,
      },
    }),
    // Luján de Cuyo - Blend
    prisma.product.upsert({
      where: { sku: "wine-blend-2020-750ml" },
      update: {},
      create: {
        slug: "premium-blend-2020",
        sku: "wine-blend-2020-750ml",
        name: "Premium Blend 2020",
        description: "Carefully crafted blend of Malbec and Cabernet",
        tastingNotes: "Dark fruit, oak, subtle spice",
        pairingNotes: "Versatile pairing with most red meat dishes",
        varietal: "Malbec/Cabernet Blend",
        region: "Luján de Cuyo",
        vintage: 2020,
        alcoholPct: 14.8,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 145000,
        comparePrice: null,
        wineryId: wineries[3].id,
        active: true,
        featured: true,
      },
    }),
    // Imported - Bordeaux
    prisma.product.upsert({
      where: { sku: "bordeaux-chateau-2019-750ml" },
      update: {},
      create: {
        slug: "bordeaux-chateau-2019",
        sku: "bordeaux-chateau-2019-750ml",
        name: "Bordeaux Château Classique 2019",
        description: "Traditional Bordeaux from France",
        tastingNotes: "Currant, plum, leather, subtle oak",
        pairingNotes: "Formal dining, aged meats, wine collection",
        varietal: "Bordeaux Blend",
        region: "Bordeaux",
        vintage: 2019,
        alcoholPct: 13.5,
        volumeMl: 750,
        format: "BOTTLE",
        basePrice: 250000,
        comparePrice: null,
        wineryId: wineries[4].id,
        active: true,
        featured: true,
      },
    }),
  ]);

  console.log(`✓ Created ${products.length} products`);

  // ───────────────────────────────────────
  // 3. Create Product Images
  // ───────────────────────────────────────
  for (const product of products) {
    await prisma.productImage.upsert({
      where: { id: `${product.id}-cover` },
      update: {},
      create: {
        id: `${product.id}-cover`,
        productId: product.id,
        url: `https://placeholder-wine.com/bottle-${product.sku}.jpg`,
        altText: `${product.name} bottle front label`,
        order: 0,
        isCover: true,
      },
    });

    await prisma.productImage.upsert({
      where: { id: `${product.id}-back` },
      update: {},
      create: {
        id: `${product.id}-back`,
        productId: product.id,
        url: `https://placeholder-wine.com/bottle-${product.sku}-back.jpg`,
        altText: `${product.name} bottle back label`,
        order: 1,
        isCover: false,
      },
    });
  }

  console.log(`✓ Created product images (${products.length * 2} images)`);

  // ───────────────────────────────────────
  // 4. Create Stock for each product
  // ───────────────────────────────────────
  for (const product of products) {
    await prisma.stock.upsert({
      where: { productId: product.id },
      update: {},
      create: {
        productId: product.id,
        quantity: Math.floor(Math.random() * 150) + 100,
        reserved: 0,
      },
    });
  }

  console.log(`✓ Created stock records (${products.length} products)`);

  // ───────────────────────────────────────
  // 5. Create Price Lists
  // ───────────────────────────────────────
  const individualPriceList = await prisma.priceList.upsert({
    where: { id: "price-list-individual" },
    update: {},
    create: {
      id: "price-list-individual",
      name: "Individual Customer Prices",
      type: "INDIVIDUAL",
      discount: 0.0,
      active: true,
    },
  });

  const corporatePriceList = await prisma.priceList.upsert({
    where: { id: "price-list-corporate" },
    update: {},
    create: {
      id: "price-list-corporate",
      name: "Corporate Customer Prices",
      type: "CORPORATE",
      discount: 15.0,
      active: true,
    },
  });

  console.log(`✓ Created ${[individualPriceList, corporatePriceList].length} price lists`);

  // ───────────────────────────────────────
  // 6. Create Price List Items
  // ───────────────────────────────────────
  await prisma.priceListItem.upsert({
    where: {
      priceListId_productId: {
        priceListId: corporatePriceList.id,
        productId: products[1].id,
      },
    },
    update: {},
    create: {
      priceListId: corporatePriceList.id,
      productId: products[1].id,
      priceOverride: 153000,
      minQuantity: 6,
      maxQuantity: 999999,
    },
  });

  console.log("✓ Created price list items (bulk discounts)");

  console.log("✅ Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
