/**
 * Job Seeker Game Hub Solvers, Open-Ended Discovery Evaluators & Career Engine
 * Exports pure, unit-testable functions:
 *  - evaluateArithmeticTokens(tokens) — safe parser (no eval)
 *  - traceCircuit(grid) — graph BFS power flow solver
 *  - evaluateCipherGuess(guess, target) — duplicate-safe Wordle evaluator
 *  - evaluateLexiLinkGroups(groups) — open-ended word-affinity evaluator
 *  - evaluateStudioWeek(selectedIds) — ideal 8-block workweek evaluator
 *  - evaluateProjectSeats(picksByRound) — team seat affinity evaluator
 *  - evaluateSparkDeck(ratingsByCardId) — energy bin sorter evaluator
 *  - classifyQuadrant(enjoyment, aptitude)
 *  - evaluateSeekerProfile(state)
 */

import {
  DIMENSIONS,
  CAREER_PROFILES,
  WORK_ARCHETYPES,
} from '../data/seekerData.js';
import {
  WORK_VIBES,
  LEXILINK_DATA,
  STUDIODESK_BLOCKS,
  PROJECTPITCH_ROUNDS,
  SPARKDECK_CARDS,
} from '../data/seekerGames.js';

function avg(arr, fallback = 50) {
  if (!arr || !arr.length) return fallback;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function topDimsFromScores(scoreMap, count = 2) {
  return Object.entries(scoreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([id, score]) => {
      const meta = DIMENSIONS.find((d) => d.id === id);
      return { id, label: meta?.shortLabel || id, score };
    });
}

export function classifyQuadrant(enjoyment, aptitude) {
  const highEnjoy = enjoyment >= 60;
  const highApt = aptitude >= 60;
  if (highEnjoy && highApt) return { key: 'thrive', label: 'Thrive / Sweet Spot' };
  if (highEnjoy && !highApt) return { key: 'develop', label: 'Develop Into' };
  if (!highEnjoy && highApt) return { key: 'burnout', label: 'Burnout Risk' };
  return { key: 'avoid', label: 'Delegate / Avoid' };
}

/**
 * Safe deterministic arithmetic evaluator with standard operator precedence.
 */
export function evaluateArithmeticTokens(tokens = []) {
  if (!Array.isArray(tokens) || tokens.length === 0 || tokens.length % 2 === 0) {
    return null;
  }
  const normalized = tokens.map((tok, i) => {
    if (i % 2 === 0) {
      const n = Number(tok);
      return Number.isFinite(n) ? n : NaN;
    }
    const s = String(tok);
    if (s === '×' || s === '*') return '*';
    if (s === '÷' || s === '/') return '/';
    if (s === '−' || s === '-') return '-';
    if (s === '+') return '+';
    return '';
  });

  if (normalized.some((t, i) => (i % 2 === 0 ? Number.isNaN(t) : t === ''))) {
    return null;
  }

  const addSub = [normalized[0]];
  for (let i = 1; i < normalized.length; i += 2) {
    const op = normalized[i];
    const rhs = normalized[i + 1];
    if (op === '*' || op === '/') {
      const lhs = addSub.pop();
      if (op === '/' && rhs === 0) return null;
      addSub.push(op === '*' ? lhs * rhs : lhs / rhs);
    } else {
      addSub.push(op, rhs);
    }
  }

  let result = addSub[0];
  for (let i = 1; i < addSub.length; i += 2) {
    const op = addSub[i];
    const rhs = addSub[i + 1];
    result = op === '+' ? result + rhs : result - rhs;
  }
  return Number.isFinite(result) ? Number(result.toFixed(4)) : null;
}

const BASE_PORTS = {
  source: ['E'],
  target: ['W'],
  straight: ['E', 'W'],
  corner: ['N', 'E'],
  tee: ['N', 'E', 'S'],
  relay: ['E', 'W'],
  block: [],
};

const DIRS = ['N', 'E', 'S', 'W'];
const DELTA = {
  N: [-1, 0, 'S'],
  E: [0, 1, 'W'],
  S: [1, 0, 'N'],
  W: [0, -1, 'E'],
};

export function getCellPorts(cell) {
  if (!cell || cell.type === 'block') return [];
  const base = BASE_PORTS[cell.type] || [];
  const steps = Math.round(((cell.rot || 0) % 360) / 90) % 4;
  return base.map((d) => {
    const idx = DIRS.indexOf(d);
    return DIRS[(idx + steps + 4) % 4];
  });
}

export function traceCircuit(grid = []) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  let source = null;
  const targets = [];
  const relays = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c];
      if (!cell) continue;
      if (cell.type === 'source') source = [r, c];
      if (cell.type === 'target') targets.push(`${r},${c}`);
      if (cell.type === 'relay') relays.push(`${r},${c}`);
    }
  }

  const powered = new Set();
  if (!source) return { powered, solved: false, relaysPowered: 0, relaysTotal: relays.length, targetPowered: false };

  const queue = [source];
  powered.add(`${source[0]},${source[1]}`);

  while (queue.length) {
    const [r, c] = queue.shift();
    const curPorts = getCellPorts(grid[r][c]);
    for (const dir of curPorts) {
      const [dr, dc, opp] = DELTA[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const key = `${nr},${nc}`;
      if (powered.has(key)) continue;
      const nextPorts = getCellPorts(grid[nr][nc]);
      if (nextPorts.includes(opp)) {
        powered.add(key);
        queue.push([nr, nc]);
      }
    }
  }

  const relaysPowered = relays.filter((k) => powered.has(k)).length;
  const targetPowered = targets.length > 0 && targets.every((k) => powered.has(k));
  const solved = targetPowered && relaysPowered === relays.length;

  return { powered, solved, relaysPowered, relaysTotal: relays.length, targetPowered };
}

export function evaluateCipherGuess(guess = '', target = '') {
  const g = String(guess).toUpperCase().split('');
  const t = String(target).toUpperCase().split('');
  const status = new Array(t.length).fill('absent');
  const remaining = {};

  for (let i = 0; i < t.length; i++) {
    if (g[i] === t[i]) status[i] = 'exact';
    else remaining[t[i]] = (remaining[t[i]] || 0) + 1;
  }
  for (let i = 0; i < t.length; i++) {
    if (status[i] === 'exact') continue;
    const ch = g[i];
    if (remaining[ch] > 0) {
      status[i] = 'present';
      remaining[ch]--;
    }
  }
  return status;
}

/* ---------------- OPEN-ENDED DISCOVERY EVALUATORS (NO RIGHT ANSWERS) ---------------- */

/**
 * Evaluate LexiLink user-defined word groups.
 * Salience weight: Group 1 (formed first) = 1.35x, Group 2 = 1.0x, Group 3 = 0.72x.
 * Also detects cross-domain bridging vs domain-structured clustering style.
 */
export function evaluateLexiLinkGroups(groups = []) {
  const totals = {};
  for (const d of DIMENSIONS) totals[d.id] = 0;
  const wordMap = Object.fromEntries(LEXILINK_DATA.words.map((w) => [w.word, w]));
  const lensMap = Object.fromEntries(LEXILINK_DATA.lensTags.map((l) => [l.id, l]));
  const salience = [1.35, 1.0, 0.72];

  let totalDomainVariety = 0;
  let validGroups = 0;

  groups.forEach((grp, idx) => {
    if (!grp || !Array.isArray(grp.words) || !grp.words.length) return;
    validGroups++;
    const mult = salience[idx] ?? 0.7;
    const domains = new Set();
    for (const wName of grp.words) {
      const meta = wordMap[wName];
      if (!meta) continue;
      domains.add(meta.domain);
      for (const [dimId, wt] of Object.entries(meta.dims)) {
        totals[dimId] += wt * mult;
      }
    }
    const lens = lensMap[grp.lens];
    if (lens) {
      for (const [dimId, boost] of Object.entries(lens.dims)) {
        totals[dimId] += boost * 2.2 * mult;
      }
    }
    totalDomainVariety += domains.size;
  });

  const maxVal = Math.max(1, ...Object.values(totals));
  const minVal = Math.min(...Object.values(totals));
  const dimEnjoyment = {};
  for (const d of DIMENSIONS) {
    // Spread naturally between 28 and 96 so relative instinct shines through
    const norm = maxVal > minVal ? (totals[d.id] - minVal) / (maxVal - minVal) : 0.5;
    dimEnjoyment[d.id] = clamp(28 + norm * 68);
  }

  const avgVariety = validGroups ? totalDomainVariety / validGroups : 2;
  const style = avgVariety >= 3.0 ? 'Cross-Domain Synthesizer' : avgVariety <= 2.2 ? 'Structured Specialist' : 'Balanced Connector';
  const primaryDims = topDimsFromScores(dimEnjoyment, 2);

  return {
    dimEnjoyment,
    primaryDims,
    style,
    insight: `${style} — your first-instinct groupings gravitate strongly toward ${primaryDims.map((p) => p.label).join(' & ')}.`,
  };
}

/**
 * Evaluate StudioDesk ideal 8-block workweek selection.
 */
export function evaluateStudioWeek(selectedBlockIds = []) {
  const counts = {};
  for (const d of DIMENSIONS) counts[d.id] = 0;
  const blockMap = Object.fromEntries(STUDIODESK_BLOCKS.map((b) => [b.id, b]));

  const ids = Array.isArray(selectedBlockIds) ? selectedBlockIds : [];
  for (const bid of ids) {
    const blk = blockMap[bid];
    if (!blk) continue;
    for (const [dimId, wt] of Object.entries(blk.dims)) {
      counts[dimId] += wt;
    }
  }

  const maxVal = Math.max(1, ...Object.values(counts));
  const dimEnjoyment = {};
  for (const d of DIMENSIONS) {
    const ratio = ids.length ? counts[d.id] / maxVal : 0.5;
    dimEnjoyment[d.id] = clamp(22 + ratio * 74);
  }

  const primaryDims = topDimsFromScores(dimEnjoyment, 2);
  return {
    dimEnjoyment,
    primaryDims,
    insight: `Your ideal calendar leans heavily into ${primaryDims.map((p) => p.label).join(' & ')}.`,
  };
}

/**
 * Evaluate ProjectPitch preferred team seats across the 3 studio launches.
 */
export function evaluateProjectSeats(picksByRound = {}) {
  const totals = {};
  for (const d of DIMENSIONS) totals[d.id] = 0;
  const seatMap = {};
  for (const rnd of PROJECTPITCH_ROUNDS) {
    for (const seat of rnd.seats) seatMap[seat.id] = seat;
  }

  let totalPicks = 0;
  for (const list of Object.values(picksByRound || {})) {
    if (!Array.isArray(list)) continue;
    for (const sid of list) {
      const seat = seatMap[sid];
      if (!seat) continue;
      totalPicks++;
      for (const [dimId, wt] of Object.entries(seat.dims)) {
        totals[dimId] += wt;
      }
    }
  }

  const maxVal = Math.max(1, ...Object.values(totals));
  const dimEnjoyment = {};
  for (const d of DIMENSIONS) {
    const ratio = totalPicks ? totals[d.id] / maxVal : 0.5;
    dimEnjoyment[d.id] = clamp(24 + ratio * 72);
  }

  const primaryDims = topDimsFromScores(dimEnjoyment, 2);
  return {
    dimEnjoyment,
    primaryDims,
    insight: `On live project teams, you instinctively grab ${primaryDims.map((p) => p.label).join(' & ')} ownership.`,
  };
}

/**
 * Evaluate SparkDeck rapid energy sorter (energize=96, neutral=52, drain=14).
 */
export function evaluateSparkDeck(ratingsByCardId = {}) {
  const buckets = {};
  for (const d of DIMENSIONS) buckets[d.id] = [];
  const scoreFor = { energize: 96, neutral: 52, drain: 14 };

  for (const card of SPARKDECK_CARDS) {
    const rating = ratingsByCardId?.[card.id];
    const val = scoreFor[rating];
    if (val === undefined) continue;
    for (const [dimId, wt] of Object.entries(card.dims)) {
      if (wt >= 0.5 || wt >= 50) {
        buckets[dimId].push(val);
      }
    }
  }

  const dimEnjoyment = {};
  for (const d of DIMENSIONS) {
    dimEnjoyment[d.id] = buckets[d.id].length ? clamp(avg(buckets[d.id], 50)) : 50;
  }

  const primaryDims = topDimsFromScores(dimEnjoyment, 2);
  return {
    dimEnjoyment,
    primaryDims,
    insight: `Energy peaks around ${primaryDims.map((p) => p.label).join(' & ')} tasks.`,
  };
}

const PUZZLE_DIM_MAP = {
  numgrid: { analytical: 1.0, strategy: 0.7 },
  circuitroute: { execution: 0.9, investigation: 0.85, analytical: 0.5 },
  signalmatch: { investigation: 1.0, analytical: 0.8 },
  cipherdesk: { strategy: 0.85, investigation: 0.75, creative: 0.6 },
  triagerush: { execution: 1.0, people: 0.8, strategy: 0.6 },
};

const DISCOVERY_IDS = ['lexilink', 'studiodesk', 'projectpitch', 'sparkdeck'];

function selectArchetype(dimMap) {
  let best = WORK_ARCHETYPES[0];
  let bestScore = -1;
  for (const arch of WORK_ARCHETYPES) {
    const [a, b] = arch.pair;
    const score =
      (dimMap[a]?.enjoyment || 50) * 0.3 +
      (dimMap[a]?.aptitude || 50) * 0.2 +
      (dimMap[b]?.enjoyment || 50) * 0.3 +
      (dimMap[b]?.aptitude || 50) * 0.2;
    if (score > bestScore) {
      bestScore = score;
      best = arch;
    }
  }
  return best;
}

export function evaluateSeekerProfile(state = {}) {
  const games = state.games || {};
  const vibes = state.vibes || {};

  const enjoyBuckets = {};
  const aptBuckets = {};
  for (const d of DIMENSIONS) {
    enjoyBuckets[d.id] = [];
    aptBuckets[d.id] = [];
  }

  let discoveryPlayed = 0;
  let puzzlesPlayed = 0;
  const discoveryInsights = [];
  const mistakeLogs = [];
  let totalMistakes = 0;

  // Track 1: Open-ended discovery games feed directly into enjoyment
  const addEnjoyMap = (map, weight = 1) => {
    for (const [dimId, val] of Object.entries(map || {})) {
      if (!enjoyBuckets[dimId]) continue;
      const reps = weight >= 1.2 ? 2 : 1;
      for (let i = 0; i < reps; i++) enjoyBuckets[dimId].push(val);
    }
  };

  if (games.lexilink?.played) {
    discoveryPlayed++;
    const res = evaluateLexiLinkGroups(games.lexilink.detail?.groups || []);
    addEnjoyMap(res.dimEnjoyment, 1.1);
    discoveryInsights.push({ gameId: 'lexilink', title: 'LexiLink', insight: res.insight });
  }
  if (games.studiodesk?.played) {
    discoveryPlayed++;
    const res = evaluateStudioWeek(games.studiodesk.detail?.blocks || []);
    addEnjoyMap(res.dimEnjoyment, 1.2);
    discoveryInsights.push({ gameId: 'studiodesk', title: 'StudioDesk', insight: res.insight });
  }
  if (games.projectpitch?.played) {
    discoveryPlayed++;
    const res = evaluateProjectSeats(games.projectpitch.detail?.picks || {});
    addEnjoyMap(res.dimEnjoyment, 1.2);
    discoveryInsights.push({ gameId: 'projectpitch', title: 'ProjectPitch', insight: res.insight });
  }
  if (games.sparkdeck?.played) {
    discoveryPlayed++;
    const res = evaluateSparkDeck(games.sparkdeck.detail?.ratings || {});
    addEnjoyMap(res.dimEnjoyment, 1.3);
    discoveryInsights.push({ gameId: 'sparkdeck', title: 'SparkDeck', insight: res.insight });
  }

  // Track 2: Aptitude puzzles feed objective scores into aptitude + optional flow pulse into enjoyment
  for (const [gameId, dimWeights] of Object.entries(PUZZLE_DIM_MAP)) {
    const g = games[gameId];
    if (!g || !g.played) continue;
    puzzlesPlayed++;
    const scoreVal = clamp(Number(g.score || 0));
    const enjoyVal = g.enjoy ? clamp(((Number(g.enjoy) - 1) / 4) * 100) : null;

    for (const [dimId, w] of Object.entries(dimWeights)) {
      if (w >= 0.55) {
        aptBuckets[dimId].push(scoreVal);
        if (enjoyVal !== null) enjoyBuckets[dimId].push(enjoyVal);
      }
    }

    const log = Array.isArray(g.detail?.mistakeLog) ? g.detail.mistakeLog : [];
    if (log.length) {
      totalMistakes += log.length;
      mistakeLogs.push({ gameId, count: log.length, entries: log });
    }
  }

  // Quick Work Vibe toggles refine enjoyment
  let vibesDone = 0;
  for (const v of WORK_VIBES) {
    const pick = vibes[v.id];
    if (!pick) continue;
    vibesDone++;
    const chosen = v.a.id === pick ? v.a : v.b.id === pick ? v.b : null;
    if (chosen) {
      for (const [dimId, val] of Object.entries(chosen.dims)) {
        enjoyBuckets[dimId]?.push(val);
      }
    }
  }

  const dimensionResults = DIMENSIONS.map((d) => {
    const hasEnjoy = enjoyBuckets[d.id].length > 0;
    const hasApt = aptBuckets[d.id].length > 0;
    const enjoyment = clamp(hasEnjoy ? avg(enjoyBuckets[d.id], 50) : 50);
    const aptitude = clamp(hasApt ? avg(aptBuckets[d.id], 50) : 50);
    const q = classifyQuadrant(enjoyment, aptitude);
    return {
      ...d,
      enjoyment,
      aptitude,
      gap: enjoyment - aptitude,
      quadrant: q.key,
      quadrantLabel: q.label,
      evidenceCount: enjoyBuckets[d.id].length + aptBuckets[d.id].length,
    };
  });

  const dimMap = Object.fromEntries(dimensionResults.map((d) => [d.id, d]));
  const archetype = selectArchetype(dimMap);

  const careerMatches = CAREER_PROFILES.map((career) => {
    let enjoyWeighted = 0;
    let aptWeighted = 0;
    let totalW = 0;
    const gaps = [];
    for (const [dimId, w] of Object.entries(career.weights)) {
      const d = dimMap[dimId];
      if (!d) continue;
      enjoyWeighted += d.enjoyment * w;
      aptWeighted += d.aptitude * w;
      totalW += w;
      if (d.aptitude < 66 && w >= 0.18) {
        gaps.push({
          dimId,
          label: d.shortLabel,
          aptitude: d.aptitude,
          tip: career.tips?.[dimId] || `Build practical reps in ${d.label}.`,
        });
      }
    }
    const enjoyFit = clamp(totalW ? enjoyWeighted / totalW : 50);
    const aptFit = clamp(totalW ? aptWeighted / totalW : 50);
    const overallFit = clamp(enjoyFit * 0.52 + aptFit * 0.48);

    let bucket = 'other';
    if (enjoyFit >= 62 && aptFit >= 62) bucket = 'bestFit';
    else if (enjoyFit >= 62 && aptFit < 62) bucket = 'developInto';
    else if (aptFit >= 62 && enjoyFit < 62) bucket = 'capableButDraining';

    return {
      ...career,
      enjoyFit,
      aptFit,
      overallFit,
      bucket,
      gaps: gaps.sort((a, b) => a.aptitude - b.aptitude).slice(0, 2),
    };
  }).sort((a, b) => b.overallFit - a.overallFit);

  const bestFit = careerMatches.filter((c) => c.bucket === 'bestFit').slice(0, 4);
  const developInto = careerMatches
    .filter((c) => c.bucket === 'developInto')
    .sort((a, b) => b.enjoyFit - a.enjoyFit)
    .slice(0, 4);
  const capableButDraining = careerMatches
    .filter((c) => c.bucket === 'capableButDraining')
    .sort((a, b) => b.aptFit - a.aptFit)
    .slice(0, 4);

  if (!bestFit.length && careerMatches.length) {
    bestFit.push(...careerMatches.slice(0, 3));
  }

  const gamesPlayed = discoveryPlayed + puzzlesPlayed;
  const totalUnits = DISCOVERY_IDS.length + Object.keys(PUZZLE_DIM_MAP).length + WORK_VIBES.length;
  const completionPct = clamp(((gamesPlayed + vibesDone) / totalUnits) * 100);

  return {
    completionPct,
    gamesPlayed,
    gamesTotal: 9,
    discoveryPlayed,
    discoveryTotal: DISCOVERY_IDS.length,
    puzzlesPlayed,
    puzzlesTotal: Object.keys(PUZZLE_DIM_MAP).length,
    vibesDone,
    vibesTotal: WORK_VIBES.length,
    archetype,
    discoveryInsights,
    mistakeLogs,
    totalMistakes,
    dimensions: dimensionResults,
    quadrants: {
      thrive: dimensionResults.filter((d) => d.quadrant === 'thrive'),
      develop: dimensionResults.filter((d) => d.quadrant === 'develop'),
      burnout: dimensionResults.filter((d) => d.quadrant === 'burnout'),
      avoid: dimensionResults.filter((d) => d.quadrant === 'avoid'),
    },
    careers: {
      all: careerMatches,
      bestFit,
      developInto,
      capableButDraining,
    },
  };
}
