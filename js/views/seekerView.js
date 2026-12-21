/**
 * Job Seeker Discovery Lab — Two-Track Cognitive Arcade (`#/seeker`)
 *  Track 1: Open-Ended Enjoyment & Instinct Games (No Right Answers — 4 games)
 *           LexiLink, StudioDesk, ProjectPitch, SparkDeck
 *  Track 2: Aptitude & Logic Puzzles (Scored · Mistakes Logged — 5 games)
 *           NumGrid, CircuitRoute, SignalMatch, CipherDesk, TriageRush
 */

import {
  GAME_CATALOG,
  WORK_VIBES,
  LEXILINK_DATA,
  STUDIODESK_BLOCKS,
  PROJECTPITCH_ROUNDS,
  SPARKDECK_CARDS,
  NUMGRID_DATA,
  CIRCUIT_LEVELS,
  SIGNALMATCH_DATA,
  CIPHERDESK_WORDS,
  TRIAGERUSH_CARDS,
} from '../data/seekerGames.js';
import { SAMPLE_SEEKER_ANSWERS } from '../data/seekerData.js';
import {
  evaluateSeekerProfile,
  evaluateArithmeticTokens,
  traceCircuit,
  evaluateCipherGuess,
  evaluateLexiLinkGroups,
  evaluateStudioWeek,
  evaluateProjectSeats,
  evaluateSparkDeck,
} from '../engines/seekerEngine.js';
import {
  renderQuadrantChart,
  renderRadarChart,
  renderHorizontalBars,
} from '../charts.js';
import {
  loadSeekerState,
  saveSeekerState,
  resetSeekerState,
} from '../store.js';
import { esc, showToast, downloadJson, deepClone } from '../ui.js';

function gameCardArtwork(gameId) {
  switch (gameId) {
    case 'lexilink':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="8" y="8" width="56" height="28" rx="6" fill="#0D6E5C"/>
        <rect x="72" y="8" width="56" height="28" rx="6" fill="#D14E37"/>
        <rect x="136" y="8" width="56" height="28" rx="6" fill="#FFFFFF" stroke="#D14E37" stroke-width="1.5"/>
        <rect x="24" y="44" width="56" height="28" rx="6" fill="#FFFFFF" stroke="#0D6E5C" stroke-width="1.5"/>
        <rect x="88" y="44" width="56" height="28" rx="6" fill="#B96B08"/>
        <rect x="152" y="44" width="40" height="28" rx="6" fill="#1D4ED8" opacity="0.85"/>
        <text x="36" y="26" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">SIGNAL</text>
        <text x="100" y="26" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">STORY</text>
        <text x="116" y="62" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">CRAFT</text>
      </svg>`;
    case 'studiodesk':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="14" y="10" width="40" height="28" rx="6" fill="#D14E37"/>
        <rect x="60" y="10" width="40" height="28" rx="6" fill="#1D4ED8"/>
        <rect x="106" y="10" width="40" height="28" rx="6" fill="#0F5C47"/>
        <rect x="152" y="10" width="34" height="28" rx="6" fill="#E2E8F0"/>
        <rect x="14" y="44" width="40" height="28" rx="6" fill="#4F46E5"/>
        <rect x="60" y="44" width="40" height="28" rx="6" fill="#B96B08"/>
        <rect x="106" y="44" width="40" height="28" rx="6" fill="#0D6E5C"/>
        <rect x="152" y="44" width="34" height="28" rx="6" fill="#243040"/>
      </svg>`;
    case 'projectpitch':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <circle cx="100" cy="42" r="24" fill="#14181F"/>
        <circle cx="48" cy="24" r="13" fill="#1849C6"/>
        <circle cx="48" cy="60" r="13" fill="#CBD5E1"/>
        <circle cx="152" cy="24" r="13" fill="#CBD5E1"/>
        <circle cx="152" cy="60" r="13" fill="#0F5C47"/>
        <text x="100" y="46" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">CREW</text>
      </svg>`;
    case 'sparkdeck':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="20" y="20" width="54" height="46" rx="8" fill="#FFFFFF" stroke="#B91C1C" stroke-width="2" transform="rotate(-8 47 43)"/>
        <rect x="74" y="14" width="54" height="46" rx="8" fill="#14181F"/>
        <rect x="126" y="20" width="54" height="46" rx="8" fill="#0F5C47" transform="rotate(8 153 43)"/>
        <text x="101" y="42" text-anchor="middle" font-size="14" font-weight="700" fill="#FCD34D" font-family="JetBrains Mono, monospace">1–3</text>
      </svg>`;
    case 'numgrid':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="20" y="14" width="40" height="54" rx="8" fill="#1D4ED8"/>
        <text x="40" y="48" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">8</text>
        <text x="72" y="47" text-anchor="middle" font-size="18" font-weight="700" fill="#1D4ED8" font-family="JetBrains Mono, monospace">×</text>
        <rect x="84" y="14" width="48" height="54" rx="8" fill="#14181F"/>
        <text x="108" y="48" text-anchor="middle" font-size="20" font-weight="700" fill="#93C5FD" font-family="JetBrains Mono, monospace">25</text>
        <text x="145" y="47" text-anchor="middle" font-size="18" font-weight="700" fill="#1D4ED8" font-family="JetBrains Mono, monospace">=</text>
        <text x="172" y="48" text-anchor="middle" font-size="19" font-weight="700" fill="#0D6E5C" font-family="JetBrains Mono, monospace">204</text>
      </svg>`;
    case 'circuitroute':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="14" y="10" width="172" height="64" rx="10" fill="#0F172A"/>
        <path d="M36 42 H82 V26 H122 V58 H164" fill="none" stroke="#2DD4BF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="36" cy="42" r="9" fill="#38BDF8"/>
        <circle cx="102" cy="26" r="7" fill="#FBBF24"/>
        <circle cx="164" cy="58" r="9" fill="#34D399"/>
      </svg>`;
    case 'signalmatch':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="44" y="10" width="28" height="28" rx="6" fill="#fff" stroke="#4F46E5" stroke-width="1.5"/>
        <circle cx="58" cy="24" r="6" fill="#4F46E5"/>
        <rect x="86" y="10" width="28" height="28" rx="6" fill="#4F46E5"/>
        <rect x="94" y="18" width="12" height="12" rx="2" fill="#fff"/>
        <rect x="128" y="10" width="28" height="28" rx="6" fill="#fff" stroke="#4F46E5" stroke-width="1.5"/>
        <polygon points="142,17 149,31 135,31" fill="#4F46E5"/>
        <rect x="44" y="46" width="28" height="28" rx="6" fill="#EEF0FE"/>
        <rect x="86" y="46" width="28" height="28" rx="6" fill="#6366F1"/>
        <rect x="128" y="46" width="28" height="28" rx="6" fill="#14181F"/>
        <text x="142" y="65" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">?</text>
      </svg>`;
    case 'cipherdesk':
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        ${['S', 'C', 'O', 'P', 'E'].map((ch, i) => {
          const fills = ['#15803D', '#B45309', '#4B5563', '#15803D', '#B45309'];
          return `<rect x="${20 + i * 33}" y="22" width="28" height="34" rx="5" fill="${fills[i]}"/>
                  <text x="${34 + i * 33}" y="45" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">${ch}</text>`;
        }).join('')}
      </svg>`;
    default:
      return `<svg width="200" height="84" viewBox="0 0 200 84" aria-hidden="true">
        <rect x="24" y="16" width="152" height="52" rx="10" fill="#14181F"/>
        <rect x="24" y="16" width="96" height="5" rx="2" fill="#F59E0B"/>
        <rect x="38" y="34" width="52" height="10" rx="5" fill="#EF4444"/>
        <rect x="98" y="34" width="64" height="10" rx="5" fill="#334155"/>
        <rect x="38" y="50" width="124" height="7" rx="3" fill="#475569"/>
      </svg>`;
  }
}

function renderCellSvg(cell) {
  if (!cell) return '';
  const color = cell.color || '#14181F';
  if (cell.shape === 'dot') {
    const pos = {
      1: [[28, 28]],
      2: [[18, 28], [38, 28]],
      3: [[28, 16], [17, 36], [39, 36]],
      4: [[18, 18], [38, 18], [18, 38], [38, 38]],
      5: [[17, 17], [39, 17], [28, 28], [17, 39], [39, 39]],
    }[cell.count || 1] || [[28, 28]];
    return `<svg width="56" height="56" viewBox="0 0 56 56">${pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`).join('')}</svg>`;
  }
  if (cell.shape === 'arrow') {
    return `<svg width="56" height="56" viewBox="0 0 56 56" style="transform:rotate(${cell.rot || 0}deg)">
      <path d="M28 10 L42 28 H33 V46 H23 V28 H14 Z" fill="${color}"/>
    </svg>`;
  }
  const fill = cell.fill ? color : 'none';
  if (cell.shape === 'circle') return `<svg width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="16" fill="${fill}" stroke="${color}" stroke-width="4"/></svg>`;
  if (cell.shape === 'square') return `<svg width="56" height="56" viewBox="0 0 56 56"><rect x="13" y="13" width="30" height="30" rx="4" fill="${fill}" stroke="${color}" stroke-width="4"/></svg>`;
  return `<svg width="56" height="56" viewBox="0 0 56 56"><polygon points="28,11 45,42 11,42" fill="${fill}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/></svg>`;
}

function renderPipeSvg(cell, powered) {
  if (cell.type === 'block') return '';
  const stroke = powered ? '#2DD4BF' : '#64748B';
  const nodeColor = powered ? '#34D399' : '#94A3B8';
  let path = '';
  if (cell.type === 'straight' || cell.type === 'relay') {
    path = `<line x1="0" y1="36" x2="72" y2="36" stroke="${stroke}" stroke-width="10"/>`;
    if (cell.type === 'relay') {
      path += `<circle cx="36" cy="36" r="13" fill="${powered ? '#0F766E' : '#334155'}" stroke="${powered ? '#FDE047' : '#94A3B8'}" stroke-width="3"/>
               <circle cx="36" cy="36" r="5" fill="${powered ? '#FDE047' : '#64748B'}"/>`;
    }
  } else if (cell.type === 'corner') {
    path = `<path d="M36 0 V36 H72" fill="none" stroke="${stroke}" stroke-width="10" stroke-linejoin="round"/>`;
  } else if (cell.type === 'source') {
    path = `<line x1="36" y1="36" x2="72" y2="36" stroke="#38BDF8" stroke-width="10"/>
            <circle cx="36" cy="36" r="16" fill="#0284C7" stroke="#BAE6FD" stroke-width="3"/>
            <text x="36" y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">IN</text>`;
  } else if (cell.type === 'target') {
    path = `<line x1="0" y1="36" x2="36" y2="36" stroke="${stroke}" stroke-width="10"/>
            <circle cx="36" cy="36" r="16" fill="${powered ? '#059669' : '#334155'}" stroke="${nodeColor}" stroke-width="3"/>
            <text x="36" y="40" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="JetBrains Mono, monospace">OUT</text>`;
  }
  return `<svg width="72" height="72" viewBox="0 0 72 72" style="transform:rotate(${cell.rot || 0}deg);">${path}</svg>`;
}

export function mountSeekerView(container) {
  let state = loadSeekerState();
  let viewMode = 'hub'; // hub | game | analytics
  let activeGameId = null;
  let activeCareerTab = 'bestFit';
  let pendingOutcome = null; // { gameId, track: 'discovery'|'puzzle', score, summary, insight, primaryDims, mistakeLog }
  let activeTimers = [];
  let keyListener = null;

  const clearSideEffects = () => {
    activeTimers.forEach((id) => { clearTimeout(id); clearInterval(id); });
    activeTimers = [];
    if (keyListener) { window.removeEventListener('keydown', keyListener); keyListener = null; }
  };

  const persist = () => saveSeekerState(state);

  const finishDiscovery = (gameId, detail, evalRes, summary) => {
    clearSideEffects();
    state.games[gameId] = { played: true, score: null, enjoy: 5, detail };
    persist();
    pendingOutcome = {
      gameId,
      track: 'discovery',
      score: null,
      summary,
      insight: evalRes.insight,
      primaryDims: evalRes.primaryDims || [],
      mistakeLog: [],
    };
    render();
  };

  const finishPuzzle = (gameId, score, detail, summary) => {
    clearSideEffects();
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    const prevEnjoy = state.games[gameId]?.enjoy ?? null;
    state.games[gameId] = { played: true, score: clamped, enjoy: prevEnjoy, detail };
    persist();
    pendingOutcome = {
      gameId,
      track: 'puzzle',
      score: clamped,
      summary,
      insight: null,
      primaryDims: [],
      mistakeLog: Array.isArray(detail.mistakeLog) ? detail.mistakeLog : [],
    };
    render();
  };

  /* ---------------- TWO-TRACK HUB VIEW ---------------- */
  const renderCard = (g) => {
    const rec = state.games[g.id] || {};
    const isDisc = g.track === 'discovery';
    const missCount = Array.isArray(rec.detail?.mistakeLog) ? rec.detail.mistakeLog.length : 0;
    return `
      <article class="game-card">
        <div class="game-card-art" style="background:${g.softBg};">
          <span class="game-card-cat">${esc(g.category)}</span>
          <span class="game-card-time">${esc(g.duration)}</span>
          ${gameCardArtwork(g.id)}
        </div>
        <div class="game-card-body">
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.tagline)}</p>
          <div class="game-card-dims">
            ${g.dims.map((d) => `<span class="badge ${isDisc ? 'badge-accent' : 'badge-neutral'}">${esc(d)}</span>`).join('')}
          </div>
          <div class="game-card-foot">
            <div>
              ${rec.played
                ? isDisc
                  ? `<span class="game-score-tag">Captured ✓</span>`
                  : `<span class="game-score-tag">Score ${rec.score}%</span>${missCount ? ` <span class="badge badge-warn" style="margin-left:4px;">${missCount} logged</span>` : ''}${rec.enjoy ? ` <span class="badge badge-neutral" style="margin-left:4px;">Enjoy ${rec.enjoy}/5</span>` : ''}`
                : `<span class="field-hint">${isDisc ? 'No right answer' : 'Scored puzzle'}</span>`}
            </div>
            <button type="button" class="btn ${rec.played ? 'btn-secondary' : 'btn-primary'} btn-sm" data-play-game="${g.id}">
              ${rec.played ? 'Play Again' : 'Play →'}
            </button>
          </div>
        </div>
      </article>
    `;
  };

  const renderHub = (profile) => {
    const discoveryGames = GAME_CATALOG.filter((g) => g.track === 'discovery');
    const puzzleGames = GAME_CATALOG.filter((g) => g.track === 'puzzle');

    return `
      <div class="page-shell stack-6">
        <section class="hero-band">
          <div>
            <div class="page-eyebrow">Job Seeker · Discovery Arcade</div>
            <h1>Two tracks: what energizes you vs. what you solve best</h1>
            <p>Play open-ended instinct games with no right or wrong answers to surface what you enjoy, alongside scored logic puzzles that log every miss for honest aptitude analytics.</p>
          </div>
          <div class="page-intro-actions">
            <button type="button" class="btn btn-light" id="hub-analytics-btn">Career Analytics (${profile.gamesPlayed}/9)</button>
            <button type="button" class="btn btn-dark-ghost btn-sm" id="hub-sample-btn">Preview Sample</button>
            <button type="button" class="btn btn-dark-ghost btn-sm" id="hub-reset-btn">Reset</button>
          </div>
        </section>

        <section class="stack-4">
          <div class="track-header">
            <div>
              <div class="page-eyebrow" style="margin-bottom:2px;">Track 1 · Open-Ended Enjoyment</div>
              <h2>No Right Answers — Follow Your Instinct</h2>
              <p>Your groupings, ideal calendar, team seats, and energy sorts reveal what actually pulls you in.</p>
            </div>
            <span class="badge badge-accent">${profile.discoveryPlayed} / ${profile.discoveryTotal} explored</span>
          </div>
          <div class="discovery-grid">${discoveryGames.map(renderCard).join('')}</div>
        </section>

        <section class="stack-4">
          <div class="track-header">
            <div>
              <div class="page-eyebrow" style="margin-bottom:2px;color:var(--admin-accent);">Track 2 · Aptitude &amp; Logic Puzzles</div>
              <h2>Right &amp; Wrong Challenges · Mistakes Logged</h2>
              <p>Every incorrect guess, skip, or mis-sort is logged cleanly so you can spot real skill strengths vs. growth gaps.</p>
            </div>
            <span class="badge badge-info">${profile.puzzlesPlayed} / ${profile.puzzlesTotal} completed</span>
          </div>
          <div class="arcade-grid">${puzzleGames.map(renderCard).join('')}</div>
        </section>

        <section class="panel stack-4">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <h3>Work Vibe Calibration</h3>
              <p class="panel-subtitle">4 instant taps to sharpen what kind of environment energizes you.</p>
            </div>
            <span class="badge badge-accent">${profile.vibesDone} / ${profile.vibesTotal} set</span>
          </div>
          <div class="vibe-grid">
            ${WORK_VIBES.map((v) => `
              <div class="vibe-card">
                <span class="vibe-card-label">${esc(v.label)}</span>
                <div class="vibe-toggle-pair">
                  ${[v.a, v.b].map((opt) => `
                    <button type="button" class="vibe-opt ${state.vibes[v.id] === opt.id ? 'is-selected' : ''}" data-vibe-id="${v.id}" data-vibe-val="${opt.id}">
                      ${esc(opt.label)}
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  };

  /* ---------------- POST-GAME OUTCOME CARD ---------------- */
  const renderOutcomeCard = () => {
    const gMeta = GAME_CATALOG.find((x) => x.id === pendingOutcome.gameId);
    const nextUnplayed = GAME_CATALOG.find((g) => !state.games[g.id]?.played);

    if (pendingOutcome.track === 'discovery') {
      return `
        <div class="pulse-card">
          <span class="badge badge-accent">${esc(gMeta?.title || 'Discovery')} · Instinct Captured</span>
          <h2>${esc(pendingOutcome.summary)}</h2>
          <p>${esc(pendingOutcome.insight || '')}</p>
          <div class="row-wrap" style="justify-content:center;">
            ${pendingOutcome.primaryDims.map((p) => `<span class="badge badge-good">${esc(p.label)}</span>`).join('')}
          </div>
          <div class="row-wrap" style="margin-top:8px;">
            ${nextUnplayed ? `<button type="button" class="btn btn-light" data-play-game="${nextUnplayed.id}">Next: ${esc(nextUnplayed.title)} →</button>` : ''}
            <button type="button" class="btn btn-primary" id="pulse-to-analytics-btn">View Career Analytics</button>
            <button type="button" class="btn btn-dark-ghost btn-sm" id="pulse-to-hub-btn">Back to Hub</button>
          </div>
        </div>
      `;
    }

    const currentEnjoy = state.games[pendingOutcome.gameId]?.enjoy || 0;
    const misses = pendingOutcome.mistakeLog || [];
    return `
      <div class="pulse-card">
        <span class="badge badge-good">${esc(gMeta?.title || 'Puzzle')} Complete</span>
        <div class="pulse-score-ring">${pendingOutcome.score}</div>
        <h2>${esc(pendingOutcome.summary)}</h2>
        ${misses.length
          ? `<details class="mistake-log-box" open>
              <summary>Logged Attempts &amp; Misses (${misses.length})</summary>
              <ul>${misses.map((m) => `<li><strong>${esc(m.stage)}:</strong> ${esc(m.detail)}</li>`).join('')}</ul>
            </details>`
          : `<span class="badge badge-good">Zero mistakes logged — clean run!</span>`}
        <p><strong>Flow Check:</strong> Forget your score — how much did you actually enjoy doing this style of problem?</p>
        <div class="pulse-rate-row">
          ${[1, 2, 3, 4, 5].map((n) => `
            <button type="button" class="pulse-rate-btn ${currentEnjoy === n ? 'is-selected' : ''}" data-pulse-rate="${n}">${n}</button>
          `).join('')}
        </div>
        <span style="font-size:0.74rem;color:#94A3B8;">1 = Drained &nbsp;·&nbsp; 5 = Energized / Wanted more</span>
        <div class="row-wrap" style="margin-top:8px;">
          ${nextUnplayed ? `<button type="button" class="btn btn-light" data-play-game="${nextUnplayed.id}">Next: ${esc(nextUnplayed.title)} →</button>` : ''}
          <button type="button" class="btn btn-primary" id="pulse-to-analytics-btn">View Career Analytics</button>
          <button type="button" class="btn btn-dark-ghost btn-sm" id="pulse-to-hub-btn">Back to Hub</button>
        </div>
      </div>
    `;
  };

  /* ---------------- TRACK 1: OPEN-ENDED DISCOVERY GAMES ---------------- */

  // 1. LexiLink — Open-Ended Word Affinity Sorter
  let lex = null;
  const initLex = () => {
    lex = { groups: [], selected: [], lens: 'build' };
  };
  const renderLexGame = () => {
    const used = new Set(lex.groups.flatMap((g) => g.words));
    const remaining = LEXILINK_DATA.boardOrder.filter((w) => !used.has(w));
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-accent">OPEN-ENDED · No Right Answers</span>
            <h2 style="margin-top:6px;">LexiLink Word Affinity Sorter</h2>
            <p class="panel-subtitle">Pick ANY 4 concepts that feel most connected to you, tag the lens that connects them, and lock your group (${lex.groups.length}/3 formed).</p>
          </div>
        </div>
        ${lex.groups.map((grp, i) => {
          const lensObj = LEXILINK_DATA.lensTags.find((l) => l.id === grp.lens);
          const colors = ['#0D6E5C', '#1D4ED8', '#B96B08'];
          return `<div class="conn-solved-bar" style="background:${colors[i % 3]};">
            <strong>Group ${i + 1} · ${esc(lensObj?.label || grp.lens)}</strong>
            <span>${esc(grp.words.join(' · '))}</span>
          </div>`;
        }).join('')}
        ${remaining.length > 0
          ? `<div class="conn-grid">
              ${remaining.map((w) => `<button type="button" class="conn-tile ${lex.selected.includes(w) ? 'is-selected' : ''}" data-lex-word="${esc(w)}">${esc(w)}</button>`).join('')}
            </div>
            <div class="lens-row">
              <span class="field-label">Your lens for this group:</span>
              ${LEXILINK_DATA.lensTags.map((l) => `<button type="button" class="lens-chip ${lex.lens === l.id ? 'is-selected' : ''}" data-lex-lens="${l.id}">${esc(l.label)}</button>`).join('')}
            </div>
            <div class="row-between">
              <button type="button" class="btn btn-secondary btn-sm" id="lex-clear-btn">Clear selection (${lex.selected.length}/4)</button>
              <button type="button" class="btn btn-primary" id="lex-lock-btn" ${lex.selected.length !== 4 ? 'disabled' : ''}>Lock Group ${lex.groups.length + 1}/3 →</button>
            </div>`
          : ''}
      </div>
    `;
  };

  // 2. StudioDesk — Ideal 8-Block Workweek Canvas
  let desk = null;
  const initDesk = () => {
    desk = { blocks: [] };
  };
  const renderDeskGame = () => {
    const blockMap = Object.fromEntries(STUDIODESK_BLOCKS.map((b) => [b.id, b]));
    const full = desk.blocks.length >= 8;
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-accent">OPEN-ENDED · No Right Answers</span>
            <h2 style="margin-top:6px;">StudioDesk — Build Your Ideal Week</h2>
            <p class="panel-subtitle">Tap blocks below to fill your 8-slot studio calendar (repeats allowed!). Tap any placed slot to clear it.</p>
          </div>
          <span class="badge badge-neutral mono">${desk.blocks.length} / 8 slots</span>
        </div>
        <div class="studio-canvas">
          ${Array.from({ length: 8 }).map((_, i) => {
            const bid = desk.blocks[i];
            const blk = bid ? blockMap[bid] : null;
            return blk
              ? `<button type="button" class="studio-slot is-filled" style="background:${blk.color};" data-desk-unslot="${i}">
                  <span>${esc(blk.label)}</span>
                </button>`
              : `<div class="studio-slot">Slot ${i + 1}</div>`;
          }).join('')}
        </div>
        <div>
          <span class="field-label" style="display:block;margin-bottom:8px;">Activity Palette</span>
          <div class="studio-palette">
            ${STUDIODESK_BLOCKS.map((b) => `
              <button type="button" class="studio-block-btn" data-desk-add="${b.id}" ${full ? 'disabled' : ''}>
                <span class="studio-block-swatch" style="background:${b.color};"></span>
                <strong style="font-size:0.84rem;color:var(--ink-primary);">${esc(b.label)}</strong>
                <span style="font-size:0.74rem;color:var(--ink-muted);">${esc(b.sub)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="row-between">
          <button type="button" class="btn btn-secondary btn-sm" id="desk-clear-btn">Clear Calendar</button>
          <button type="button" class="btn btn-primary" id="desk-save-btn" ${desk.blocks.length < 4 ? 'disabled' : ''}>Save My Week →</button>
        </div>
      </div>
    `;
  };

  // 3. ProjectPitch — Pick Your 2 Team Seats Across 3 Studio Launches
  let pitch = null;
  const initPitch = () => {
    pitch = { roundIdx: 0, picks: {} };
  };
  const renderPitchGame = () => {
    const rnd = PROJECTPITCH_ROUNDS[pitch.roundIdx];
    const picked = pitch.picks[rnd.id] || [];
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-accent">OPEN-ENDED · Scene ${pitch.roundIdx + 1} of ${PROJECTPITCH_ROUNDS.length}</span>
            <h2 style="margin-top:6px;">${esc(rnd.title)}</h2>
            <p class="panel-subtitle">${esc(rnd.prompt)}</p>
          </div>
          <span class="badge badge-neutral mono">${picked.length} / 2 picked</span>
        </div>
        <div class="seat-grid">
          ${rnd.seats.map((s) => `
            <button type="button" class="seat-card ${picked.includes(s.id) ? 'is-selected' : ''}" data-pitch-seat="${s.id}">
              <strong>${esc(s.title)}</strong>
              <span>${esc(s.desc)}</span>
            </button>
          `).join('')}
        </div>
        <div class="row-between">
          <span class="field-hint">There is no optimal team seat — pick what genuinely draws you in.</span>
          <button type="button" class="btn btn-primary" id="pitch-next-btn" ${picked.length !== 2 ? 'disabled' : ''}>
            ${pitch.roundIdx + 1 < PROJECTPITCH_ROUNDS.length ? 'Next Scene →' : 'Save Team Profile →'}
          </button>
        </div>
      </div>
    `;
  };

  // 4. SparkDeck — 12-Card Rapid Energy Bin Sorter
  let spark = null;
  const initSpark = () => {
    spark = { idx: 0, ratings: {} };
  };
  const handleSparkRate = (val) => {
    const card = SPARKDECK_CARDS[spark.idx];
    if (!card) return;
    spark.ratings[card.id] = val;
    spark.idx++;
    if (spark.idx >= SPARKDECK_CARDS.length) {
      const ev = evaluateSparkDeck(spark.ratings);
      finishDiscovery('sparkdeck', { ratings: spark.ratings }, ev, 'Energy map calibrated across 12 work moments');
      return;
    }
    render();
  };
  const renderSparkGame = () => {
    const card = SPARKDECK_CARDS[spark.idx];
    const energizeCount = Object.values(spark.ratings).filter((v) => v === 'energize').length;
    const drainCount = Object.values(spark.ratings).filter((v) => v === 'drain').length;
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-accent">OPEN-ENDED · Card ${spark.idx + 1} of ${SPARKDECK_CARDS.length}</span>
            <h2 style="margin-top:6px;">SparkDeck Energy Sorter</h2>
            <p class="panel-subtitle">Sort on instinct using clicks or keys <strong>1</strong>, <strong>2</strong>, <strong>3</strong>.</p>
          </div>
          <div class="row-wrap">
            <span class="badge badge-good">${energizeCount} energize</span>
            <span class="badge badge-crit">${drainCount} drain</span>
          </div>
        </div>
        <div class="spark-card-stage">
          <span class="mono" style="font-size:0.72rem;color:#94A3B8;">HOW DOES THIS FEEL?</span>
          <h3 style="color:#FFFFFF;font-size:1.35rem;max-width:520px;">${esc(card.text)}</h3>
        </div>
        <div class="spark-bins">
          <button type="button" class="spark-bin-btn" data-spark-rate="drain"><kbd>1</kbd><span style="color:#B91C1C;">Drains Me</span></button>
          <button type="button" class="spark-bin-btn" data-spark-rate="neutral"><kbd>2</kbd><span style="color:#64748B;">Neutral</span></button>
          <button type="button" class="spark-bin-btn" data-spark-rate="energize"><kbd>3</kbd><span style="color:#0F5C47;">Energizes Me</span></button>
        </div>
      </div>
    `;
  };

  /* ---------------- TRACK 2: APTITUDE PUZZLES (MISTAKES LOGGED) ---------------- */

  // 5. NumGrid
  let num = null;
  const initNum = () => {
    num = {
      phase: 'target',
      targetIdx: 0,
      exprTokens: [],
      usedTiles: new Set(),
      targetsSolved: 0,
      seqIdx: 0,
      seqSolved: 0,
      estIdx: 0,
      estVal: NUMGRID_DATA.estimates[0].defaultVal,
      estScoreSum: 0,
      mistakeLog: [],
    };
  };
  const renderNumGame = () => {
    if (num.phase === 'target') {
      const t = NUMGRID_DATA.targets[num.targetIdx];
      const liveVal = evaluateArithmeticTokens(num.exprTokens.map((x) => x.val));
      const hitTarget = liveVal === t.target;
      return `
        <div class="game-board stack-4">
          <div class="game-board-head">
            <div>
              <span class="badge badge-info">NUMBER LOGIC · Stage 1 of 3</span>
              <h2 style="margin-top:6px;">Target Equation (${num.targetIdx + 1}/${NUMGRID_DATA.targets.length})</h2>
              <p class="panel-subtitle">${esc(t.hint)}</p>
            </div>
          </div>
          <div class="target-display">
            <div><div style="font-size:0.72rem;color:#94A3B8;font-family:var(--font-mono);">HIT TARGET</div><div class="target-num">${t.target}</div></div>
            <div style="text-align:right;"><div style="font-size:0.72rem;color:#94A3B8;font-family:var(--font-mono);">LIVE RESULT</div><div class="target-num" style="color:${hitTarget ? '#34D399' : '#FFFFFF'};">${liveVal === null ? '—' : liveVal}</div></div>
          </div>
          <div class="expr-display">
            ${num.exprTokens.length ? num.exprTokens.map((tok) => `<span>${esc(tok.label)}</span>`).join('') : '<span class="field-hint">Tap number tiles and operators below…</span>'}
          </div>
          <div class="row-wrap" style="justify-content:center;">
            ${t.tiles.map((v, i) => `<button type="button" class="num-tile-btn" data-num-tile="${i}" data-num-val="${v}" ${num.usedTiles.has(i) ? 'disabled' : ''}>${v}</button>`).join('')}
          </div>
          <div class="row-wrap" style="justify-content:center;">
            ${['+', '−', '×', '÷'].map((op) => `<button type="button" class="op-tile-btn" data-num-op="${op}">${op}</button>`).join('')}
            <button type="button" class="btn btn-secondary btn-sm" id="num-back-btn">Undo</button>
            <button type="button" class="btn btn-ghost btn-sm" id="num-clear-btn">Clear</button>
          </div>
          <div class="row-between">
            <button type="button" class="btn btn-ghost btn-sm" id="num-skip-target-btn">Skip puzzle (logged) →</button>
            <button type="button" class="btn btn-primary" id="num-lock-target-btn" ${!hitTarget ? 'disabled' : ''}>${hitTarget ? 'Locked! Next →' : 'Match target to advance'}</button>
          </div>
        </div>
      `;
    }
    if (num.phase === 'seq') {
      const sq = NUMGRID_DATA.sequences[num.seqIdx];
      return `
        <div class="game-board stack-4">
          <div class="game-board-head">
            <div>
              <span class="badge badge-info">NUMBER LOGIC · Stage 2 of 3</span>
              <h2 style="margin-top:6px;">Sequence Decoder (${num.seqIdx + 1}/${NUMGRID_DATA.sequences.length})</h2>
              <p class="panel-subtitle">Pick the next number in the pattern. Misses are logged.</p>
            </div>
          </div>
          <div class="seq-strip">
            ${sq.nums.map((n) => `<div class="seq-box">${n}</div>`).join('')}
            <div class="seq-box seq-box--q">?</div>
          </div>
          <div class="row-wrap" style="justify-content:center;gap:12px;">
            ${sq.choices.map((c) => `<button type="button" class="num-tile-btn" data-seq-pick="${c}">${c}</button>`).join('')}
          </div>
        </div>
      `;
    }
    const es = NUMGRID_DATA.estimates[num.estIdx];
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-info">NUMBER LOGIC · Stage 3 of 3</span>
            <h2 style="margin-top:6px;">Quick Estimate Gauge (${num.estIdx + 1}/${NUMGRID_DATA.estimates.length})</h2>
            <p class="panel-subtitle">Dial in your mental-math estimate.</p>
          </div>
        </div>
        <div class="target-display" style="flex-direction:column;text-align:center;">
          <div style="font-size:1rem;color:#E2E8F0;">${esc(es.label)}</div>
          <div class="target-num" id="est-readout">${es.unit}${Number(num.estVal).toLocaleString()}</div>
        </div>
        <input type="range" class="range-input" id="est-slider" min="${es.min}" max="${es.max}" step="${es.step}" value="${num.estVal}" />
        <div class="row-between">
          <span class="field-hint">${es.unit}${es.min.toLocaleString()}</span>
          <button type="button" class="btn btn-primary" id="est-lock-btn">Lock Estimate →</button>
          <span class="field-hint">${es.unit}${es.max.toLocaleString()}</span>
        </div>
      </div>
    `;
  };

  // 6. CircuitRoute
  let circ = null;
  const initCirc = () => {
    circ = { levelIdx: 0, grid: deepClone(CIRCUIT_LEVELS[0].grid), moves: 0, solvedLevels: 0, mistakeLog: [] };
  };
  const renderCircGame = () => {
    const lvl = CIRCUIT_LEVELS[circ.levelIdx];
    const trace = traceCircuit(circ.grid);
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-info">SPATIAL PUZZLE · ${esc(lvl.name)}</span>
            <h2 style="margin-top:6px;">CircuitRoute</h2>
            <p class="panel-subtitle">Click tiles to rotate 90° clockwise. Energize every yellow relay and reach OUT.</p>
          </div>
          <span class="badge ${trace.solved ? 'badge-good' : 'badge-neutral'}">Relays ${trace.relaysPowered}/${trace.relaysTotal} · ${circ.moves} moves</span>
        </div>
        <div class="circuit-wrap">
          <div class="circuit-board" style="grid-template-columns:repeat(${lvl.cols}, 1fr);">
            ${circ.grid.map((row, r) => row.map((cell, c) => {
              const isPow = trace.powered.has(`${r},${c}`);
              return `<button type="button" class="circuit-cell ${isPow ? 'is-powered' : ''} ${cell.locked ? 'is-locked' : ''}" data-circ-r="${r}" data-circ-c="${c}" ${cell.locked ? 'disabled' : ''}>
                ${renderPipeSvg(cell, isPow)}
              </button>`;
            }).join('')).join('')}
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="circ-reset-btn">Reset Level</button>
            <button type="button" class="btn btn-primary" id="circ-next-btn">
              ${trace.solved
                ? (circ.levelIdx + 1 < CIRCUIT_LEVELS.length ? 'Circuit Live! Next Level →' : 'All Circuits Live! Finish →')
                : 'Skip Level (logged) →'}
            </button>
          </div>
        </div>
      </div>
    `;
  };

  // 7. SignalMatch
  let sig = null;
  const initSig = () => {
    sig = { phase: 'matrix', matrixIdx: 0, matrixCorrect: 0, memIdx: 0, memShowing: false, memPicked: new Set(), memCorrectRounds: 0, mistakeLog: [] };
  };
  const startMemoryFlash = () => {
    sig.memShowing = true;
    sig.memPicked = new Set();
    render();
    const tid = setTimeout(() => { sig.memShowing = false; render(); }, 1500);
    activeTimers.push(tid);
  };
  const renderSigGame = () => {
    if (sig.phase === 'matrix') {
      const m = SIGNALMATCH_DATA.matrices[sig.matrixIdx];
      return `
        <div class="game-board stack-5">
          <div class="game-board-head">
            <div>
              <span class="badge badge-info">PATTERN &amp; MEMORY · Round 1 of 2</span>
              <h2 style="margin-top:6px;">${esc(m.title)} (${sig.matrixIdx + 1}/${SIGNALMATCH_DATA.matrices.length})</h2>
              <p class="panel-subtitle">Choose the tile that completes the bottom-right slot.</p>
            </div>
          </div>
          <div class="raven-grid">
            ${m.cells.map((cell) => cell ? `<div class="raven-cell">${renderCellSvg(cell)}</div>` : `<div class="raven-cell raven-cell--blank">?</div>`).join('')}
          </div>
          <div class="raven-options">
            ${m.options.map((opt) => `<button type="button" class="raven-opt-btn" data-raven-opt="${opt.id}" aria-label="Option ${opt.id}">${renderCellSvg(opt)}</button>`).join('')}
          </div>
        </div>
      `;
    }
    const mr = SIGNALMATCH_DATA.memoryRounds[sig.memIdx];
    const targetSet = new Set(mr.cells);
    return `
      <div class="game-board stack-4" style="text-align:center;">
        <div class="game-board-head" style="text-align:left;">
          <div>
            <span class="badge badge-info">PATTERN &amp; MEMORY · Round 2 of 2</span>
            <h2 style="margin-top:6px;">Grid Flash Memory (${sig.memIdx + 1}/${SIGNALMATCH_DATA.memoryRounds.length})</h2>
            <p class="panel-subtitle">${sig.memShowing ? 'Memorize the glowing tiles…' : `Tap the ${mr.cells.length} tiles that flashed!`}</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="mem-reflashing-btn">Replay Flash</button>
        </div>
        <div class="memory-grid" style="margin:0 auto;">
          ${Array.from({ length: 16 }).map((_, idx) => {
            const isFlash = sig.memShowing && targetSet.has(idx);
            const isPicked = !sig.memShowing && sig.memPicked.has(idx);
            return `<button type="button" class="memory-cell ${isFlash ? 'is-flash' : ''} ${isPicked ? 'is-picked' : ''}" data-mem-cell="${idx}" ${sig.memShowing ? 'disabled' : ''}></button>`;
          }).join('')}
        </div>
        <div class="row-between">
          <span class="field-hint">${sig.memPicked.size} / ${mr.cells.length} selected</span>
          <button type="button" class="btn btn-primary" id="mem-check-btn" ${sig.memShowing || sig.memPicked.size !== mr.cells.length ? 'disabled' : ''}>Check Pattern →</button>
        </div>
      </div>
    `;
  };

  // 8. CipherDesk
  let cip = null;
  const initCip = () => {
    const picked = CIPHERDESK_WORDS[Math.floor(Math.random() * CIPHERDESK_WORDS.length)];
    cip = { target: picked.word, clue: picked.clue, guesses: [], current: '', keyState: {}, mistakeLog: [] };
  };
  const checkCipherGuess = () => {
    if (cip.current.length !== 5) { showToast('Enter a 5-letter word.', 'warn'); return; }
    const word = cip.current.toUpperCase();
    const statuses = evaluateCipherGuess(word, cip.target);
    cip.guesses.push({ word, statuses });
    cip.current = '';
    const rank = { exact: 3, present: 2, absent: 1 };
    for (let i = 0; i < 5; i++) {
      const ch = word[i];
      const st = statuses[i];
      if (!cip.keyState[ch] || rank[st] > rank[cip.keyState[ch]]) cip.keyState[ch] = st;
    }
    if (word === cip.target) {
      const pts = Math.max(62, 100 - (cip.guesses.length - 1) * 7);
      finishPuzzle('cipherdesk', pts, { solved: true, tries: cip.guesses.length, word: cip.target, mistakeLog: cip.mistakeLog }, `Cracked "${cip.target}" in ${cip.guesses.length} ${cip.guesses.length === 1 ? 'try' : 'tries'}!`);
      return;
    }
    const exactN = statuses.filter((s) => s === 'exact').length;
    const presN = statuses.filter((s) => s === 'present').length;
    cip.mistakeLog.push({ stage: `Try ${cip.guesses.length}`, detail: `"${word}" (${exactN} exact, ${presN} present)` });
    if (cip.guesses.length >= 6) {
      finishPuzzle('cipherdesk', 28 + exactN * 8, { solved: false, tries: 6, word: cip.target, mistakeLog: cip.mistakeLog }, `The word was "${cip.target}"`);
      return;
    }
    render();
  };
  const renderCipGame = () => {
    const rows = Array.from({ length: 6 }).map((_, r) => {
      if (r < cip.guesses.length) {
        const g = cip.guesses[r];
        return `<div class="cipher-row">${g.word.split('').map((ch, i) => `<div class="cipher-tile is-${g.statuses[i]}">${ch}</div>`).join('')}</div>`;
      }
      if (r === cip.guesses.length) {
        return `<div class="cipher-row">${Array.from({ length: 5 }).map((_, i) => `<div class="cipher-tile ${cip.current[i] ? 'is-filled' : ''}">${cip.current[i] || ''}</div>`).join('')}</div>`;
      }
      return `<div class="cipher-row">${Array.from({ length: 5 }).map(() => `<div class="cipher-tile"></div>`).join('')}</div>`;
    }).join('');
    const kbRows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-info">DEDUCTION · 6 Attempts</span>
            <h2 style="margin-top:6px;">CipherDesk</h2>
            <p class="panel-subtitle">Clue: <strong>${esc(cip.clue)}</strong></p>
          </div>
          <span class="badge badge-neutral">Try ${Math.min(6, cip.guesses.length + 1)}/6</span>
        </div>
        <div class="cipher-board">${rows}</div>
        <div class="qwerty-wrap">
          ${kbRows.map((row, ri) => `
            <div class="qwerty-row">
              ${ri === 2 ? `<button type="button" class="qwerty-key qwerty-key--wide" data-cip-key="ENTER">ENTER</button>` : ''}
              ${row.split('').map((k) => `<button type="button" class="qwerty-key ${cip.keyState[k] ? `is-${cip.keyState[k]}` : ''}" data-cip-key="${k}">${k}</button>`).join('')}
              ${ri === 2 ? `<button type="button" class="qwerty-key qwerty-key--wide" data-cip-key="BACK">⌫</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  };

  // 9. TriageRush
  let rush = null;
  const RUSH_LABELS = { 1: 'Firefight Now', 2: 'Queue Next', 3: 'Delegate', 4: 'Defer / Drop' };
  const initRush = () => {
    rush = { started: false, idx: 0, correct: 0, streak: 0, timeLeft: 45, mistakeLog: [] };
  };
  const startRushClock = () => {
    rush.started = true;
    const iv = setInterval(() => {
      rush.timeLeft = Math.max(0, rush.timeLeft - 1);
      const clock = container.querySelector('#rush-time-num');
      const bar = container.querySelector('#rush-timer-strip');
      if (clock) clock.textContent = `${rush.timeLeft}s`;
      if (bar) bar.style.width = `${(rush.timeLeft / 45) * 100}%`;
      if (rush.timeLeft === 0) {
        const remaining = TRIAGERUSH_CARDS.length - rush.idx;
        if (remaining > 0) rush.mistakeLog.push({ stage: 'Clock', detail: `${remaining} card(s) left unsorted when 45s ended` });
        const score = Math.round((rush.correct / TRIAGERUSH_CARDS.length) * 100);
        finishPuzzle('triagerush', score, { correct: rush.correct, total: TRIAGERUSH_CARDS.length, mistakeLog: rush.mistakeLog }, `Time! Sorted ${rush.correct}/${TRIAGERUSH_CARDS.length} accurately`);
      }
    }, 1000);
    activeTimers.push(iv);
    render();
  };
  const handleRushPick = (choice) => {
    if (!rush.started) return;
    const card = TRIAGERUSH_CARDS[rush.idx];
    if (!card) return;
    if (choice === card.correct) {
      rush.correct++;
      rush.streak++;
    } else {
      rush.streak = 0;
      rush.mistakeLog.push({
        stage: `Card ${rush.idx + 1}`,
        detail: `"${card.text}" — picked ${RUSH_LABELS[choice]}, best was ${RUSH_LABELS[card.correct]}`,
      });
    }
    rush.idx++;
    if (rush.idx >= TRIAGERUSH_CARDS.length) {
      const score = Math.round((rush.correct / TRIAGERUSH_CARDS.length) * 100);
      finishPuzzle('triagerush', score, { correct: rush.correct, total: TRIAGERUSH_CARDS.length, mistakeLog: rush.mistakeLog }, `Sorted ${rush.correct}/${TRIAGERUSH_CARDS.length} cards!`);
      return;
    }
    render();
  };
  const renderRushGame = () => {
    if (!rush.started) {
      return `
        <div class="game-board stack-4" style="text-align:center;padding:42px 24px;">
          <span class="badge badge-info" style="margin:0 auto;">SPEED ARCADE · 45 SECONDS</span>
          <h2>TriageRush</h2>
          <p style="max-width:460px;margin:0 auto;">10 incoming pings. Hit <strong>1</strong> Firefight, <strong>2</strong> Queue Next, <strong>3</strong> Delegate, or <strong>4</strong> Defer. Misses are logged at the end.</p>
          <div><button type="button" class="btn btn-primary btn-lg" id="rush-start-btn">Start 45s Conveyor →</button></div>
        </div>
      `;
    }
    const card = TRIAGERUSH_CARDS[rush.idx];
    return `
      <div class="game-board stack-4">
        <div class="game-board-head">
          <div>
            <span class="badge badge-info">Card ${rush.idx + 1} of ${TRIAGERUSH_CARDS.length}</span>
            <h2 style="margin-top:6px;">TriageRush</h2>
          </div>
          <div class="row-wrap">
            <span class="badge badge-good">Streak ${rush.streak}</span>
            <span class="badge badge-warn mono" id="rush-time-num">${rush.timeLeft}s</span>
          </div>
        </div>
        <div class="rush-bay">
          <div class="rush-timer-strip" id="rush-timer-strip" style="width:${(rush.timeLeft / 45) * 100}%;"></div>
          <span class="badge badge-neutral" style="background:rgba(255,255,255,0.14);color:#FCD34D;">${esc(card.sender)}</span>
          <h3 style="color:#FFFFFF;font-size:1.3rem;max-width:520px;">${esc(card.text)}</h3>
        </div>
        <div class="rush-actions">
          <button type="button" class="rush-btn" data-rush-pick="1"><kbd>1</kbd><span style="color:#B91C1C;">Firefight Now</span></button>
          <button type="button" class="rush-btn" data-rush-pick="2"><kbd>2</kbd><span style="color:#1D4ED8;">Queue Next</span></button>
          <button type="button" class="rush-btn" data-rush-pick="3"><kbd>3</kbd><span style="color:#0D6E5C;">Delegate</span></button>
          <button type="button" class="rush-btn" data-rush-pick="4"><kbd>4</kbd><span style="color:#64748B;">Defer / Drop</span></button>
        </div>
      </div>
    `;
  };

  /* ---------------- ANALYTICS VIEW ---------------- */
  const renderAnalytics = (profile) => {
    const careerList = profile.careers[activeCareerTab] || [];
    const enjoyBars = profile.dimensions.map((d) => ({ label: d.shortLabel, value: d.enjoyment, color: '#0F5C47' }));
    const aptBars = profile.dimensions.map((d) => ({ label: d.shortLabel, value: d.aptitude, color: '#1849C6' }));

    return `
      <div class="page-shell stack-6">
        <div class="row-between" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="analytics-back-hub-btn">← Back to Arcade Hub</button>
          <div class="row-wrap">
            <button type="button" class="btn btn-soft btn-sm" id="analytics-sample-btn">Load Balanced Sample</button>
            <button type="button" class="btn btn-secondary btn-sm" id="export-seeker-json-btn">Export Profile JSON</button>
          </div>
        </div>

        <section class="archetype-hero">
          <div>
            <span class="badge" style="background:rgba(52,211,153,0.2);color:#6EE7B7;">Unlocked Work Archetype</span>
            <h2>${esc(profile.archetype.title)}</h2>
            <p>${esc(profile.archetype.tagline)}</p>
          </div>
          <div class="kpi-cell" style="background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.16);min-width:185px;">
            <div class="kpi-label" style="color:#94A3B8;">Games Completed</div>
            <div class="kpi-value" style="color:#FFFFFF;">${profile.gamesPlayed} / 9</div>
            <div class="kpi-note" style="color:#CBD5E1;">${profile.discoveryPlayed}/4 enjoy · ${profile.puzzlesPlayed}/5 puzzles</div>
          </div>
        </section>

        ${profile.discoveryInsights.length
          ? `<section class="panel stack-3">
              <h3>What Your Instincts Revealed (Open-Ended Track)</h3>
              <div class="grid-2">
                ${profile.discoveryInsights.map((d) => `
                  <div class="panel-recessed">
                    <div class="field-label" style="color:var(--seeker-accent);">${esc(d.title)}</div>
                    <p style="font-size:0.86rem;margin-top:4px;">${esc(d.insight)}</p>
                  </div>
                `).join('')}
              </div>
            </section>`
          : ''}

        <div class="grid-2">
          <section class="panel">
            <div class="panel-header">
              <div>
                <h3>Enjoyment vs. Aptitude Map</h3>
                <p class="panel-subtitle">Aptitude puzzles (X) vs. open-ended discovery enjoyment (Y).</p>
              </div>
            </div>
            ${renderQuadrantChart(profile.dimensions)}
            <div class="quadrant-legend">
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#16654E;"></span><strong>Thrive:</strong> High Enjoy + High Aptitude</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#1D4ED8;"></span><strong>Develop Into:</strong> High Enjoy + Growth Gap</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#B45309;"></span><strong>Burnout Risk:</strong> High Aptitude + Low Enjoy</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#64748B;"></span><strong>Delegate:</strong> Lower on both</div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-header">
              <div>
                <h3>6-Dimension Balance</h3>
                <p class="panel-subtitle">Solid green = Enjoyment &nbsp;·&nbsp; Dashed blue = Puzzle Aptitude</p>
              </div>
            </div>
            ${renderRadarChart(profile.dimensions)}
            <div class="grid-2" style="gap:14px;margin-top:10px;">
              <div>
                <div class="field-label" style="margin-bottom:6px;color:#0F5C47;">Enjoyment</div>
                ${renderHorizontalBars(enjoyBars)}
              </div>
              <div>
                <div class="field-label" style="margin-bottom:6px;color:#1849C6;">Aptitude</div>
                ${renderHorizontalBars(aptBars)}
              </div>
            </div>
          </section>
        </div>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Career Path Recommendations</h3>
              <p class="panel-subtitle">12 roles mapped across your open-ended enjoyment signals and scored puzzle results.</p>
            </div>
          </div>
          <div class="subtabs">
            <button type="button" class="subtab ${activeCareerTab === 'bestFit' ? 'is-active' : ''}" data-career-tab="bestFit">
              Enjoy &amp; Excel <span class="subtab-count">${profile.careers.bestFit.length}</span>
            </button>
            <button type="button" class="subtab ${activeCareerTab === 'developInto' ? 'is-active' : ''}" data-career-tab="developInto">
              Could Develop Into <span class="subtab-count">${profile.careers.developInto.length}</span>
            </button>
            <button type="button" class="subtab ${activeCareerTab === 'capableButDraining' ? 'is-active' : ''}" data-career-tab="capableButDraining">
              Capable But Draining <span class="subtab-count">${profile.careers.capableButDraining.length}</span>
            </button>
          </div>
          ${careerList.length
            ? `<div class="grid-2">
                ${careerList.map((c) => `
                  <article class="career-card">
                    <div class="row-between">
                      <div><span class="badge badge-accent">${esc(c.track)}</span><h4 style="margin-top:6px;">${esc(c.title)}</h4></div>
                      <span class="badge ${c.overallFit >= 72 ? 'badge-good' : 'badge-warn'} mono">${c.overallFit}%</span>
                    </div>
                    <p style="font-size:0.86rem;">${esc(c.summary)}</p>
                    ${c.gaps.length
                      ? `<div class="panel-recessed" style="padding:10px 12px;">
                          <div style="font-size:0.7rem;font-weight:700;color:var(--admin-accent);text-transform:uppercase;letter-spacing:0.05em;">Bridge to unlock</div>
                          ${c.gaps.map((g) => `<div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:3px;"><strong>${esc(g.label)} (${g.aptitude}):</strong> ${esc(g.tip)}</div>`).join('')}
                        </div>`
                      : ''}
                    <div class="career-scores">
                      <div class="career-score-mini">Enjoyment<strong>${c.enjoyFit}%</strong></div>
                      <div class="career-score-mini">Aptitude<strong>${c.aptFit}%</strong></div>
                      <div class="career-score-mini">Overall<strong>${c.overallFit}%</strong></div>
                    </div>
                  </article>
                `).join('')}
              </div>`
            : `<div class="empty-state"><h3>No roles in this bucket yet</h3><p>Explore more discovery games and puzzles to sharpen the contrast.</p></div>`}
        </section>

        ${profile.totalMistakes > 0
          ? `<section class="panel stack-3">
              <div class="row-between">
                <div>
                  <h3>Logged Puzzle Attempts &amp; Misses</h3>
                  <p class="panel-subtitle">Tracked privately across scored puzzles so you can review growth areas.</p>
                </div>
                <span class="badge badge-warn">${profile.totalMistakes} logged</span>
              </div>
              <div class="grid-2">
                ${profile.mistakeLogs.map((ml) => {
                  const meta = GAME_CATALOG.find((g) => g.id === ml.gameId);
                  return `<div class="panel-recessed">
                    <div class="field-label">${esc(meta?.title || ml.gameId)} (${ml.count})</div>
                    <ul style="margin:6px 0 0;padding-left:18px;font-size:0.82rem;color:var(--ink-secondary);">
                      ${ml.entries.map((e) => `<li><strong>${esc(e.stage)}:</strong> ${esc(e.detail)}</li>`).join('')}
                    </ul>
                  </div>`;
                }).join('')}
              </div>
            </section>`
          : ''}

        <div class="roadmap-note">
          <div>
            <strong>Employer Sharing (v3 Roadmap)</strong>
            <p style="font-size:0.84rem;margin-top:3px;">Your Job Seeker results stay private today. Future v3 releases will let you selectively share verified RoleBench badges with hiring teams.</p>
          </div>
          <a href="#/admin" class="btn btn-secondary btn-sm">Open Employer Studio →</a>
        </div>
      </div>
    `;
  };

  const launchGame = (gameId) => {
    clearSideEffects();
    activeGameId = gameId;
    pendingOutcome = null;
    viewMode = 'game';
    if (gameId === 'lexilink') initLex();
    if (gameId === 'studiodesk') initDesk();
    if (gameId === 'projectpitch') initPitch();
    if (gameId === 'sparkdeck') initSpark();
    if (gameId === 'numgrid') initNum();
    if (gameId === 'circuitroute') initCirc();
    if (gameId === 'signalmatch') initSig();
    if (gameId === 'cipherdesk') initCip();
    if (gameId === 'triagerush') initRush();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const render = () => {
    const profile = evaluateSeekerProfile(state);

    if (viewMode === 'hub') {
      container.innerHTML = renderHub(profile);
    } else if (viewMode === 'analytics') {
      container.innerHTML = renderAnalytics(profile);
    } else {
      let bodyHtml = '';
      if (pendingOutcome) bodyHtml = renderOutcomeCard();
      else if (activeGameId === 'lexilink') bodyHtml = renderLexGame();
      else if (activeGameId === 'studiodesk') bodyHtml = renderDeskGame();
      else if (activeGameId === 'projectpitch') bodyHtml = renderPitchGame();
      else if (activeGameId === 'sparkdeck') bodyHtml = renderSparkGame();
      else if (activeGameId === 'numgrid') bodyHtml = renderNumGame();
      else if (activeGameId === 'circuitroute') bodyHtml = renderCircGame();
      else if (activeGameId === 'signalmatch') bodyHtml = renderSigGame();
      else if (activeGameId === 'cipherdesk') bodyHtml = renderCipGame();
      else if (activeGameId === 'triagerush') bodyHtml = renderRushGame();

      container.innerHTML = `
        <div class="game-stage-shell">
          <div class="game-stage-bar">
            <button type="button" class="btn btn-secondary btn-sm" id="stage-back-btn">← All Games</button>
            <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">${profile.gamesPlayed}/9 completed</span>
          </div>
          ${bodyHtml}
        </div>
      `;
    }

    bindEvents(profile);
  };

  const bindEvents = (profile) => {
    if (keyListener) { window.removeEventListener('keydown', keyListener); keyListener = null; }
    if (viewMode === 'game' && !pendingOutcome && activeGameId === 'cipherdesk') {
      keyListener = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Enter') { e.preventDefault(); checkCipherGuess(); }
        else if (e.key === 'Backspace') { cip.current = cip.current.slice(0, -1); render(); }
        else if (/^[a-zA-Z]$/.test(e.key) && cip.current.length < 5) { cip.current += e.key.toUpperCase(); render(); }
      };
      window.addEventListener('keydown', keyListener);
    } else if (viewMode === 'game' && !pendingOutcome && activeGameId === 'triagerush' && rush?.started) {
      keyListener = (e) => { if (['1', '2', '3', '4'].includes(e.key)) handleRushPick(Number(e.key)); };
      window.addEventListener('keydown', keyListener);
    } else if (viewMode === 'game' && !pendingOutcome && activeGameId === 'sparkdeck') {
      keyListener = (e) => {
        if (e.key === '1') handleSparkRate('drain');
        if (e.key === '2') handleSparkRate('neutral');
        if (e.key === '3') handleSparkRate('energize');
      };
      window.addEventListener('keydown', keyListener);
    }

    // Hub
    container.querySelectorAll('[data-play-game]').forEach((btn) => btn.addEventListener('click', () => launchGame(btn.dataset.playGame)));
    container.querySelector('#hub-analytics-btn')?.addEventListener('click', () => { clearSideEffects(); viewMode = 'analytics'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    container.querySelector('#hub-sample-btn')?.addEventListener('click', () => { clearSideEffects(); state = deepClone(SAMPLE_SEEKER_ANSWERS); persist(); viewMode = 'analytics'; render(); showToast('Loaded 9-game sample profile.', 'good'); });
    container.querySelector('#hub-reset-btn')?.addEventListener('click', () => { clearSideEffects(); state = resetSeekerState(); viewMode = 'hub'; render(); showToast('Arcade progress reset.'); });
    container.querySelectorAll('[data-vibe-id]').forEach((btn) => btn.addEventListener('click', () => { state.vibes[btn.dataset.vibeId] = btn.dataset.vibeVal; persist(); render(); }));

    // Outcome / back
    container.querySelector('#stage-back-btn')?.addEventListener('click', () => { clearSideEffects(); pendingOutcome = null; viewMode = 'hub'; render(); });
    container.querySelectorAll('[data-pulse-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!pendingOutcome) return;
        state.games[pendingOutcome.gameId].enjoy = Number(btn.dataset.pulseRate);
        persist();
        showToast(`Saved flow rating: ${btn.dataset.pulseRate}/5`, 'good', 1600);
        render();
      });
    });
    container.querySelector('#pulse-to-analytics-btn')?.addEventListener('click', () => { pendingOutcome = null; viewMode = 'analytics'; render(); });
    container.querySelector('#pulse-to-hub-btn')?.addEventListener('click', () => { pendingOutcome = null; viewMode = 'hub'; render(); });

    // LexiLink (open-ended)
    container.querySelectorAll('[data-lex-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = btn.dataset.lexWord;
        if (lex.selected.includes(w)) lex.selected = lex.selected.filter((x) => x !== w);
        else if (lex.selected.length < 4) lex.selected.push(w);
        render();
      });
    });
    container.querySelectorAll('[data-lex-lens]').forEach((btn) => btn.addEventListener('click', () => { lex.lens = btn.dataset.lexLens; render(); }));
    container.querySelector('#lex-clear-btn')?.addEventListener('click', () => { lex.selected = []; render(); });
    container.querySelector('#lex-lock-btn')?.addEventListener('click', () => {
      if (lex.selected.length !== 4) return;
      lex.groups.push({ words: [...lex.selected], lens: lex.lens });
      lex.selected = [];
      showToast(`Group ${lex.groups.length} saved!`, 'good', 1200);
      if (lex.groups.length >= 3) {
        const ev = evaluateLexiLinkGroups(lex.groups);
        finishDiscovery('lexilink', { groups: lex.groups }, ev, ev.style);
        return;
      }
      render();
    });

    // StudioDesk (open-ended)
    container.querySelectorAll('[data-desk-add]').forEach((btn) => {
      btn.addEventListener('click', () => { if (desk.blocks.length < 8) { desk.blocks.push(btn.dataset.deskAdd); render(); } });
    });
    container.querySelectorAll('[data-desk-unslot]').forEach((btn) => {
      btn.addEventListener('click', () => { desk.blocks.splice(Number(btn.dataset.deskUnslot), 1); render(); });
    });
    container.querySelector('#desk-clear-btn')?.addEventListener('click', () => { desk.blocks = []; render(); });
    container.querySelector('#desk-save-btn')?.addEventListener('click', () => {
      const ev = evaluateStudioWeek(desk.blocks);
      finishDiscovery('studiodesk', { blocks: desk.blocks }, ev, 'Ideal workweek saved!');
    });

    // ProjectPitch (open-ended)
    container.querySelectorAll('[data-pitch-seat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rnd = PROJECTPITCH_ROUNDS[pitch.roundIdx];
        const list = pitch.picks[rnd.id] || [];
        const sid = btn.dataset.pitchSeat;
        if (list.includes(sid)) pitch.picks[rnd.id] = list.filter((x) => x !== sid);
        else if (list.length < 2) pitch.picks[rnd.id] = [...list, sid];
        render();
      });
    });
    container.querySelector('#pitch-next-btn')?.addEventListener('click', () => {
      if (pitch.roundIdx + 1 < PROJECTPITCH_ROUNDS.length) { pitch.roundIdx++; render(); }
      else {
        const ev = evaluateProjectSeats(pitch.picks);
        finishDiscovery('projectpitch', { picks: pitch.picks }, ev, 'Team seat profile captured!');
      }
    });

    // SparkDeck (open-ended)
    container.querySelectorAll('[data-spark-rate]').forEach((btn) => btn.addEventListener('click', () => handleSparkRate(btn.dataset.sparkRate)));

    // NumGrid (mistakes logged)
    container.querySelectorAll('[data-num-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.numTile);
        if (num.exprTokens.length % 2 === 1) { showToast('Pick an operator next.', 'warn', 1200); return; }
        num.usedTiles.add(idx);
        num.exprTokens.push({ label: btn.dataset.numVal, val: Number(btn.dataset.numVal), tileIdx: idx });
        render();
      });
    });
    container.querySelectorAll('[data-num-op]').forEach((btn) => {
      btn.addEventListener('click', () => { if (num.exprTokens.length % 2 === 0) return; num.exprTokens.push({ label: btn.dataset.numOp, val: btn.dataset.numOp }); render(); });
    });
    container.querySelector('#num-back-btn')?.addEventListener('click', () => { const pop = num.exprTokens.pop(); if (pop?.tileIdx !== undefined) num.usedTiles.delete(pop.tileIdx); render(); });
    container.querySelector('#num-clear-btn')?.addEventListener('click', () => { num.exprTokens = []; num.usedTiles = new Set(); render(); });
    const advanceTarget = (solved) => {
      const t = NUMGRID_DATA.targets[num.targetIdx];
      if (solved) num.targetsSolved++;
      else num.mistakeLog.push({ stage: `Target ${t.target}`, detail: 'Skipped target equation' });
      if (num.targetIdx + 1 < NUMGRID_DATA.targets.length) { num.targetIdx++; num.exprTokens = []; num.usedTiles = new Set(); }
      else num.phase = 'seq';
      render();
    };
    container.querySelector('#num-lock-target-btn')?.addEventListener('click', () => advanceTarget(true));
    container.querySelector('#num-skip-target-btn')?.addEventListener('click', () => advanceTarget(false));
    container.querySelectorAll('[data-seq-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sq = NUMGRID_DATA.sequences[num.seqIdx];
        const picked = Number(btn.dataset.seqPick);
        if (picked === sq.answer) { num.seqSolved++; showToast('Exact match!', 'good', 1200); }
        else {
          num.mistakeLog.push({ stage: `Sequence ${num.seqIdx + 1}`, detail: `Picked ${picked} instead of ${sq.answer}` });
          showToast(`Logged miss (answer: ${sq.answer})`, 'warn', 1400);
        }
        if (num.seqIdx + 1 < NUMGRID_DATA.sequences.length) num.seqIdx++;
        else { num.phase = 'est'; num.estVal = NUMGRID_DATA.estimates[0].defaultVal; }
        render();
      });
    });
    container.querySelector('#est-slider')?.addEventListener('input', (e) => {
      const es = NUMGRID_DATA.estimates[num.estIdx];
      num.estVal = Number(e.target.value);
      const ro = container.querySelector('#est-readout');
      if (ro) ro.textContent = `${es.unit}${num.estVal.toLocaleString()}`;
    });
    container.querySelector('#est-lock-btn')?.addEventListener('click', () => {
      const es = NUMGRID_DATA.estimates[num.estIdx];
      const errPct = Math.abs(num.estVal - es.answer) / Math.max(1, es.answer);
      const pts = errPct <= 0.08 ? 100 : errPct <= 0.22 ? 75 : errPct <= 0.4 ? 50 : 25;
      num.estScoreSum += pts;
      if (errPct > 0.08) {
        num.mistakeLog.push({ stage: `Estimate ${num.estIdx + 1}`, detail: `Dialed ${es.unit}${num.estVal.toLocaleString()} vs ${es.unit}${es.answer.toLocaleString()} (${Math.round(errPct * 100)}% off)` });
      }
      if (num.estIdx + 1 < NUMGRID_DATA.estimates.length) { num.estIdx++; num.estVal = NUMGRID_DATA.estimates[num.estIdx].defaultVal; render(); }
      else {
        const tPts = (num.targetsSolved / NUMGRID_DATA.targets.length) * 40;
        const sPts = (num.seqSolved / NUMGRID_DATA.sequences.length) * 35;
        const ePts = (num.estScoreSum / (NUMGRID_DATA.estimates.length * 100)) * 25;
        finishPuzzle('numgrid', tPts + sPts + ePts, { targetsSolved: num.targetsSolved, seqSolved: num.seqSolved, mistakeLog: num.mistakeLog }, `${num.targetsSolved}/2 targets · ${num.seqSolved}/3 sequences`);
      }
    });

    // CircuitRoute (mistakes logged)
    container.querySelectorAll('[data-circ-r]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cell = circ.grid[Number(btn.dataset.circR)][Number(btn.dataset.circC)];
        if (!cell.locked) { cell.rot = (cell.rot + 90) % 360; circ.moves++; render(); }
      });
    });
    container.querySelector('#circ-reset-btn')?.addEventListener('click', () => {
      circ.mistakeLog.push({ stage: CIRCUIT_LEVELS[circ.levelIdx].name, detail: 'Reset level board' });
      circ.grid = deepClone(CIRCUIT_LEVELS[circ.levelIdx].grid);
      render();
    });
    container.querySelector('#circ-next-btn')?.addEventListener('click', () => {
      const tr = traceCircuit(circ.grid);
      if (tr.solved) circ.solvedLevels++;
      else circ.mistakeLog.push({ stage: CIRCUIT_LEVELS[circ.levelIdx].name, detail: `Skipped unsolved (relays ${tr.relaysPowered}/${tr.relaysTotal})` });
      if (circ.levelIdx + 1 < CIRCUIT_LEVELS.length) {
        circ.levelIdx++;
        circ.grid = deepClone(CIRCUIT_LEVELS[circ.levelIdx].grid);
        render();
      } else {
        const score = circ.solvedLevels === 2 ? Math.max(78, 100 - Math.max(0, circ.moves - 14) * 2) : circ.solvedLevels === 1 ? 60 : 25;
        finishPuzzle('circuitroute', score, { solvedLevels: circ.solvedLevels, moves: circ.moves, mistakeLog: circ.mistakeLog }, `Completed ${circ.solvedLevels}/2 live circuits`);
      }
    });

    // SignalMatch (mistakes logged)
    container.querySelectorAll('[data-raven-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = SIGNALMATCH_DATA.matrices[sig.matrixIdx];
        if (btn.dataset.ravenOpt === m.answer) sig.matrixCorrect++;
        else sig.mistakeLog.push({ stage: m.title, detail: `Picked option ${btn.dataset.ravenOpt.toUpperCase()} instead of ${m.answer.toUpperCase()}` });
        if (sig.matrixIdx + 1 < SIGNALMATCH_DATA.matrices.length) { sig.matrixIdx++; render(); }
        else { sig.phase = 'memory'; startMemoryFlash(); }
      });
    });
    container.querySelector('#mem-reflashing-btn')?.addEventListener('click', () => {
      sig.mistakeLog.push({ stage: `Memory ${sig.memIdx + 1}`, detail: 'Replayed flash pattern' });
      startMemoryFlash();
    });
    container.querySelectorAll('[data-mem-cell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.memCell);
        if (sig.memPicked.has(idx)) sig.memPicked.delete(idx);
        else sig.memPicked.add(idx);
        render();
      });
    });
    container.querySelector('#mem-check-btn')?.addEventListener('click', () => {
      const mr = SIGNALMATCH_DATA.memoryRounds[sig.memIdx];
      const targetSet = new Set(mr.cells);
      const exact = mr.cells.every((i) => sig.memPicked.has(i));
      const hits = [...sig.memPicked].filter((i) => targetSet.has(i)).length;
      if (exact) { sig.memCorrectRounds++; showToast('Exact memory recall!', 'good', 1200); }
      else {
        sig.mistakeLog.push({ stage: `Memory Round ${sig.memIdx + 1}`, detail: `Matched ${hits}/${mr.cells.length} flashing tiles` });
        showToast(`${hits}/${mr.cells.length} tiles matched.`, 'warn', 1400);
      }
      if (sig.memIdx + 1 < SIGNALMATCH_DATA.memoryRounds.length) { sig.memIdx++; startMemoryFlash(); }
      else {
        const mScore = (sig.matrixCorrect / SIGNALMATCH_DATA.matrices.length) * 55;
        const memScore = (sig.memCorrectRounds / SIGNALMATCH_DATA.memoryRounds.length) * 45;
        finishPuzzle('signalmatch', mScore + memScore, { matrices: sig.matrixCorrect, memory: sig.memCorrectRounds, mistakeLog: sig.mistakeLog }, `${sig.matrixCorrect}/3 matrices · ${sig.memCorrectRounds}/3 memory grids`);
      }
    });

    // CipherDesk
    container.querySelectorAll('[data-cip-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.cipKey;
        if (k === 'ENTER') checkCipherGuess();
        else if (k === 'BACK') { cip.current = cip.current.slice(0, -1); render(); }
        else if (cip.current.length < 5) { cip.current += k; render(); }
      });
    });

    // TriageRush
    container.querySelector('#rush-start-btn')?.addEventListener('click', () => startRushClock());
    container.querySelectorAll('[data-rush-pick]').forEach((btn) => btn.addEventListener('click', () => handleRushPick(Number(btn.dataset.rushPick))));

    // Analytics
    container.querySelector('#analytics-back-hub-btn')?.addEventListener('click', () => { viewMode = 'hub'; render(); });
    container.querySelector('#analytics-sample-btn')?.addEventListener('click', () => { state = deepClone(SAMPLE_SEEKER_ANSWERS); persist(); render(); showToast('Loaded 9-game sample analytics.', 'good'); });
    container.querySelectorAll('[data-career-tab]').forEach((btn) => btn.addEventListener('click', () => { activeCareerTab = btn.dataset.careerTab; render(); }));
    container.querySelector('#export-seeker-json-btn')?.addEventListener('click', () => {
      downloadJson('rolebench-seeker-arcade.json', { exportedAt: new Date().toISOString(), profile });
      showToast('Exported career discovery profile.', 'good');
    });
  };

  render();
  return clearSideEffects;
}
