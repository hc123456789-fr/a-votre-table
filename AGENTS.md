# Architecture decisions

- Keep chef-dashboard guidance and completion calculations client-side from already loaded records; this preserves business logic and backend contracts.
- Build dashboard UX from focused reusable presentation components; this keeps empty states, profile sections, progress, and selectors visually consistent.
- Derive Extra dashboard guidance and completion only from records already loaded by the existing screen; this prevents presentation work from changing backend contracts.
- Payment functions receive the Stripe environment from the client (derived from the publishable token prefix in `src/lib/stripe.ts`); this keeps preview on test and published on live.
- Chefs only see pending bookings once a card hold exists; unanswered holds are released after 6 days by `expire-stale-bookings` (scheduled), before Stripe's 7-day expiry.
- Public chef listings (homepage and catalogue) use the shared `isPresentableChef` rule; visitors never see placeholder chefs.
- Booking/application status labels and tones live in `src/lib/statusStyles.ts`; dashboard navigation uses the shared `DashboardNav`.
- Visitors read chef name/photo only through the `get_public_chef_identities` database function (via `fetchPublicChefIdentities`), never `profiles` directly; it mirrors `isPresentableChef` and must never return private columns.
- Public chef bios use `get_public_chef_bio` via `fetchPublicChefBio`, gated by the existing public identity function; this adds presentation text without changing the deployed identity contract or profile access.
- The chef response delay shown to clients comes from `CHEF_RESPONSE_DELAY` in `src/lib/services.ts`; one value keeps homepage, chef page and booking confirmation consistent.
- `/booking/:chefId` is public; an account is required only when the visitor continues to payment (`BookingAuthStep`), because booking insert and card hold need an authenticated user.
- The booking draft lives in sessionStorage via `src/lib/bookingDraft.ts`, which whitelists form fields and caps the restored step at the recap; card data never goes there.
- `project_requests`: visitors may only insert (column grants + consent policy), admins read/update `statut` and `notes_admin`; form rules in `src/lib/projectRequest.ts` mirror the table constraints.
- The public domain and SEO defaults live in `src/lib/site.ts` (`SITE_URL`); index.html (`__SITE_URL__` via a Vite plugin), `<Seo>` and `scripts/generate-sitemap.ts` read it, so the domain changes in one place.
- Per-page head tags use react-helmet-async: pages render `<Seo>`, `SiteHead` sets defaults and noindex from `NOINDEX_PATH_PREFIXES`; static index.html tags carry `data-rh` so Helmet replaces rather than duplicates them.
- `public/sitemap.xml` and the robots.txt Sitemap line are generated from `PUBLIC_STATIC_PATHS` before dev/build; edit that list, not the XML.
