# History of Kazakhstan · Study Base

A minimal, interactive study site for the course **History of Kazakhstan (PX0006)**.

## What is inside
- **10 topic pages** – essentials, timelines, people, terms, historiographical debates, seminar Q&A, an animated diagram and an archival image.
- **17 reading digests** – full searchable notes on every assigned reading.
- **433 flashcards** – generated from the exam-style questions in the digests and the seminar Q&A.
- **6 practice tests** (240 questions) with an explanation for every answer, plus a mistakes journal.
- **GRP guide** – rules, rubric and all 11 research-project topics.

All content is static and embedded in the bundle: the site needs no backend or database.

## Run locally
```sh
npm install      # once
npm run dev      # http://localhost:5173
```

Production build:
```sh
npm run build && npm run preview
```

## Deploy
The output in `dist/` is a fully static site (relative asset paths), so any static host works.

- **Vercel** – import the repo, framework preset *Vite*, root directory `study-base` (if the repo is the parent folder), build `npm run build`, output `dist`.
- **Netlify** – build command `npm run build`, publish directory `dist`.
- **GitHub Pages** – run `npm run build` and publish the `dist/` folder (or use an Actions workflow that does the same). Relative paths mean it works under `https://user.github.io/repo/` without extra config.

No environment variables or server settings are required.

## Where the content comes from (authoring only)
The study content lives outside the app in `../_notes`:
- `_notes/readings/*.md` – reading digests
- `_notes/studybase/topics/T*.json` – topic study sheets
- `_notes/studybase/quiz.json` + `quiz_extra/*.json` – test answer keys

The app reads committed copies from `src/content`. After editing the notes:
```sh
npm run sync     # copies content, merges extra tests, rebuilds flashcards
```

## Stack
React 19 + Vite, `react-markdown` for rendering the digests. No other runtime dependencies.
