/**
 * Job Seeker Game Hub Solvers & Career Discovery Scoring Engine
 * Exports pure, unit-testable game evaluators:
 *  - evaluateArithmeticTokens(tokens) — safe parser (no eval)
 *  - traceCircuit(grid) — graph BFS power flow solver
 *  - evaluateCipherGuess(guess, target) — duplicate-safe Wordle evaluator
 *  - classifyQuadrant(enjoyment, aptitude)
 *  - evaluateSeekerProfile(state)
 */

import {
  DIMENSIONS,
  CAREER_PROFILES,
  WORK_ARCHETYPES,
} from '../data/seekerData.js';
import { WORK_VIBES } from '../data/seekerGames.js';

function avg(arr, fallback = 50) {
  if (!arr || !arr.length) return fallback;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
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
 * Accepts tokens like [8, '×', 25, '+', 4] or ['8', '*', '25', '+', '4'].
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

  // First pass: * and /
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

  // Second pass: + and -
  let result = addSub[0];
  for (let i = 1; i < addSub.length; i += 2) {
    const op = addSub[i];
    const rhs = addSub[i + 1];
    result = op === '+' ? result + rhs : result - rhs;
  }
  return Number.isFinite(result) ? Number(result.toFixed(4)) : null;
}

/**
 * Pure port-rotation helpers for CircuitRoute pipe puzzle.
 */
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

/**
 * Duplicate-safe 5-letter Wordle-style guess evaluator.
 * Returns array of 'exact' | 'present' | 'absent'.
 */
export function evaluateCipherGuess(guess = '', target = '') {
  const g = String(guess).toUpperCase().split('');
  const t = String(target).toUpperCase().split('');
  const status = new Array(t.length).fill('absent');
  const remaining = {};

  // Pass 1: exact matches
  for (let i = 0; i < t.length; i++) {
    if (g[i] === t[i]) {
      status[i] = 'exact';
    } else {
      remaining[t[i]] = (remaining[t[i]] || 0) + 1;
    }
  }

  // Pass 2: present (misplaced) matches respecting letter counts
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

const GAME_DIM_MAP = {
  lexilink: { creative: 1.0, people: 0.7 },
  numgrid: { analytical: 1.0, strategy: 0.7 },
  circuitroute: { execution: 0.9, investigation: 0.85, analytical: 0.5 },
  signalmatch: { investigation: 1.0, analytical: 0.8 },
  cipherdesk: { strategy: 0.85, investigation: 0.75, creative: 0.6 },
  triagerush: { execution: 1.0, people: 0.8, strategy: 0.6 },
};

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

  let gamesPlayed = 0;
  const gameSummaries = [];

  for (const [gameId, dimWeights] of Object.entries(GAME_DIM_MAP)) {
    const g = games[gameId];
    if (!g || !g.played) {
      gameSummaries.push({ id: gameId, played: false, score: 0, enjoy: null });
      continue;
    }
    gamesPlayed++;
    const scoreVal = clamp(Number(g.score || 0));
    const enjoyVal = g.enjoy ? clamp(((Number(g.enjoy) - 1) / 4) * 100) : null;
    gameSummaries.push({ id: gameId, played: true, score: scoreVal, enjoy: g.enjoy });

    for (const [dimId, w] of Object.entries(dimWeights)) {
      if (w >= 0.55) {
        aptBuckets[dimId].push(scoreVal);
        if (enjoyVal !== null) {
          enjoyBuckets[dimId].push(enjoyVal);
        }
      }
    }
  }

  // Fold quick Work Vibe toggles into enjoyment signal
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
    if (enjoyFit >= 62 && aptFit >= 62) {
      bucket = 'bestFit';
    } else if (enjoyFit >= 62 && aptFit < 62) {
      bucket = 'developInto';
    } else if (aptFit >= 62 && enjoyFit < 62) {
      bucket = 'capableButDraining';
    }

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

  const totalUnits = 6 + WORK_VIBES.length;
  const completionPct = clamp(((gamesPlayed + vibesDone) / totalUnits) * 100);

  return {
    completionPct,
    gamesPlayed,
    gamesTotal: 6,
    vibesDone,
    vibesTotal: WORK_VIBES.length,
    archetype,
    gameSummaries,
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
