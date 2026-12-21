# RoleBench

**Career Discovery Lab, Employer Assessment Studio & Interactive Workday Simulator**

RoleBench is a zero-build static web application designed for GitHub Pages that brings together three connected experiences:

1. **Job Seeker Discovery Lab (`#/seeker`)** — Standalone career discovery featuring forced-choice energy prompts, 5 interactive logic puzzles, workplace judgment scenarios, and a 60-second triage & micro-write sprint. Outputs a 2×2 **Enjoyment vs. Aptitude** quadrant map, 6-axis radar chart, and role recommendations bucketed into *Enjoy & Excel*, *Could Develop Into*, and *Capable But Draining*.
2. **Employer Studio (`#/admin`)** — Build role-specific assessments starting from a generic baseline pack or 3 specialized packs (`Technical Support & Escalations`, `Product & Revenue Operations`, `FinTech Trust & Risk Operations`). Includes an in-browser Workday Data Editor, JSON import/export, a URL-encoded **Shareable Candidate Link** generator, and full **Candidate Telemetry Dossiers**.
3. **Candidate Assessment & Workday Simulator (`#/take?cfg=...`)** — Employer-linked assessment featuring a simulated workplace: **WorkMail**, **FlowJira**, **DeskWiki KB**, **PulseOps Backend Console** (accounts, logs, live feature flags), and **timed priority interruption popups**. Click paths, KB searches, research-before-action habits, prioritization accuracy, and typing cadence (WPM, backspace ratio, pastes) are tracked and evaluated automatically.

> Employer sharing from the Job Seeker side is intentionally kept separate today as a future v3 roadmap feature.

## Live Demo

- **GitHub Pages:** https://dboss212121.github.io/rolebench/

## Local Development & Tests

```bash
# Run unit tests (Node 22 built-in test runner)
npm test

# Serve locally
npm run serve
# Open http://localhost:8765
```

## Architecture

- Zero build step, zero runtime dependencies (HTML5, Vanilla CSS, ES Modules JS, pure SVG charts).
- Portable assessment links encode config (and optional custom pack overrides) directly in the URL hash via base64url.
- Completed candidate runs save automatically in `localStorage` and generate a portable `RB1.` Result Token that employers can import on any device.
