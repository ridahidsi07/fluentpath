# FluentPath — Active English Mastery (A1 to B2+)

**FluentPath** is a self-contained, browser-native English learning web application built with **React 19, TypeScript, Vite, Tailwind CSS v4, and Lucide React**. It guides learners from **A1 (beginner)** foundations to **B2+ (upper-intermediate/advanced)** precision with **zero external API keys** — persisting progress locally via `localStorage` and powering audio/speaking drills with the browser's native **Web Speech API**.

## Key Features
- **Onboarding & 8-Question Adaptive Placement:** Start from Zero (A1) or complete a progressive A1–B2 diagnostic to automatically unlock your starting CEFR stage.
- **Complete 4-Stage CEFR Curriculum (12 Units, 82 Active Drills):**
  - **Stage A1:** Sounds & IPA basics (*apple, water, carrot, work*), greetings, pronouns, *to be / to do*, articles, prepositions, and polite requests.
  - **Stage A2:** Present Continuous vs. Past Simple timelines, Wh-questions, countable/uncountable nouns, and minimal pairs (*ship/sheep, hat/cup, think/this*).
  - **Stage B1:** Interactive Affix Builder (*deregulation, uneasiness, reliability*), Arabic loanwords (*algebra, algorithm, cotton, sugar, syrup*), register & contronyms (*kid/child/offspring*, *fast, sanction, dust*), digital literacy/netiquette reading, Indefinite Pronouns, and *had better* vs. *ought to*.
  - **Stage B2+:** Advanced Subject–Verb Agreement, 1st/2nd/3rd Conditionals + *Wish* clauses, Guided Formal Email Composer (live 6-point checklist + automated rubric), and the 15-item "Desert Island Survival" Decision Lab.
- **Six Active Exercise Modes:** Skippable Micro-Lesson Concept Cards, Dual-Speed Audio (`1.0x` Normal / `0.7x` Slow) & Dictation, Clickable Word-Tile Sentence Builder, Bug Hunter Error Fixer, Speak & Check Microphone Lab (with `Skip / No Mic` fallback), and Tap-to-Define Reading.
- **44-Phoneme IPA Sound Studio:** Clickable US/UK chart (12 Monophthongs, 8 Diphthongs, 24 Voiced/Voiceless Consonants), articulation tips, and a 24-word IPA-to-Word Decoder game.
- **Spaced-Repetition Mistake Bank:** Automatically queues missed exercises and clears an item permanently only after **2 consecutive correct answers**.
- **Instructor / Demo Mode:** Toggle in the sidebar footer to unlock all 12 units instantly for evaluation.

## Run Locally (Source)
```bash
git clone https://github.com/ridahidsi07/fluentpath.git
cd fluentpath
npm install
npm run dev
```
Open http://localhost:5173/ in Chrome or Edge (recommended for full Web Speech synthesis and microphone recognition support).

## Build Production Static Site
```bash
npm run build
npm run preview
```
Production static files are generated in `dist/` using relative paths (`base: './'`), ready to deploy directly to Netlify, Vercel, GitHub Pages, or any static web server.

## Exported Deliverables (`exports/`)
- `FluentPath-Presentation.pptx` — Editable 8-slide, 5-minute presentation with full timed speaker notes.
- `FluentPath-Presentation.pdf` — Projector-ready PDF export of the presentation.
- `fluentpath-web-build.zip` — Self-contained production static web bundle (`dist/` + one-click local launcher).
- `fluentpath-source.zip` — Clean React + TypeScript source code package (excludes `node_modules/`).
