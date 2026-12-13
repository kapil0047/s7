# S7 Hospitality Services — Website & Dashboard

*All Hospitality Services Under One Roof.*

A multi-page hospitality website with a multi-service enquiry flow (**My S7 Plan**) and a private dashboard for managing enquiries, content and availability.

- **Public site:** home, about, services index, 10 service pages, experiences (index + 6 stories), gallery, contact, enquire, FAQ, partner-with-us, enquiry success, privacy / terms / cancellation pages, 404.
- **Dashboard (`/admin`):** overview, enquiries (search, status / service / date filters, CSV export, internal notes, status workflow), bookings (confirmed / completed enquiries), services, experiences, gallery, availability, settings.

---

## 1. Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 (design tokens in `src/app/globals.css`) |
| Motion | GSAP + ScrollTrigger, Lenis smooth scroll, Motion (menus / drawers) |
| Forms | React Hook Form + Zod (the same schema validates on the server) |
| Data / auth | Supabase (Postgres + RLS, Auth, Storage), with a local JSON fallback for development |
| Notifications | Resend email and / or a webhook (both optional) |
| Tests | Playwright |

> Next.js 16 changes several conventions: `proxy.ts` replaces middleware, `params` is a Promise, and `next lint` is gone (use `npm run lint`). See `AGENTS.md`.

---

## 2. Run locally

Requires Node 20.9+.

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

With no Supabase keys, development uses the **local store**:

- Enquiries and dashboard edits are saved to `./data/*.json`. This folder is git-ignored. It currently holds test enquiries created by the automated tests; delete the folder to start clean.
- The dashboard uses a single local admin. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (32+ characters) in `.env.local`, then sign in at `/admin/login`.

The local store is for development or a single persistent server only. **Don't use it on Vercel or any serverless host**: the filesystem there doesn't persist. In production the API returns `503` if no store is configured. It never pretends a submission worked.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (flat config) |
| `npm run test:e2e` | Playwright functional tests (starts `next start` on port 3100; run `npm run build` first) |
| `npm run screenshots` | Regenerates `docs/screenshots/` |
| `node scripts/gen-images.mjs` | Rebuilds `src/content/images.ts` and `ASSET_ATTRIBUTION.md` from `scripts/assets.tsv` |

---

## 3. Environment variables

`.env.example` documents every variable. In summary:

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URLs, sitemap, Open Graph |
| `NEXT_PUBLIC_CONTACT_*`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, social URLs | public | Optional. **Empty values are hidden on the site.** Can also be set in `/admin/settings`. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Safe to expose. Access is limited by RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Never give it a `NEXT_PUBLIC_` prefix. Only API routes and server actions use it (`import "server-only"`). |
| `SUPABASE_MEDIA_BUCKET` | server | Defaults to `media` |
| `ENQUIRY_LOCAL_STORE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | server | Local mode only |
| `RESEND_API_KEY`, `NOTIFY_EMAIL_FROM`, `NOTIFY_EMAIL_TO` | server | Optional staff email for each new enquiry |
| `NOTIFY_WEBHOOK_URL` | server | Optional. Receives the enquiry ID and service names only, with no personal data. |

---

## 4. Supabase setup (production)

1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/20261212000000_init.sql`. It creates:
   - `enquiries`, which has a check constraint on the `S7-YYMMDD-XXXXX` ID format
   - `enquiry_notes`
   - `site_content` (key/value CMS)
   - `admin_profiles` (roles: `owner`, `manager`, `viewer`)
   - an `admin_role()` helper
   - Row Level Security on every table: the public has no direct access, and staff access depends on role
   - a public `media` storage bucket that only admins can write to
3. **Authentication → Users → Add user:** create the owner account. Turn off public sign-ups.
4. Edit the email in `supabase/seed.sql` and run it to give that user the `owner` role. Add managers or viewers the same way with `role = 'manager'` or `'viewer'`.
5. Add the Supabase URL, anon key and service role key to your environment.

**Roles:**

| Role | Can do |
| --- | --- |
| Owner | Everything: enquiries, availability, services, experiences, gallery, testimonials and settings |
| Manager | Update enquiry status, add notes, manage availability |
| Viewer | Read only |

---

## 5. Deployment (Vercel)

1. Push the repository and import it in Vercel. The framework preset is Next.js.
2. Add the environment variables from section 3: Supabase is required, Resend is optional. Set `NEXT_PUBLIC_SITE_URL` to the live domain.
3. Deploy, then visit `/admin/login` and sign in with the Supabase owner account.
4. Submit a test enquiry and check that it appears in the dashboard and that the notification arrives.

The site sets security headers in `next.config.ts`. `/admin` and `/api` are kept out of search with `noindex` and `robots.txt`.

---

## 6. Managing content

Content works in two layers:

- **Defaults in code:** `src/content/*.ts` (services, experiences, gallery, site settings, images).
- **Dashboard edits:** saved to the `site_content` table and merged over the defaults. Public pages refresh within 5 minutes; saving in the dashboard refreshes them immediately.

| Task | Where |
| --- | --- |
| Contact details, opening hours, WhatsApp, social links, homepage hero and intro text, default SEO title and description | `/admin/settings` |
| Testimonials | `/admin/settings`. The site shows a testimonials section only once a real, published testimonial exists. |
| Service copy, hero image, publish / unpublish | `/admin/services` |
| Experience stories | `/admin/experiences` |
| Gallery: add, edit captions and categories, hide | `/admin/gallery`. Uploading needs Supabase Storage; otherwise use a `/images/...` path. |
| Blocked dates and time slots | `/admin/availability`. The enquiry form warns guests about blocked dates. This is **not** live availability, and nothing is reserved. |
| Enquiry status, notes, export | `/admin/enquiries` |

**Status workflow:** New → Contacted → Follow-up → Quotation Sent → Confirmed → Completed, or Cancelled. "Bookings" lists Confirmed and Completed enquiries, which staff set by hand. The website never tells a guest a booking is confirmed.

**Replacing photography:**

1. Add files to `public/images/`.
2. Update `scripts/assets.tsv` with the key, source, alt text and credit.
3. Run `node scripts/gen-images.mjs`. This also updates `ASSET_ATTRIBUTION.md`.

---

## 7. How enquiries work

1. **My S7 Plan** keeps the services a guest selects and their trip preferences in `localStorage` (`s7-plan-v1`). Name, phone and email are **never** stored on the device.
2. Submissions go to `POST /api/enquiries`, which:
   - rate-limits to 8 requests per 10 minutes per IP
   - validates with Zod
   - checks the honeypot field
   - checks the service slugs
   - stores the enquiry and generates an ID like `S7-261212-7HKBA`
   - sends notifications
3. The success page looks the ID up in storage before showing it, and says **"Received — not yet confirmed."** Unknown IDs aren't acknowledged.
4. If storage is unavailable, the guest sees an error. Success is never faked.

---

## 8. Test results (run on 12 Dec 2026, Windows 11, Chromium 160)

| Check | Result |
| --- | --- |
| `npm run typecheck` | ✅ Passed, 0 errors |
| `npm run lint` | ✅ Passed, 0 problems |
| `npm run build` | ✅ Passed, 34 static pages generated. Admin, API and success pages are dynamic. |
| Playwright, full suite including screenshots | ✅ **85 / 85 passed**. The admin screenshot test was added afterwards and passed in its own run, along with the other 3 admin tests. |
| `npm run test:e2e` (functional only, final run) | ✅ **49 / 49 passed** |

The Playwright suite covers:

- **`smoke.spec.ts`:** every public route (32) returns 200 with an `h1`, header, footer, a single canonical link and **no console or page errors**. Also checks 404s, the sitemap, robots and Service / FAQ JSON-LD.
- **`layout.spec.ts`:** no horizontal overflow on 8 key pages at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px, plus the mobile menu.
- **`enquiry.spec.ts`:**
  - the API returns 422 for invalid input and rejects unknown services
  - a valid enquiry is stored and its ID verified on the success page
  - an unknown ID is not confirmed
  - the full **5-step wizard is completed in the browser**, and afterwards no personal data is left in localStorage
- **`admin.spec.ts`:** admin pages and the CSV export require sign-in, wrong credentials are rejected, and a local admin can sign in and see the stored enquiries.
- **`screenshots.spec.ts`:** generates the screenshots below.

**Not run:** Lighthouse and performance audits, real-device or Safari / Firefox testing, a screen-reader pass, and anything against a live Supabase project. All runs used the local store. Run these before launch.

### Screenshots

Saved in `docs/screenshots/`:

- `desktop/` (1440 px, full page): home, all 10 service pages, about, services, experiences, gallery, enquire, contact, admin login, admin overview, enquiries list and enquiry detail.
- `mobile/` (390 px, first screen): the same public pages.

Screenshots use reduced-motion mode so the content is fully visible without scrolling animations.

---

## 9. Notes on the brief

- **Figma reference:** no screenshot was attached and the Figma link wasn't opened. The Figma-inspired qualities come from the written description in the brief: ivory nav, forest-green sections, serif headings, thin dividers, numbered services, alternating cream and green, rectangular buttons.
- **Reference sites (Belmond, Quintessentially, Oberoi):** I didn't browse or copy them. Their influence is limited to general design principles, and none of their images or text are used.
- **Photography:** the 111 images are free-licence Unsplash photos used as **placeholder demo imagery**. Each one's source and photographer is listed in `ASSET_ATTRIBUTION.md`. Replace them with S7's own photography before launch: they show real, recognisable hotels and places that S7 doesn't own or represent.
- **Not built:** the 360° panorama viewer, because no panorama assets exist.
- **Nothing is invented:** the site contains no reviews, awards, partner hotels, client names, prices, years in business, addresses, phone numbers or live availability. Contact details stay hidden until they're configured. Template legal pages are marked as needing legal review.

---

## 10. Information still needed from the client

1. **Contact details:** phone, email, WhatsApp number, office address (if it should be public), opening hours.
2. **Social media:** Instagram, Facebook and LinkedIn URLs.
3. **Domain** for `NEXT_PUBLIC_SITE_URL`, plus a verified sending domain for notification emails.
4. **Staff:** who receives enquiry notifications, and who should have dashboard access in which role.
5. **Legal:** registered business name, registration or GST details, governing jurisdiction. A lawyer should review the Privacy Policy, Terms and Cancellation Policy.
6. **Real photography and video** to replace the Unsplash placeholders, including a hero film if wanted.
7. **Testimonials:** real, permissioned guest quotes, if any.
8. **Partnerships:** any hotel or vendor partnerships S7 is allowed to name. None are named now.
9. **Service scope:** confirm which services are offered and in which destinations. Please confirm especially:
   - whether 24/7 concierge assistance is offered
   - private jet and helicopter charters
   - the hotel-management capabilities
10. **Logo files:** the current S7 monogram is a typographic placeholder.
11. **Brand story** for the About page: founding story and team, only if S7 wants these published.
12. **Analytics and consent:** analytics provider, if any. A cookie banner will be needed once tracking is added. The site currently sets no tracking cookies.

---

## 11. Project structure

```
src/
  app/
    (site)/        public pages
    admin/         dashboard (login, panel, server actions, CSV export)
    api/enquiries/ enquiry endpoint
    sitemap.ts, robots.ts, layout.tsx, globals.css
  components/      ui, layout, motion, home, service (+ features/), plan, forms, page, admin, seo
  content/         site, services, experiences, gallery, images (generated)
  lib/             enquiry schema, env, cms, auth, notify, store/ (local | supabase)
  proxy.ts         admin route guard
supabase/          migration + seed
scripts/           asset list + generator
tests/             Playwright specs
docs/screenshots/  review screenshots
```
