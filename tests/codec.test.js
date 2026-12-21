import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodePayload,
  decodePayload,
  buildCandidateLink,
  parseCandidateConfig,
  encodeResultToken,
  decodeResultToken,
} from '../js/codec.js';

test('encodePayload and decodePayload round-trip UTF-8 objects', () => {
  const input = { title: 'Sr. Ops — Northbridge ✓', weights: { a: 25, b: 75 }, items: ['α', 'β'] };
  const enc = encodePayload(input);
  assert.match(enc, /^[A-Za-z0-9\-_]+$/);
  const dec = decodePayload(enc);
  assert.deepEqual(dec, input);
});

test('decodePayload safely rejects malformed input', () => {
  assert.equal(decodePayload(''), null);
  assert.equal(decodePayload('!!!not-base64!!!'), null);
  assert.equal(decodePayload('abc'), null);
});

test('buildCandidateLink creates compact shareable hash URL and parses back', () => {
  const cfg = {
    id: 'asmt-1',
    title: 'Support Escalation Lead',
    company: 'CloudMesh API',
    packId: 'tech-support',
    modules: { preSim: true, workdaySim: true, popups: false },
    pace: 'intense',
    weights: { prioritization: 30, resolution: 25, research: 20, efficiency: 15, communication: 10 },
    instructions: 'Check logs before acting.',
  };
  const link = buildCandidateLink(cfg, 'https://dboss212121.github.io/rolebench/');
  assert.ok(link.startsWith('https://dboss212121.github.io/rolebench/#/take?cfg='));
  assert.ok(link.length < 600, `expected compact link, got length ${link.length}`);

  const cfgParam = link.split('cfg=')[1];
  const parsed = parseCandidateConfig(cfgParam);
  assert.equal(parsed.title, cfg.title);
  assert.equal(parsed.company, cfg.company);
  assert.equal(parsed.packId, cfg.packId);
  assert.equal(parsed.modules.popups, false);
  assert.equal(parsed.pace, 'intense');
});

test('buildCandidateLink embeds customPack when present', () => {
  const customPack = { id: 'baseline', name: 'Custom', emails: [{ id: 'e1', subject: 'Hello' }], tickets: [], kbArticles: [] };
  const link = buildCandidateLink({ title: 'Custom Role', packId: 'baseline', customPack }, '');
  const parsed = parseCandidateConfig(link.split('cfg=')[1]);
  assert.deepEqual(parsed.customPack, customPack);
});

test('encodeResultToken and decodeResultToken round-trip submission dossiers', () => {
  const sub = {
    id: 'sub-99',
    candidateName: 'Taylor Reed',
    evaluation: { overallScore: 84, band: 'Strong Fit' },
    telemetry: { totalClicks: 22 },
  };
  const token = encodeResultToken(sub);
  assert.ok(token.startsWith('RB1.'));
  assert.deepEqual(decodeResultToken(token), sub);
  assert.deepEqual(decodeResultToken(JSON.stringify(sub)), sub);
  assert.equal(decodeResultToken('garbage'), null);
});
