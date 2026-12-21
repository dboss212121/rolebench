# RoleBench

**Cognitive Arcade, Employer Studio & RoleBench OS Workday Simulator**

RoleBench is a zero-build static web application designed for GitHub Pages with three connected experiences:

1. **Job Seeker — Cognitive Arcade (`#/seeker`)** — Replaces boring personality quizzes with **6 playable non-quiz games** plus 4 instant Work Vibe toggles:
   - **LexiLink** *(Word Game)* — 4×3 Word Connections + Jargon Scalpel
   - **NumGrid** *(Number Game)* — Target Equation builder + Sequence Decoder + Estimate Gauge
   - **CircuitRoute** *(Spatial Puzzle)* — Interactive rotatable pipe/signal conduit grid (2 levels)
   - **SignalMatch** *(Pattern & Memory)* — 3×3 Raven-style geometric SVG matrices + 4×4 Flash Memory grid
   - **CipherDesk** *(Deduction)* — 5-letter Wordle-style strategy word deduction with live keyboard
   - **TriageRush** *(Speed Arcade)* — 45-second real-time SLA conveyor (`1`–`4` keyboard controls)
   - Generates an **Unlocked Work Archetype**, 2×2 **Enjoyment vs. Aptitude** quadrant map, 6-axis radar chart, and 12 career profiles bucketed into *Enjoy & Excel*, *Could Develop Into*, and *Capable But Draining*.
2. **Employer Studio (`#/admin`)** — Dark-rail control room featuring a live **Mini-OS Desktop Preview**, assessment builder, 4 role packs (`Baseline`, `Tech Support`, `Product & RevOps`, `FinTech Risk`), in-browser Workday Data Editor + JSON import/export, URL-encoded candidate links, and telemetry dossiers.
3. **Candidate OS — RoleBench OS (`#/take?cfg=...`)** — Authentic desktop OS workday simulator:
   - **Workstation Ready Screen** & embedded inline SVG alpine twilight wallpaper (zero external asset failures)
   - **Desktop Home Screen** with 6 custom squircle app icons (`WorkMail`, `FlowJira`, `DeskWiki`, `PulseOps`, `Shift Brief`, `Scratchpad`), live red badges, and frosted glance widgets
   - **Top OS Menu Bar**, **Bottom Frosted Dock**, **draggable/minimizable/maximizable OS windows**, dark-theme **PulseOps** DevOps console with pill toggles, ruled **Scratchpad**, and **top-right OS Notification Banner** interruptions
   - Tracks click paths, app switches, bounce ratio, KB searches, research-before-action provenance, alert decisions, and typing cadence (`WPM`, backspace ratio, pastes)

## Live Demo

- **GitHub Pages:** https://dboss212121.github.io/rolebench/

## Local Development & Tests

```bash
npm test      # Run Node 22 unit tests
npm run serve # Serve locally at http://localhost:8765
```
