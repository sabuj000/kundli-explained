# The readings: what they say and how to change them

All the words of the reading are in [`lib/reading/texts.ts`](../lib/reading/texts.ts). You can edit them without touching any other code.

The readings paraphrase common associations in Vedic astrology. Claude drafted them, and no astrologer has reviewed them yet.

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
2. Edit the text between the quotes.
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

1. Add a list of 12 texts to `texts.ts`, called `SATURN`.
2. In `lib/reading/rules.ts`, add a line next to the one for Mercury: `sign('saturn', 'work', SATURN, 'Why tradition connects it.')`.
3. Add the list to the tests in `tests/reading.test.ts`, and update the expected rule names in the test for no birth time.
4. Update the table and the total above. A test compares the total with the code.
5. Update `scripts/live-check.mjs`, because its Saturn question would now be answered.

The reading, the **Why?** and the AI's sources pick up the new rule automatically.

## Ask an astrologer to review it

Send them `texts.ts` and the table above, and ask:

- Is any line wrong, or too strong?
- Is anything important missing for these three sections?
- Are the chart settings (Lahiri ayanamsa, whole-sign houses, mean nodes) what you would use?

After a review, update this page, the README and the portfolio case study, because all three say that no astrologer has reviewed the readings.
