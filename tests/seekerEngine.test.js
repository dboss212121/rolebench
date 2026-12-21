import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyQuadrant,
  evaluateArithmeticTokens,
  traceCircuit,
  evaluateCipherGuess,
  evaluateLexiLinkGroups,
  evaluateStudioWeek,
  evaluateProjectSeats,
  evaluateSparkDeck,
  evaluateSeekerProfile,
} from '../js/engines/seekerEngine.js';
import { CIRCUIT_LEVELS } from '../js/data/seekerGames.js';
import { SAMPLE_SEEKER_ANSWERS } from '../js/data/seekerData.js';

test('classifyQuadrant respects enjoyment and aptitude thresholds', () => {
  assert.equal(classifyQuadrant(80, 75).key, 'thrive');
  assert.equal(classifyQuadrant(80, 40).key, 'develop');
  assert.equal(classifyQuadrant(35, 85).key, 'burnout');
  assert.equal(classifyQuadrant(30, 40).key, 'avoid');
});

test('evaluateArithmeticTokens evaluates precedence safely without eval', () => {
  assert.equal(evaluateArithmeticTokens([8, '×', 25, '+', 4]), 204);
  assert.equal(evaluateArithmeticTokens([4, '+', 8, '×', 25]), 204);
  assert.equal(evaluateArithmeticTokens([12, '×', 7, '−', 9]), 75);
  assert.equal(evaluateArithmeticTokens([9, '×', 7, '+', 12]), 75);
  assert.equal(evaluateArithmeticTokens([10, '÷', 0]), null);
  assert.equal(evaluateArithmeticTokens([10, '+']), null);
  assert.equal(evaluateArithmeticTokens(['bad', '+', 2]), null);
});

test('traceCircuit verifies both CircuitRoute levels start scrambled and solve cleanly', () => {
  for (const lvl of CIRCUIT_LEVELS) {
    const start = traceCircuit(lvl.grid);
    assert.equal(start.solved, false, `${lvl.id} should start unsolved`);

    const solvedGrid = JSON.parse(JSON.stringify(lvl.grid));
    for (const [key, rot] of Object.entries(lvl.solutionRots)) {
      const [r, c] = key.split(',').map(Number);
      solvedGrid[r][c].rot = rot;
    }
    const end = traceCircuit(solvedGrid);
    assert.equal(end.solved, true, `${lvl.id} should solve with solutionRots`);
    assert.equal(end.relaysPowered, end.relaysTotal);
    assert.equal(end.targetPowered, true);
  }
});

test('evaluateCipherGuess handles exact, present, and duplicate letters accurately', () => {
  assert.deepEqual(evaluateCipherGuess('SCALE', 'SCALE'), ['exact', 'exact', 'exact', 'exact', 'exact']);
  assert.deepEqual(evaluateCipherGuess('SSXXX', 'SCALE'), ['exact', 'absent', 'absent', 'absent', 'absent']);
  assert.deepEqual(evaluateCipherGuess('EELSC', 'SCALE'), ['present', 'absent', 'present', 'present', 'present']);
  assert.deepEqual(evaluateCipherGuess('AUDIT', 'PIVOT'), ['absent', 'absent', 'absent', 'present', 'exact']);
});

test('open-ended discovery evaluators compute latent enjoyment dimensions cleanly', () => {
  const lex = evaluateLexiLinkGroups([
    { words: ['STORY', 'CRAFT', 'EMPATHY', 'TRUST'], lens: 'design' },
    { words: ['ROOT CAUSE', 'SIGNAL', 'SYSTEM', 'PLAYBOOK'], lens: 'fix' },
    { words: ['LEVERAGE', 'TRADE-OFF', 'MODEL', 'MOMENTUM'], lens: 'scale' },
  ]);
  assert.ok(lex.primaryDims.length === 2);
  assert.ok(lex.insight.length > 10);

  const desk = evaluateStudioWeek(['prototype', 'prototype', 'customer_calls', 'forensics']);
  assert.ok(desk.dimEnjoyment.creative >= 70);

  const pitch = evaluateProjectSeats({ pp1: ['s1_ux', 's1_story'], pp2: ['s2_calm', 's2_ux'] });
  assert.ok(pitch.dimEnjoyment.creative >= 70 || pitch.dimEnjoyment.people >= 70);

  const spark = evaluateSparkDeck({ sd1: 'drain', sd5: 'energize', sd8: 'energize' });
  assert.ok(spark.dimEnjoyment.creative > spark.dimEnjoyment.analytical);
});

test('evaluateSeekerProfile scores 9 games, aggregates mistakeLogs, and populates all 3 career buckets', () => {
  const profile = evaluateSeekerProfile(SAMPLE_SEEKER_ANSWERS);
  assert.equal(profile.gamesPlayed, 9);
  assert.equal(profile.discoveryPlayed, 4);
  assert.equal(profile.puzzlesPlayed, 5);
  assert.equal(profile.completionPct, 100);
  assert.ok(profile.totalMistakes >= 5, 'expected aggregated mistake logs from sample puzzles');
  assert.ok(profile.discoveryInsights.length === 4);
  assert.ok(profile.archetype && profile.archetype.title);
  assert.equal(profile.careers.all.length, 12);
  assert.ok(profile.careers.bestFit.length > 0, 'expected Enjoy & Excel roles');
  assert.ok(profile.careers.developInto.length > 0, 'expected Could Develop Into roles');
  assert.ok(profile.careers.capableButDraining.length > 0, 'expected Capable But Draining roles');
});
