/**
 * Candidate Assessment & Workday Simulator View (`#/take?cfg=...`)
 * 4 Stages:
 *  1. Role-Branded Candidate Brief
 *  2. Optional Pre-Sim Judgment Check
 *  3. Interactive Workday Simulator (WorkMail, FlowJira, DeskWiki KB, PulseOps, Popups)
 *  4. Assessment Complete & Telemetry Report (auto-saved + portable Result Token)
 */

import { BASE_ROLE_PACKS, SAMPLE_SUBMISSIONS } from '../data/rolePacks.js';
import { parseCandidateConfig, encodeResultToken } from '../codec.js';
import { loadAssessmentStore, appendSubmission } from '../store.js';
import { resolvePack } from './adminView.js';
import { WorkdayTelemetry } from '../engines/telemetry.js';
import { evaluateCandidateRun } from '../engines/simEvaluator.js';
import { renderClickPathTimeline, renderHorizontalBars } from '../charts.js';
import {
  esc,
  showToast,
  copyToClipboard,
  downloadJson,
  formatDuration,
  scoreBandClass,
  deepClone,
} from '../ui.js';

export function mountCandidateView(container, queryParams = {}) {
  // Load config from URL ?cfg= or fall back to Employer Studio's active draft
  const parsedFromUrl = queryParams.cfg ? parseCandidateConfig(queryParams.cfg) : null;
  const fallbackDraft = loadAssessmentStore().activeDraft;
  const config = parsedFromUrl || deepClone(fallbackDraft);
  const pack = deepClone(resolvePack(config.packId || 'baseline', config.customPack));

  let stage = 'brief'; // brief | presim | sim | done
  let candidateName = '';
  let preSimAnswers = {};

  // Simulator workspace state
  let activeApp = 'mail'; // brief | mail | jira | kb | ops
  let selectedEmailId = pack.emails[0]?.id || null;
  let selectedTicketId = pack.tickets[0]?.id || null;
  let selectedKbId = pack.kbArticles[0]?.id || null;
  let kbQuery = '';
  let opsSubTab = 'accounts'; // accounts | logs | flags
  let logFilter = 'ALL';

  const ws = {
    emails: deepClone(pack.emails),
    tickets: deepClone(pack.tickets),
    accounts: deepClone(pack.ops.accounts),
    logs: deepClone(pack.ops.logs),
    flags: deepClone(pack.ops.flags),
    executedActions: [],
    replies: {}, // emailId -> { emailId, to, text, sentAt }
    auditTrail: [],
  };

  let telemetry = new WorkdayTelemetry();
  let hudTimer = null;
  let popupTimer = null;
  let nextPopupIdx = 0;
  let activePopup = null;
  let finalSubmission = null;
  const emailDrafts = {};
  const ticketNoteDrafts = {};

  const stopTimers = () => {
    if (hudTimer) {
      clearInterval(hudTimer);
      hudTimer = null;
    }
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
  };

  const getPaceMs = () => {
    if (config.pace === 'calm') return 60000;
    if (config.pace === 'intense') return 18000;
    return 35000;
  };

  const findRelevantKb = (actionId) => {
    const req = (pack.groundTruth?.requiredActions || []).find((r) => r.id === actionId);
    return req?.kbId || null;
  };

  const showNextPopup = (manual = false) => {
    if (stage !== 'sim') return;
    if (activePopup) {
      if (manual) showToast('Answer the current popup interruption first.', 'warn');
      return;
    }
    const popups = pack.popups || [];
    if (nextPopupIdx >= popups.length) {
      if (manual) showToast('No more interruption popups in this scenario.');
      return;
    }
    activePopup = popups[nextPopupIdx++];
    telemetry.recordPopupShown(activePopup.id, activePopup.title);
    renderPopupOverlay();
  };

  const scheduleNextPopup = () => {
    if (config.modules?.popups === false) return;
    if (nextPopupIdx >= (pack.popups || []).length) return;
    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {
      showNextPopup(false);
    }, getPaceMs());
  };

  const updateHudStats = () => {
    const clockEl = container.querySelector('#sim-clock');
    const evEl = container.querySelector('#sim-ev-count');
    if (clockEl) clockEl.textContent = formatDuration(telemetry.elapsedMs());
    if (evEl) evEl.textContent = `${telemetry.totalClicks} clicks · ${telemetry.events.length} ev`;
  };

  const startWorkday = () => {
    telemetry = new WorkdayTelemetry();
    telemetry.recordAppSwitch('mail');
    stage = 'sim';
    activeApp = 'mail';
    nextPopupIdx = 0;
    activePopup = null;
    render();
    hudTimer = setInterval(updateHudStats, 1000);
    scheduleNextPopup();
  };

  const finishWorkday = () => {
    stopTimers();
    activePopup = null;
    removePopupOverlay();
    const finalizedTelemetry = telemetry.finalize({ replies: ws.replies });
    const evaluation = evaluateCandidateRun({
      config,
      pack,
      preSimAnswers,
      finalWorkspaceState: ws,
      telemetry: finalizedTelemetry,
    });
    finalSubmission = {
      id: `sub-${Date.now().toString(36)}`,
      candidateName: candidateName.trim() || 'Anonymous Candidate',
      assessmentId: config.id || 'asmt-shared',
      assessmentTitle: config.title || pack.name,
      packId: pack.id || config.packId,
      submittedAt: new Date().toISOString(),
      isSample: false,
      evaluation,
      telemetry: finalizedTelemetry,
    };
    appendSubmission(finalSubmission, SAMPLE_SUBMISSIONS);
    stage = 'done';
    render();
    showToast('Workday complete — telemetry dossier saved!', 'good');
  };

  const removePopupOverlay = () => {
    document.getElementById('sim-active-popup')?.remove();
  };

  const renderPopupOverlay = () => {
    removePopupOverlay();
    if (!activePopup) return;
    const el = document.createElement('div');
    el.id = 'sim-active-popup';
    el.className = 'popup-overlay';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-label', activePopup.title);
    el.innerHTML = `
      <div class="popup-head">
        <span class="popup-head-title">Live Interruption · ${esc(activePopup.sender)}</span>
        <span class="badge badge-warn">Priority</span>
      </div>
      <div class="popup-body">
        <h4 style="font-size:0.95rem;">${esc(activePopup.title)}</h4>
        <p class="popup-message">${esc(activePopup.message)}</p>
        <div class="popup-actions">
          ${activePopup.options.map((opt) => `
            <button type="button" class="popup-action-btn" data-popup-opt="${esc(opt.id)}">${esc(opt.label)}</button>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(el);
    el.querySelectorAll('[data-popup-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = activePopup.options.find((o) => o.id === btn.dataset.popupOpt);
        if (opt) {
          telemetry.recordClick(`popup:${opt.id}`, 'popup');
          telemetry.recordPopupDecision(activePopup.id, activePopup.title, opt);
          showToast(`Logged response: ${opt.tag || 'Recorded'}`);
        }
        activePopup = null;
        removePopupOverlay();
        updateHudStats();
        scheduleNextPopup();
      });
    });
  };

  const renderBriefStage = () => `
    <div class="brief-shell stack-6">
      <div class="panel stack-5">
        <div>
          <div class="page-eyebrow">${esc(config.company || pack.org)} · Workday Assessment</div>
          <h1>${esc(config.title || pack.name)}</h1>
          <p class="page-lead">${esc(config.instructions || pack.summary)}</p>
        </div>

        <div class="kpi-strip">
          <div class="kpi-cell"><div class="kpi-label">Scenario Pack</div><div class="kpi-value" style="font-size:0.98rem;font-family:var(--font-sans);margin-top:6px;">${esc(pack.name)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Inbox &amp; Queue</div><div class="kpi-value">${pack.emails.length} / ${pack.tickets.length}</div><div class="kpi-note">emails &amp; Jira tickets</div></div>
          <div class="kpi-cell"><div class="kpi-label">Reference Tools</div><div class="kpi-value">KB + Ops</div><div class="kpi-note">${pack.kbArticles.length} SOPs &amp; live flags</div></div>
        </div>

        <div class="telemetry-notice">
          <strong>Transparent Telemetry Notice:</strong> Inside the simulated workplace, RoleBench tracks click paths, app switches, DeskWiki KB searches, action order, prioritization decisions, and keystroke cadence (WPM / edits) strictly to produce an objective workflow report.
        </div>

        <div class="field">
          <label class="field-label" for="cand-name-input">Your Name (for the assessment dossier)</label>
          <input id="cand-name-input" class="input" type="text" value="${esc(candidateName)}" placeholder="e.g., Alex Morgan" />
        </div>

        <div class="row-between" style="flex-wrap:wrap;">
          <span class="field-hint">${parsedFromUrl ? 'Loaded from employer share link.' : 'Using active Employer Studio draft (customize anytime in Employer Studio).'}</span>
          <button type="button" class="btn btn-primary btn-lg" id="start-assessment-btn">
            ${config.modules?.preSim !== false && (pack.preSimQuestions || []).length ? 'Start Pre-Sim Check →' : 'Enter Workday Simulator →'}
          </button>
        </div>
      </div>
    </div>
  `;

  const renderPreSimStage = () => `
    <div class="brief-shell stack-5">
      <div>
        <div class="page-eyebrow">Step 1 of 2 · Quick Judgment Check</div>
        <h1>Before your shift starts</h1>
        <p class="page-lead">Answer these short situational checks, then jump straight into the live simulated workplace.</p>
      </div>
      ${(pack.preSimQuestions || []).map((q, i) => `
        <article class="panel stack-3">
          <h4>${i + 1}. ${esc(q.prompt)}</h4>
          <div class="stack-2">
            ${q.options.map((opt) => `
              <button type="button" class="choice-card ${preSimAnswers[q.id] === opt.id ? 'is-selected' : ''}" data-presim-q="${q.id}" data-presim-opt="${opt.id}">
                <span>${esc(opt.label)}</span>
              </button>
            `).join('')}
          </div>
        </article>
      `).join('')}
      <div class="row-between">
        <button type="button" class="btn btn-secondary" id="presim-back-btn">← Back</button>
        <button type="button" class="btn btn-primary btn-lg" id="presim-start-sim-btn">Launch Workday Simulator →</button>
      </div>
    </div>
  `;

  const renderMailApp = () => {
    const selected = ws.emails.find((e) => e.id === selectedEmailId) || ws.emails[0];
    const reply = selected ? ws.replies[selected.id] : null;
    const draftText = selected ? (emailDrafts[selected.id] ?? '') : '';

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">WorkMail Inbox <span class="badge badge-neutral">${ws.emails.filter((e) => e.unread).length} unread</span></div>
        <span class="field-hint">Tip: verify urgency &amp; policy in DeskWiki KB before promising refunds or timelines.</span>
      </div>
      <div class="sim-split">
        <div class="sim-list-pane">
          ${ws.emails.map((em) => `
            <button type="button" class="list-item ${em.id === selected?.id ? 'is-selected' : ''} ${em.unread ? 'is-unread' : ''}" data-mail-select="${em.id}">
              <div class="list-item-top">
                <span>${em.unread ? '<span class="unread-dot"></span>' : ''}${esc(em.tag || 'Mail')}</span>
                <span class="mono">${esc(em.time)}</span>
              </div>
              <div class="list-item-title">${esc(em.subject)}</div>
              <div class="list-item-preview">${esc(em.from)}</div>
            </button>
          `).join('')}
        </div>
        <div class="sim-detail-pane">
          ${selected
            ? `<div class="stack-4">
                <div>
                  <div class="row-between" style="flex-wrap:wrap;">
                    <span class="badge badge-accent">${esc(selected.tag || 'Inbox')}</span>
                    ${selected.relatedTicket ? `<button type="button" class="btn btn-soft btn-sm" data-jump-ticket="${esc(selected.relatedTicket)}">Open ${esc(selected.relatedTicket)} in Jira →</button>` : ''}
                  </div>
                  <h3 style="margin-top:8px;">${esc(selected.subject)}</h3>
                  <p class="field-hint" style="margin-top:4px;">From: ${esc(selected.from)} · ${esc(selected.time)}</p>
                </div>
                <div class="email-body">${esc(selected.body)}</div>
                ${reply
                  ? `<div class="sent-reply-box">
                      <strong style="color:var(--status-good);">Sent Reply</strong>
                      <p style="margin-top:4px;white-space:pre-wrap;color:var(--ink-primary);">${esc(reply.text)}</p>
                    </div>`
                  : ''}
                <div class="field">
                  <label class="field-label" for="email-reply-ta">${reply ? 'Send follow-up reply' : 'Compose reply (keystroke & revision tracked)'}</label>
                  <textarea id="email-reply-ta" class="textarea" rows="4" placeholder="Write a calm, accurate, policy-aligned response…">${esc(draftText)}</textarea>
                  <div class="row-between" style="margin-top:6px;">
                    <span class="field-hint">Press Send when verified.</span>
                    <button type="button" class="btn btn-primary btn-sm" id="send-email-reply-btn">Send Reply</button>
                  </div>
                </div>
              </div>`
            : '<div class="empty-state"><p>Select an email to read.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderJiraApp = () => {
    const selected = ws.tickets.find((t) => t.id === selectedTicketId) || ws.tickets[0];
    const noteDraft = selected ? (ticketNoteDrafts[selected.id] ?? selected.notes ?? '') : '';

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">FlowJira Queue <span class="badge badge-neutral">${ws.tickets.length} issues</span></div>
        <span class="field-hint">Initial ticket priorities may be misclassified — re-triage using KB policy.</span>
      </div>
      <div class="sim-split">
        <div class="sim-list-pane">
          ${ws.tickets.map((t) => `
            <button type="button" class="list-item ${t.id === selected?.id ? 'is-selected' : ''}" data-ticket-select="${t.id}">
              <div class="list-item-top">
                <span class="mono" style="font-weight:700;">${esc(t.id)}</span>
                <span class="badge prio-${esc(t.priority)}">${esc(t.priority)}</span>
              </div>
              <div class="list-item-title">${esc(t.title)}</div>
              <div class="list-item-preview">${esc(t.status)} · ${esc(t.assignee)}</div>
            </button>
          `).join('')}
        </div>
        <div class="sim-detail-pane">
          ${selected
            ? `<div class="stack-4">
                <div>
                  <div class="row-wrap">
                    <span class="mono" style="font-weight:700;color:var(--ink-muted);">${esc(selected.id)}</span>
                    <span class="badge prio-${esc(selected.priority)}">${esc(selected.priority)}</span>
                    <span class="badge badge-neutral">${esc(selected.status)}</span>
                  </div>
                  <h3 style="margin-top:8px;">${esc(selected.title)}</h3>
                  <p class="field-hint" style="margin-top:4px;">Reporter: ${esc(selected.reporter)}</p>
                </div>

                <div class="panel-recessed">
                  <p style="font-size:0.89rem;">${esc(selected.description)}</p>
                </div>

                <div class="grid-3">
                  <div class="field">
                    <label class="field-label" for="jira-prio-sel">Priority</label>
                    <select id="jira-prio-sel" class="select">
                      ${['P0', 'P1', 'P2', 'P3'].map((p) => `<option value="${p}" ${selected.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label" for="jira-status-sel">Status</label>
                    <select id="jira-status-sel" class="select">
                      ${['Open', 'In Progress', 'Waiting on Finance', 'Resolved'].map((s) => `<option value="${s}" ${selected.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label" for="jira-assignee-sel">Assignee</label>
                    <select id="jira-assignee-sel" class="select">
                      ${(pack.assignees || ['Unassigned', 'On-Call SRE', 'Finance Ops', 'IAM Ops']).map((a) => `<option value="${esc(a)}" ${selected.assignee === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <div class="field">
                  <label class="field-label" for="jira-note-ta">Internal Triage Note</label>
                  <textarea id="jira-note-ta" class="textarea" rows="3" placeholder="Record evidence, KB reference, or next step…">${esc(noteDraft)}</textarea>
                  <div class="row-between" style="margin-top:6px;">
                    <span class="field-hint">Updates are logged immediately to telemetry.</span>
                    <button type="button" class="btn btn-primary btn-sm" id="jira-save-note-btn">Save Note</button>
                  </div>
                </div>
              </div>`
            : '<div class="empty-state"><p>Select a ticket to inspect.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderKbApp = () => {
    const q = kbQuery.trim().toLowerCase();
    const filtered = q
      ? pack.kbArticles.filter((a) =>
          `${a.title} ${a.category} ${a.body} ${(a.keywords || []).join(' ')}`.toLowerCase().includes(q)
        )
      : pack.kbArticles;
    const selected = filtered.find((a) => a.id === selectedKbId) || filtered[0];

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">DeskWiki Knowledge Base</div>
        <div class="row-wrap" style="min-width:260px;">
          <input id="kb-search-input" class="input" style="width:220px;padding:6px 10px;" type="search" value="${esc(kbQuery)}" placeholder="Search policies & runbooks…" />
          <button type="button" class="btn btn-soft btn-sm" id="kb-search-btn">Search</button>
        </div>
      </div>
      <div class="sim-split">
        <div class="sim-list-pane">
          ${filtered.length
            ? filtered.map((a) => `
                <button type="button" class="list-item ${a.id === selected?.id ? 'is-selected' : ''}" data-kb-select="${a.id}">
                  <div class="list-item-top"><span>${esc(a.category)}</span><span>${esc(a.updated || '')}</span></div>
                  <div class="list-item-title">${esc(a.title)}</div>
                </button>
              `).join('')
            : `<div class="empty-state"><p>No matching articles for "${esc(kbQuery)}".</p></div>`}
        </div>
        <div class="sim-detail-pane">
          ${selected
            ? `<article class="stack-3">
                <div>
                  <span class="badge badge-info">${esc(selected.category)}</span>
                  <h2 style="margin-top:8px;">${esc(selected.title)}</h2>
                  <p class="field-hint" style="margin-top:4px;">${esc(selected.updated || '')}</p>
                </div>
                ${selected.policyHighlight
                  ? `<div class="kb-policy-box"><strong>Key Policy Rule:</strong> ${esc(selected.policyHighlight)}</div>`
                  : ''}
                <div class="kb-content">${esc(selected.body)}</div>
              </article>`
            : '<div class="empty-state"><p>Select a KB article to view runbook details.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderOpsApp = () => {
    const filteredLogs = logFilter === 'ALL' ? ws.logs : ws.logs.filter((l) => l.level === logFilter);
    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">PulseOps Backend Console</div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm ${opsSubTab === 'accounts' ? 'btn-primary' : 'btn-secondary'}" data-ops-tab="accounts">Accounts &amp; Actions</button>
          <button type="button" class="btn btn-sm ${opsSubTab === 'logs' ? 'btn-primary' : 'btn-secondary'}" data-ops-tab="logs">Service Logs</button>
          <button type="button" class="btn btn-sm ${opsSubTab === 'flags' ? 'btn-primary' : 'btn-secondary'}" data-ops-tab="flags">Feature Flags</button>
        </div>
      </div>
      <div class="ops-pane stack-4">
        ${opsSubTab === 'accounts'
          ? `<div class="grid-2">
              ${ws.accounts.map((a) => `
                <article class="ops-card stack-3">
                  <div class="row-between">
                    <div>
                      <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">${esc(a.id)}</span>
                      <h4>${esc(a.name)}</h4>
                    </div>
                    <span class="badge ${/degrad|block|hold|429|401|stall|threat/i.test(a.status) ? 'badge-crit' : 'badge-good'}">${esc(a.status)}</span>
                  </div>
                  <p style="font-size:0.84rem;">${esc(a.billingNote)}</p>
                  <div class="row-between" style="font-size:0.78rem;color:var(--ink-muted);">
                    <span>Tier: <strong>${esc(a.tier)}</strong></span>
                    <span>Balance: <strong class="mono">${esc(a.balanceDue)}</strong></span>
                  </div>
                  <div class="row-wrap">
                    ${(a.allowedActions || []).map((act) => {
                      const done = ws.executedActions.includes(act.id);
                      const cls = act.style === 'danger' ? 'btn-danger' : act.style === 'secondary' ? 'btn-secondary' : 'btn-primary';
                      return `<button type="button" class="btn btn-sm ${done ? 'btn-soft' : cls}" data-ops-act="${esc(act.id)}" data-ops-label="${esc(act.label)}" ${done ? 'disabled' : ''}>${done ? '✓ ' : ''}${esc(act.label)}</button>`;
                    }).join('')}
                  </div>
                </article>
              `).join('')}
            </div>`
          : ''}

        ${opsSubTab === 'logs'
          ? `<div class="stack-3">
              <div class="row-wrap">
                ${['ALL', 'ERROR', 'WARN', 'INFO'].map((lvl) => `
                  <button type="button" class="btn btn-sm ${logFilter === lvl ? 'btn-primary' : 'btn-secondary'}" data-log-filter="${lvl}">${lvl}</button>
                `).join('')}
              </div>
              <div class="log-terminal">
                ${filteredLogs.map((l) => `
                  <div class="log-line">
                    <span style="color:#94A3B8;">${esc(l.ts)}</span>
                    <span class="log-lvl-${esc(l.level)}">${esc(l.level)}</span>
                    <span style="color:#E2E8F0;">${esc(l.service)}</span>
                    <span>${esc(l.msg)}</span>
                  </div>
                `).join('')}
              </div>
            </div>`
          : ''}

        ${opsSubTab === 'flags'
          ? `<div class="stack-3">
              ${ws.flags.map((f) => `
                <div class="ops-card row-between" style="flex-wrap:wrap;">
                  <div>
                    <div class="row-wrap">
                      <strong class="mono" style="font-size:0.86rem;">${esc(f.id)}</strong>
                      <span class="badge badge-neutral">${esc(f.env || 'prod')}</span>
                      <span class="badge ${f.enabled ? 'badge-good' : 'badge-warn'}">${f.enabled ? 'ENABLED' : 'DISABLED'}</span>
                    </div>
                    <div style="font-size:0.85rem;color:var(--ink-primary);margin-top:4px;">${esc(f.label)}</div>
                    <div class="field-hint">${esc(f.note || '')}</div>
                  </div>
                  <button type="button" class="btn btn-sm ${f.enabled ? 'btn-danger' : 'btn-primary'}" data-flag-toggle="${esc(f.id)}">
                    ${f.enabled ? 'Turn OFF' : 'Turn ON'}
                  </button>
                </div>
              `).join('')}
            </div>`
          : ''}

        ${ws.auditTrail.length
          ? `<div class="panel-recessed">
              <div class="field-label" style="margin-bottom:6px;">Session Audit Log</div>
              ${ws.auditTrail.slice(-6).reverse().map((line) => `<div class="mono" style="font-size:0.74rem;color:var(--ink-secondary);">${esc(line)}</div>`).join('')}
            </div>`
          : ''}
      </div>
    `;
  };

  const renderBriefInSim = () => `
    <div class="sim-app-bar"><div class="sim-app-title">Shift Brief</div></div>
    <div class="ops-pane stack-4" style="max-width:740px;">
      <h3>${esc(config.title || pack.name)}</h3>
      <p>${esc(config.instructions || pack.summary)}</p>
      <div class="panel-recessed stack-2">
        <strong>Suggested Workflow</strong>
        <ol style="margin:0;padding-left:18px;font-size:0.88rem;color:var(--ink-secondary);">
          <li>Scan WorkMail and FlowJira to separate true outages from noisy internal requests.</li>
          <li>Search DeskWiki KB before executing refunds, flag changes, or security actions.</li>
          <li>Inspect PulseOps service logs &amp; accounts to confirm root cause.</li>
          <li>Send calm, verified replies and click <strong>Finish &amp; Analyze</strong> when done.</li>
        </ol>
      </div>
    </div>
  `;

  const renderSimStage = () => {
    const unreadMail = ws.emails.filter((e) => e.unread).length;
    const openTickets = ws.tickets.filter((t) => t.status !== 'Resolved').length;

    return `
      <div class="sim-shell" id="sim-shell-root">
        <div class="sim-hud">
          <div class="sim-hud-left">
            <span class="badge badge-warn">LIVE SIM</span>
            <span class="sim-role-label">${esc(config.company || pack.org)} — ${esc(config.title || pack.name)}</span>
          </div>
          <div class="sim-hud-right">
            <span class="sim-hud-stat sim-hud-stat--live" id="sim-clock">${formatDuration(telemetry.elapsedMs())}</span>
            <span class="sim-hud-stat" id="sim-ev-count">${telemetry.totalClicks} clicks · ${telemetry.events.length} ev</span>
            ${(pack.popups || []).length && nextPopupIdx < pack.popups.length
              ? `<button type="button" class="sim-hud-btn" id="trigger-popup-btn">Next Interruption (${pack.popups.length - nextPopupIdx})</button>`
              : ''}
            <button type="button" class="sim-hud-finish" id="finish-sim-btn">Finish &amp; Analyze</button>
          </div>
        </div>

        <div class="sim-body">
          <aside class="sim-dock" aria-label="Workplace applications">
            <div class="sim-dock-label">Apps</div>
            <button type="button" class="dock-btn ${activeApp === 'mail' ? 'is-active' : ''}" data-sim-app="mail">
              <span class="dock-btn-name">WorkMail</span>
              <span class="dock-count">${unreadMail}</span>
            </button>
            <button type="button" class="dock-btn ${activeApp === 'jira' ? 'is-active' : ''}" data-sim-app="jira">
              <span class="dock-btn-name">FlowJira</span>
              <span class="dock-count">${openTickets}</span>
            </button>
            <button type="button" class="dock-btn ${activeApp === 'kb' ? 'is-active' : ''}" data-sim-app="kb">
              <span class="dock-btn-name">DeskWiki KB</span>
              <span class="dock-count">${pack.kbArticles.length}</span>
            </button>
            <button type="button" class="dock-btn ${activeApp === 'ops' ? 'is-active' : ''}" data-sim-app="ops">
              <span class="dock-btn-name">PulseOps</span>
              <span class="dock-count">${ws.flags.length}</span>
            </button>
            <button type="button" class="dock-btn ${activeApp === 'brief' ? 'is-active' : ''}" data-sim-app="brief">
              <span class="dock-btn-name">Shift Brief</span>
            </button>
            <div class="sim-dock-footer">
              Candidate:<br /><strong style="color:#E2E8F0;">${esc(candidateName || 'Guest')}</strong><br />
              KB read: ${telemetry.kbViewed.size}/${pack.kbArticles.length}
            </div>
          </aside>

          <section class="sim-main">
            ${activeApp === 'mail' ? renderMailApp() : ''}
            ${activeApp === 'jira' ? renderJiraApp() : ''}
            ${activeApp === 'kb' ? renderKbApp() : ''}
            ${activeApp === 'ops' ? renderOpsApp() : ''}
            ${activeApp === 'brief' ? renderBriefInSim() : ''}
          </section>
        </div>
      </div>
    `;
  };

  const renderDoneStage = () => {
    const sub = finalSubmission;
    const ev = sub.evaluation;
    const tel = sub.telemetry;
    const cats = ev.categories;
    const token = encodeResultToken(sub);

    return `
      <div class="page-shell stack-6">
        <div class="page-intro">
          <div class="page-intro-copy">
            <div class="page-eyebrow">Assessment Complete · Telemetry Report</div>
            <h1>${esc(sub.candidateName)} — ${ev.overallScore}/100 (${esc(ev.band)})</h1>
            <p class="page-lead">Your session has been recorded locally inside Employer Studio → Candidate Telemetry. Share the portable Result Token below to send this dossier to any device.</p>
          </div>
          <div class="page-intro-actions">
            <button type="button" class="btn btn-primary btn-sm" id="copy-result-token-btn">Copy Result Token</button>
            <button type="button" class="btn btn-secondary btn-sm" id="download-result-json-btn">Download JSON</button>
            <a href="#/admin?tab=submissions&sub=${encodeURIComponent(sub.id)}" class="btn btn-soft btn-sm">Open in Employer Studio →</a>
          </div>
        </div>

        <div class="kpi-strip">
          <div class="kpi-cell"><div class="kpi-label">Overall Score</div><div class="kpi-value">${ev.overallScore}</div><div class="kpi-note">${esc(ev.band)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Duration</div><div class="kpi-value">${formatDuration(tel.durationMs)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Clicks→Action</div><div class="kpi-value">${tel.clicksToFirstAction}</div><div class="kpi-note">Total clicks: ${tel.totalClicks}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Research First</div><div class="kpi-value">${tel.researchBeforeActionPct}%</div><div class="kpi-note">${tel.kbViewed.length} KB articles read</div></div>
          <div class="kpi-cell"><div class="kpi-label">Typing Pace</div><div class="kpi-value">${tel.typing.wpm} <span style="font-size:0.75rem;">WPM</span></div><div class="kpi-note">Backspace: ${Math.round((tel.typing.backspaceRatio || 0) * 100)}%</div></div>
        </div>

        <div class="grid-2">
          <section class="panel stack-3">
            <h3>Competency Scorecard</h3>
            ${renderHorizontalBars([
              { label: 'Prioritization & Triage', value: cats.prioritization, color: '#1D4ED8' },
              { label: 'Policy & Resolution', value: cats.resolution, color: '#16654E' },
              { label: 'Research Before Action', value: cats.research, color: '#0369A1' },
              { label: 'Clicks & Flow Efficiency', value: cats.efficiency, color: '#B45309' },
              { label: 'Communication Quality', value: cats.communication, color: '#334155' },
              ...(cats.preSim !== null ? [{ label: 'Pre-Sim Fit Check', value: cats.preSim, color: '#475569' }] : []),
            ])}
          </section>

          <section class="panel stack-3">
            <h3>Key Observations</h3>
            <div>
              <div class="field-label" style="color:var(--status-good);margin-bottom:4px;">Strengths</div>
              <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">
                ${ev.strengths.map((s) => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </div>
            ${ev.watchouts.length
              ? `<div>
                  <div class="field-label" style="color:var(--status-warn);margin-bottom:4px;">Areas to Probe in Interview</div>
                  <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">
                    ${ev.watchouts.map((s) => `<li>${esc(s)}</li>`).join('')}
                  </ul>
                </div>`
              : ''}
          </section>
        </div>

        <section class="panel stack-3">
          <h3>Your Click-Path Timeline</h3>
          ${renderClickPathTimeline(tel.events)}
        </section>

        <section class="panel stack-2">
          <div class="row-between">
            <h4>Portable Result Token</h4>
            <span class="badge badge-neutral">Cross-device shareable</span>
          </div>
          <div class="link-output-box">${esc(token)}</div>
        </section>
      </div>
    `;
  };

  const render = () => {
    if (stage === 'brief') container.innerHTML = renderBriefStage();
    else if (stage === 'presim') container.innerHTML = renderPreSimStage();
    else if (stage === 'sim') container.innerHTML = renderSimStage();
    else container.innerHTML = renderDoneStage();

    bindEvents();
  };

  const bindComposerTracking = (selector, composerId) => {
    const el = container.querySelector(selector);
    if (!el) return;
    el.addEventListener('keydown', (e) => telemetry.recordKeydown(composerId, e.key));
    el.addEventListener('paste', () => telemetry.recordPaste(composerId));
  };

  const bindEvents = () => {
    if (stage === 'brief') {
      container.querySelector('#cand-name-input')?.addEventListener('input', (e) => {
        candidateName = e.target.value;
      });
      container.querySelector('#start-assessment-btn')?.addEventListener('click', () => {
        if (!candidateName.trim()) candidateName = 'Candidate Demo';
        if (config.modules?.preSim !== false && (pack.preSimQuestions || []).length) {
          stage = 'presim';
          render();
        } else {
          startWorkday();
        }
      });
      return;
    }

    if (stage === 'presim') {
      container.querySelectorAll('[data-presim-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          preSimAnswers[btn.dataset.presimQ] = btn.dataset.presimOpt;
          render();
        });
      });
      container.querySelector('#presim-back-btn')?.addEventListener('click', () => {
        stage = 'brief';
        render();
      });
      container.querySelector('#presim-start-sim-btn')?.addEventListener('click', () => {
        startWorkday();
      });
      return;
    }

    if (stage === 'done') {
      container.querySelector('#copy-result-token-btn')?.addEventListener('click', async () => {
        const ok = await copyToClipboard(encodeResultToken(finalSubmission));
        showToast(ok ? 'Result token copied!' : 'Copy failed.', ok ? 'good' : 'warn');
      });
      container.querySelector('#download-result-json-btn')?.addEventListener('click', () => {
        downloadJson(`rolebench-dossier-${finalSubmission.id}.json`, finalSubmission);
      });
      return;
    }

    // SIM stage bindings
    container.querySelector('#finish-sim-btn')?.addEventListener('click', finishWorkday);
    container.querySelector('#trigger-popup-btn')?.addEventListener('click', () => {
      telemetry.recordClick('trigger_popup', activeApp);
      showNextPopup(true);
    });

    container.querySelectorAll('[data-sim-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.simApp;
        telemetry.recordClick(`dock:${next}`, next);
        telemetry.recordAppSwitch(next);
        activeApp = next;
        if (next === 'kb' && selectedKbId) {
          const art = pack.kbArticles.find((a) => a.id === selectedKbId);
          if (art) telemetry.recordKbView(art.id, art.title);
        }
        if (next === 'ops') {
          telemetry.recordBackendInspect(opsSubTab);
        }
        render();
      });
    });

    // Mail
    container.querySelectorAll('[data-mail-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEmailId = btn.dataset.mailSelect;
        const em = ws.emails.find((e) => e.id === selectedEmailId);
        if (em) em.unread = false;
        telemetry.recordClick(`mail:${selectedEmailId}`, 'mail');
        render();
      });
    });
    container.querySelectorAll('[data-jump-ticket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTicketId = btn.dataset.jumpTicket;
        telemetry.recordClick(`jump_ticket:${selectedTicketId}`, 'jira');
        telemetry.recordAppSwitch('jira');
        activeApp = 'jira';
        render();
      });
    });
    bindComposerTracking('#email-reply-ta', `mail-${selectedEmailId}`);
    container.querySelector('#email-reply-ta')?.addEventListener('input', (e) => {
      if (selectedEmailId) emailDrafts[selectedEmailId] = e.target.value;
    });
    container.querySelector('#send-email-reply-btn')?.addEventListener('click', () => {
      const em = ws.emails.find((e) => e.id === selectedEmailId);
      const text = (emailDrafts[selectedEmailId] || '').trim();
      if (!em || !text) {
        showToast('Write a reply message before sending.', 'warn');
        return;
      }
      ws.replies[em.id] = { emailId: em.id, to: em.from, text, sentAt: new Date().toISOString() };
      emailDrafts[em.id] = '';
      telemetry.recordClick(`send_reply:${em.id}`, 'mail');
      telemetry.recordEmailReply(em.id, em.from, text);
      showToast('Reply sent!', 'good');
      render();
    });

    // Jira
    container.querySelectorAll('[data-ticket-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTicketId = btn.dataset.ticketSelect;
        telemetry.recordClick(`ticket:${selectedTicketId}`, 'jira');
        render();
      });
    });
    const currentTicket = ws.tickets.find((t) => t.id === selectedTicketId);
    if (currentTicket) {
      container.querySelector('#jira-prio-sel')?.addEventListener('change', (e) => {
        currentTicket.priority = e.target.value;
        telemetry.recordClick(`prio:${currentTicket.id}:${e.target.value}`, 'jira');
        telemetry.recordTicketUpdate(currentTicket.id, `priority → ${e.target.value}`);
        showToast(`${currentTicket.id} priority set to ${e.target.value}`);
        render();
      });
      container.querySelector('#jira-status-sel')?.addEventListener('change', (e) => {
        currentTicket.status = e.target.value;
        telemetry.recordClick(`status:${currentTicket.id}:${e.target.value}`, 'jira');
        telemetry.recordTicketUpdate(currentTicket.id, `status → ${e.target.value}`);
        render();
      });
      container.querySelector('#jira-assignee-sel')?.addEventListener('change', (e) => {
        currentTicket.assignee = e.target.value;
        telemetry.recordClick(`assignee:${currentTicket.id}:${e.target.value}`, 'jira');
        telemetry.recordTicketUpdate(currentTicket.id, `assignee → ${e.target.value}`);
        render();
      });
      bindComposerTracking('#jira-note-ta', `jira-${currentTicket.id}`);
      container.querySelector('#jira-note-ta')?.addEventListener('input', (e) => {
        ticketNoteDrafts[currentTicket.id] = e.target.value;
      });
      container.querySelector('#jira-save-note-btn')?.addEventListener('click', () => {
        currentTicket.notes = ticketNoteDrafts[currentTicket.id] || '';
        telemetry.recordClick(`note:${currentTicket.id}`, 'jira');
        telemetry.recordTicketUpdate(currentTicket.id, 'saved triage note');
        showToast('Ticket note saved.', 'good');
      });
    }

    // KB
    const runKbSearch = () => {
      const inp = container.querySelector('#kb-search-input');
      if (!inp) return;
      kbQuery = inp.value;
      const q = kbQuery.trim().toLowerCase();
      const hits = q
        ? pack.kbArticles.filter((a) => `${a.title} ${a.category} ${a.body} ${(a.keywords || []).join(' ')}`.toLowerCase().includes(q)).length
        : pack.kbArticles.length;
      telemetry.recordClick('kb_search', 'kb');
      telemetry.recordKbSearch(kbQuery, hits);
      render();
    };
    container.querySelector('#kb-search-btn')?.addEventListener('click', runKbSearch);
    container.querySelector('#kb-search-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runKbSearch();
    });
    container.querySelectorAll('[data-kb-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedKbId = btn.dataset.kbSelect;
        const art = pack.kbArticles.find((a) => a.id === selectedKbId);
        telemetry.recordClick(`kb_open:${selectedKbId}`, 'kb');
        if (art) telemetry.recordKbView(art.id, art.title);
        render();
      });
    });

    // Ops Console
    container.querySelectorAll('[data-ops-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        opsSubTab = btn.dataset.opsTab;
        telemetry.recordClick(`ops_tab:${opsSubTab}`, 'ops');
        telemetry.recordBackendInspect(opsSubTab);
        render();
      });
    });
    container.querySelectorAll('[data-log-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        logFilter = btn.dataset.logFilter;
        telemetry.recordClick(`log_filter:${logFilter}`, 'ops');
        telemetry.recordBackendInspect('logs');
        render();
      });
    });
    container.querySelectorAll('[data-ops-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aid = btn.dataset.opsAct;
        const lbl = btn.dataset.opsLabel;
        if (!ws.executedActions.includes(aid)) {
          ws.executedActions.push(aid);
          ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · ACTION · ${lbl}`);
          telemetry.recordClick(`ops_act:${aid}`, 'ops');
          telemetry.recordOpsAction(aid, lbl, findRelevantKb(aid));
          showToast(`Executed: ${lbl}`, 'good');
          render();
        }
      });
    });
    container.querySelectorAll('[data-flag-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.flagToggle;
        const flag = ws.flags.find((f) => f.id === fid);
        if (!flag) return;
        flag.enabled = !flag.enabled;
        ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · FLAG · ${fid} → ${flag.enabled ? 'ON' : 'OFF'}`);
        telemetry.recordClick(`flag:${fid}`, 'ops');
        telemetry.recordFlagToggle(fid, flag.enabled, findRelevantKb(fid));
        showToast(`${fid} turned ${flag.enabled ? 'ON' : 'OFF'}`, flag.enabled ? 'default' : 'warn');
        render();
      });
    });
  };

  render();

  return () => {
    stopTimers();
    removePopupOverlay();
  };
}
