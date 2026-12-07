// Demo data for local development: `npm run db:seed`
// Safe to run repeatedly. It deletes and recreates the demo users, and
// cascading deletes remove their trips, stops, members and answers.
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

// Moves to src/config/prompts.ts in #15.
const prompts = [
  { key: "favorite_meal", label: "Favorite meal", emoji: "🍜", position: 0 },
  {
    key: "favorite_activity",
    label: "Favorite activity",
    emoji: "🥾",
    position: 1,
  },
  {
    key: "biggest_surprise",
    label: "Biggest surprise",
    emoji: "😮",
    position: 2,
  },
];

async function main() {
  for (const p of prompts) {
    await db.prompt.upsert({ where: { key: p.key }, update: p, create: p });
  }
  const promptId = Object.fromEntries(
    (await db.prompt.findMany()).map((p) => [p.key, p.id]),
  );

  const demoEmails = ["alex@example.com", "sam@example.com"];
  await db.user.deleteMany({ where: { email: { in: demoEmails } } });

  const alex = await db.user.create({
    data: { email: "alex@example.com", name: "Alex Rivera", username: "alex" },
  });
  const sam = await db.user.create({
    data: { email: "sam@example.com", name: "Sam Chen", username: "sam" },
  });

  // Alex's solo trip.
  await db.trip.create({
    data: {
      ownerId: alex.id,
      title: "Portugal road trip",
      startDate: day("2025-05-02"),
      endDate: day("2025-05-12"),
      members: {
        create: { userId: alex.id, role: "OWNER", status: "ACCEPTED" },
      },
      stops: {
        create: [
          {
            position: 0,
            placeName: "Lisbon, Portugal",
            city: "Lisbon",
            countryCode: "PT",
            latitude: 38.7223,
            longitude: -9.1393,
          },
          {
            position: 1,
            placeName: "Porto, Portugal",
            city: "Porto",
            countryCode: "PT",
            latitude: 41.1579,
            longitude: -8.6291,
          },
        ],
      },
      answers: {
        create: [
          {
            authorId: alex.id,
            promptId: promptId.favorite_meal,
            type: "TEXT",
            text: "Grilled sardines at a tiny place in Alfama.",
          },
          {
            authorId: alex.id,
            promptId: promptId.favorite_activity,
            type: "TEXT",
            text: "Sunset from Miradouro da Senhora do Monte.",
          },
        ],
      },
    },
  });

  // Shared trip: Alex owns it, Sam was tagged and accepted.
  await db.trip.create({
    data: {
      ownerId: alex.id,
      title: "Japan with Sam",
      startDate: day("2025-10-08"),
      endDate: day("2025-10-20"),
      members: {
        create: [
          { userId: alex.id, role: "OWNER", status: "ACCEPTED" },
          {
            userId: sam.id,
            role: "EDITOR",
            status: "ACCEPTED",
            invitedById: alex.id,
            respondedAt: day("2025-09-01"),
          },
        ],
      },
      stops: {
        create: [
          {
            position: 0,
            placeName: "Tokyo, Japan",
            city: "Tokyo",
            countryCode: "JP",
            latitude: 35.6762,
            longitude: 139.6503,
          },
          {
            position: 1,
            placeName: "Kyoto, Japan",
            city: "Kyoto",
            countryCode: "JP",
            latitude: 35.0116,
            longitude: 135.7681,
          },
        ],
      },
      answers: {
        create: [
          {
            authorId: alex.id,
            promptId: promptId.favorite_meal,
            type: "TEXT",
            text: "Conveyor-belt sushi in Shibuya.",
          },
          {
            authorId: sam.id,
            promptId: promptId.favorite_meal,
            type: "TEXT",
            text: "Matcha everything in Uji.",
          },
          {
            authorId: sam.id,
            promptId: promptId.biggest_surprise,
            type: "TEXT",
            text: "How quiet the trains are.",
          },
        ],
      },
    },
  });

  // Sam's trip with a PENDING invite to Alex: it must NOT appear on Alex's map.
  await db.trip.create({
    data: {
      ownerId: sam.id,
      title: "Mexico City weekend",
      startDate: day("2026-02-13"),
      endDate: day("2026-02-16"),
      members: {
        create: [
          { userId: sam.id, role: "OWNER", status: "ACCEPTED" },
          {
            userId: alex.id,
            role: "VIEWER",
            status: "INVITED",
            invitedById: sam.id,
          },
        ],
      },
      stops: {
        create: [
          {
            position: 0,
            placeName: "Mexico City, Mexico",
            city: "Mexico City",
            countryCode: "MX",
            latitude: 19.4326,
            longitude: -99.1332,
          },
        ],
      },
    },
  });

  await db.nfcTag.create({
    data: { ownerId: alex.id, code: "demo-board-01", label: "World map board" },
  });

  const counts = {
    users: await db.user.count(),
    trips: await db.trip.count(),
    stops: await db.tripStop.count(),
    answers: await db.promptAnswer.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
