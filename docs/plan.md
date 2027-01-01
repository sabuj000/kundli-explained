# Kundli, explained: build plan

**Goal:** a web app that calculates a Vedic birth chart and explains it with traceable statements. **Spec:** `docs/design.md`.

## Tasks
1. **Chart maths** (`lib/astro`): local time to UTC, sidereal positions, `buildChart(birth): Chart`. Proof: within 0.01° of Swiss Ephemeris on random charts from 1900 to 2026; Moon and rising sign match.
2. **Places** (`scripts/build-cities.mjs`, `lib/places.ts`): offline city search with time zones. Proof: old names, accents and same-named towns resolve.
3. **Readings** (`lib/reading`): written rules, `rulesFor(placements)`. Proof: every possible placement has a rule; no banned topic appears in any rule.
4. **Questions** (`lib/ask`, `app/api/ask`): checked request, grounded prompt, checked reply. Proof: fake-provider tests.
5. **Interface** (`app`, `components`): form, chart, readings, questions. Proof: browser run on desktop and phone.
6. **README and CI.**

## Inputs most likely to go wrong
- A time skipped or repeated by a clock change: say so, don't guess silently.
- No birth time, and the Moon changes sign that day: leave the Moon out and say why.
- "Cancer" the sign must not trip the health filter.
- A forged request must not add its own rules or instructions as sources.
- A model reply that cites nothing, or cites a source that isn't in the chart: don't show it.

All six tasks are done. For what changed during the build, see the [building guide](BUILDING.md#5-the-steps-in-order).
