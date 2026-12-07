// The one Prisma client the app uses. Import it as: import { db } from "@/lib/db"
import "server-only"; // build error if a Client Component imports this file
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// Each PrismaClient opens its own connection pool. In development, Next.js
// re-runs modules on every hot reload, which would create a new pool each time
// and eventually run out of connections. Caching it on globalThis keeps one.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
