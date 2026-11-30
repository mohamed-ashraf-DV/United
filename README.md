# United For Tech Supplies: web app

Next.js 15 (App Router, TypeScript, Tailwind, Framer Motion) frontend, Express + TypeScript + Prisma + MySQL 8 backend, full admin CMS at `/admin`.

```
frontend/   Next.js app (public site + /admin)
backend/    REST API (Express, Prisma client, tests)
database/   prisma/schema.prisma, migrations, uploads/
```

## Quick start

Requirements: Node 20+, MySQL 8.

```bash
# 1. database
mysql -uroot -e "CREATE DATABASE united CHARACTER SET utf8mb4; CREATE USER 'united'@'localhost' IDENTIFIED BY 'CHANGE_ME'; GRANT ALL ON united.* TO 'united'@'localhost';"

# 2. backend
cd backend && cp .env.example .env      # fill DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET
ln -s ../backend/node_modules ../database/node_modules   # lets Prisma find its client (once)
npm install
npm run db:generate
npm run db:migrate                       # dev; use db:deploy in production
npm run db:seed                          # roles, permissions, sample content, DEV admin (password printed once)
npm run dev                              # http://localhost:4000

# 3. frontend (new terminal)
cd frontend && cp .env.example .env.local
npm install && npm run dev               # http://localhost:3000   admin: /admin
```

Generate secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

Production: `cd backend && npm run build && npm start`; `cd frontend && npm run build && npm start`. Put both behind one domain (the frontend proxies `/api` and `/uploads` to `BACKEND_URL`), serve over HTTPS, and delete the dev seed admin after creating a real SUPER_ADMIN. Set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` before seeding to choose your own.

## Tests

`cd backend && TEST_DATABASE_URL=mysql://user:pass@127.0.0.1:3306/united_test npm test` (the test database is reset on each run, never point it at real data). 38 tests: auth, lockout, refresh rotation, RBAC, CSRF, CRUD, XSS sanitizing, injection-style input, uploads, leads, headers, CORS, error shape.

## Cinematic hero video

Component: `frontend/features/hero/CinematicHero.tsx`. Copy, media and overlay come from the `cinematic_hero` setting (Admin > Homepage), so swapping footage needs no code change.

- Drop files in `frontend/public/videos/`: `fleet-hero.mp4`, optional `fleet-hero.webm`, optional `fleet-hero-mobile.mp4`. Poster: `frontend/public/images/fleet-hero-poster.webp`.
- The shipped poster is a development PLACEHOLDER drawn for layout. No video file is included.
- Or upload the files in Admin > Homepage and paste the returned URLs (picker included).
- After new footage, set GPS marker X/Y in the admin so the dot sits on the vehicle.
- Behavior: poster first, video mounts when idle and only if allowed (skipped for reduced motion, data saver, slow networks), pauses off-screen, falls back to the poster on any error. Desktop pins the section and plays the road-to-map-to-dashboard transition on scroll; mobile and reduced motion get the stacked version.

ffmpeg examples:
```bash
ffmpeg -i in.mov -an -vf scale=1920:-2 -c:v libx264 -crf 26 -preset slow -movflags +faststart public/videos/fleet-hero.mp4
ffmpeg -i in.mov -an -vf scale=1920:-2 -c:v libvpx-vp9 -crf 34 -b:v 0 public/videos/fleet-hero.webm
ffmpeg -i in.mov -an -vf scale=720:-2 -c:v libx264 -crf 29 -movflags +faststart public/videos/fleet-hero-mobile.mp4
ffmpeg -ss 1 -i in.mov -frames:v 1 -vf scale=1920:-2 public/images/fleet-hero-poster.webp
```

## Roles

VIEWER read only. EDITOR edits content and media. ADMIN adds leads, users (below own rank), audit log. SUPER_ADMIN everything.

## API

REST under `/api/v1`. Errors: `{ "success": false, "message": "...", "code": "VALIDATION_ERROR" }`. Public read endpoints under `/api/v1/public/*`; everything else needs the admin session cookie and, for writes, the `X-CSRF-Token` header (the admin UI does this). Resources: products, industries, features, services, testimonials, pages, sections, navigation, media, leads, users, settings, audit-logs, dashboard/summary.

## Email

`EMAIL_PROVIDER=console|smtp|resend`, `EMAIL_API_KEY`, `EMAIL_FROM`, `EMAIL_NOTIFY_TO` (who gets the new-lead email). Failures never break form submission.

## Content notes

Sample content comes from the company deck. Product names: Fleet & IoT = SFMS + EdgeOS, Facility Management = AssetOS, the VMS page (`/products/united-vms`) is titled Nexora VMS. Client names are text only; add logos via Admin > Homepage > Clients.

## Client logos and hero (admin)
- /admin/clients manages the "Trusted by leading companies" logos (upload or URL, website link, order, active toggle, edit, delete). Public site reads GET /api/v1/clients. After a change the public pages refresh within about a minute.
- /admin/homepage manages the hero (headline, text, CTAs, MP4/poster/fallback upload or URL, video on/off, overlay, GPS overlay).
- After pulling this version run: npm run db:deploy && npm run db:generate (backend) and re-run the seed to grant the new clients permission to roles.
"# United" 
