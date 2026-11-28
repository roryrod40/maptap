# MapTap — Architecture, Product Considerations & Build Plan

## Context

Rory wants a mobile-browser travel journal (working name **MapTap**, renamed from "TravelMaps"). Users log trips (dates, cities/countries, prompt-driven answers like "favorite meal"), see their places pinned on a map, and tag co-travelers onto trips. Rory already has a **physical world-map pin board**; an **NFC sticker** on it should open the owner's MapTap page when tapped with a phone. The goal is also learning: Rory is a junior dev, so the plan favors one language, mainstream tools, small issues, and CI from day one. The folder is empty and not a git repo. `gh` is active as **roryrod40** (scopes: repo, workflow; it still needs the `project` scope).

## Decisions made

- **Stack:** TypeScript full-stack: Next.js (App Router) + React, Postgres via Prisma.
- **Hosting:** free tiers, on the **free Vercel domain** (`maptap.vercel.app` or the closest available name). No custom domain yet.
- **NFC:** NFC stickers tapped by a phone (no dedicated reader).
- **Tracking:** new private repo `roryrod40/maptap` + Milestones + Issues + a Project board.
- **MVP privacy model:** **all accounts are private.** You see only your own trips and trips you were invited to and **accepted**. Public accounts, friends/following, discover feed and report/block are **post-MVP**.
- **Prompt answers:** each answer is **either text or a photo** (one type per answer).
- **Map:** shows **your own trips + accepted invited trips** by default, with **filters**.

---

## Part 1 — Architecture considerations (the "why" behind each choice)

| Concern          | Choice                                                                                                                                                                                | Why / what you'll learn                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | **Next.js 15 + TypeScript**                                                                                                                                                           | UI and API in one repo, one deploy. Server Components + Server Actions mean less hand-written API plumbing.                               |
| Styling / mobile | **Tailwind CSS**, mobile-first; later a **PWA** manifest so it can be "installed" to the home screen                                                                                  | "Works in a mobile browser" mostly comes down to designing for a 375px screen first.                                                      |
| Database         | **Postgres on Neon** (free tier) + **Prisma** ORM & migrations                                                                                                                        | Relational data (users ↔ trips ↔ members) fits SQL well. Migrations are code-reviewed like any other code.                                |
| Auth             | **Auth.js (NextAuth v5)** with Google sign-in + email magic link                                                                                                                      | Never store passwords yourself. Sessions live in the DB through the Prisma adapter.                                                       |
| Photos           | **Cloudflare R2** (S3-compatible, 10GB free, no egress fees) using **presigned uploads** straight from the phone; served through short-lived signed URLs, since everything is private | Big files never go through your server. Resize on the client, **strip EXIF GPS**, and handle iPhone HEIC.                                 |
| Map              | **MapLibre GL JS** + **MapTiler** free tiles/geocoding                                                                                                                                | Open source, no Google Maps bill. Geocode once at save time and store lat/lng.                                                            |
| Validation       | **Zod** schemas shared by forms and server                                                                                                                                            | Never trust the client: check every input again on the server.                                                                            |
| Authorization    | One module `lib/permissions.ts`: `canViewTrip`, `canEditTrip`, plus one query helper `visibleTripsFor(userId)` that every list/map query goes through, with unit tests                | In the MVP the rule is simple (owner or accepted member), but it lives in one place so that adding public/friends later changes one file. |
| Testing          | **Vitest** (unit), **Playwright** (end-to-end on a mobile viewport)                                                                                                                   | Test the permission rules hardest.                                                                                                        |
| Hosting          | **Vercel** Hobby                                                                                                                                                                      | Automatic preview URL per PR, so you can open every PR on your phone.                                                                     |
| CI/CD            | **GitHub Actions**: lint → typecheck → test → build on every PR; `prisma migrate deploy` on merge to `main`; Vercel deploys                                                           | Branch protection on `main` means nothing merges with red CI.                                                                             |
| Secrets          | `.env.local` (gitignored), Vercel env vars, GitHub Actions secrets; commit only `.env.example`                                                                                        | Never commit keys.                                                                                                                        |
| Observability    | Sentry free tier, Vercel Analytics                                                                                                                                                    | Find out about bugs before your friends tell you.                                                                                         |

### Data model (first draft)

- **User**: id, username (unique, used to find people to tag), displayName, avatar. (Add `isPublic` later, when public accounts arrive.)
- **Trip**: id, ownerId, title, startDate, endDate, coverPhotoId. (Add `visibility` later.)
- **TripStop**: tripId, placeName, city, countryCode, lat, lng, arriveDate, departDate, order
- **TripMember**: tripId, userId, role (OWNER | EDITOR | VIEWER), status (INVITED | ACCEPTED | DECLINED). This is "friend tagging": the owner invites a user by username, and the invitee accepts or declines.
- **Prompt**: key, label ("Favorite meal", "Favorite activity"…), seeded from config
- **PromptAnswer**: tripId, authorId, promptId, `type` (TEXT | PHOTO), text?, photoId?, with a DB check that exactly one is set. Each co-traveler answers separately.
- **Photo**: tripId, uploaderId, storageKey, width, height, caption, optional tripStopId
- **NfcTag**: id, `code` (random, unguessable), ownerId, target (PROFILE | TRIP), targetId, label, active, scanCount

### MVP visibility rule

A user can see a trip if they are its **owner** or an **ACCEPTED** member. Pending invites appear only in an "Invites" inbox, with the trip title and the inviter's name. Everything else returns 404 (not 403, so nobody learns that a trip exists).

### Map view & filters

- Default: pins for every stop of trips you own **plus** trips you accepted.
- Filters (in URL query params, so a filtered view can be bookmarked): **Owner** (Mine / Shared with me / All), **Year** or date range, **Country**, **Co-traveler** (trips with person X), and a single-trip focus.
- Under the hood the filters are added on top of `visibleTripsFor(userId)`, so a filter can only narrow what you're allowed to see, never widen it. This is a good habit to learn.
- Pins are clustered when zoomed out. Tapping one opens a trip preview card.

### NFC design

- The sticker stores a URL: `https://maptap.vercel.app/t/<code>`. Every modern iPhone and Android phone opens it natively. No app or Web NFC is needed to read it.
- Use a random `code`, not the user ID, so a tag can be revoked or reassigned and nobody can guess URLs.
- **Domain caveat:** stickers can't easily be rewritten, so **pick the Vercel project name carefully** and keep that `*.vercel.app` alias even after adding a custom domain later (Vercel keeps it and can redirect it).
- **Private-MVP behavior:** a tap by the owner or an accepted member redirects to the map or trip. Anyone else sees a minimal landing page ("This is Rory's MapTap board", with the display name only, plus sign in). Showing full details to guests, which is useful for visitors at the board, comes with public accounts post-MVP. The tag model already supports it.
- Write NTAG213/215 stickers with the free "NFC Tools" app. Also generate a **QR code** for each tag as a fallback.

---

## Part 2 — Product considerations

1. **Ship a small MVP.** Private journal + co-traveler tagging + map + NFC. Public sharing, friends and moderation come later. Fewer permission states mean fewer privacy bugs while you learn.
2. **Privacy by default.** Strip photo GPS, never expose emails (search people by exact username only), use signed photo URLs, and return 404 for anything you can't see.
3. **Invites are opt-in.** Being tagged never puts a trip on your map until you accept. You can also leave a trip later.
4. **Mobile UX.** Thumb-reachable buttons, a fixed "+ Trip" action, photo compression (phone photos run 4–12MB), upload retries, and a fast-loading map.
5. **Prompts are the personality.** Each prompt gets a text-or-photo toggle, and skipping is allowed. Keep the prompt list in config so it's easy to add to.
6. **Cost guardrails.** Cap photo size and photos per trip, and watch R2, Neon and MapTiler usage.
7. **Plan for later without building it.** Keep `visibleTripsFor` and `NfcTag.target` flexible so public accounts and friends slot in later without a rewrite.

---

## Part 3 — Build plan (GitHub Milestones → Issues)

Each bullet becomes one GitHub Issue (description + acceptance criteria), labeled `frontend`/`backend`/`infra`/`docs`/`good-first-issue`/`post-mvp`, and added to a "MapTap Roadmap" Project board (Todo / In Progress / In Review / Done).

**M0 – Foundations**

- Init repo: README, `.gitignore`, `.env.example`
- Scaffold Next.js + TS + Tailwind + ESLint + Prettier
- GitHub Actions CI: lint, typecheck, test, build on PRs
- Branch protection on `main` + PR template
- Neon Postgres + Prisma schema v1 + first migration + seed script
- Vercel project (choose final `*.vercel.app` name) + preview deploys + env vars
- Migration job on merge to `main`

**M1 – Auth & Profile**

- Auth.js with Google + email magic link
- Onboarding: choose a unique username
- Account settings: display name, avatar, delete account (and its data)

**M2 – Trips CRUD**

- `lib/permissions.ts` + `visibleTripsFor` + unit tests
- Create/edit/delete trip (title, dates) with Zod validation
- Add/reorder/remove stops with city autocomplete (geocoding)
- "My trips" list + trip detail page

**M3 – Prompts & Photos**

- Prompt config + seed
- R2 bucket + presigned upload + signed read URLs
- Client-side resize / HEIC convert / EXIF strip
- Answer a prompt with text **or** a photo; skip prompts
- Trip page shows answers + photo gallery

**M4 – Map & Filters**

- MapLibre map of visible trips' stops, with clustering
- Pin tap → trip preview card → trip page
- Filters: owner (mine/shared), year/date range, country, co-traveler; synced to the URL
- Per-trip route map

**M5 – Co-traveler tagging**

- Invite a user to a trip by username (role: editor/viewer)
- Invites inbox: accept/decline; leave a trip
- Accepted editors can add their own prompt answers/photos
- Permission tests for invited vs accepted vs declined

**M6 – NFC**

- NfcTag model + settings UI (create, label, revoke, reassign target)
- `/t/[code]` route: redirect for owner/members, minimal landing page for others; scan counter
- QR code per tag
- Docs: buying/writing stickers

**M7 – Polish & Launch**

- PWA manifest + icons; Lighthouse mobile ≥ 90
- Playwright e2e on mobile viewport in CI
- Sentry + analytics; loading/empty/error states
- Privacy policy page

**Post-MVP (issues labeled `post-mvp`, no milestone yet)**

- Public accounts + per-trip visibility
- Friends (request/accept) + friends-only visibility
- Guest NFC view of public trips
- Report/block + moderation
- Custom domain

---

## Immediate next steps after approval

1. Rory runs `gh auth refresh -s project` on **roryrod40** (Project boards need that scope).
2. `git init` in this folder, then `gh repo create roryrod40/maptap --private`, then push an initial commit with a README holding this plan (also saved as `docs/PLAN.md`).
3. Use `gh` to create the labels, 8 milestones, all issues and the "MapTap Roadmap" Project, then add the issues to it.
4. Start **M0** on a feature branch → PR → CI green → merge. One PR per issue from there, with an explanation of each step as we go.

## Verification

- `gh issue list --repo roryrod40/maptap` shows the issues grouped by milestone. The Project board shows them in Todo.
- After M0: a PR triggers green CI, Vercel posts a preview URL that loads on a phone, and merging to `main` runs migrations + a production deploy.
- Later milestones: unit tests (permissions/filters especially) + a manual check on a real phone. For M6, tap a written sticker with an iPhone and an Android phone: the owner gets redirected and a signed-out guest sees only the landing page.
