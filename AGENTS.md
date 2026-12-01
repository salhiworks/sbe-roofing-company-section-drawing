# For AI coding agents — the Verge & Valley starter

A static website for a roofing company on the Service Business Engine
(`@profitstudio/service-business-engine` 1.0.0 from npm, pinned:
`service-business-engine.lock.json`). Vite 8 + React 19 + TypeScript, plain CSS.
The engine's own rules come first — read them in the installed package:

```
node_modules/@profitstudio/service-business-engine/docs/AGENT-GUIDE.md   rules for agents (secrets, setup, exit codes)
node_modules/@profitstudio/service-business-engine/docs/VITE.md          build, pages, hosting
node_modules/@profitstudio/service-business-engine/docs/API.md           every function
node_modules/@profitstudio/service-business-engine/docs/DEMO.md          the demo
```

## Rules

1. **Engine boundaries.** Use only the package's public entries
   (`virtual:service-business-engine`, `…/form`, `…/react`, `…/demo`,
   `…/vite`, the root). Never import from `node_modules/…/dist/*` paths, never
   query a table, never put a secret anywhere in this folder. Never build a
   second dashboard: `/admin/` is the engine's.
2. **The form's rules are the engine's.** `src/quote/QuoteForm.tsx` lays out
   the controller's state (steps, the live request sheet, the receipt);
   validation, request keys, retries, urgency, paused and changed forms stay in
   the controller.
3. **What the form may ask.** Only what a roofer needs to reply
   (DESIGN.md, "The business"). Never access codes, alarm details, key safes
   or when a home is empty; no booking dates, payment details or attachments.
   A request is never presented as a booking or a price.
4. **Pages are written at build time.** `src/site/templates.tsx` renders the
   same components as the browser from **published** data; `main.tsx` takes
   the HTML over (hydration). Anything that renders differently on the server
   and in the browser (dates of "now", random values, browser-only APIs during
   the first render) breaks it — use `useMounted()` for browser-only parts.
5. **Content is bounded.** New owner-editable content goes into
   `src/site/content.ts` with a default and a stable id; never a page builder.
   Accent colours only from `ACCENTS` (contrast-checked); roof-drawing colours
   only from `MATERIALS`.
6. **Honesty.** Verge & Valley and its projects are demonstration content; the
   bundled photographs are real stock photographs (Pexels licence, PHOTOS.md),
   never presented as this business's work. Never generate photographs with AI,
   never add a visible stock credit or branding, never pair unrelated photos as
   a before and after. Never invent reviews, ratings, certifications,
   warranties, guarantees, lifespans, response times or years in business.
   Demo data stays fictional (`.example`, drama-range numbers).
7. **Modes never stand in for each other.** No demo or preview fallback in a
   live build; the demo makes no network request.
8. **Fonts.** If you change the type (family, widths, weights or the display
   letter-spacing), re-measure the fallback faces with
   `scripts/measure-fonts.mjs` and keep `tests/fonts.spec.ts` green.
9. **Upgrading the engine** — README "Updating the engine"; always
   `npm run verify:engine` afterwards.
10. **The security check is the engine's and optional.** `src/quote/QuoteForm.tsx`
   uses `useTurnstile` + `<Turnstile>` (README, “A security check on the
   form”). Never load Cloudflare's script yourself; never put the Turnstile
   secret key in a `VITE_` variable (it goes in `.sbe/setup.env`). Off — no
   `VITE_TURNSTILE_SITE_KEY` — nothing renders and nothing loads.

## Checks before you finish

```bash
npm run verify:engine && npm run typecheck && npm run build:demo && npm test
```
