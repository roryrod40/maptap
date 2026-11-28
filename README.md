# MapTap 🗺️📍

A mobile-first travel journal. Log your trips (dates, cities, countries), answer fun prompts with a photo or text ("Favorite meal", "Favorite activity"), see every place pinned on a map, and tag the people you traveled with.

The twist: an **NFC sticker** on a physical world-map pin board opens your MapTap page when someone taps it with their phone.

## Status
Planning → **M0 Foundations**. Track progress in [Issues](../../issues), [Milestones](../../milestones), and the Project board.

## Tech stack
- **Next.js + TypeScript** (App Router), **Tailwind CSS**
- **Postgres** (Neon) + **Prisma**
- **Auth.js** (Google + email magic link)
- **Cloudflare R2** for photos
- **MapLibre GL** + MapTiler for maps and geocoding
- **Vitest** + **Playwright** for tests
- **GitHub Actions** CI + **Vercel** deploys

## MVP scope
- Private accounts only: you see your own trips and trips you were invited to and accepted
- Trip CRUD with multiple stops
- Prompt answers (text **or** photo)
- Map view with filters
- Co-traveler tagging (invite/accept)
- NFC tag → your MapTap page

See [docs/PLAN.md](docs/PLAN.md) for the full architecture and product plan.

## Workflow
1. Pick an issue from the Project board, then move it to **In Progress**
2. `git checkout -b <issue-number>-short-description`
3. Commit, push, and open a PR that says `Closes #<issue-number>`
4. CI must be green before merging to `main`
