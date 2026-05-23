# MiMo Alpha Terminal

**A MiMo-first crypto research terminal for token analysis, whitepaper scanning, and narrative due diligence.**

MiMo Alpha Terminal turns rough crypto notes into a structured research report: summary, token utility, risk score, red flags, bull case, bear case, and next diligence questions.

It is built as a practical AI API showcase — not another generic chatbot wrapper.

![Dashboard Overview](public/screenshots/01-dashboard-overview.jpg)

## Core idea

Crypto research is usually scattered across docs, whitepapers, tokenomics pages, and market notes. This app gives that workflow a focused AI interface:

- paste a project brief, docs excerpt, or whitepaper section
- choose the analysis mode
- run the research workflow with MiMo by default
- optionally switch to OpenAI as a fallback provider
- export the final report as Markdown

## Features

- **MiMo-first provider setup**
  - MiMo is the default AI provider
  - OpenAI is available as an optional fallback
  - API keys are stored locally in the browser

- **Three research modes**
  - Token analysis
  - Whitepaper scan
  - Narrative research

- **Structured AI output**
  - Executive summary
  - Narrative fit
  - Token utility
  - Risk score
  - Red flags
  - Bull case
  - Bear case
  - Next diligence questions

- **Demo fallback mode**
  - If no API key is set, the app still generates a local sample report
  - Useful for reviewing the UI without credentials

- **Markdown export**
  - Copy the generated research report for notes, decks, or submission writeups

## Screenshots

### Dashboard overview
![Dashboard Overview](public/screenshots/01-dashboard-overview.jpg)

### Provider settings
![Provider Settings](public/screenshots/02-provider-settings.jpg)

### Risk report
![Risk Report](public/screenshots/03-risk-report.jpg)

### Whitepaper scan
![Whitepaper Scan](public/screenshots/04-whitepaper-scan.jpg)

### Export flow
![Export Flow](public/screenshots/05-export-flow.jpg)

## Tech stack

- React
- TypeScript
- Vite
- CSS custom design system
- Browser localStorage for API key demo storage

## Run locally

```bash
npm install
npm run dev
```

Then open the local Vite URL, usually:

```bash
http://localhost:5173
```

## Build

```bash
npm run build
```

## API key notes

This is a frontend showcase. API keys are stored in browser `localStorage` for demo convenience.

For production use, the provider calls should be moved behind a server-side gateway so API keys are not exposed to the client.

## Disclaimer

This app is for research workflow demos only. It is not financial advice, investment advice, or a replacement for independent due diligence.
