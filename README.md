# Kundli, explained

A Vedic birth chart app that shows the reason behind every line of the reading.

- **Exact chart.** Code calculates the planet positions and rising sign. They match Swiss Ephemeris to within 0.01° on 200 random charts from 1900 to 2026.
- **Readings you can trace.** Each statement comes from a written rule. Select **Why?** to see the placement behind it on the chart.
- **Questions with sources.** AI answers only from your chart and the written rules, and the app hides any reply that doesn't cite them. It doesn't answer questions about health, money or death.
- **No birth time?** The app leaves out the rising sign, the houses and anything that changed during the day.

Astrology is a tradition for reflection, not a science.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The chart and reading work without an AI key.

To turn on questions, create a free [Groq](https://console.groq.com) API key and save it in a file called `.env.local`:

```
GROQ_API_KEY=your_key
```

Restart the app after adding the key. On Vercel, add `GROQ_API_KEY` as an environment variable and deploy again.

## Privacy

The chart is calculated in the browser. Birth date, time and place are never sent or saved. When you ask a question, the app sends the question, the rising sign, the planets' signs and the Moon's nakshatra to Groq. Someone could estimate a birth date from those signs, and the app says so next to the question box.

## How it fits together

| Folder | What it does |
|---|---|
| `lib/astro` | Local time to UTC, planet positions, the chart |
| `lib/reading` | The written rules (`texts.ts`) and which ones apply to a chart (`rules.ts`) |
| `lib/ask` | Request checks, the prompt, the AI provider and reply checks |
| `components`, `app` | The page and the `/api/ask` endpoint |
| `docs` | The design and build plan |

Charts use the Lahiri ayanamsa, whole-sign houses and mean lunar nodes.

## Check it

```bash
npm test
npm run typecheck
npm run build
```

The tests use a fake AI provider, so they need no key.

To check real AI answers, ask a running copy of the app 13 set questions. This uses your free Groq quota. Read the answers as well as the result, because the check only compares whether each question was answered, not covered or blocked:

```bash
node scripts/live-check.mjs http://localhost:3000
```

## Limits

- The readings paraphrase common associations. An astrologer hasn't reviewed them.
- Dashas, divisional charts, matchmaking and daily horoscopes aren't included.
- Time zones come from today's boundaries. A few places that changed zone may be off for older dates.

## Credits

Place data: [GeoNames](https://www.geonames.org), CC BY 4.0. Positions: [astronomy-engine](https://github.com/cosinekitty/astronomy), MIT. Fonts: Rozha One and Mukta, SIL Open Font License.
