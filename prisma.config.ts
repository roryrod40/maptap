// Configuration for the Prisma CLI (migrate, generate, studio, seed).
// The running app doesn't read this file. It connects in src/lib/db.ts.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations need a direct (non-pooled) connection. Fall back to
    // DATABASE_URL for databases that only have one URL (e.g. local Postgres).
    // Left undefined in CI, where `prisma generate` doesn't need a database.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});
