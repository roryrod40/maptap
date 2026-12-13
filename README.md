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

## Getting started

Requires Node 22 (see `.nvmrc`; Vercel and CI build on 22.x too).

```bash
npm install          # also generates the Prisma client
npx neon@latest login          # one-time browser sign-in
npx neon@latest checkout dev   # writes the dev branch's URLs to .env.local
npm run db:deploy    # create the tables
npm run db:seed      # demo users and trips
npm run dev          # http://localhost:3000 (use DevTools device mode for mobile)
```

### Database

The app uses a Neon Postgres project with two branches: `production` (the live app) and `dev` (your local work, set up by `neon checkout dev`). For a throwaway experiment, run `npx neon@latest checkout my-idea --create`. New branches auto-expire after 7 days (see `neon.ts`).

| Script                                   | What it does                                                     |
| ---------------------------------------- | ---------------------------------------------------------------- |
| `npm run db:migrate -- --name add_thing` | After editing `prisma/schema.prisma`: create + apply a migration |
| `npm run db:deploy`                      | Apply committed migrations (what production runs)                |
| `npm run db:seed`                        | Load demo data (`alex` and `sam`, 3 trips, 1 pending invite)     |
| `npm run db:studio`                      | Browse the data in a web UI                                      |
| `npm run db:reset`                       | ⚠️ Wipe the dev database, re-run migrations and seed             |

### Code quality

| Script                            | What it does                                               |
| --------------------------------- | ---------------------------------------------------------- |
| `npm run lint`                    | ESLint: catches bugs and bad patterns                      |
| `npm run typecheck`               | Generates route types, then runs TypeScript with no output |
| `npm run format` / `format:check` | Prettier: formats code (and sorts Tailwind classes)        |
| `npm test`                        | Unit tests (Vitest), run once                              |
| `npm run test:watch`              | Unit tests, re-run on every save                           |
| `npm run build`                   | Production build                                           |

## Deployment

Hosted on **Vercel** (project `maptapp`), connected to this GitHub repo:

| Environment     | When it deploys               | URL                           | Database (Neon branch)                           |
| --------------- | ----------------------------- | ----------------------------- | ------------------------------------------------ |
| **Production**  | Every merge to `main`         | https://mapptapp.vercel.app   | `production`                                     |
| **Preview**     | Every push to a PR branch     | Posted as a comment on the PR | `dev`                                            |
| **Development** | `npm run dev` on your machine | http://localhost:3000         | whatever `.env.local` points at (normally `dev`) |

- `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) are set per environment in Vercel as **Secrets**. Manage them with `npx vercel@latest env ls` / `env add`, or in the Vercel dashboard. Never commit them.
- Previews share the `dev` database, so they never touch production data.
- ⚠️ `mapptapp.vercel.app` is printed on the NFC stickers. Never remove this domain from the Vercel project (Settings → Domains); if a custom domain is added later, keep this alias working.
- Production migrations are not automated yet (issue #7).

## Workflow

1. Pick an issue from the Project board, then move it to **In Progress**
2. `git checkout -b <issue-number>-short-description`
3. Commit, push, and open a PR that says `Closes #<issue-number>`
4. CI (`.github/workflows/ci.yml`) runs lint → format check → typecheck → tests → build
5. `main` is protected: merges only via PR, CI must pass, the branch must be up to date with `main`, and all review conversations must be resolved. Merged branches are deleted automatically
