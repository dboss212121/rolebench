/**
 * Job Seeker Discovery Lab Scoring & Career Recommendation Engine
 * Evaluates Enjoyment vs. Aptitude across 6 dimensions, classifies each into
 * Thrive / Develop Into / Burnout Risk / Delegate-Avoid, and ranks 12 careers.
 */

import {
  DIMENSIONS,
  ENERGY_ITEMS,
  PUZZLE_DEFS,
  SCENARIO_ITEMS,
  SPRINT_ITEMS,
  CAREER_PROFILES,
} from '../data/seekerData.js';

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

export function evaluateDependencyPuzzle(order = []) {
  if (!Array.isArray(order) || order.length !== PUZZLE_DEFS.dependency.tasks.length) {
    return { solved: false, complete: false, score: 0 };
  }
  const indexOf = {};
  order.forEach((id, i) => {
    indexOf[id] = i;
  });
  let validEdges = 0;
  const edges = PUZZLE_DEFS.dependency.edges;
  for (const [before, after] of edges) {
    if (indexOf[before] !== undefined && indexOf[after] !== undefined && indexOf[before] < indexOf[after]) {
      validEdges++;
    }
  }
  const score = Math.round((validEdges / edges.length) * 100);
  return { solved: validEdges === edges.length, complete: true, score };
}

export function evaluateAllocatorPuzzle(allocation = {}) {
  const cats = PUZZLE_DEFS.allocator.categories;
  const total = cats.reduce((sum, c) => sum + Number(allocation[c.id] || 0), 0);
  const meetsMins = cats.every((c) => Number(allocation[c.id] || 0) >= c.min);
  if (total === 100 && meetsMins) return { valid: true, total, score: 100 };
  if (total === 100) return { valid: false, total, score: 62 };
  const diffPenalty = Math.min(60, Math.abs(100 - total) * 2);
  return { valid: false, total, score: Math.max(15, 70 - diffPenalty) };
}

export function evaluateMicroWrite(text = '') {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  const words = clean.split(/\s+/).filter(Boolean).length;
  let score = 30;
  if (words >= 18 && words <= 95) score += 20;
  else if (words >= 10) score += 10;
  if (/sorry|understand|impact|apolog|disrupt/i.test(clean)) score += 18;
  if (/roll|fix|mitigat|investigat|recover|monitor|clear|working/i.test(clean)) score += 17;
  if (/\b\d+\s*(min|minute|hr|hour)|update|next|by\s+\d|pm|am/i.test(clean)) score += 15;
  return clamp(score);
}

export function evaluateSeekerProfile(state = {}) {
  const energyAnswers = state.energy || {};
  const puzzles = state.puzzles || {};
  const scenarios = state.scenarios || {};
  const sprint = state.sprint || {};

  // Accumulators per dimension
  const enjoyBuckets = {};
  const aptBuckets = {};
  for (const d of DIMENSIONS) {
    enjoyBuckets[d.id] = [];
    aptBuckets[d.id] = [];
  }

  // Module A: Energy forced-choice pairs
  let energyDone = 0;
  for (const item of ENERGY_ITEMS) {
    const pick = energyAnswers[item.id];
    if (!pick || !item[pick]) continue;
    energyDone++;
    const chosenDims = item[pick].dims;
    const otherDims = item[pick === 'a' ? 'b' : 'a'].dims;
    for (const [dim, val] of Object.entries(chosenDims)) {
      enjoyBuckets[dim]?.push(val);
    }
    for (const dim of Object.keys(otherDims)) {
      if (!(dim in chosenDims)) {
        enjoyBuckets[dim]?.push(28);
      }
    }
  }

  // Module B: 5 Interactive Puzzles (aptitude signals)
  let puzzlesDone = 0;
  const puzzleScores = {};

  const depRes = evaluateDependencyPuzzle(puzzles.dependencyOrder);
  if (depRes.complete) {
    puzzlesDone++;
    puzzleScores.dependency = depRes.score;
    for (const dim of PUZZLE_DEFS.dependency.dims) aptBuckets[dim].push(depRes.score);
  }

  if (puzzles.anomalyCell && puzzles.anomalyCause) {
    puzzlesDone++;
    const cellOk = puzzles.anomalyCell === PUZZLE_DEFS.anomaly.correctCell;
    const causeOk = puzzles.anomalyCause === PUZZLE_DEFS.anomaly.correctCause;
    const s = (cellOk ? 60 : 10) + (causeOk ? 40 : 10);
    puzzleScores.anomaly = s;
    for (const dim of PUZZLE_DEFS.anomaly.dims) aptBuckets[dim].push(s);
  }

  if (puzzles.policyUser && puzzles.policyResolution) {
    puzzlesDone++;
    const userOk = puzzles.policyUser === PUZZLE_DEFS.policy.correctUser;
    const resOk = puzzles.policyResolution === PUZZLE_DEFS.policy.correctResolution;
    const s = (userOk ? 50 : 10) + (resOk ? 50 : 10);
    puzzleScores.policy = s;
    for (const dim of PUZZLE_DEFS.policy.dims) aptBuckets[dim].push(s);
  }

  const routeDef = PUZZLE_DEFS.routing.cases;
  const routeAnswered = routeDef.filter((c) => puzzles.routing?.[c.id]).length;
  if (routeAnswered === routeDef.length) {
    puzzlesDone++;
    const correct = routeDef.filter((c) => puzzles.routing[c.id] === c.correct).length;
    const s = Math.round((correct / routeDef.length) * 100);
    puzzleScores.routing = s;
    for (const dim of PUZZLE_DEFS.routing.dims) aptBuckets[dim].push(s);
  }

  if (puzzles.allocationSaved) {
    puzzlesDone++;
    const allocRes = evaluateAllocatorPuzzle(puzzles.allocation);
    puzzleScores.allocator = allocRes.score;
    for (const dim of PUZZLE_DEFS.allocator.dims) aptBuckets[dim].push(allocRes.score);
  }

  // Module C: Workplace Scenarios (dual aptitude + enjoyment rating 1..5)
  let scenariosDone = 0;
  for (const sc of SCENARIO_ITEMS) {
    const ans = scenarios[sc.id];
    if (!ans || !ans.choice) continue;
    scenariosDone++;
    const opt = sc.options.find((o) => o.id === ans.choice);
    const aptVal = opt ? opt.aptitude : 40;
    const enjoyVal = ans.enjoy ? Math.round(((Number(ans.enjoy) - 1) / 4) * 100) : 55;
    for (const [dim, weight] of Object.entries(sc.dims)) {
      if (weight >= 0.6) {
        aptBuckets[dim].push(aptVal);
        enjoyBuckets[dim].push(enjoyVal);
      }
    }
  }

  // Module D: Triage & Micro-Write Sprint
  const triageAnswered = SPRINT_ITEMS.filter((t) => sprint.triage?.[t.id]).length;
  const triageCorrect = SPRINT_ITEMS.filter((t) => sprint.triage?.[t.id] === t.correct).length;
  const triageScore = triageAnswered ? Math.round((triageCorrect / SPRINT_ITEMS.length) * 100) : null;
  const writeScore = sprint.microWrite?.trim() ? evaluateMicroWrite(sprint.microWrite) : null;
  const sprintDone = triageAnswered === SPRINT_ITEMS.length && Boolean(sprint.microWrite?.trim());

  if (triageScore !== null) {
    aptBuckets.execution.push(triageScore);
    aptBuckets.strategy.push(triageScore);
  }
  if (writeScore !== null) {
    aptBuckets.people.push(writeScore);
    aptBuckets.creative.push(writeScore);
  }

  // Combine dimension profiles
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

  // Score careers across enjoyment fit & aptitude fit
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
      if (d.aptitude < 64 && w >= 0.18) {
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

  // Ensure meaningful buckets even on skewed/partial profiles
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

  const totalUnits = ENERGY_ITEMS.length + 5 + SCENARIO_ITEMS.length + 1;
  const doneUnits = energyDone + puzzlesDone + scenariosDone + (sprintDone ? 1 : 0);
  const completionPct = clamp((doneUnits / totalUnits) * 100);

  return {
    completionPct,
    modules: {
      energyDone,
      energyTotal: ENERGY_ITEMS.length,
      puzzlesDone,
      puzzlesTotal: 5,
      scenariosDone,
      scenariosTotal: SCENARIO_ITEMS.length,
      sprintDone,
      triageScore,
      writeScore,
      puzzleScores,
    },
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
