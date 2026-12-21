/**
 * Candidate Assessment — Authentic RoleBench OS Desktop Simulator (`#/take?cfg=...`)
 *  Stage 1: Workstation Ready Screen (embedded alpine twilight SVG wallpaper)
 *  Stage 2: Pre-Sim Judgment Check (optional)
 *  Stage 3: RoleBench OS Home Screen with 6 custom squircle app icons, glance widgets,
 *           frosted top Menu Bar, bottom Dock, draggable/minimizable app windows,
 *           dark DevOps PulseOps console, Scratchpad, and top-right OS Notification Banners
 *  Stage 4: Assessment Complete Telemetry Report & portable RB1. Result Token
 */

import { SAMPLE_SUBMISSIONS } from '../data/rolePacks.js';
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

export const OS_APPS = [
  { id: 'mail', label: 'WorkMail', grad: 'linear-gradient(145deg, #3B82F6, #1D4ED8)' },
  { id: 'jira', label: 'FlowJira', grad: 'linear-gradient(145deg, #10B981, #047857)' },
  { id: 'kb', label: 'DeskWiki', grad: 'linear-gradient(145deg, #F59E0B, #B45309)' },
  { id: 'ops', label: 'PulseOps', grad: 'linear-gradient(145deg, #334155, #0F172A)' },
  { id: 'brief', label: 'Shift Brief', grad: 'linear-gradient(145deg, #6366F1, #4338CA)' },
  { id: 'notes', label: 'Scratchpad', grad: 'linear-gradient(145deg, #FBBF24, #D97706)' },
];

export function renderAppIconSvg(id, size = 30) {
  const s = size;
  switch (id) {
    case 'mail':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/></svg>`;
    case 'jira':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="10" rx="1.5"/><path d="M14 19h7"/></svg>`;
    case 'kb':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h6"/><path d="M9 11h4"/></svg>`;
    case 'ops':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;
    case 'brief':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>`;
    case 'notes':
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
    default:
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><path d="M3 12l9-9 9 9"/><path d="M5 10v10h14V10"/></svg>`;
  }
}

function initials(str = '') {
  const parts = String(str).replace(/<.*>/, '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '??';
}

export function mountCandidateView(container, queryParams = {}) {
  const parsedFromUrl = queryParams.cfg ? parseCandidateConfig(queryParams.cfg) : null;
  const fallbackDraft = loadAssessmentStore().activeDraft;
  const config = parsedFromUrl || deepClone(fallbackDraft);
  const pack = deepClone(resolvePack(config.packId || 'baseline', config.customPack));

  let stage = 'brief'; // brief | presim | sim | done
  let candidateName = '';
  let preSimAnswers = {};

  // OS desktop state — boots directly to Home Screen (activeApp = null)
  let activeApp = null; // null (desktop home) | mail | jira | kb | ops | brief | notes
  let isMaximized = false;
  let winPos = null; // { left, top } when dragged
  let selectedEmailId = pack.emails[0]?.id || null;
  let selectedTicketId = pack.tickets[0]?.id || null;
  let selectedKbId = pack.kbArticles[0]?.id || null;
  let kbQuery = '';
  let jiraFilter = 'ALL';
  let opsSubTab = 'accounts';
  let logFilter = 'ALL';
  let scratchpadText = `Shift notes for ${config.title || pack.name}\n—\n`;

  const ws = {
    emails: deepClone(pack.emails),
    tickets: deepClone(pack.tickets),
    accounts: deepClone(pack.ops.accounts),
    logs: deepClone(pack.ops.logs),
    flags: deepClone(pack.ops.flags),
    executedActions: [],
    replies: {},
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
    if (hudTimer) { clearInterval(hudTimer); hudTimer = null; }
    if (popupTimer) { clearTimeout(popupTimer); popupTimer = null; }
  };

  const getPaceMs = () => (config.pace === 'calm' ? 60000 : config.pace === 'intense' ? 18000 : 35000);

  const getSimClock = () => {
    const mins = 0 + Math.floor(telemetry.elapsedMs() / 60000);
    const h = 9 + Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}:${String(m).padStart(2, '0')} AM`;
  };

  const findRelevantKb = (actionId) => {
    const req = (pack.groundTruth?.requiredActions || []).find((r) => r.id === actionId);
    return req?.kbId || null;
  };

  const removeNotifOverlay = () => {
    document.getElementById('os-active-notif')?.remove();
  };

  const showNextPopup = (manual = false) => {
    if (stage !== 'sim') return;
    if (activePopup) {
      if (manual) showToast('Handle the current notification first.', 'warn');
      return;
    }
    const popups = pack.popups || [];
    if (nextPopupIdx >= popups.length) {
      if (manual) showToast('No more shift alerts queued.');
      return;
    }
    activePopup = popups[nextPopupIdx++];
    telemetry.recordPopupShown(activePopup.id, activePopup.title);
    renderNotifOverlay();
  };

  const scheduleNextPopup = () => {
    if (config.modules?.popups === false) return;
    if (nextPopupIdx >= (pack.popups || []).length) return;
    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = setTimeout(() => showNextPopup(false), getPaceMs());
  };

  const renderNotifOverlay = () => {
    removeNotifOverlay();
    if (!activePopup) return;
    const el = document.createElement('div');
    el.id = 'os-active-notif';
    el.className = 'os-notif-banner';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-label', activePopup.title);
    el.innerHTML = `
      <div class="os-notif-head">
        <span>${esc(activePopup.sender)}</span>
        <span class="badge badge-warn">Alert</span>
      </div>
      <div class="os-notif-body">
        <h4>${esc(activePopup.title)}</h4>
        <p>${esc(activePopup.message)}</p>
        <div class="stack-2">
          ${activePopup.options.map((opt) => `
            <button type="button" class="os-notif-action" data-popup-opt="${esc(opt.id)}">${esc(opt.label)}</button>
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
          showToast(`Logged decision: ${opt.tag || 'Recorded'}`);
        }
        activePopup = null;
        removeNotifOverlay();
        updateHudStats();
        scheduleNextPopup();
      });
    });
  };

  const updateHudStats = () => {
    const clockEl = container.querySelector('#os-elapsed');
    const evEl = container.querySelector('#os-ev-chip');
    const simClockEl = container.querySelector('#os-wall-clock');
    if (clockEl) clockEl.textContent = formatDuration(telemetry.elapsedMs());
    if (evEl) evEl.textContent = `${telemetry.totalClicks}c · ${telemetry.events.length}ev`;
    if (simClockEl) simClockEl.textContent = getSimClock();
  };

  const openApp = (appId) => {
    activeApp = appId;
    telemetry.recordClick(`open:${appId}`, appId);
    telemetry.recordAppSwitch(appId);
    if (appId === 'kb' && selectedKbId) {
      const art = pack.kbArticles.find((a) => a.id === selectedKbId);
      if (art) telemetry.recordKbView(art.id, art.title);
    }
    if (appId === 'ops') {
      telemetry.recordBackendInspect(opsSubTab);
    }
    render();
  };

  const startWorkday = () => {
    telemetry = new WorkdayTelemetry();
    stage = 'sim';
    activeApp = null; // Land directly on the OS Desktop Home Screen!
    winPos = null;
    isMaximized = false;
    nextPopupIdx = 0;
    activePopup = null;
    render();
    hudTimer = setInterval(updateHudStats, 1000);
    scheduleNextPopup();
  };

  const finishWorkday = () => {
    stopTimers();
    activePopup = null;
    removeNotifOverlay();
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
    showToast('Shift complete — telemetry dossier saved!', 'good');
  };

  /* ---------------- STAGE 1: WORKSTATION READY SCREEN ---------------- */
  const renderBriefStage = () => `
    <div class="os-lock-screen os-wallpaper-layer">
      <div class="os-lock-clock">9:00</div>
      <div class="os-lock-date">${esc(config.company || pack.org)} Practice Desktop · RoleBench OS</div>
      <div class="os-lock-card">
        <div class="os-lock-badge">${esc(initials(config.company || pack.org))}</div>
        <h1>${esc(config.title || pack.name)}</h1>
        <p>${esc(config.instructions || pack.summary)}</p>
        <input id="cand-name-input" class="os-lock-input" type="text" value="${esc(candidateName)}" placeholder="Enter display name for practice shift…" />
        <div class="os-lock-notice">
          Simulated Sandbox — tracks app switches, click paths, KB searches, triage order, and typing cadence (WPM / edits) locally to generate your workflow report.
        </div>
        <button type="button" class="os-boot-btn" id="start-assessment-btn">
          ${config.modules?.preSim !== false && (pack.preSimQuestions || []).length ? 'Continue to Pre-Shift Warmup →' : 'Open Practice Desktop →'}
        </button>
      </div>
    </div>
  `;

  /* ---------------- STAGE 2: PRE-SIM CHECK ---------------- */
  const renderPreSimStage = () => `
    <div class="os-presim-wrap os-wallpaper-layer">
      <div class="os-presim-card stack-5">
        <div>
          <div class="page-eyebrow">Pre-Shift Orientation</div>
          <h2>Quick Judgment Check</h2>
          <p class="panel-subtitle">Answer these brief scenario checks, then open your practice desktop home screen.</p>
        </div>
        ${(pack.preSimQuestions || []).map((q, i) => `
          <article class="panel-recessed stack-3">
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
          <button type="button" class="btn btn-secondary" id="presim-back-btn">← Workstation Ready</button>
          <button type="button" class="btn btn-primary btn-lg" id="presim-start-sim-btn">Open Practice Desktop →</button>
        </div>
      </div>
    </div>
  `;

  /* ---------------- APP WINDOW CONTENTS ---------------- */
  const renderMailApp = () => {
    const selected = ws.emails.find((e) => e.id === selectedEmailId) || ws.emails[0];
    const reply = selected ? ws.replies[selected.id] : null;
    const draftText = selected ? (emailDrafts[selected.id] ?? '') : '';

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">WorkMail <span class="badge badge-neutral">${ws.emails.filter((e) => e.unread).length} unread</span></div>
        <span class="field-hint">Verify severity &amp; policy in DeskWiki before promising quota adjustments or ETAs.</span>
      </div>
      <div class="sim-split">
        <div class="sim-list-pane">
          ${ws.emails.map((em) => `
            <button type="button" class="list-item ${em.id === selected?.id ? 'is-selected' : ''} ${em.unread ? 'is-unread' : ''}" data-mail-select="${em.id}">
              <div class="list-item-top">
                <span>${esc(em.tag || 'Inbox')}</span>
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
                <div class="row-between" style="flex-wrap:wrap;">
                  <div class="row-wrap" style="gap:10px;">
                    <span class="avatar-circle">${esc(initials(selected.from))}</span>
                    <div>
                      <h4 style="font-size:1.02rem;">${esc(selected.subject)}</h4>
                      <div class="field-hint">${esc(selected.from)} · ${esc(selected.time)}</div>
                    </div>
                  </div>
                  ${selected.relatedTicket ? `<button type="button" class="btn btn-soft btn-sm" data-jump-ticket="${esc(selected.relatedTicket)}">Open ${esc(selected.relatedTicket)} →</button>` : ''}
                </div>
                <div class="email-body">${esc(selected.body)}</div>
                ${reply ? `<div class="sent-reply-box"><strong style="color:var(--status-good);">Logged in Sim</strong><p style="margin-top:4px;white-space:pre-wrap;color:var(--ink-primary);">${esc(reply.text)}</p></div>` : ''}
                <div class="field">
                  <label class="field-label" for="mail-draft-ta">${reply ? 'Update draft response' : 'Draft response'}</label>
                  <textarea id="mail-draft-ta" class="textarea" rows="4" placeholder="Write a calm, verified response…">${esc(draftText)}</textarea>
                  <div class="row-between" style="margin-top:6px;">
                    <span class="field-hint">Keystroke cadence &amp; revisions tracked locally</span>
                    <button type="button" class="btn btn-primary btn-sm" id="save-draft-note-btn">Save Draft</button>
                  </div>
                </div>
              </div>`
            : '<div class="empty-state"><p>Select a message.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderJiraApp = () => {
    const visibleTickets = ws.tickets.filter((t) => {
      if (jiraFilter === 'URGENT') return t.priority === 'P0' || t.priority === 'P1';
      if (jiraFilter === 'OPEN') return t.status !== 'Resolved';
      return true;
    });
    const selected = visibleTickets.find((t) => t.id === selectedTicketId) || ws.tickets.find((t) => t.id === selectedTicketId) || visibleTickets[0];
    const noteDraft = selected ? (ticketNoteDrafts[selected.id] ?? selected.notes ?? '') : '';

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">FlowJira <span class="badge badge-neutral">${ws.tickets.length} tickets</span></div>
        <div class="row-wrap">
          ${['ALL', 'URGENT', 'OPEN'].map((f) => `<button type="button" class="btn btn-sm ${jiraFilter === f ? 'btn-primary' : 'btn-secondary'}" data-jira-filter="${f}">${f}</button>`).join('')}
        </div>
      </div>
      <div class="sim-split">
        <div class="sim-list-pane">
          ${visibleTickets.map((t) => `
            <button type="button" class="list-item list-item--prio-${esc(t.priority)} ${t.id === selected?.id ? 'is-selected' : ''}" data-ticket-select="${t.id}">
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
                  <div class="field-hint" style="margin-top:3px;">Reporter: ${esc(selected.reporter)}</div>
                </div>
                <div class="panel-recessed"><p style="font-size:0.89rem;">${esc(selected.description)}</p></div>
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
                      ${['Open', 'In Progress', 'Waiting on Ops Lead', 'Resolved'].map((s) => `<option value="${s}" ${selected.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label" for="jira-assignee-sel">Assignee</label>
                    <select id="jira-assignee-sel" class="select">
                      ${(pack.assignees || ['Unassigned', 'On-Call Engineer', 'Ops Lead', 'Platform Ops']).map((a) => `<option value="${esc(a)}" ${selected.assignee === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="jira-note-ta">Triage Note</label>
                  <textarea id="jira-note-ta" class="textarea" rows="3" placeholder="Document findings or KB policy citation…">${esc(noteDraft)}</textarea>
                  <div class="row-between" style="margin-top:6px;">
                    <span class="field-hint">Logged to session telemetry</span>
                    <button type="button" class="btn btn-primary btn-sm" id="jira-save-note-btn">Save Note</button>
                  </div>
                </div>
              </div>`
            : '<div class="empty-state"><p>No matching tickets.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderKbApp = () => {
    const q = kbQuery.trim().toLowerCase();
    const filtered = q
      ? pack.kbArticles.filter((a) => `${a.title} ${a.category} ${a.body} ${(a.keywords || []).join(' ')}`.toLowerCase().includes(q))
      : pack.kbArticles;
    const selected = filtered.find((a) => a.id === selectedKbId) || filtered[0];

    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">DeskWiki Knowledge Base</div>
        <div class="row-wrap">
          <input id="kb-search-input" class="input" style="width:230px;padding:6px 10px;" type="search" value="${esc(kbQuery)}" placeholder="Search policies & runbooks…" />
          <button type="button" class="btn btn-primary btn-sm" id="kb-search-btn">Search</button>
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
            : `<div class="empty-state"><p>No articles match "${esc(kbQuery)}".</p></div>`}
        </div>
        <div class="sim-detail-pane">
          ${selected
            ? `<article class="stack-4">
                <div>
                  <span class="badge badge-info">${esc(selected.category)}</span>
                  <h2 style="margin-top:8px;">${esc(selected.title)}</h2>
                </div>
                ${selected.policyHighlight ? `<div class="kb-policy-box"><strong>Policy Highlight:</strong> ${esc(selected.policyHighlight)}</div>` : ''}
                <div class="kb-content">${esc(selected.body)}</div>
              </article>`
            : '<div class="empty-state"><p>Select a runbook to read.</p></div>'}
        </div>
      </div>
    `;
  };

  const renderOpsApp = () => {
    const filteredLogs = logFilter === 'ALL' ? ws.logs : ws.logs.filter((l) => l.level === logFilter);
    return `
      <div class="sim-app-bar">
        <div class="sim-app-title">PulseOps <span class="badge" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">SANDBOX · SIM</span></div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm ${opsSubTab === 'accounts' ? 'btn-primary' : 'btn-dark-ghost'}" data-ops-tab="accounts">Accounts</button>
          <button type="button" class="btn btn-sm ${opsSubTab === 'logs' ? 'btn-primary' : 'btn-dark-ghost'}" data-ops-tab="logs">Service Logs</button>
          <button type="button" class="btn btn-sm ${opsSubTab === 'flags' ? 'btn-primary' : 'btn-dark-ghost'}" data-ops-tab="flags">Feature Flags</button>
        </div>
      </div>
      <div class="ops-pane stack-4">
        ${opsSubTab === 'accounts'
          ? `<div class="grid-2">
              ${ws.accounts.map((a) => `
                <article class="ops-card stack-3">
                  <div class="row-between">
                    <div>
                      <span class="mono" style="font-size:0.72rem;color:#94A3B8;">${esc(a.id)}</span>
                      <h4>${esc(a.name)}</h4>
                    </div>
                    <span class="badge ${/degrad|block|hold|429|401|stall|threat/i.test(a.status) ? 'badge-crit' : 'badge-good'}">${esc(a.status)}</span>
                  </div>
                  <p style="font-size:0.83rem;">${esc(a.statusNote || a.billingNote || '')}</p>
                  <div class="row-between" style="font-size:0.76rem;color:#94A3B8;">
                    <span>${esc(a.tier)}</span>
                    <span class="mono">${esc(a.balanceDue)}</span>
                  </div>
                  <div class="row-wrap">
                    ${(a.allowedActions || []).map((act) => {
                      const isProbe = Boolean(act.probeFlagOff);
                      const done = !isProbe && ws.executedActions.includes(act.id);
                      const cls = 'btn-dark-ghost';
                      return `<button type="button" class="btn btn-sm ${cls}" data-ops-acct="${esc(a.id)}" data-ops-act="${esc(act.id)}" data-ops-label="${esc(act.label)}" ${done ? 'disabled' : ''}>${done ? '✓ ' : ''}${esc(act.label)}</button>`;
                    }).join('')}
                  </div>
                </article>
              `).join('')}
            </div>`
          : ''}
        ${opsSubTab === 'logs'
          ? `<div class="stack-3">
              <div class="row-wrap">
                ${['ALL', 'ERROR', 'WARN', 'INFO'].map((lvl) => `<button type="button" class="btn btn-sm ${logFilter === lvl ? 'btn-primary' : 'btn-dark-ghost'}" data-log-filter="${lvl}">${lvl}</button>`).join('')}
              </div>
              <div class="log-terminal">
                ${filteredLogs.map((l) => `
                  <div class="log-line">
                    <span style="color:#64748B;">${esc(l.ts)}</span>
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
                      <strong class="mono" style="font-size:0.86rem;color:#FFFFFF;">${esc(f.id)}</strong>
                      <span class="badge ${f.enabled ? 'badge-good' : 'badge-warn'}">${f.enabled ? 'ON' : 'OFF'}</span>
                    </div>
                    <div style="font-size:0.84rem;color:#E2E8F0;margin-top:4px;">${esc(f.label)}</div>
                    <div style="font-size:0.74rem;color:#94A3B8;">${esc(f.note || '')}</div>
                  </div>
                  <button type="button" class="pill-switch ${f.enabled ? 'is-on' : ''}" data-flag-toggle="${esc(f.id)}" aria-label="Toggle ${esc(f.id)}"></button>
                </div>
              `).join('')}
            </div>`
          : ''}
        ${ws.auditTrail.length
          ? `<div class="ops-card">
              <div class="mono" style="font-size:0.7rem;color:#94A3B8;margin-bottom:6px;">SESSION AUDIT LOG</div>
              ${ws.auditTrail.slice(-5).reverse().map((line) => `<div class="mono" style="font-size:0.73rem;color:#6EE7B7;">${esc(line)}</div>`).join('')}
            </div>`
          : ''}
      </div>
    `;
  };

  const renderBriefApp = () => `
    <div class="sim-detail-pane stack-4" style="max-width:740px;">
      <h2>${esc(config.title || pack.name)}</h2>
      <p>${esc(config.instructions || pack.summary)}</p>
      <div class="panel-recessed stack-2">
        <strong>How to navigate RoleBench OS</strong>
        <ol style="margin:0;padding-left:18px;font-size:0.88rem;color:var(--ink-secondary);">
          <li>Use the Desktop icons or bottom Dock to switch apps, or click the yellow minimize dot to return home.</li>
          <li>Read <strong>DeskWiki</strong> policies and <strong>PulseOps</strong> logs before modifying tickets or executing actions.</li>
          <li>Answer live Notification Banners from the top-right as they arrive.</li>
          <li>Click <strong>Finish Shift</strong> in the top menu bar when complete.</li>
        </ol>
      </div>
    </div>
  `;

  const renderNotesApp = () => `
    <textarea id="os-scratchpad-ta" class="notepad-area" placeholder="Jot down triage hypotheses, account IDs, or timelines…">${esc(scratchpadText)}</textarea>
  `;

  /* ---------------- STAGE 3: FULL OS DESKTOP ---------------- */
  const renderSimStage = () => {
    const unreadMail = ws.emails.filter((e) => e.unread).length;
    const openTickets = ws.tickets.filter((t) => t.status !== 'Resolved').length;
    const badges = { mail: unreadMail, jira: openTickets, kb: 0, ops: 0, brief: 0, notes: 0 };
    const appMeta = OS_APPS.find((a) => a.id === activeApp);

    const winStyle = winPos && !isMaximized ? `left:${winPos.left}px;top:${winPos.top}px;` : '';
    const winThemeClass = activeApp === 'ops' ? 'os-window--dark' : activeApp === 'notes' ? 'os-window--notepad' : '';

    return `
      <div class="os-desktop-shell os-wallpaper-layer" id="os-desktop-root">
        <div class="os-menubar">
          <div class="os-menubar-left">
            <strong style="letter-spacing:-0.01em;">RoleBench OS · Sandbox</strong>
            <button type="button" class="os-menu-btn" id="os-go-desktop-btn">Desktop</button>
            <span style="opacity:0.4;">|</span>
            <span style="font-weight:700;color:#FFFFFF;">${esc(appMeta ? appMeta.label : 'Home Screen')}</span>
          </div>
          <div class="os-menubar-right">
            <span class="os-menu-chip" id="os-elapsed">${formatDuration(telemetry.elapsedMs())}</span>
            <span class="os-menu-chip" id="os-ev-chip">${telemetry.totalClicks}c · ${telemetry.events.length}ev</span>
            ${(pack.popups || []).length && nextPopupIdx < pack.popups.length
              ? `<button type="button" class="os-menu-btn os-menu-btn--alert" id="trigger-popup-btn">Alert (${pack.popups.length - nextPopupIdx})</button>`
              : ''}
            <button type="button" class="os-menu-btn os-menu-btn--finish" id="finish-sim-btn">Finish Shift</button>
            <span class="mono" style="font-size:0.72rem;color:#F8FAFC;" id="os-wall-clock">${getSimClock()}</span>
          </div>
        </div>

        <div class="os-stage" id="os-stage">
          <!-- OS Home Screen Icons -->
          <div class="os-home-icons" aria-label="Desktop applications">
            ${OS_APPS.map((app) => `
              <button type="button" class="os-desktop-icon" data-os-open="${app.id}">
                <span class="os-squircle" style="background:${app.grad};">
                  ${renderAppIconSvg(app.id, 32)}
                  ${badges[app.id] > 0 ? `<span class="os-icon-badge">${badges[app.id]}</span>` : ''}
                </span>
                <span class="os-icon-label">${esc(app.label)}</span>
              </button>
            `).join('')}
          </div>

          <!-- Desktop Glance Widgets -->
          <aside class="os-widgets-col" aria-label="Desktop widgets">
            <div class="os-widget">
              <div class="os-widget-title">Shift Queue · ${esc(config.company || pack.org)}</div>
              <div class="stack-2">
                ${ws.tickets.slice(0, 3).map((t) => `
                  <button type="button" class="os-widget-ticket" data-widget-ticket="${esc(t.id)}">
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>${esc(t.id)}</strong> ${esc(t.title)}</span>
                    <span class="badge prio-${esc(t.priority)}">${esc(t.priority)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="os-widget">
              <div class="os-widget-title">Workstation Activity</div>
              <div class="os-widget-stats">
                <div class="os-widget-stat-box"><strong>${telemetry.kbViewed.size}/${pack.kbArticles.length}</strong><span>KB read</span></div>
                <div class="os-widget-stat-box"><strong>${ws.executedActions.length}</strong><span>Ops actions</span></div>
              </div>
            </div>
          </aside>

          <!-- Floating Active App Window -->
          ${activeApp
            ? `<section class="os-window ${winThemeClass} ${isMaximized ? 'is-maximized' : ''} ${winPos && !isMaximized ? 'is-custom-pos' : ''}" id="os-active-win" style="${winStyle}" aria-label="${esc(appMeta?.label || activeApp)} window">
                <div class="os-titlebar" id="os-win-titlebar">
                  <div class="os-traffic">
                    <button type="button" class="os-dot os-dot--close" id="os-win-close" title="Close to Desktop" aria-label="Close window"></button>
                    <button type="button" class="os-dot os-dot--min" id="os-win-min" title="Minimize to Desktop" aria-label="Minimize window"></button>
                    <button type="button" class="os-dot os-dot--max" id="os-win-max" title="Toggle Maximize" aria-label="Maximize window"></button>
                  </div>
                  <div class="os-titlebar-name">${esc(appMeta?.label || activeApp)}</div>
                  <div style="width:48px;"></div>
                </div>
                <div class="os-window-body">
                  ${activeApp === 'mail' ? renderMailApp() : ''}
                  ${activeApp === 'jira' ? renderJiraApp() : ''}
                  ${activeApp === 'kb' ? renderKbApp() : ''}
                  ${activeApp === 'ops' ? renderOpsApp() : ''}
                  ${activeApp === 'brief' ? renderBriefApp() : ''}
                  ${activeApp === 'notes' ? renderNotesApp() : ''}
                </div>
              </section>`
            : ''}

          <!-- Bottom Frosted-Glass OS Dock -->
          <div class="os-dock-wrap">
            <nav class="os-dock" aria-label="Application Dock">
              <button type="button" class="os-dock-item ${activeApp === null ? 'is-active' : ''}" id="dock-home-btn" title="Desktop Home">
                <span class="os-squircle os-squircle--sm" style="background:linear-gradient(145deg,#475569,#1E293B);">
                  ${renderAppIconSvg('home', 22)}
                </span>
                <span class="os-dock-dot"></span>
              </button>
              <span class="os-dock-divider"></span>
              ${OS_APPS.map((app) => `
                <button type="button" class="os-dock-item ${activeApp === app.id ? 'is-active' : ''}" data-os-open="${app.id}" title="${esc(app.label)}">
                  <span class="os-squircle os-squircle--sm" style="background:${app.grad};">
                    ${renderAppIconSvg(app.id, 22)}
                    ${badges[app.id] > 0 ? `<span class="os-icon-badge" style="min-width:17px;height:17px;font-size:0.6rem;top:-4px;right:-4px;">${badges[app.id]}</span>` : ''}
                  </span>
                  <span class="os-dock-dot"></span>
                </button>
              `).join('')}
            </nav>
          </div>
        </div>
      </div>
    `;
  };

  /* ---------------- STAGE 4: COMPLETE DOSSIER ---------------- */
  const renderDoneStage = () => {
    const sub = finalSubmission;
    const ev = sub.evaluation;
    const tel = sub.telemetry;
    const cats = ev.categories;
    const token = encodeResultToken(sub);

    return `
      <div class="page-shell stack-6">
        <section class="hero-band">
          <div>
            <div class="page-eyebrow">Shift Complete · Telemetry Report</div>
            <h1>${esc(sub.candidateName)} — ${ev.overallScore}/100 (${esc(ev.band)})</h1>
            <p>Saved automatically to Employer Studio → Candidate Telemetry. Copy the Result Token to share this dossier across devices.</p>
          </div>
          <div class="page-intro-actions">
            <button type="button" class="btn btn-light btn-sm" id="copy-result-token-btn">Copy Result Token</button>
            <button type="button" class="btn btn-dark-ghost btn-sm" id="download-result-json-btn">Download JSON</button>
            <a href="#/admin?tab=submissions&sub=${encodeURIComponent(sub.id)}" class="btn btn-primary btn-sm">Open in Employer Studio →</a>
          </div>
        </section>

        <div class="kpi-strip">
          <div class="kpi-cell"><div class="kpi-label">Overall Score</div><div class="kpi-value">${ev.overallScore}</div><div class="kpi-note">${esc(ev.band)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Duration</div><div class="kpi-value">${formatDuration(tel.durationMs)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Clicks→Action</div><div class="kpi-value">${tel.clicksToFirstAction}</div><div class="kpi-note">Total clicks: ${tel.totalClicks}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Research First</div><div class="kpi-value">${tel.researchBeforeActionPct}%</div><div class="kpi-note">${tel.kbViewed.length} KB read · ${tel.appSwitches} switches</div></div>
          <div class="kpi-cell"><div class="kpi-label">Typing Pace</div><div class="kpi-value">${tel.typing.wpm} <span style="font-size:0.72rem;">WPM</span></div><div class="kpi-note">Backspace: ${Math.round((tel.typing.backspaceRatio || 0) * 100)}%</div></div>
        </div>

        <div class="grid-2">
          <section class="panel stack-3">
            <h3>Competency Scorecard</h3>
            ${renderHorizontalBars([
              { label: 'Prioritization & Triage', value: cats.prioritization, color: '#1849C6' },
              { label: 'Policy & Resolution', value: cats.resolution, color: '#0F5C47' },
              { label: 'Research Before Action', value: cats.research, color: '#0369A1' },
              { label: 'Clicks & Flow Efficiency', value: cats.efficiency, color: '#C2590A' },
              { label: 'Communication Quality', value: cats.communication, color: '#334155' },
              ...(cats.preSim !== null ? [{ label: 'Pre-Shift Check', value: cats.preSim, color: '#475569' }] : []),
            ])}
          </section>
          <section class="panel stack-3">
            <h3>Observed Workflow Signals</h3>
            <div>
              <div class="field-label" style="color:var(--status-good);margin-bottom:4px;">Strengths</div>
              <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">${ev.strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
            </div>
            ${ev.watchouts.length
              ? `<div><div class="field-label" style="color:var(--status-warn);margin-bottom:4px;">Areas to Probe</div><ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">${ev.watchouts.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`
              : ''}
          </section>
        </div>

        <section class="panel stack-3">
          <h3>Click-Path Flow</h3>
          ${renderClickPathTimeline(tel.events)}
        </section>

        <section class="panel stack-2">
          <div class="row-between"><h4>Portable Result Token</h4><span class="badge badge-neutral">Cross-device</span></div>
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

  const bindWindowDrag = () => {
    const bar = container.querySelector('#os-win-titlebar');
    const win = container.querySelector('#os-active-win');
    const stageEl = container.querySelector('#os-stage');
    if (!bar || !win || !stageEl) return;

    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || isMaximized) return;
      const winRect = win.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const offsetX = e.clientX - winRect.left;
      const offsetY = e.clientY - winRect.top;
      win.classList.add('is-custom-pos');

      const onMove = (ev) => {
        const left = Math.max(0, Math.min(stageRect.width - 220, ev.clientX - stageRect.left - offsetX));
        const top = Math.max(0, Math.min(stageRect.height - 120, ev.clientY - stageRect.top - offsetY));
        winPos = { left, top };
        win.style.left = `${left}px`;
        win.style.top = `${top}px`;
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  };

  const bindEvents = () => {
    if (stage === 'brief') {
      container.querySelector('#cand-name-input')?.addEventListener('input', (e) => { candidateName = e.target.value; });
      container.querySelector('#start-assessment-btn')?.addEventListener('click', () => {
        if (!candidateName.trim()) candidateName = 'Candidate Demo';
        if (config.modules?.preSim !== false && (pack.preSimQuestions || []).length) { stage = 'presim'; render(); }
        else startWorkday();
      });
      return;
    }

    if (stage === 'presim') {
      container.querySelectorAll('[data-presim-q]').forEach((btn) => {
        btn.addEventListener('click', () => { preSimAnswers[btn.dataset.presimQ] = btn.dataset.presimOpt; render(); });
      });
      container.querySelector('#presim-back-btn')?.addEventListener('click', () => { stage = 'brief'; render(); });
      container.querySelector('#presim-start-sim-btn')?.addEventListener('click', startWorkday);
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

    // OS Menubar / Desktop / Dock
    container.querySelector('#finish-sim-btn')?.addEventListener('click', finishWorkday);
    container.querySelector('#trigger-popup-btn')?.addEventListener('click', () => {
      telemetry.recordClick('trigger_alert', activeApp || 'desktop');
      showNextPopup(true);
    });
    const goDesktop = () => {
      if (activeApp !== null) {
        telemetry.recordClick('desktop_home', 'desktop');
        activeApp = null;
        render();
      }
    };
    container.querySelector('#os-go-desktop-btn')?.addEventListener('click', goDesktop);
    container.querySelector('#dock-home-btn')?.addEventListener('click', goDesktop);
    container.querySelector('#os-win-close')?.addEventListener('click', goDesktop);
    container.querySelector('#os-win-min')?.addEventListener('click', goDesktop);
    container.querySelector('#os-win-max')?.addEventListener('click', () => {
      isMaximized = !isMaximized;
      render();
    });
    bindWindowDrag();

    container.querySelectorAll('[data-os-open]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.osOpen));
    });
    container.querySelectorAll('[data-widget-ticket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTicketId = btn.dataset.widgetTicket;
        openApp('jira');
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
        openApp('jira');
      });
    });
    bindComposerTracking('#mail-draft-ta', `mail-${selectedEmailId}`);
    container.querySelector('#mail-draft-ta')?.addEventListener('input', (e) => {
      if (selectedEmailId) emailDrafts[selectedEmailId] = e.target.value;
    });
    container.querySelector('#save-draft-note-btn')?.addEventListener('click', () => {
      const em = ws.emails.find((e) => e.id === selectedEmailId);
      const text = (emailDrafts[selectedEmailId] || '').trim();
      if (!em || !text) { showToast('Write a draft response before saving.', 'warn'); return; }
      ws.replies[em.id] = { emailId: em.id, to: em.from, text, sentAt: new Date().toISOString() };
      emailDrafts[em.id] = '';
      telemetry.recordClick(`save_draft:${em.id}`, 'mail');
      telemetry.recordEmailReply(em.id, em.from, text);
      showToast('Draft logged in sim!', 'good');
      render();
    });

    // Jira
    container.querySelectorAll('[data-jira-filter]').forEach((btn) => {
      btn.addEventListener('click', () => { jiraFilter = btn.dataset.jiraFilter; render(); });
    });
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
        showToast(`${currentTicket.id} → ${e.target.value}`);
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
        showToast('Note saved.', 'good');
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
    container.querySelector('#kb-search-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runKbSearch(); });
    container.querySelectorAll('[data-kb-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedKbId = btn.dataset.kbSelect;
        const art = pack.kbArticles.find((a) => a.id === selectedKbId);
        telemetry.recordClick(`kb_open:${selectedKbId}`, 'kb');
        if (art) telemetry.recordKbView(art.id, art.title);
        render();
      });
    });

    // Ops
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
    const appendLog = (level, service, msg) => {
      const ts = getSimClock().replace(' AM', '');
      ws.logs.unshift({ ts, level, service, msg });
    };

    const applyEffect = (eff, fallbackAccountId = null) => {
      if (!eff) return;
      const acctId = eff.accountId || fallbackAccountId;
      if (acctId) {
        const acct = ws.accounts.find((a) => a.id === acctId);
        if (acct) {
          if (eff.nextStatus) acct.status = eff.nextStatus;
          if (eff.nextBalance) acct.balanceDue = eff.nextBalance;
        }
      }
      if (eff.logMsg) {
        appendLog(eff.logLevel || 'INFO', eff.logService || 'ops', eff.logMsg);
      }
    };

    container.querySelectorAll('[data-ops-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aid = btn.dataset.opsAct;
        const acctId = btn.dataset.opsAcct;
        const lbl = btn.dataset.opsLabel;
        const acct = ws.accounts.find((a) => a.id === acctId);
        const act = acct?.allowedActions?.find((x) => x.id === aid) || null;

        // Repeatable diagnostic probe checking live flag state
        if (act?.probeFlagOff) {
          const blockingFlag = ws.flags.find((f) => f.id === act.probeFlagOff);
          const ok = Boolean(blockingFlag && blockingFlag.enabled === false);
          appendLog(ok ? 'INFO' : 'ERROR', 'dash-api', ok ? (act.probeOkMsg || 'HTTP 200 OK') : (act.probeFailMsg || 'HTTP 500 ERROR'));
          ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · PROBE · ${lbl} → ${ok ? '200 OK' : '500 ERR'}`);
          telemetry.recordClick(`ops_probe:${aid}`, 'ops');
          telemetry.recordBackendInspect('logs');
          showToast(ok ? 'Probe: HTTP 200 OK' : 'Probe: HTTP 500 (check flags & logs)', ok ? 'good' : 'warn');
          render();
          return;
        }

        // Prerequisite-guarded action blocked until specified flag is turned OFF
        if (act?.requiresFlagOff) {
          const blockingFlag = ws.flags.find((f) => f.id === act.requiresFlagOff);
          if (blockingFlag && blockingFlag.enabled === true) {
            appendLog('WARN', 'ops-gate', act.blockedMsg || `Blocked: ${act.requiresFlagOff} is still ON`);
            ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · BLOCKED · ${lbl} (${act.requiresFlagOff} ON)`);
            telemetry.recordClick(`ops_blocked:${aid}`, 'ops');
            showToast(`Blocked: ${act.requiresFlagOff} is still ON`, 'warn');
            render();
            return;
          }
        }

        if (!ws.executedActions.includes(aid)) {
          ws.executedActions.push(aid);
          applyEffect(act?.effect, acctId);
          ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · ACTION · ${lbl}`);
          telemetry.recordClick(`ops_act:${aid}`, 'ops');
          telemetry.recordOpsAction(aid, lbl, findRelevantKb(aid));
          showToast(`Logged action: ${lbl}`, 'good');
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
        applyEffect(flag.enabled ? flag.onEnableEffect : flag.onDisableEffect);
        ws.auditTrail.push(`${formatDuration(telemetry.elapsedMs())} · FLAG · ${fid} → ${flag.enabled ? 'ON' : 'OFF'}`);
        telemetry.recordClick(`flag:${fid}`, 'ops');
        telemetry.recordFlagToggle(fid, flag.enabled, findRelevantKb(fid));
        showToast(`${fid} → ${flag.enabled ? 'ON' : 'OFF'}`, flag.enabled ? 'default' : 'warn');
        render();
      });
    });

    // Scratchpad
    bindComposerTracking('#os-scratchpad-ta', 'os-scratchpad');
    container.querySelector('#os-scratchpad-ta')?.addEventListener('input', (e) => {
      scratchpadText = e.target.value;
    });
  };

  render();
  return () => {
    stopTimers();
    removeNotifOverlay();
  };
}
