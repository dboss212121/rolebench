# RoleBench

**Two-Track Discovery Arcade, Employer Studio & RoleBench OS Workday Simulator**

RoleBench is a zero-build static web application designed for GitHub Pages with three connected experiences:

1. **Job Seeker — Two-Track Discovery Arcade (`#/seeker`)**
   - **Track 1 · Open-Ended Enjoyment (No Right Answers — 4 games):**
     - **LexiLink** *(Word Affinity)* — Group any 4 concepts that feel closest and tag your lens (no wrong-group rejection)
     - **StudioDesk** *(Ideal Week)* — Build your dream 8-block workweek calendar
     - **ProjectPitch** *(Team Seats)* — Pick your favorite 2 of 6 team seats across 3 studio launches
     - **SparkDeck** *(Energy Sorter)* — Sort 12 everyday work moments into Drains / Neutral / Energizes (`1`–`3` keys)
   - **Track 2 · Aptitude & Logic Puzzles (Scored · Mistakes Logged — 5 games):**
     - **NumGrid** *(Number Logic)*, **CircuitRoute** *(Spatial Puzzle)*, **SignalMatch** *(Pattern & Memory)*, **CipherDesk** *(Deduction)*, and **TriageRush** *(45s Speed Arcade)*
     - Every wrong guess, skip, or mis-sort is recorded in a collapsible **Logged Attempts & Misses** breakdown.
   - Generates an **Unlocked Work Archetype**, 2×2 **Enjoyment vs. Aptitude** quadrant map, 6-axis radar chart, and 12 career profiles bucketed into *Enjoy & Excel*, *Could Develop Into*, and *Capable But Draining*.
2. **Employer Studio (`#/admin`)** — Dark-rail control room featuring a live **Mini-OS Desktop Preview**, assessment builder, 4 role packs (`Baseline`, `Tech Support`, `Product & RevOps`, `FinTech Risk`), in-browser Workday Data Editor + JSON import/export, URL-encoded candidate links, and telemetry dossiers.
3. **Candidate OS — RoleBench OS (`#/take?cfg=...`)** — Authentic desktop OS workday simulator:
   - Calibrated **4-option dilemmas** across every pre-shift question and notification banner (1 clear winner, 2 plausible decent options, 1 obvious wrong, rotated positions)
   - Neutral, non-giveaway **PulseOps** actions with causal state updates, repeatable diagnostic probes, flag-gated queue replay, and strict chronological KB-before-action scoring
   - Embedded inline SVG alpine twilight wallpaper, 6 squircle app icons (`WorkMail`, `FlowJira`, `DeskWiki`, `PulseOps`, `Shift Brief`, `Scratchpad`), frosted glance widgets, draggable/minimizable/maximizable windows, and top-right OS Notification Banners

## Live Demo

- **GitHub Pages:** https://dboss212121.github.io/rolebench/

## Local Development & Tests

```bash
npm test      # Run Node 22 unit tests
npm run serve # Serve locally at http://localhost:8765
```
