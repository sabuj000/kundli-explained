# The readings: what they say and how to change them

The English words of the reading are in [`lib/reading/texts.ts`](../lib/reading/texts.ts). Hindi, Bengali and Marathi are in [`lib/i18n/`](../lib/i18n/), in `hi.ts`, `bn.ts` and `mr.ts`. You can edit them without touching any other code.

The readings paraphrase common associations in Vedic astrology. Claude drafted them, and no astrologer has reviewed them yet. Claude also translated them, and no native speaker has reviewed the translations yet.

## What is covered

There are 117 rules.

| Part of the chart | Section | Rules | List in `texts.ts` | Needs a birth time |
| --- | --- | --- | --- | --- |
| Rising sign | Personality | 12 | `RISING` | Yes |
| Moon sign | Personality | 12 | `MOON` | Only if the Moon changed sign that day |
| Moon's nakshatra | Personality | 27 | `NAKSHATRA` | Only if the Moon changed nakshatra that day |
| Mercury's sign | Work | 12 | `MERCURY` | Only if it changed sign that day |
| Sign in the 10th house | Work | 12 | `TENTH_SIGN` | Yes |
| Planets in the 10th house | Work | 9 | `IN_TENTH` | Yes |
| Venus's sign | Relationships | 12 | `VENUS` | Only if it changed sign that day |
| Sign in the 7th house | Relationships | 12 | `SEVENTH_SIGN` | Yes |
| Planets in the 7th house | Relationships | 9 | `IN_SEVENTH` | Yes |

The other planets' signs appear on the chart but have no reading. That is why the app says "What does Saturn in Sagittarius say about me?" isn't covered.

## Change a reading

1. Find the line in `texts.ts`. Sign lists run from Aries to Pisces, and nakshatras from Ashwini to Revati. Don't change the order.
2. Edit the text between the quotes. Make the same change in the other three languages.
3. Run `npm test`.
4. If the AI is on, run the live check. The AI uses these words as its sources.

### Style

- One or two short sentences, speaking to "you".
- Say "may", "tends to" or "is linked with". Don't make promises or predictions.
- Each line must make sense without opening **Why?**.
- Balance a difficulty with something useful. Don't frighten anyone.
- Nothing about health, money or death. A test checks for common words.

## Add a new kind of rule

For example, to cover Saturn's sign:

1. Add a list of 12 texts to `texts.ts`, called `SATURN`, and to the three language files. Add its name to `Texts` in `lib/i18n/words.ts`, and its reason to `reasons`. The type check lists anything you missed.
2. In `lib/reading/rules.ts`, add a line next to the one for Mercury: `sign('saturn', 'work', texts.SATURN, reasons.saturn)`.
3. Add the list to the tests in `tests/reading.test.ts`, and update the expected rule names in the test for no birth time.
4. Update the table and the total above. A test compares the total with the code.
5. Update `scripts/live-check.mjs`, because its Saturn question would now be answered.

The reading, the **Why?** and the AI's sources pick up the new rule automatically.

## Add a language

1. Copy `lib/i18n/hi.ts`, rename it and translate every text. Keep the order of the lists.
2. Add it to the three lists in `lib/i18n/index.ts`.
3. Add its words for health, money and death to `lib/ask/topics.ts`, and its word endings to `lib/ask/names.ts`. Without them, the checks on AI answers don't work in that language.
4. If it uses a new script, add its fonts in `app/layout.tsx`, `app/globals.css` and `lib/pdf/draw.ts`.
5. Add it to `tests/languages.test.ts` and to the language questions in `scripts/live-check.mjs`. Run both, and read the answers.

## Ask a native speaker to review a translation

Send them the live app in their language, such as <https://kundli-explained.vercel.app/?lang=bn>, and ask:

- Does any line sound unnatural, rude or too strong?
- Is any astrology word different from the one your family would use?
- Does any line say something different from the English?

## Ask an astrologer to review it

Send them `texts.ts` and the table above, and ask:

- Is any line wrong, or too strong?
- Is anything important missing for these three sections?
- Are the chart settings (Lahiri ayanamsa, whole-sign houses, mean nodes) what you would use?

After a review, update this page, the README and the portfolio case study, because all three say that no astrologer has reviewed the readings.
