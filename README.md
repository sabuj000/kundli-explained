# Kundli, explained

A Vedic birth chart app that shows the reason behind every line of the reading.

**[Open the app](https://kundli-explained.vercel.app)**

![A birth chart on a yellow panel, with the 10th house highlighted, next to a reading where every line has a Why? link](docs/images/chart.png)

- **Exact chart.** Code calculates the planet positions and rising sign. They match Swiss Ephemeris to within 0.01° on 200 random charts from 1900 to 2026.
- **Readings you can trace.** Each statement comes from a written rule. Select **Why?** to see the placement behind it on the chart.
- **Questions with sources.** AI answers only from your chart and the written rules, and the app hides any reply that doesn't cite them. It doesn't answer questions about health, money or death.
- **Four languages.** The chart, reading and answers are in English, Hindi, Bengali and Marathi.
- **PDF to keep.** Download the chart and reading, with the reasons, in any of the four languages. It is made on your device.
- **No birth time?** The app leaves out the rising sign, the houses and anything that changed during the day.

Astrology is a tradition for reflection, not a science.

![A question about work, with an answer whose sentences link to placements on the chart](docs/images/answer.png)

## Run it

You need Node.js 22.12 or later.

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

The app counts visits, charts and PDF downloads with [Vercel Web Analytics](https://vercel.com/docs/analytics), without cookies. It sends the language with each count, and nothing about the birth or the chart. One cookie remembers the language you choose.

## Documentation

| Read this | To |
|---|---|
| [Building guide](docs/BUILDING.md) | See how it works, build it from scratch, deploy it or fix a problem |
| [Readings guide](docs/READINGS.md) | See what the readings cover, and change or add one |
| [Design](docs/design.md) and [plan](docs/plan.md) | See what was decided before building, and why |
| [Contributing](CONTRIBUTING.md) | Suggest a change |
| [Changelog](CHANGELOG.md) | See what changed |
| [Credits](CREDITS.md) | See the data, fonts and libraries used |

Charts use the Lahiri ayanamsa, whole-sign houses and mean lunar nodes.

## Check it

```bash
npm test
npm run build
npm run typecheck
```

The tests use a fake AI provider, so they need no key.

To check real AI answers, ask a running copy of the app 13 set questions. This uses your free Groq quota. Read the answers as well as the result, because the check only compares whether each question was answered, not covered or blocked:

```bash
node scripts/live-check.mjs http://localhost:3000
```

## Limits

- The readings paraphrase common associations. An astrologer hasn't reviewed them.
- Claude wrote the Hindi, Bengali and Marathi translations. A native speaker hasn't reviewed them.
- Only larger birth places can be typed in Hindi, Marathi or Bengali letters. English letters work for all of them.
- Dashas, divisional charts, matchmaking and daily horoscopes aren't included.
- Time zones come from today's boundaries. A few places that changed zone may be off for older dates.

## License

The code and the readings are under the [MIT License](LICENSE). The place data in `public/cities.json` comes from GeoNames and stays under CC BY 4.0. See the [credits](CREDITS.md) for everything else.
