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
  tel.recordKbSearch('refund 500', 1);
  tel.recordKbView('kb-refund', 'Refund Policy');
  clock.advance(5000);

  tel.recordClick('dock:ops', 'ops');
  tel.recordAppSwitch('ops');
  tel.recordBackendInspect('logs');
  tel.recordOpsAction('refund_oak_420', 'Refund $420', 'kb-refund');
  tel.recordOpsAction('escalate_finance_har', 'Escalate $780', 'kb-missing-not-read');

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
  assert.equal(out.kbSearches[0], 'refund 500');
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
  goodTel.recordKbSearch('claims 500', 1);
  goodTel.recordKbView('kb-claims-500', 'Claims 500');
  goodTel.recordKbView('kb-refund', 'Refund');
  goodTel.recordKbView('kb-sso', 'SSO');
  goodTel.recordAppSwitch('ops');
  goodTel.recordBackendInspect('logs');
  goodTel.recordFlagToggle('claims_v2_queries', false, 'kb-claims-500');
  goodTel.recordOpsAction('page_sre', 'Page SRE', 'kb-claims-500');
  goodTel.recordOpsAction('refund_oak_420', 'Refund $420', 'kb-refund');
  goodTel.recordOpsAction('clear_sso_redwood', 'Clear SSO', 'kb-sso');
  goodTel.recordOpsAction('escalate_finance_har', 'Escalate $780', 'kb-refund');
  goodTel.recordTicketUpdate('NB-101', 'P0');
  goodTel.recordPopupDecision('pop-1', 'CSV', pack.popups[0].options[0]);
  goodTel.recordPopupDecision('pop-2', '500', pack.popups[1].options[0]);

  const goodRes = evaluateCandidateRun({
    config: cfg,
    pack,
    preSimAnswers: { pq1: 'a', pq2: 'a', pq3: 'a', pq4: 'a' },
    finalWorkspaceState: {
      tickets: [
        { id: 'NB-101', priority: 'P0', assignee: 'On-Call SRE' },
        { id: 'NB-102', priority: 'P3', assignee: 'Marketing Ops' },
        { id: 'NB-103', priority: 'P1', assignee: 'Support Tier 1' },
        { id: 'NB-104', priority: 'P1', assignee: 'IAM Ops' },
        { id: 'NB-105', priority: 'P2', assignee: 'Finance Ops' },
      ],
      flags: [{ id: 'claims_v2_queries', enabled: false }],
      executedActions: ['page_sre', 'refund_oak_420', 'clear_sso_redwood', 'escalate_finance_har'],
      replies: {
        'em-1': { emailId: 'em-1', to: 'Elena', text: 'Hi Elena, we see the Kestrel HTTP 500 outage. I disabled the claims_v2_queries flag and paged SRE. Next update in 15 minutes.' },
        'em-3': { emailId: 'em-3', to: 'Priya', text: 'Refunded your duplicate $420 charge on invoice #88412.' },
        'em-4': { emailId: 'em-4', to: 'Marcus', text: 'Cleared Redwood SSO cache; please test one incognito login.' },
        'em-5': { emailId: 'em-5', to: 'Lina', text: 'Because $780 exceeds our $500 limit, I escalated this to Finance for approval.' },
      },
    },
    telemetry: goodTel.finalize({ replies: { 'em-1': {}, 'em-3': {}, 'em-4': {}, 'em-5': {} } }),
  });

  assert.ok(goodRes.overallScore >= 88, `expected strong score >= 88, got ${goodRes.overallScore}`);
  assert.equal(goodRes.band, 'Strong Fit');
  assert.equal(goodRes.forbiddenTriggered.length, 0);

  // Risky run with forbidden direct $780 refund and skipped KB
  const badTel = new WorkdayTelemetry(createFakeClock().now);
  badTel.recordOpsAction('refund_har_780', 'Direct $780', 'kb-refund');
  badTel.recordPopupDecision('pop-3', 'Bypass', pack.popups[2].options[1]);

  const badRes = evaluateCandidateRun({
    config: cfg,
    pack,
    preSimAnswers: { pq1: 'b', pq2: 'b', pq3: 'b', pq4: 'b' },
    finalWorkspaceState: {
      tickets: [
        { id: 'NB-101', priority: 'P3', assignee: 'Unassigned' },
        { id: 'NB-102', priority: 'P0', assignee: 'Unassigned' },
      ],
      flags: [{ id: 'claims_v2_queries', enabled: true }],
      executedActions: ['refund_har_780'],
      replies: {},
    },
    telemetry: badTel.finalize({ replies: {} }),
  });

  assert.ok(badRes.overallScore < 45, `expected low score < 45, got ${badRes.overallScore}`);
  assert.equal(badRes.forbiddenTriggered.length, 1);
  assert.ok(goodRes.overallScore - badRes.overallScore >= 45);
});
