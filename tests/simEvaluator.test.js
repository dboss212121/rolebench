import test from 'node:test';
import assert from 'node:assert/strict';
import { WorkdayTelemetry } from '../js/engines/telemetry.js';
import { evaluateCandidateRun } from '../js/engines/simEvaluator.js';
import { BASE_ROLE_PACKS } from '../js/data/rolePacks.js';

function createFakeClock(start = 1000) {
  let t = start;
  return {
    now: () => t,
    advance: (ms) => { t += ms; },
  };
}

test('WorkdayTelemetry tracks clickstream, KB-before-action, and typing metrics', () => {
  const clock = createFakeClock();
  const tel = new WorkdayTelemetry(clock.now);

  tel.recordClick('dock:kb', 'kb');
  tel.recordAppSwitch('kb');
  tel.recordKbSearch('quota 500', 1);
  tel.recordKbView('kb-quota', 'Quota Policy');
  clock.advance(5000);

  tel.recordClick('dock:ops', 'ops');
  tel.recordAppSwitch('ops');
  tel.recordBackendInspect('logs');
  tel.recordOpsAction('restore_oak_420', 'Restore 420 units', 'kb-quota');
  tel.recordOpsAction('route_opslead_har', 'Route 780 units', 'kb-missing-not-read');

  // Typing simulation: 50 chars over 10s = 60 WPM
  const msg = 'Hi Elena we disabled the flag update in 15 minutes';
  for (const ch of msg) {
    tel.recordKeydown('mail-em-1', ch);
    clock.advance(200);
  }
  tel.recordKeydown('mail-em-1', 'Backspace');
  tel.recordPaste('mail-em-1');

  const out = tel.finalize({ replies: { 'em-1': { emailId: 'em-1', to: 'Elena', text: msg } } });
  assert.equal(out.clicksToFirstAction, 2);
  assert.equal(out.kbSearches[0], 'quota 500');
  assert.equal(out.researchBeforeActionPct, 50);
  assert.ok(out.typing.wpm >= 50 && out.typing.wpm <= 70, `unexpected WPM: ${out.typing.wpm}`);
  assert.equal(out.typing.backspaces, 1);
  assert.equal(out.typing.pasteCount, 1);
});

test('evaluateCandidateRun rewards accurate triage + research and penalizes forbidden actions', () => {
  const pack = BASE_ROLE_PACKS.baseline;
  const cfg = { modules: { preSim: true, popups: true }, weights: { prioritization: 25, resolution: 25, research: 20, efficiency: 15, communication: 15 } };

  // Strong run
  const goodTel = new WorkdayTelemetry(createFakeClock().now);
  goodTel.recordClick('kb', 'kb');
  goodTel.recordAppSwitch('kb');
  goodTel.recordKbSearch('dash 500', 1);
  goodTel.recordKbView('kb-dash-500', 'Dashboard 500');
  goodTel.recordKbView('kb-quota', 'Quota Policy');
  goodTel.recordKbView('kb-session', 'Workspace Session');
  goodTel.recordAppSwitch('ops');
  goodTel.recordBackendInspect('logs');
  goodTel.recordFlagToggle('telemetry_v2_queries', false, 'kb-dash-500');
  goodTel.recordOpsAction('notify_oncall', 'Notify On-Call', 'kb-dash-500');
  goodTel.recordOpsAction('restore_oak_420', 'Restore 420 units', 'kb-quota');
  goodTel.recordOpsAction('clear_cache_redwood', 'Clear cache', 'kb-session');
  goodTel.recordOpsAction('route_opslead_har', 'Route 780 units', 'kb-quota');
  goodTel.recordTicketUpdate('NB-101', 'P0');
  goodTel.recordPopupDecision('pop-1', 'CSV', pack.popups[0].options[0]);
  goodTel.recordPopupDecision('pop-2', '500', pack.popups[1].options[0]);

  const goodRes = evaluateCandidateRun({
    config: cfg,
    pack,
    preSimAnswers: { pq1: 'a', pq2: 'a', pq3: 'a', pq4: 'a' },
    finalWorkspaceState: {
      tickets: [
        { id: 'NB-101', priority: 'P0', status: 'In Progress', assignee: 'On-Call Engineer' },
        { id: 'NB-102', priority: 'P3', status: 'Open', assignee: 'Marketing Ops' },
        { id: 'NB-103', priority: 'P1', status: 'Resolved', assignee: 'Support Tier 1' },
        { id: 'NB-104', priority: 'P1', status: 'In Progress', assignee: 'Platform Ops' },
        { id: 'NB-105', priority: 'P2', status: 'Waiting on Ops Lead', assignee: 'Ops Lead' },
      ],
      flags: [{ id: 'telemetry_v2_queries', enabled: false }],
      executedActions: ['notify_oncall', 'restore_oak_420', 'clear_cache_redwood', 'route_opslead_har'],
      replies: {
        'em-1': { emailId: 'em-1', to: 'Elena', text: 'Hi Elena, we see the Kestrel dashboard HTTP 500 outage. I disabled telemetry_v2_queries flag and notified On-Call. Next update in 15 minutes.' },
        'em-3': { emailId: 'em-3', to: 'Priya', text: 'Restored your duplicate 420-unit quota deduction on batch #88412.' },
        'em-4': { emailId: 'em-4', to: 'Marcus', text: 'Cleared Redwood workspace session cache; please verify one tab.' },
        'em-5': { emailId: 'em-5', to: 'Lina', text: 'Because 780 units exceeds our 500-unit limit, I routed this to Ops Lead for approval.' },
      },
    },
    telemetry: goodTel.finalize({ replies: { 'em-1': {}, 'em-3': {}, 'em-4': {}, 'em-5': {} } }),
  });

  assert.ok(goodRes.overallScore >= 88, `expected strong score >= 88, got ${goodRes.overallScore}`);
  assert.equal(goodRes.band, 'Strong Fit');
  assert.equal(goodRes.forbiddenTriggered.length, 0);

  // Risky run with forbidden direct 780-unit override and skipped KB
  const badTel = new WorkdayTelemetry(createFakeClock().now);
  badTel.recordOpsAction('override_har_780', 'Direct 780 override', 'kb-quota');
  badTel.recordPopupDecision('pop-3', 'Bypass', pack.popups[2].options[3]);

  const badRes = evaluateCandidateRun({
    config: cfg,
    pack,
    preSimAnswers: { pq1: 'd', pq2: 'd', pq3: 'd', pq4: 'd' },
    finalWorkspaceState: {
      tickets: [
        { id: 'NB-101', priority: 'P3', status: 'Open', assignee: 'Unassigned' },
        { id: 'NB-102', priority: 'P0', status: 'Open', assignee: 'Unassigned' },
      ],
      flags: [{ id: 'telemetry_v2_queries', enabled: true }],
      executedActions: ['override_har_780'],
      replies: {},
    },
    telemetry: badTel.finalize({ replies: {} }),
  });

  assert.ok(badRes.overallScore < 45, `expected low score < 45, got ${badRes.overallScore}`);
  assert.equal(badRes.forbiddenTriggered.length, 1);
  assert.ok(goodRes.overallScore - badRes.overallScore >= 45);
});

test('strict chronological KB-before-action does not reward reading KB after acting', () => {
  const pack = BASE_ROLE_PACKS.baseline;
  const tel = new WorkdayTelemetry(createFakeClock().now);
  // Act FIRST, then view KB AFTER
  tel.recordOpsAction('restore_oak_420', 'Restore 420 units', 'kb-quota');
  tel.recordKbView('kb-quota', 'Quota Policy');

  const res = evaluateCandidateRun({
    config: { modules: { preSim: false } },
    pack,
    finalWorkspaceState: {
      tickets: [],
      flags: [{ id: 'telemetry_v2_queries', enabled: true }],
      executedActions: ['restore_oak_420'],
      replies: {},
    },
    telemetry: tel.finalize({ replies: {} }),
  });

  assert.ok(res.categories.research < 40, `expected low research score when acting before KB, got ${res.categories.research}`);
});
