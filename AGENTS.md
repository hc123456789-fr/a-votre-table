# Architecture decisions

- The site is a showcase with request forms: no sign-up, no visitor accounts, no catalogue, no online booking or payment. The marketplace code was removed on 27 Dec 2026 (still in the Git history); its former addresses redirect in `App.tsx`. Do not bring it back.
- `/auth/login` only serves the team: `/admin` lists the requests, and an account without the `admin` role is signed out.
- The marketplace backend is still there (Stripe functions, `expire-stale-bookings` job, booking and profile tables) because the published site shares it. Remove it only when the owner asks, after the new site is published.
- `src/assets/*.asset.json` are photos hosted by Lovable, kept for later use; no page shows them yet.
- Opening photos (`PageHero`) keep their true colours: only a neutral dark shade behind the menu and the text, never a bordeaux veil (owner's request).
- `project_requests`: visitors may only insert (column grants + consent policy), admins read, update `statut` and `notes_admin`, and delete a request (confirmed one by one, no automatic purge); the statuses live in `src/lib/projectRequest.ts`.
- The public domain and SEO defaults live in `src/lib/site.ts` (`SITE_URL`); index.html (`__SITE_URL__` via a Vite plugin), `<Seo>` and `scripts/generate-sitemap.ts` read it, so the domain changes in one place.
- Per-page head tags use react-helmet-async: pages render `<Seo>`, `SiteHead` sets defaults and noindex from `NOINDEX_PATH_PREFIXES`; static index.html tags carry `data-rh` so Helmet replaces rather than duplicates them.
- `public/sitemap.xml` and the robots.txt Sitemap line are generated from `PUBLIC_STATIC_PATHS` before dev/build; edit that list, not the XML.
- Every public form goes through the `submit-request` backend function, which validates, stores in `project_requests` (`type_demande`, `entreprise`, `details`) and then emails the team; an email failure never fails the form. Allergies are never written in emails.
- Brand gradients live in `src/index.css` (`--degrade-pourpre`, `--degrade-creme`, `--degrade-bouton`); public pages use the `fond-pourpre`, `fond-creme`, and `<Cta tone>` (`src/components/site/Cta.tsx`) instead of one-off colours or buttons.
- Scroll effects: `useDefilement` (`src/components/site/mouvement.ts`) writes `--p` and `--t` (0 to 1) on animated elements and `src/index.css` does the drawing, only under the `.mouvement` class (absent with reduced motion, which shows the final state). The home story is `Recit.tsx`; without motion it falls back to `Steps`.
- Recruitment forms (`/devenir-extra` nGMLJp, `/devenir-chef` 3EplEA) are embedded Tally forms (`TallyForm`): Make reads fields by Tally id, so never recreate or copy them. Keep a cream background behind them.
- Applications from extras received before the Tally form (request type `candidature`) are stored in `project_requests` as `contact` rows whose `occasion` starts with "Candidature"; the admin page and email subject rely on that prefix.
