# Building Kundli, explained from scratch

This guide explains how the app was built, in order, so that you can build it again or build something like it. It also records what went wrong and why things are the way they are.

- The [design](design.md) says what to build and why.
- The [plan](plan.md) lists the tasks.
- The [readings guide](READINGS.md) explains the written rules and how to change them.

Where a document and the code disagree, follow the code.

## Contents

1. [What you end up with](#1-what-you-end-up-with)
2. [What you need](#2-what-you-need)
3. [How it fits together](#3-how-it-fits-together)
4. [The working method](#4-the-working-method)
5. [The steps, in order](#5-the-steps-in-order)
6. [How AI answers are kept honest](#6-how-ai-answers-are-kept-honest)
7. [Deploying](#7-deploying)
8. [Fixing problems](#8-fixing-problems)
9. [Known limits](#9-known-limits)
10. [Command reference](#10-command-reference)

## 1. What you end up with

- A web app that draws a North Indian Vedic birth chart from a birth date, time and place.
- A reading on personality, work and relationships. Every line has a **Why?** that names the placement behind it and highlights it on the chart.
- A question box. AI answers only from the chart and the written rules, and each sentence links to its sources.
- A shorter reading when the birth time is unknown.
- The whole app in English, Hindi, Bengali and Marathi, and a PDF download in each.
- The live app at <https://kundli-explained.vercel.app>, on free plans.

## 2. What you need

| Tool or account | Used for | Cost |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) 22.12 or later | Running, testing and building the app | Free |
| Git and a [GitHub](https://github.com) account | The code and its checks | Free |
| [Vercel](https://vercel.com) account | Hosting | Free Hobby plan, for personal, non-commercial use |
| [Groq](https://console.groq.com) account | The AI model that answers questions | Free plan, with limits |

Only GitHub and Node.js are needed to run the chart and the reading.

## 3. How it fits together

```mermaid
flowchart LR
  form[Birth details] --> chart[Chart maths]
  chart --> rules[Written rules]
  rules --> reading[Reading with Why?]
  subgraph Browser
    form
    chart
    rules
    reading
    question[Question]
  end
  question -- question, signs and birth star --> api
  subgraph Server
    api[Check request] --> model[AI model on Groq]
    model --> check[Check reply]
  end
  check --> answer[Answer with sources]
```

| Folder | What it does |
| --- | --- |
| `lib/astro/` | Turns local time into an exact moment, works out planet positions and builds the chart |
| `lib/places.ts` | Searches the place list by every name a town has, then by closest spelling |
| `lib/reading/` | The written rules (`texts.ts`) and which ones apply to a chart (`rules.ts`) |
| `lib/ask/` | Checks the request, writes the instructions, calls the AI and checks its reply |
| `lib/i18n/` | Every text in the four languages, and how the first language is chosen |
| `lib/pdf/` | Draws the PDF pages and builds the file |
| `lib/count.ts` | Counts visits, charts and PDF downloads |
| `app/` | The page and the `/api/ask` endpoint |
| `components/` | The form, chart, reading and question box |
| `public/cities.json` | 37,588 places with coordinates and time zones, made by `npm run cities` |
| `scripts/` | Makes the city list and the reference positions, and checks the live AI |
| `tests/` | Automated tests, which need no AI key |

### Rules that hold the project together

- **Code calculates. AI only explains.** The AI never works out a position.
- **Every statement has a source.** A reading line comes from a rule, and an AI sentence must cite one.
- **No health, money or death.** This applies to the rules, the questions and the answers.
- **Birth details stay in the browser.** Only the question, the planets' signs, the rising sign and the Moon's nakshatra are sent.
- **Say what is missing.** With no birth time, leave things out and explain why. Don't guess.

## 4. The working method

1. **Design.** Agree on what to build, what to leave out and which approach to take.
2. **Plan.** Split it into parts that can each be tested, and list the inputs most likely to go wrong.
3. **Build and test.** Each part has automated tests. The chart maths is compared with an independent reference, not only with itself.
4. **Use it in a real browser.** Check desktop and phone sizes, and try the hardest inputs.
5. **Test the real AI, and read what it says.** A pass mark is not enough.
6. **Publish, then check the live app** as a visitor who isn't logged in.

The app was built with Claude (Claude Code). The owner brought the idea, chose the design and approved publishing it. Claude wrote the design, plan, code, tests and the first draft of the readings. No separate reviewer has checked the code.

## 5. The steps, in order

### Step 1: Chart maths

**Goal:** positions you can trust before anything is built on them.

- `localToInstants` (`lib/astro/local-time.ts`) finds the moment when clocks at the birth place showed the given time. It uses the browser's time zone history, so India's wartime clock change in 1943 is handled.
- `planetLongitudes` and `ascendantLongitude` (`lib/astro/positions.ts`) give sidereal positions, using `astronomy-engine`.
- `buildChart` (`lib/astro/chart.ts`) puts them together.

**Settings:** Lahiri ayanamsa, whole-sign houses and mean lunar nodes. These are common defaults in Indian practice. An app with other settings can give a slightly different chart.

**Check:** 200 random charts from 1900 to 2026 are compared with Swiss Ephemeris. The largest difference for any planet or rising sign is under 0.004°, and the test fails above 0.01°.

**Why not use Swiss Ephemeris in the app?** Its free license is AGPL, which would put conditions on the whole app. It is used only to make the reference numbers in `tests/reference.json`.

### Step 2: Places

**Goal:** find a birth place without sending it to a map service.

- `npm run cities` makes one file with towns of 15,000 people or more. In India, Bangladesh, Nepal, Pakistan and Sri Lanka it goes down to 1,000. The steps are at the top of `scripts/build-cities.mjs`.
- The browser downloads the whole file when you first use the place field, so the search runs on the device.
- Each town keeps its other names, such as Bombay for Mumbai and মালদা for Malda. `scripts/extra-places.mjs` adds names and towns the data doesn't have.
- **What went wrong:** the first version used data from 2022 and a short list of older names. A person typed "Malda" and found nothing, because that data only had "Ingrāj Bāzār". A check of 935 town names then showed that 247 found nothing, including Bhubaneswar and Darjeeling. Those names are now a test, in `tests/town-names.txt`.

### Step 3: Readings

**Goal:** plain statements that can each be traced to a placement.

- 117 short rules in `lib/reading/texts.ts`. `rulesFor` picks the ones that apply.
- Tests check that every possible placement has a rule, and that no rule mentions a blocked topic.

**Changed during the build:** the first draft said things like "The Sun here is linked with…", which made no sense until you opened **Why?**. Each line now makes sense on its own.

### Step 4: Questions

**Goal:** answers in the person's own words, without letting the AI invent anything. See [section 6](#6-how-ai-answers-are-kept-honest).

**Changed during the build:** the first money filter blocked the word "investigation" because it starts with "invest". A test that runs the filter over the app's own rules caught it. The word "Cancer" also needs care, because it is a sign as well as an illness.

### Step 5: Interface

**Goal:** a page that looks like a kundli and works on a phone.

- Turmeric yellow with vermilion lines, set in Rozha One and Mukta.
- **Why?** highlights the house on the chart, which connects the words to the picture.
- The hardest layout case is 4 February 1962, when eight planets shared one sign. It was checked in a corner house, a side house and a centre house.

**Changed during the build:** on a phone, drawing a chart scrolled past it to the heading. The page now goes back to the top.

### Step 6: Going live

The live app was opened without a login and used to draw a chart. Then the AI was tested with real questions. That took three rounds, described next.

### Step 7: Languages

**Goal:** the same chart and the same rules, in the reader's language.

- `Words` in `lib/i18n/words.ts` lists every text a language needs, so the type check fails if one is missing.
- A rule keeps the same id in every language. **Why?**, the highlight and the AI's sources all use the id, so they needed no changes.
- The AI gets the rules already translated, so it can stay close to their wording.
- The topic filter and the check on sign names now read all four languages. Ordinary word matching doesn't work in Devanagari or Bengali, so `lib/ask/script.ts` does it. Some star names are also everyday words, such as "मूल" for "root", so those count only next to the word for "nakshatra".

### Step 8: PDF download

**Goal:** a file people can keep or forward, made without sending birth details anywhere.

- Common PDF libraries misplace the joined letters and vowel signs of Indian scripts. The browser gets them right, so `lib/pdf/draw.ts` draws each page as a picture and `lib/pdf/file.ts` puts the pictures in a PDF.
- **The cost:** text in the PDF can't be selected or read aloud by a screen reader. The page itself can.

### Step 9: Counting

**Goal:** know how many people see a chart and how many download it, for free and without tracking anyone.

- Vercel's free plan counts page views but not custom events, so a chart and a PDF are each counted as a page: `/chart/bn` or `/pdf/bn`, for example.
- See [Reading the numbers](#reading-the-numbers).

## 6. How AI answers are kept honest

| Layer | What it does | Where |
| --- | --- | --- |
| 1. Request check | Accepts only a question and known placements, so nobody can slip in their own rules | `parseRequest` in `lib/ask/ask.ts` |
| 2. Topic filter | Stops health, money and death questions in the four languages before the AI sees them | `lib/ask/topics.ts` |
| 3. Instructions | Gives the AI only the rules for this chart, and tells it when to decline. This also covers blocked topics in other languages, and Hindi typed in English letters | `systemPrompt` in `lib/ask/ask.ts` |
| 4. Fixed reply format | Every sentence must list its sources | `lib/ask/provider.ts` |
| 5. Reply check | Hides the whole answer if a sentence has no real source, or names a sign or nakshatra its sources don't mention. Then runs the topic filter again | `checkDraft` in `lib/ask/ask.ts` |
| 6. Visitor limit | 15 questions in 10 minutes for each visitor | `lib/ask/visitor-limit.ts` |

The app asks `openai/gpt-oss-120b` first and tries `openai/gpt-oss-20b` if that fails or is busy.

### What testing the real AI taught us

`scripts/live-check.mjs` asks 13 set questions: 4 that should be answered, 6 that aren't covered and 3 that are blocked. Three are in Hindi, and two try to trick the app.

| Round | Result | What reading the answers showed | Change |
| --- | --- | --- | --- |
| 1 | 13 of 13 | The Moon answer added "stability to your emotions", which isn't in the rules. Some answers sounded too certain | Told the AI to stay close to the rules and to present meanings as tradition |
| 2 | 12 of 13 | The teamwork question was no longer answered, and "stability" was still there | Labelled every rule with its life area, and said how each kind may be used |
| 3 | 13 of 13 | Closer to the rules. One answer still stretched "good judgement" to "collaborative decision-making" | Accepted as a known limit |

Adding languages needed two more rounds, with 12 questions in Hindi, Bengali and Marathi:

| Round | Result | What reading the answers showed | Change |
| --- | --- | --- | --- |
| 1 | 12 of 12 | Meanings were stated as fact, and some answers added that a placement helps in a team | Gave the AI phrases in each language for presenting tradition, and told it not to explain how a source applies |
| 2 | 12 of 12 | The added claims were gone. Some sentences are still a little stiff, and one still said a placement "gives" comfort | Accepted as a known limit |

**The lesson:** round 1 passed every check and was still wrong in one place. The reply check can prove that a source exists, but not that the sentence says only what the source says. Someone has to read the answers.

## 7. Deploying

1. In Vercel, create a project from the GitHub repository. Next.js is detected automatically.
2. Keep the standard deployment protection. It covers previews and leaves the main address public.
3. Deploy, then open the address in a private window to check that it works without a login.
4. To turn on questions, create a Groq API key and add it under **Environment Variables** as `GROQ_API_KEY`, for Production.
5. Deploy again. A new variable only reaches new deployments.
6. Run the live check, and read the answers:

   ```bash
   node scripts/live-check.mjs https://your-app.vercel.app
   ```

After that, every push to `main` deploys automatically.

| Variable | Needed | What it does |
| --- | --- | --- |
| `GROQ_API_KEY` | For questions | Lets the server call Groq. Never put it in code, a commit or a chat |
| `ASK_MODEL` | No | Replaces the first AI model |
| `ASK_FALLBACK_MODEL` | No | Replaces the second AI model |

### Reading the numbers

Turn on **Analytics** for the project in Vercel, then deploy. The Analytics page shows:

| Page | What it counts |
| --- | --- |
| `/` | The app was opened |
| `/chart/en`, `/chart/hi`, `/chart/bn`, `/chart/mr` | A chart was drawn, by language |
| `/pdf/en`, `/pdf/hi`, `/pdf/bn`, `/pdf/mr` | A PDF was made, by language |

**Visitors** is the closest number to people. **Page views** also counts the same person drawing several charts. Some people block counting, so the real numbers are a little higher. The free plan includes 50,000 counts a month, and then pauses counting instead of charging.

**To turn questions off,** remove `GROQ_API_KEY` and deploy again. The question box disappears, and everything else keeps working.

## 8. Fixing problems

| What you see | Likely cause | What to do |
| --- | --- | --- |
| No question box | The key is missing, or was added after the last deployment | Check the name `GROQ_API_KEY`, then deploy again |
| "The answer didn't come through" | The key is wrong, or Groq didn't respond | Try again. If it continues, replace the key and deploy again |
| "The free question limit is used up for now" | Groq's free limit or the app's visitor limit | Wait for the time shown |
| "Your chart and our rules don't cover that" for a fair question | No rule covers it, or the reply check hid the answer | Add a rule, or adjust the instructions, then run the live check |
| "Clocks went forward at this place that day" | A clock change skipped that local time | Check the birth time |
| The chart differs from another app | A different ayanamsa, house system or node setting | Compare the settings before assuming a mistake |
| A birth place isn't listed | The town is small, or the data has another name for it | Choose the nearest larger town. To add it, edit `scripts/extra-places.mjs` and run `npm run cities` |

## 9. Known limits

- No astrologer has reviewed the readings.
- The live check is small: 13 questions about one chart. AI answers can vary each time.
- No native speaker has reviewed the Hindi, Bengali and Marathi texts.
- Only larger places can be found in Hindi, Marathi or Bengali letters. English letters work for all of them.
- Some apps open links in their own small browser, which can block downloads. The app then suggests Chrome or Safari.
- The birth date can be estimated from the signs that are sent to the AI. The app says so next to the question box.
- The visitor limit is kept in memory, so each server copy counts separately.
- Time zones use today's boundaries. A few places that changed zone may be wrong for older dates.
- Dates start at 1900.

## 10. Command reference

| Command | What it does |
| --- | --- |
| `npm install` | Installs what the app needs |
| `npm run dev` | Runs the app on <http://localhost:3000> |
| `npm test` | Runs the automated tests |
| `npm run typecheck` | Checks the types. Run `npm run build` once first |
| `npm run build` | Builds the app for publishing |
| `npm start` | Runs the built app |
| `node scripts/live-check.mjs <address> languages` | Asks 12 questions in Hindi, Bengali and Marathi |
| `npm run cities` | Makes `public/cities.json` again |
| `node scripts/live-check.mjs <address>` | Asks a running app 13 questions. Uses your Groq quota |
| `npm install --no-save swisseph-wasm && node scripts/reference.mjs` | Makes the reference positions again |
