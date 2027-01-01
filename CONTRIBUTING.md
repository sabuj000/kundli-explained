# Contributing

Thank you for helping. Small fixes to the readings are as useful as code. By contributing, you agree that your work is licensed under the [MIT License](LICENSE).

## Before you start

- To change what a reading says, see the [readings guide](docs/READINGS.md).
- To correct a translation, edit `lib/i18n/hi.ts`, `bn.ts` or `mr.ts`. You don't need to run anything.
- To understand how the app works, see the [building guide](docs/BUILDING.md).

## Rules

- Code calculates the chart. AI must never work out a position.
- Every line of a reading needs a placement and a reason, and every AI sentence needs a source.
- Nothing about health, money or death.
- Never send a birth date, time or place to a server.
- Write readings in your own words. Don't copy from books, websites or other apps.
- Never commit an API key.

## Before you open a pull request

```bash
npm test
npm run build
npm run typecheck
```

If you changed the readings, the AI instructions or the topic filter, also run the live check against a running copy of the app, and read the answers:

```bash
node scripts/live-check.mjs http://localhost:3000
```

Say in the pull request what you changed, how you checked it, and anything you weren't sure about. Update the [changelog](CHANGELOG.md) if people using the app would notice the change.
