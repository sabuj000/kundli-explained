# Kundli, explained: rules for coding agents

Start with `docs/BUILDING.md`. Design: `docs/design.md`. Readings: `docs/READINGS.md`.

- Code calculates the chart; AI only explains it. Never ask the model for a position.
- Every reading line needs a placement and a reason. Every AI sentence must cite a source. Don't loosen `checkDraft`.
- Nothing about health, money or death, in the readings or the answers.
- Birth date, time, place and exact degrees never leave the browser.
- Swiss Ephemeris is AGPL: use it only to make `tests/reference.json`, never in the app.
- Every text a person sees is in `lib/i18n/`, in all four languages. Change a reading in one language and change it in the others too.
- Counts hold only what happened and the language. Never add birth or chart details to them.
- Be honest in the docs: no astrologer has reviewed the readings, no native speaker has reviewed the translations, and usage numbers come only from Vercel Web Analytics.
- Before pushing, run `npm test`, `npm run build` and `npm run typecheck`. Pushing to `main` deploys the live app.
- After changing the readings, instructions or topic filter, run `scripts/live-check.mjs` and read the answers.
- When behaviour changes, update the README, `docs/BUILDING.md` and `CHANGELOG.md` in the same change.
