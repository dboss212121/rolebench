import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyQuadrant,
  evaluateDependencyPuzzle,
  evaluateAllocatorPuzzle,
  evaluateMicroWrite,
  evaluateSeekerProfile,
} from '../js/engines/seekerEngine.js';
import { SAMPLE_SEEKER_ANSWERS } from '../js/data/seekerData.js';

test('classifyQuadrant respects enjoyment and aptitude thresholds', () => {
  assert.equal(classifyQuadrant(80, 75).key, 'thrive');
  assert.equal(classifyQuadrant(80, 40).key, 'develop');
  assert.equal(classifyQuadrant(35, 85).key, 'burnout');
  assert.equal(classifyQuadrant(30, 40).key, 'avoid');
});

test('evaluateDependencyPuzzle validates prerequisite ordering', () => {
  assert.equal(evaluateDependencyPuzzle(['A', 'B', 'D', 'C', 'E']).solved, true);
  assert.equal(evaluateDependencyPuzzle(['A', 'D', 'B', 'C', 'E']).solved, true);
  const bad = evaluateDependencyPuzzle(['E', 'C', 'B', 'D', 'A']);
  assert.equal(bad.solved, false);
  assert.ok(bad.score < 50);
  assert.equal(evaluateDependencyPuzzle(['A', 'B']).complete, false);
});

test('evaluateAllocatorPuzzle checks total = 100 and minimum constraints', () => {
  assert.equal(evaluateAllocatorPuzzle({ reliability: 35, growth: 25, support: 20, security: 20 }).valid, true);
  const badMin = evaluateAllocatorPuzzle({ reliability: 20, growth: 40, support: 25, security: 15 });
  assert.equal(badMin.valid, false);
  assert.equal(badMin.total, 100);
  const badSum = evaluateAllocatorPuzzle({ reliability: 30, growth: 20, support: 10, security: 15 });
  assert.equal(badSum.valid, false);
  assert.equal(badSum.total, 75);
});

test('evaluateMicroWrite rewards empathy, mitigation, and clear update timing', () => {
  const strong = evaluateMicroWrite(
    'Hi Elena, sorry for the impact from the SSO outage. We rolled back the change and logins are recovering. Next update in 20 minutes.'
  );
  const weak = evaluateMicroWrite('Looking into it.');
  assert.ok(strong >= 85);
  assert.ok(weak < 55);
});

test('evaluateSeekerProfile classifies sample profile and produces career buckets', () => {
  const profile = evaluateSeekerProfile(SAMPLE_SEEKER_ANSWERS);
  assert.equal(profile.completionPct, 100);
  assert.equal(profile.dimensions.length, 6);
  assert.ok(profile.careers.all.length === 12);
  assert.ok(profile.careers.bestFit.length > 0);
  assert.ok(profile.modules.puzzleScores.dependency === 100);
  assert.ok(profile.modules.puzzleScores.anomaly === 100);
  assert.ok(profile.modules.puzzleScores.policy === 100);
  assert.ok(profile.modules.puzzleScores.routing === 100);
});
