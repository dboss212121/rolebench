/**
 * Workday Simulator Telemetry Recorder
 * Captures clickstream, app switches, KB searches, article dwell times,
 * research-before-action provenance, popup latency/decisions, and per-composer
 * keystroke/typing analytics (WPM, backspace ratio, paste count, first-key latency).
 */

export class WorkdayTelemetry {
  constructor(nowFn = () => Date.now()) {
    this.now = nowFn;
    this.startedAt = this.now();
    this.events = [];
    this.totalClicks = 0;
    this.appSwitches = 0;
    this.lastApp = null;
    this.recentApps = [];
    this.kbSearches = [];
    this.kbViewed = new Set();
    this.kbOpenStartedAt = null;
    this.kbOpenId = null;
    this.kbDwellMs = {};
    this.backendInspected = new Set();
    this.firstActionClickIndex = null;
    this.firstActionMs = null;
    this.ticketUpdateOrder = [];
    this.composers = {};
    this.popupShownAt = {};
    this.popupDecisions = [];
    this.actionsTaken = [];
  }

  elapsedMs() {
    return Math.max(0, this.now() - this.startedAt);
  }

  record(type, payload = {}) {
    const ev = {
      elapsedMs: this.elapsedMs(),
      type,
      app: payload.app || this.lastApp || 'sim',
      target: payload.target || '',
      detail: payload.detail || '',
      meta: payload.meta || null,
    };
    this.events.push(ev);
    return ev;
  }

  recordClick(label, app = null) {
    this.totalClicks++;
    this.record('click', { app: app || this.lastApp, target: label, detail: `Click: ${label}` });
  }

  recordAppSwitch(nextApp) {
    this.closeKbDwell();
    if (this.lastApp === nextApp) return;
    this.appSwitches++;
    this.lastApp = nextApp;
    this.recentApps.push(nextApp);
    const labelMap = {
      brief: 'Brief',
      mail: 'Mail',
      jira: 'Jira',
      kb: 'KB',
      ops: 'Ops',
    };
    this.record('app_switch', {
      app: nextApp,
      target: labelMap[nextApp] || nextApp,
      detail: `Switched to ${labelMap[nextApp] || nextApp}`,
    });
  }

  recordKbSearch(query, resultCount = 0) {
    const q = String(query || '').trim();
    if (!q) return;
    this.kbSearches.push(q);
    this.record('kb_search', {
      app: 'kb',
      target: q,
      detail: `Searched KB "${q}" (${resultCount} hits)`,
      meta: { resultCount },
    });
  }

  recordKbView(articleId, title = '') {
    this.closeKbDwell();
    this.kbViewed.add(articleId);
    this.kbOpenId = articleId;
    this.kbOpenStartedAt = this.now();
    this.record('kb_view', {
      app: 'kb',
      target: articleId,
      detail: `Opened KB: ${title || articleId}`,
    });
  }

  closeKbDwell() {
    if (this.kbOpenId && this.kbOpenStartedAt !== null) {
      const dwell = Math.max(0, this.now() - this.kbOpenStartedAt);
      this.kbDwellMs[this.kbOpenId] = (this.kbDwellMs[this.kbOpenId] || 0) + dwell;
    }
    this.kbOpenId = null;
    this.kbOpenStartedAt = null;
  }

  recordBackendInspect(section) {
    this.backendInspected.add(section);
    this.record('ops_inspect', {
      app: 'ops',
      target: section,
      detail: `Inspected PulseOps ${section}`,
    });
  }

  markMeaningfulAction() {
    if (this.firstActionClickIndex === null) {
      this.firstActionClickIndex = Math.max(1, this.totalClicks);
      this.firstActionMs = this.elapsedMs();
    }
  }

  recordOpsAction(actionId, label, relevantKbId = null) {
    this.markMeaningfulAction();
    const consultedRelevantKb = relevantKbId ? this.kbViewed.has(relevantKbId) : this.kbViewed.size > 0;
    const checkedLogsFirst = this.backendInspected.has('logs') || this.backendInspected.has('accounts');
    this.actionsTaken.push({
      type: 'ops_action',
      id: actionId,
      label,
      consultedRelevantKb,
      checkedLogsFirst,
      elapsedMs: this.elapsedMs(),
    });
    this.record('ops_action', {
      app: 'ops',
      target: actionId,
      detail: `${label}${consultedRelevantKb ? ' (KB checked first)' : ' (acted before KB)'}`,
      meta: { consultedRelevantKb, checkedLogsFirst },
    });
  }

  recordFlagToggle(flagId, enabled, relevantKbId = null) {
    this.markMeaningfulAction();
    const actionType = enabled ? 'flag_on' : 'flag_off';
    const consultedRelevantKb = relevantKbId ? this.kbViewed.has(relevantKbId) : this.kbViewed.size > 0;
    this.actionsTaken.push({
      type: actionType,
      id: flagId,
      label: `${enabled ? 'Enabled' : 'Disabled'} ${flagId}`,
      consultedRelevantKb,
      checkedLogsFirst: this.backendInspected.has('logs'),
      elapsedMs: this.elapsedMs(),
    });
    this.record('ops_flag', {
      app: 'ops',
      target: flagId,
      detail: `Toggled ${enabled ? 'ON' : 'OFF'} ${flagId}`,
      meta: { enabled, consultedRelevantKb },
    });
  }

  recordTicketUpdate(ticketId, summary) {
    this.markMeaningfulAction();
    if (!this.ticketUpdateOrder.includes(ticketId)) {
      this.ticketUpdateOrder.push(ticketId);
    }
    this.record('ticket_update', {
      app: 'jira',
      target: ticketId,
      detail: `Updated ${ticketId}: ${summary}`,
    });
  }

  recordEmailReply(emailId, recipient, text) {
    this.markMeaningfulAction();
    this.record('email_reply', {
      app: 'mail',
      target: emailId,
      detail: `Replied to ${recipient} (${String(text || '').trim().split(/\s+/).filter(Boolean).length} words)`,
    });
  }

  recordPopupShown(popupId, title) {
    if (!this.popupShownAt[popupId]) {
      this.popupShownAt[popupId] = this.now();
      this.record('popup_shown', {
        app: 'popup',
        target: popupId,
        detail: `Interruption shown: ${title}`,
      });
    }
  }

  recordPopupDecision(popupId, title, option) {
    this.markMeaningfulAction();
    const shown = this.popupShownAt[popupId] || this.now();
    const latencyMs = Math.max(0, this.now() - shown);
    this.popupDecisions.push({
      popupId,
      title,
      optionId: option.id,
      choice: option.label,
      score: option.score,
      tag: option.tag || '',
      latencyMs,
    });
    this.record('popup_decide', {
      app: 'popup',
      target: popupId,
      detail: `Popup "${title}" → ${option.label} (${(latencyMs / 1000).toFixed(1)}s)`,
      meta: { score: option.score, latencyMs },
    });
  }

  recordKeydown(composerId, key) {
    if (!this.composers[composerId]) {
      this.composers[composerId] = {
        openedAt: this.now(),
        firstKeyAt: null,
        lastKeyAt: null,
        totalKeys: 0,
        printableKeys: 0,
        backspaces: 0,
        pasteCount: 0,
      };
    }
    const c = this.composers[composerId];
    const ts = this.now();
    if (c.firstKeyAt === null) c.firstKeyAt = ts;
    c.lastKeyAt = ts;
    c.totalKeys++;
    if (key === 'Backspace' || key === 'Delete') {
      c.backspaces++;
    } else if (typeof key === 'string' && key.length === 1) {
      c.printableKeys++;
    }
  }

  recordPaste(composerId) {
    if (!this.composers[composerId]) {
      this.recordKeydown(composerId, '');
    }
    this.composers[composerId].pasteCount++;
  }

  computeTypingSummary() {
    const entries = Object.values(this.composers);
    let totalKeys = 0;
    let printableKeys = 0;
    let backspaces = 0;
    let pasteCount = 0;
    let activeMs = 0;
    const latencies = [];

    for (const c of entries) {
      totalKeys += c.totalKeys;
      printableKeys += c.printableKeys;
      backspaces += c.backspaces;
      pasteCount += c.pasteCount;
      if (c.firstKeyAt !== null && c.lastKeyAt !== null) {
        activeMs += Math.max(1000, c.lastKeyAt - c.firstKeyAt);
        latencies.push(Math.max(0, c.firstKeyAt - c.openedAt));
      }
    }

    const minutes = activeMs / 60000;
    const wpm = minutes > 0 && printableKeys > 0 ? Math.round((printableKeys / 5) / minutes) : 0;
    const backspaceRatio = totalKeys > 0 ? Number((backspaces / totalKeys).toFixed(2)) : 0;
    const firstKeyLatencyMs = latencies.length
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

    return {
      totalKeys,
      printableKeys,
      backspaces,
      backspaceRatio,
      wpm: Math.min(180, wpm),
      pasteCount,
      firstKeyLatencyMs,
    };
  }

  finalize(finalState = {}) {
    this.closeKbDwell();
    const durationMs = this.elapsedMs();
    const resolvedCount = Math.max(
      1,
      this.actionsTaken.length + Object.keys(finalState.replies || {}).length
    );

    // Measure back-and-forth app bounce ratio (A -> B -> A)
    let bounces = 0;
    for (let i = 2; i < this.recentApps.length; i++) {
      if (this.recentApps[i] === this.recentApps[i - 2]) bounces++;
    }
    const redundantSwitchPct = this.recentApps.length > 2
      ? Math.round((bounces / (this.recentApps.length - 2)) * 100)
      : 0;

    const researchedActions = this.actionsTaken.filter((a) => a.consultedRelevantKb).length;
    const researchBeforeActionPct = this.actionsTaken.length
      ? Math.round((researchedActions / this.actionsTaken.length) * 100)
      : 0;

    const replies = Object.values(finalState.replies || {}).map((r) => ({
      to: r.to || r.emailId,
      emailId: r.emailId,
      text: r.text,
    }));

    return {
      durationMs,
      totalClicks: this.totalClicks,
      clicksToFirstAction: this.firstActionClickIndex || this.totalClicks || 0,
      firstActionMs: this.firstActionMs || durationMs,
      avgClicksPerResolution: Number((this.totalClicks / resolvedCount).toFixed(1)),
      appSwitches: this.appSwitches,
      redundantSwitchPct,
      kbSearches: [...this.kbSearches],
      kbViewed: Array.from(this.kbViewed),
      kbDwellMs: { ...this.kbDwellMs },
      backendInspected: Array.from(this.backendInspected),
      researchBeforeActionPct,
      actionsTaken: [...this.actionsTaken],
      ticketUpdateOrder: [...this.ticketUpdateOrder],
      popupDecisions: [...this.popupDecisions],
      typing: this.computeTypingSummary(),
      replies,
      events: [...this.events],
    };
  }
}
