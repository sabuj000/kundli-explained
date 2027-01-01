# Kundli, explained: design

Approved 2027-01-01.

## Why
Learn by building a consumer product where exact calculation and AI explanation work together, and have something to show for it.

## What it does
- Takes a birth date, time and place. No sign-up. With no birth time, leaves out whatever depends on it.
- Draws a North Indian chart: rising sign, Moon sign, nakshatra and planet positions.
- Gives short readings on personality, work and relationships. Every statement has a "Why?" showing its placement.
- Answers questions using only the chart and a written set of rules, and says when they don't cover something.

## Rules
- Code calculates the chart. AI only explains it.
- No health, money or death predictions. Presented as tradition and reflection, not science.
- Birth details stay in the browser. Only calculated placements (and the typed question) go to the AI.

## Not in this version
Accounts, payments, matchmaking, daily horoscopes, dashas, divisional charts.

## Approaches considered
| Approach | Trade-off |
|---|---|
| AI writes the whole reading | Quick to build, but it can invent placements and can't be checked |
| **Code calculates, written rules interpret, AI answers questions** (chosen) | Needs rules written by hand, but every statement can be traced |
| No AI | Fully predictable, but can't answer a question in the person's own words |

## Builder's choices
- Lahiri ayanamsa, whole-sign houses, mean lunar nodes: common defaults in Indian practice.
- `astronomy-engine` (MIT) for positions. Swiss Ephemeris is used only to make reference test values, because its licence is AGPL.
- The reading comes straight from the written rules, so it works without an AI key. AI is used only for questions.
- Groq's free plan for AI, as in the Arena docs assistant. Next.js on Vercel's free plan.
