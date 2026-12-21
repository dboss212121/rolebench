/**
 * Workday Simulator Candidate Evaluation Engine
 * Scores prioritization, resolution accuracy, research habits, efficiency,
 * communication/typing composure, and optional pre-sim role-fit answers.
 */

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function avg(list, fallback = 0) {
  if (!list.length) return fallback;
  return list.reduce((a, b) => a + b, 0) / list.length;
}

export function evaluateCandidateRun({
  config,
  pack,
  preSimAnswers = {},
  finalWorkspaceState = {},
  telemetry,
}) {
  const gt = pack.groundTruth || {};
  const tickets = finalWorkspaceState.tickets || [];
  const flags = finalWorkspaceState.flags || [];
  const opsActions = new Set(finalWorkspaceState.executedActions || []);
  const replies = finalWorkspaceState.replies || {};

  // 1. Pre-Sim Questions
  let preSimScore = null;
  if (config?.modules?.preSim !== false && Array.isArray(pack.preSimQuestions) && pack.preSimQuestions.length) {
    const scores = pack.preSimQuestions.map((q) => {
      const picked = preSimAnswers[q.id];
      const opt = q.options.find((o) => o.id === picked);
      return opt ? opt.score : 0;
    });
    preSimScore = clamp(avg(scores, 0));
  }

  // 2. Prioritization Score (Jira priorities + order + popup decisions)
  const expectedPrios = gt.ticketPriorities || {};
  const prioEntries = Object.entries(expectedPrios);
  let prioAccuracy = 50;
  if (prioEntries.length) {
    const pts = prioEntries.map(([tid, exp]) => {
      const t = tickets.find((x) => x.id === tid);
      if (!t) return 0;
      if (t.priority === exp) return 100;
      const rank = { P0: 0, P1: 1, P2: 2, P3: 3 };
      const diff = Math.abs((rank[t.priority] ?? 2) - (rank[exp] ?? 2));
      return diff === 1 ? 55 : diff === 2 ? 20 : 0;
    });
    prioAccuracy = avg(pts, 0);
  }

  const popupDecisions = telemetry.popupDecisions || [];
  let popupScore = prioAccuracy;
  if (popupDecisions.length) {
    popupScore = avg(popupDecisions.map((d) => Number(d.score || 0)), 0);
  }

  let firstOrderBonus = 0;
  if (gt.firstPriorityTicket && telemetry.ticketUpdateOrder?.length) {
    if (telemetry.ticketUpdateOrder[0] === gt.firstPriorityTicket) firstOrderBonus = 10;
  }

  const prioritization = clamp(
    popupDecisions.length
      ? prioAccuracy * 0.55 + popupScore * 0.45 + firstOrderBonus
      : prioAccuracy + firstOrderBonus
  );

  // 3. Resolution Score (required actions, forbidden penalties, ticket assignees & statuses)
  const reqActions = gt.requiredActions || [];
  let reqHits = 0;
  let reqResearched = 0;
  const missedRequired = [];
  const hasActionLog = Array.isArray(telemetry.actionsTaken);

  for (const req of reqActions) {
    let didIt = false;
    if (req.type === 'ops_action') {
      didIt = opsActions.has(req.id);
    } else if (req.type === 'flag_off') {
      const f = flags.find((x) => x.id === req.id);
      didIt = Boolean(f && f.enabled === false);
    } else if (req.type === 'flag_on') {
      const f = flags.find((x) => x.id === req.id);
      didIt = Boolean(f && f.enabled === true);
    }
    if (didIt) {
      reqHits++;
      if (!req.kbId) {
        reqResearched++;
      } else if (hasActionLog) {
        const entry = telemetry.actionsTaken.find((a) => a.id === req.id && a.type === req.type);
        if (entry ? entry.consultedRelevantKb === true : false) {
          reqResearched++;
        }
      } else if (telemetry.kbViewed?.includes(req.kbId)) {
        reqResearched++;
      }
    } else {
      missedRequired.push(req.label);
    }
  }

  const forbiddenTriggered = [];
  for (const forb of gt.forbiddenActions || []) {
    if (forb.type === 'ops_action' && opsActions.has(forb.id)) {
      forbiddenTriggered.push(forb.label);
    }
    if (forb.type === 'flag_off') {
      const f = flags.find((x) => x.id === forb.id);
      if (f && f.enabled === false) forbiddenTriggered.push(forb.label);
    }
  }

  const assigneeEntries = Object.entries(gt.ticketAssignees || {});
  const assigneeScore = assigneeEntries.length
    ? avg(assigneeEntries.map(([tid, exp]) => {
        const t = tickets.find((x) => x.id === tid);
        return t && t.assignee === exp ? 100 : 0;
      }))
    : 75;

  const statusEntries = Object.entries(gt.expectedStatuses || {});
  const statusScore = statusEntries.length
    ? avg(statusEntries.map(([tid, allowed]) => {
        const t = tickets.find((x) => x.id === tid);
        const list = Array.isArray(allowed) ? allowed : [allowed];
        return t && list.includes(t.status) ? 100 : 0;
      }))
    : 75;

  const actionBase = reqActions.length ? (reqHits / reqActions.length) * 100 : 75;
  const penalty = forbiddenTriggered.length * 22;
  const resolution = clamp(actionBase * 0.64 + assigneeScore * 0.20 + statusScore * 0.16 - penalty);

  // 4. Research Score (KB searches, KB views, research-before-action, logs inspection)
  const kbTotal = (pack.kbArticles || []).length || 1;
  const kbCoverage = Math.min(100, ((telemetry.kbViewed?.length || 0) / Math.min(kbTotal, 4)) * 100);
  const searchBonus = Math.min(100, (telemetry.kbSearches?.length || 0) * 35);
  const logsBonus = telemetry.backendInspected?.includes('logs') ? 100 : 30;
  const beforeAction = reqHits > 0
    ? (reqResearched / reqHits) * 100
    : telemetry.researchBeforeActionPct || 0;

  const research = clamp(
    beforeAction * 0.42 + kbCoverage * 0.26 + logsBonus * 0.2 + searchBonus * 0.12
  );

  // 5. Efficiency Score (clicks to action, redundant app switches, resolution density)
  const c2a = telemetry.clicksToFirstAction || 0;
  const c2aScore = c2a === 0 ? 40 : c2a <= 14 ? 95 : c2a <= 26 ? 78 : c2a <= 40 ? 60 : 42;
  const bouncePenalty = Math.min(28, Math.round((telemetry.redundantSwitchPct || 0) * 0.35));
  const activityScore = reqHits > 0 || Object.keys(replies).length > 0 ? 90 : 35;
  const efficiency = clamp(c2aScore * 0.55 + activityScore * 0.45 - bouncePenalty);

  // 6. Communication Score (reply completeness, criteria keywords, typing composure)
  const criteriaEntries = Object.entries(gt.emailCriteria || {});
  let commParts = [];
  if (criteriaEntries.length) {
    for (const [emId, patterns] of criteriaEntries) {
      const replyObj = replies[emId];
      if (!replyObj || !replyObj.text?.trim()) {
        commParts.push(0);
        continue;
      }
      const txt = replyObj.text;
      let matched = 0;
      for (const p of patterns) {
        if (new RegExp(p, 'i').test(txt)) matched++;
      }
      const words = txt.trim().split(/\s+/).filter(Boolean).length;
      const lengthScore = words >= 12 ? 100 : words >= 6 ? 70 : 40;
      const kwScore = patterns.length ? (matched / patterns.length) * 100 : 80;
      commParts.push(kwScore * 0.72 + lengthScore * 0.28);
    }
  } else {
    const anyReply = Object.values(replies);
    commParts.push(anyReply.length ? 82 : 35);
  }
  const typing = telemetry.typing || {};
  const composureBonus = typing.pasteCount > 2 ? -8 : typing.backspaceRatio > 0.32 ? -6 : 6;
  const communication = clamp(avg(commParts, 40) + composureBonus);

  // Weighted Overall Score
  const rawW = config?.weights || {
    prioritization: 25,
    resolution: 25,
    research: 20,
    efficiency: 15,
    communication: 15,
  };
  const totalW =
    Number(rawW.prioritization || 0) +
    Number(rawW.resolution || 0) +
    Number(rawW.research || 0) +
    Number(rawW.efficiency || 0) +
    Number(rawW.communication || 0) || 100;

  let overall =
    (prioritization * Number(rawW.prioritization || 0) +
      resolution * Number(rawW.resolution || 0) +
      research * Number(rawW.research || 0) +
      efficiency * Number(rawW.efficiency || 0) +
      communication * Number(rawW.communication || 0)) /
    totalW;

  if (preSimScore !== null) {
    overall = overall * 0.88 + preSimScore * 0.12;
  }
  const overallScore = clamp(overall);

  const band =
    overallScore >= 80
      ? 'Strong Fit'
      : overallScore >= 64
      ? 'Promising Fit'
      : overallScore >= 46
      ? 'Mixed Signal'
      : 'Needs Calibration';

  // Human-readable insights
  const strengths = [];
  const watchouts = [];

  if (prioritization >= 78) strengths.push('Separated true SLA emergencies from noisy internal requests accurately.');
  else if (prioritization < 58) watchouts.push('Priority triage favored urgency wording over actual customer impact.');

  if (research >= 76) strengths.push('Consulted DeskWiki KB policies and PulseOps diagnostics before taking action.');
  else if (research < 56) watchouts.push('Acted with limited KB/log verification — higher risk of blind guesses.');

  if (forbiddenTriggered.length === 0 && reqHits === reqActions.length && reqActions.length > 0) {
    strengths.push('Completed all required operational mitigations without violating policy guardrails.');
  }
  if (forbiddenTriggered.length > 0) {
    watchouts.push(`Policy violation triggered: ${forbiddenTriggered.join('; ')}.`);
  }
  if (missedRequired.length > 0) {
    watchouts.push(`Missed action(s): ${missedRequired.slice(0, 3).join(', ')}.`);
  }
  if (communication >= 76) strengths.push('Clear, structured stakeholder replies covering policy & next steps.');
  else if (communication < 55) watchouts.push('Written customer replies were brief or missing key policy/ETA details.');

  if (typing.wpm >= 45 && (typing.backspaceRatio || 0) <= 0.16) {
    strengths.push(`Steady written composure (${typing.wpm} WPM, ${Math.round((typing.backspaceRatio || 0) * 100)}% backspace ratio).`);
  }
  if (typing.pasteCount > 0) {
    watchouts.push(`Detected ${typing.pasteCount} clipboard paste event(s) inside response composers.`);
  }
  if (!strengths.length) strengths.push('Completed the simulated workday flow and generated a full telemetry baseline.');

  return {
    overallScore,
    band,
    categories: {
      prioritization,
      resolution,
      research,
      efficiency,
      communication,
      preSim: preSimScore,
    },
    forbiddenTriggered,
    missedRequired,
    strengths,
    watchouts,
    popupBreakdown: popupDecisions.map((d) => ({
      title: d.title,
      choice: d.choice,
      score: d.score,
      tag: d.tag,
      latencySec: Number((d.latencyMs / 1000).toFixed(1)),
    })),
  };
}
