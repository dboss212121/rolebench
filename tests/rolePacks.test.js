import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_ROLE_PACKS } from '../js/data/rolePacks.js';

test('every preSimQuestion and popup across all 4 packs has 1 winner, 2 decent, and 1 obvious wrong', () => {
  const winnerIndices = new Set();

  for (const [packId, pack] of Object.entries(BASE_ROLE_PACKS)) {
    const items = [...(pack.preSimQuestions || []), ...(pack.popups || [])];
    assert.ok(items.length > 0, `${packId} should have questions/popups`);

    for (const item of items) {
      assert.equal(item.options.length, 4, `${packId}/${item.id} must have exactly 4 options`);
      const winners = item.options.filter((o) => o.score === 100);
      const decents = item.options.filter((o) => o.score >= 45 && o.score <= 80);
      const wrongs = item.options.filter((o) => o.score >= 0 && o.score <= 15);

      assert.equal(winners.length, 1, `${packId}/${item.id} must have 1 winner (100)`);
      assert.equal(decents.length, 2, `${packId}/${item.id} must have 2 decent options (45..80)`);
      assert.equal(wrongs.length, 1, `${packId}/${item.id} must have 1 obvious wrong (0..15)`);

      winnerIndices.add(item.options.findIndex((o) => o.score === 100));
    }
  }

  assert.ok(winnerIndices.size >= 3, `winner indices should vary, got: ${[...winnerIndices]}`);
});

test('PulseOps actions are visually neutral (no danger/Unapproved giveaways) and include causal metadata', () => {
  for (const [packId, pack] of Object.entries(BASE_ROLE_PACKS)) {
    for (const acct of pack.ops.accounts) {
      for (const act of acct.allowedActions) {
        assert.notEqual(act.style, 'danger', `${packId}/${act.id} must not use danger giveaway style`);
        assert.ok(!/unapproved/i.test(act.label), `${packId}/${act.id} must not contain giveaway word "Unapproved"`);
      }
    }
  }

  const baseline = BASE_ROLE_PACKS.baseline;
  const kes = baseline.ops.accounts.find((a) => a.id === 'ACC-KES-101');
  assert.ok(kes.allowedActions.some((a) => a.probeFlagOff === 'telemetry_v2_queries'));

  const v2Flag = baseline.ops.flags.find((f) => f.id === 'telemetry_v2_queries');
  assert.ok(v2Flag.onDisableEffect && v2Flag.onEnableEffect);

  const revops = BASE_ROLE_PACKS['product-revops'];
  const syncAcct = revops.ops.accounts.find((a) => a.id === 'ACC-SYNC-00');
  const replay = syncAcct.allowedActions.find((a) => a.id === 'replay_sync');
  assert.equal(replay.requiresFlagOff, 'provisioning_strict_schema');
});
