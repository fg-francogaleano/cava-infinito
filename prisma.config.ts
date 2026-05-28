// Prisma v7 Configuration
import { config } from "dotenv";
import path from "path";
import { defineConfig } from "prisma/config";

// Load .env.local first (for development with Supabase credentials)
config({ path: path.resolve(process.cwd(), ".env.local") });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    url: process.env.DATABASE_URL || "",
    directUrl: process.env.DIRECT_URL || "",
  },
});
