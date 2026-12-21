/**
 * Employer Studio / Admin View (`#/admin`)
 * 4 Sub-tabs:
 *  1. Assessment Builder & Shareable Candidate Link Generator
 *  2. Workday Data Editor (in-browser CRUD + JSON import/export)
 *  3. Candidate Submissions & Deep Telemetry Dossiers
 *  4. Saved Presets
 */

import { BASE_ROLE_PACKS, SAMPLE_SUBMISSIONS } from '../data/rolePacks.js';
import {
  loadAssessmentStore,
  saveAssessmentStore,
  loadCustomPacks,
  saveCustomPacks,
  loadSubmissions,
  appendSubmission,
  deleteSubmission,
  createDefaultAssessmentDraft,
} from '../store.js';
import { buildCandidateLink, decodeResultToken } from '../codec.js';
import { renderClickPathTimeline, renderHorizontalBars } from '../charts.js';
import {
  esc,
  showToast,
  copyToClipboard,
  downloadJson,
  formatDuration,
  openModal,
  scoreBandClass,
  deepClone,
} from '../ui.js';

export function resolvePack(packId, customPackOverride = null) {
  if (customPackOverride && typeof customPackOverride === 'object' && customPackOverride.emails) {
    return customPackOverride;
  }
  const customPacks = loadCustomPacks();
  if (customPacks[packId]) return customPacks[packId];
  return BASE_ROLE_PACKS[packId] || BASE_ROLE_PACKS.baseline;
}

export function mountAdminView(container, queryParams = {}) {
  let assessmentStore = loadAssessmentStore();
  let customPacks = loadCustomPacks();
  let submissions = loadSubmissions(SAMPLE_SUBMISSIONS);
  let activeTab = queryParams.tab || 'builder';
  let editorPackId = assessmentStore.activeDraft.packId || 'baseline';
  let editorSection = 'emails';
  let selectedSubmissionId = queryParams.sub || null;

  const getDraft = () => assessmentStore.activeDraft;

  const saveDraft = () => {
    saveAssessmentStore(assessmentStore);
  };

  const getPackForEditor = () => {
    return deepClone(customPacks[editorPackId] || BASE_ROLE_PACKS[editorPackId] || BASE_ROLE_PACKS.baseline);
  };

  const commitPackEdit = (packObj) => {
    customPacks[editorPackId] = packObj;
    saveCustomPacks(customPacks);
    if (getDraft().packId === editorPackId) {
      getDraft().customPack = packObj;
      saveDraft();
    }
  };

  const computeLink = () => {
    const draft = deepClone(getDraft());
    // Embed custom pack data only if modified in customPacks
    draft.customPack = customPacks[draft.packId] || null;
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    return buildCandidateLink(draft, baseUrl);
  };

  const renderBuilderTab = () => {
    const draft = getDraft();
    const link = computeLink();
    const linkKb = (link.length / 1024).toFixed(1);
    const totalW = Object.values(draft.weights || {}).reduce((a, b) => a + Number(b || 0), 0) || 1;
    const hasCustomData = Boolean(customPacks[draft.packId]);

    const packList = Object.values(BASE_ROLE_PACKS);

    return `
      <div class="builder-layout">
        <div class="stack-5">
          <section class="panel stack-4">
            <div>
              <h3>1. Role &amp; Assessment Identity</h3>
              <p class="panel-subtitle">Candidates see this branded header on the assessment brief and inside the workday simulator.</p>
            </div>
            <div class="grid-2">
              <div class="field">
                <label class="field-label" for="builder-title">Role / Assessment Title</label>
                <input id="builder-title" class="input" type="text" value="${esc(draft.title)}" placeholder="e.g., Senior Support Lead" />
              </div>
              <div class="field">
                <label class="field-label" for="builder-company">Company / Team Name</label>
                <input id="builder-company" class="input" type="text" value="${esc(draft.company)}" placeholder="e.g., Northbridge Operations" />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="builder-instructions">Candidate Instructions</label>
              <textarea id="builder-instructions" class="textarea" rows="3">${esc(draft.instructions)}</textarea>
            </div>
          </section>

          <section class="panel stack-4">
            <div class="row-between">
              <div>
                <h3>2. Choose Workday Role Pack</h3>
                <p class="panel-subtitle">Starts with baseline generic data or load a job-specific simulation pack.</p>
              </div>
              <button type="button" class="btn btn-soft btn-sm" id="jump-data-editor-btn">Customize Pack Data →</button>
            </div>
            <div class="pack-grid">
              ${packList.map((p) => {
                const isSel = draft.packId === p.id;
                const customized = Boolean(customPacks[p.id]);
                return `
                  <button type="button" class="pack-card ${isSel ? 'is-selected' : ''}" data-select-pack="${p.id}">
                    <div class="row-between">
                      <strong style="font-size:0.9rem;">${esc(p.name)}</strong>
                      ${customized ? '<span class="badge badge-warn">Customized</span>' : ''}
                    </div>
                    <span class="pack-card-meta">${esc(p.org)} · ${p.emails.length} emails · ${p.tickets.length} Jira · ${p.kbArticles.length} KB</span>
                    <span style="font-size:0.8rem;color:var(--ink-secondary);">${esc(p.summary)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>

          <section class="panel stack-4">
            <div>
              <h3>3. Modules &amp; Interruption Pace</h3>
              <p class="panel-subtitle">Toggle pre-sim judgment questions and timed Slack/PagerDuty interruption popups.</p>
            </div>
            <div class="grid-2">
              <div class="stack-3">
                <label class="checkbox-row">
                  <input type="checkbox" id="mod-presim" ${draft.modules.preSim !== false ? 'checked' : ''} />
                  <span><strong>Pre-Sim Role Fit Check</strong><br><span class="field-hint">Short scenario questions before entering the fake workplace.</span></span>
                </label>
                <label class="checkbox-row">
                  <input type="checkbox" id="mod-popups" ${draft.modules.popups !== false ? 'checked' : ''} />
                  <span><strong>Priority Interruption Popups</strong><br><span class="field-hint">Timed side requests and outage escalations mid-simulation.</span></span>
                </label>
              </div>
              <div class="field">
                <label class="field-label" for="builder-pace">Popup Cadence</label>
                <select id="builder-pace" class="select">
                  <option value="calm" ${draft.pace === 'calm' ? 'selected' : ''}>Calm (every ~60s)</option>
                  <option value="normal" ${draft.pace === 'normal' ? 'selected' : ''}>Balanced (every ~35s)</option>
                  <option value="intense" ${draft.pace === 'intense' ? 'selected' : ''}>Intense (every ~18s)</option>
                </select>
                <span class="field-hint">Candidates can also trigger popups manually during demos.</span>
              </div>
            </div>
          </section>

          <section class="panel stack-3">
            <div>
              <h3>4. Evaluation Scoring Weights</h3>
              <p class="panel-subtitle">Automatically normalized to 100% when scoring candidate telemetry.</p>
            </div>
            ${[
              { key: 'prioritization', label: 'Prioritization & Triage' },
              { key: 'resolution', label: 'Policy & Action Accuracy' },
              { key: 'research', label: 'Research-Before-Action' },
              { key: 'efficiency', label: 'Clicks & Flow Efficiency' },
              { key: 'communication', label: 'Comms & Typing Quality' },
            ].map((w) => {
              const raw = Number(draft.weights[w.key] ?? 20);
              const pct = Math.round((raw / totalW) * 100);
              return `
                <div class="weight-row">
                  <span class="weight-row-label">${esc(w.label)}</span>
                  <input type="range" class="range-input" min="0" max="50" step="5" value="${raw}" data-weight-key="${w.key}" />
                  <span class="weight-row-val" id="w-val-${w.key}">${pct}%</span>
                </div>
              `;
            }).join('')}
          </section>
        </div>

        <aside class="sticky-aside">
          <div class="panel stack-4">
            <div>
              <div class="page-eyebrow" style="margin-bottom:4px;">Generated Candidate Link</div>
              <h3>Shareable Assessment URL</h3>
              <p class="panel-subtitle">Zero backend required — the assessment config encodes directly into the link hash.</p>
            </div>

            <div class="panel-recessed stack-2">
              <div class="row-between">
                <span class="field-label">Active Pack</span>
                <span class="badge badge-accent">${esc(BASE_ROLE_PACKS[draft.packId]?.name || draft.packId)}</span>
              </div>
              <div class="row-between">
                <span class="field-label">Payload Size</span>
                <span class="mono" style="font-size:0.78rem;color:${link.length > 7500 ? 'var(--status-warn)' : 'var(--status-good)'};">${linkKb} KB ${hasCustomData ? '(custom data embedded)' : '(compact)'}</span>
              </div>
            </div>

            <div class="link-output-box" id="generated-link-box">${esc(link)}</div>

            <div class="stack-2">
              <button type="button" class="btn btn-primary" id="copy-link-btn">Copy Candidate Link</button>
              <a href="${esc(link)}" class="btn btn-secondary" id="open-preview-btn">Launch Candidate Sim With Link →</a>
              <button type="button" class="btn btn-soft" id="save-preset-btn">Save Assessment Preset</button>
            </div>

            <p class="field-hint">When a candidate finishes, their telemetry dossier saves locally here AND generates a portable Result Token they can send back from any device.</p>
          </div>
        </aside>
      </div>
    `;
  };

  const renderDataEditorTab = () => {
    const pack = getPackForEditor();
    const isCustomized = Boolean(customPacks[editorPackId]);
    const sections = [
      { id: 'emails', label: `WorkMail (${pack.emails.length})` },
      { id: 'tickets', label: `FlowJira (${pack.tickets.length})` },
      { id: 'kbArticles', label: `DeskWiki KB (${pack.kbArticles.length})` },
      { id: 'popups', label: `Popups (${pack.popups.length})` },
      { id: 'ops', label: `PulseOps (${pack.ops.accounts.length} accts / ${pack.ops.flags.length} flags)` },
    ];

    const renderSectionBody = () => {
      if (editorSection === 'emails') {
        return `
          <div class="stack-3">
            <div class="row-between">
              <span class="field-hint">Edit fake inbox threads or add a new stakeholder email.</span>
              <button type="button" class="btn btn-soft btn-sm" id="add-email-btn">+ Add Email</button>
            </div>
            ${pack.emails.map((em, i) => `
              <div class="editor-item">
                <div class="editor-item-head">
                  <strong class="mono" style="font-size:0.78rem;">${esc(em.id)}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-email="${i}">Delete</button>
                </div>
                <div class="grid-2">
                  <div class="field"><label class="field-label">From</label><input class="input" data-em-idx="${i}" data-em-field="from" value="${esc(em.from)}" /></div>
                  <div class="field"><label class="field-label">Subject</label><input class="input" data-em-idx="${i}" data-em-field="subject" value="${esc(em.subject)}" /></div>
                </div>
                <div class="field"><label class="field-label">Body</label><textarea class="textarea" rows="3" data-em-idx="${i}" data-em-field="body">${esc(em.body)}</textarea></div>
              </div>
            `).join('')}
          </div>
        `;
      }
      if (editorSection === 'tickets') {
        return `
          <div class="stack-3">
            <div class="row-between">
              <span class="field-hint">Configure starting Jira ticket priorities (misleading initial priorities make great triage tests).</span>
              <button type="button" class="btn btn-soft btn-sm" id="add-ticket-btn">+ Add Ticket</button>
            </div>
            ${pack.tickets.map((t, i) => `
              <div class="editor-item">
                <div class="editor-item-head">
                  <strong class="mono" style="font-size:0.8rem;">${esc(t.id)}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-ticket="${i}">Delete</button>
                </div>
                <div class="grid-2">
                  <div class="field"><label class="field-label">Title</label><input class="input" data-tk-idx="${i}" data-tk-field="title" value="${esc(t.title)}" /></div>
                  <div class="field"><label class="field-label">Starting Priority</label>
                    <select class="select" data-tk-idx="${i}" data-tk-field="priority">
                      ${['P0', 'P1', 'P2', 'P3'].map((p) => `<option value="${p}" ${t.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="field"><label class="field-label">Description</label><textarea class="textarea" rows="2" data-tk-idx="${i}" data-tk-field="description">${esc(t.description)}</textarea></div>
              </div>
            `).join('')}
          </div>
        `;
      }
      if (editorSection === 'kbArticles') {
        return `
          <div class="stack-3">
            <div class="row-between">
              <span class="field-hint">Rules candidates must discover inside DeskWiki KB before acting.</span>
              <button type="button" class="btn btn-soft btn-sm" id="add-kb-btn">+ Add Article</button>
            </div>
            ${pack.kbArticles.map((kb, i) => `
              <div class="editor-item">
                <div class="editor-item-head">
                  <strong class="mono" style="font-size:0.78rem;">${esc(kb.id)}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-kb="${i}">Delete</button>
                </div>
                <div class="grid-2">
                  <div class="field"><label class="field-label">Title</label><input class="input" data-kb-idx="${i}" data-kb-field="title" value="${esc(kb.title)}" /></div>
                  <div class="field"><label class="field-label">Category</label><input class="input" data-kb-idx="${i}" data-kb-field="category" value="${esc(kb.category)}" /></div>
                </div>
                <div class="field"><label class="field-label">Policy Highlight</label><input class="input" data-kb-idx="${i}" data-kb-field="policyHighlight" value="${esc(kb.policyHighlight || '')}" /></div>
                <div class="field"><label class="field-label">Body</label><textarea class="textarea" rows="3" data-kb-idx="${i}" data-kb-field="body">${esc(kb.body)}</textarea></div>
              </div>
            `).join('')}
          </div>
        `;
      }
      if (editorSection === 'popups') {
        return `
          <div class="stack-3">
            <div class="row-between">
              <span class="field-hint">Interruption popups evaluate priority decisions under pressure.</span>
              <button type="button" class="btn btn-soft btn-sm" id="add-popup-btn">+ Add Popup</button>
            </div>
            ${pack.popups.map((pop, i) => `
              <div class="editor-item">
                <div class="editor-item-head">
                  <strong class="mono" style="font-size:0.78rem;">${esc(pop.id)}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-popup="${i}">Delete</button>
                </div>
                <div class="grid-2">
                  <div class="field"><label class="field-label">Sender</label><input class="input" data-pop-idx="${i}" data-pop-field="sender" value="${esc(pop.sender)}" /></div>
                  <div class="field"><label class="field-label">Title</label><input class="input" data-pop-idx="${i}" data-pop-field="title" value="${esc(pop.title)}" /></div>
                </div>
                <div class="field"><label class="field-label">Message</label><textarea class="textarea" rows="2" data-pop-idx="${i}" data-pop-field="message">${esc(pop.message)}</textarea></div>
              </div>
            `).join('')}
          </div>
        `;
      }
      return `
        <div class="stack-4">
          <h4>Feature Flags</h4>
          ${pack.ops.flags.map((f, i) => `
            <div class="editor-item">
              <div class="grid-2">
                <div class="field"><label class="field-label">Flag Label</label><input class="input" data-flag-idx="${i}" data-flag-field="label" value="${esc(f.label)}" /></div>
                <div class="field"><label class="field-label">Note</label><input class="input" data-flag-idx="${i}" data-flag-field="note" value="${esc(f.note || '')}" /></div>
              </div>
            </div>
          `).join('')}
          <h4>Backend Accounts</h4>
          ${pack.ops.accounts.map((a, i) => `
            <div class="editor-item">
              <div class="grid-2">
                <div class="field"><label class="field-label">Account Name</label><input class="input" data-acct-idx="${i}" data-acct-field="name" value="${esc(a.name)}" /></div>
                <div class="field"><label class="field-label">Status</label><input class="input" data-acct-idx="${i}" data-acct-field="status" value="${esc(a.status)}" /></div>
              </div>
              <div class="field"><label class="field-label">Billing / Ops Note</label><input class="input" data-acct-idx="${i}" data-acct-field="billingNote" value="${esc(a.billingNote)}" /></div>
            </div>
          `).join('')}
        </div>
      `;
    };

    return `
      <div class="panel stack-4">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row-wrap">
            <label class="field-label" for="editor-pack-select">Editing Pack:</label>
            <select id="editor-pack-select" class="select" style="width:270px;">
              ${Object.values(BASE_ROLE_PACKS).map((p) => `<option value="${p.id}" ${editorPackId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
            ${isCustomized ? '<span class="badge badge-warn">Custom Overrides Active</span>' : '<span class="badge badge-neutral">Default Baseline</span>'}
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="export-pack-json-btn">Export Pack JSON</button>
            <button type="button" class="btn btn-secondary btn-sm" id="import-pack-json-btn">Import JSON</button>
            ${isCustomized ? '<button type="button" class="btn btn-danger btn-sm" id="reset-pack-btn">Reset to Default</button>' : ''}
          </div>
        </div>

        <div class="subtabs" style="margin-bottom:8px;">
          ${sections.map((s) => `
            <button type="button" class="subtab ${editorSection === s.id ? 'is-active' : ''}" data-editor-sec="${s.id}">${esc(s.label)}</button>
          `).join('')}
        </div>

        ${renderSectionBody()}
      </div>
    `;
  };

  const renderSubmissionDossier = (sub) => {
    const ev = sub.evaluation || {};
    const tel = sub.telemetry || {};
    const cats = ev.categories || {};
    const typing = tel.typing || {};

    return `
      <div class="stack-5">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <button type="button" class="btn btn-ghost btn-sm" id="back-to-subs-btn" style="margin-bottom:6px;padding-left:0;">← All Submissions</button>
            <h2>${esc(sub.candidateName)}</h2>
            <p class="panel-subtitle">${esc(sub.assessmentTitle)} · Submitted ${new Date(sub.submittedAt).toLocaleString()}</p>
          </div>
          <div class="row-wrap">
            <span class="score-pill ${scoreBandClass(ev.overallScore || 0)}" style="font-size:1.1rem;padding:6px 14px;">${ev.overallScore || 0}/100 · ${esc(ev.band || '')}</span>
            <button type="button" class="btn btn-secondary btn-sm" id="export-sub-json-btn">Download Dossier</button>
          </div>
        </div>

        <div class="kpi-strip">
          <div class="kpi-cell"><div class="kpi-label">Duration</div><div class="kpi-value">${formatDuration(tel.durationMs)}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Clicks to Action</div><div class="kpi-value">${tel.clicksToFirstAction ?? 0}</div><div class="kpi-note">Total clicks: ${tel.totalClicks ?? 0}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Research First</div><div class="kpi-value">${tel.researchBeforeActionPct ?? 0}%</div><div class="kpi-note">${(tel.kbViewed || []).length} KB articles read</div></div>
          <div class="kpi-cell"><div class="kpi-label">App Switches</div><div class="kpi-value">${tel.appSwitches ?? 0}</div><div class="kpi-note">Bounce rate: ${tel.redundantSwitchPct ?? 0}%</div></div>
          <div class="kpi-cell"><div class="kpi-label">Typing Pace</div><div class="kpi-value">${typing.wpm ?? 0} <span style="font-size:0.75rem;">WPM</span></div><div class="kpi-note">Backspace: ${Math.round((typing.backspaceRatio || 0) * 100)}% · Paste: ${typing.pasteCount || 0}</div></div>
        </div>

        <div class="dossier-grid">
          <section class="panel stack-3">
            <h3>Scorecard Breakdown</h3>
            ${renderHorizontalBars([
              { label: 'Prioritization', value: cats.prioritization || 0, color: '#1D4ED8' },
              { label: 'Resolution & Policy', value: cats.resolution || 0, color: '#16654E' },
              { label: 'Research Before Action', value: cats.research || 0, color: '#0369A1' },
              { label: 'Clicks & Efficiency', value: cats.efficiency || 0, color: '#B45309' },
              { label: 'Communication', value: cats.communication || 0, color: '#334155' },
              ...(cats.preSim !== null && cats.preSim !== undefined ? [{ label: 'Pre-Sim Fit Check', value: cats.preSim, color: '#475569' }] : []),
            ])}
          </section>

          <section class="panel stack-3">
            <h3>Behavioral Signals</h3>
            <div>
              <div class="field-label" style="color:var(--status-good);margin-bottom:5px;">Observed Strengths</div>
              <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">
                ${(ev.strengths || []).map((s) => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </div>
            ${(ev.watchouts || []).length
              ? `<div>
                  <div class="field-label" style="color:var(--status-warn);margin-bottom:5px;">Watchouts</div>
                  <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);">
                    ${ev.watchouts.map((s) => `<li>${esc(s)}</li>`).join('')}
                  </ul>
                </div>`
              : ''}
          </section>
        </div>

        <section class="panel stack-3">
          <h3>Click-Path Flow</h3>
          ${renderClickPathTimeline(tel.events || [])}
        </section>

        <div class="dossier-grid">
          <section class="panel stack-3">
            <h3>Popup Interruption Decisions</h3>
            ${(ev.popupBreakdown || []).length
              ? `<div class="data-table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Scenario</th><th>Choice</th><th>Score</th></tr></thead>
                    <tbody>
                      ${ev.popupBreakdown.map((p) => `
                        <tr>
                          <td><strong>${esc(p.title)}</strong></td>
                          <td>${esc(p.choice)}</td>
                          <td><span class="badge ${p.score >= 80 ? 'badge-good' : p.score >= 40 ? 'badge-warn' : 'badge-crit'}">${p.score} · ${esc(p.tag || '')}</span></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>`
              : '<p class="field-hint">No interruption popups were answered in this session.</p>'}
          </section>

          <section class="panel stack-3">
            <h3>KB Search Log &amp; Replies</h3>
            <div class="row-wrap">
              <span class="field-label">Queries:</span>
              ${(tel.kbSearches || []).length
                ? tel.kbSearches.map((q) => `<span class="badge badge-info mono">${esc(q)}</span>`).join('')
                : '<span class="field-hint">No KB searches logged</span>'}
            </div>
            ${(tel.replies || []).length
              ? tel.replies.map((r) => `
                  <div class="panel-recessed">
                    <div class="field-label" style="margin-bottom:4px;">To: ${esc(r.to)}</div>
                    <p style="font-size:0.84rem;white-space:pre-wrap;">${esc(r.text)}</p>
                  </div>
                `).join('')
              : '<p class="field-hint">No customer email replies sent.</p>'}
          </section>
        </div>

        <section class="panel stack-3">
          <h3>Raw Event Stream (${(tel.events || []).length} events)</h3>
          <div class="event-log-list">
            ${(tel.events || []).slice(0, 120).map((e) => `
              <div class="event-log-row">
                <span class="event-ts">${((e.elapsedMs || 0) / 1000).toFixed(1)}s</span>
                <span class="event-type">${esc(e.type)}</span>
                <span>${esc(e.detail || e.target)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  };

  const renderSubmissionsTab = () => {
    if (selectedSubmissionId) {
      const found = submissions.find((s) => s.id === selectedSubmissionId);
      if (found) return renderSubmissionDossier(found);
      selectedSubmissionId = null;
    }
    return `
      <div class="panel stack-4">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h3>Candidate Submissions &amp; Telemetry</h3>
            <p class="panel-subtitle">Includes completed local runs and sample dossiers. Import a Result Token to review runs completed on another device.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="import-token-btn">Import Result Token / JSON</button>
        </div>

        ${submissions.length
          ? `<div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Assessment</th>
                    <th>Score</th>
                    <th>Priority</th>
                    <th>Research</th>
                    <th>Clicks→Act</th>
                    <th>Typing</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${submissions.map((s) => `
                    <tr>
                      <td><strong>${esc(s.candidateName)}</strong>${s.isSample ? ' <span class="badge badge-neutral">Sample</span>' : ''}</td>
                      <td>${esc(s.assessmentTitle)}</td>
                      <td><span class="score-pill ${scoreBandClass(s.evaluation?.overallScore || 0)}">${s.evaluation?.overallScore || 0}</span></td>
                      <td class="mono">${s.evaluation?.categories?.prioritization ?? 0}%</td>
                      <td class="mono">${s.telemetry?.researchBeforeActionPct ?? 0}%</td>
                      <td class="mono">${s.telemetry?.clicksToFirstAction ?? 0}</td>
                      <td class="mono">${s.telemetry?.typing?.wpm ?? 0} WPM</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="btn btn-soft btn-sm" data-open-sub="${esc(s.id)}">View Dossier</button>
                        <button type="button" class="btn btn-ghost btn-sm" data-del-sub="${esc(s.id)}">Remove</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>`
          : `<div class="empty-state"><h3>No submissions yet</h3><p>Launch a candidate link or import a result token.</p></div>`}
      </div>
    `;
  };

  const renderPresetsTab = () => `
    <div class="stack-3">
      ${assessmentStore.saved.map((p) => {
        const baseUrl = `${window.location.origin}${window.location.pathname}`;
        const url = buildCandidateLink({ ...p, customPack: customPacks[p.packId] || p.customPack || null }, baseUrl);
        return `
          <article class="preset-card">
            <div>
              <h4>${esc(p.title)}</h4>
              <p class="panel-subtitle">${esc(p.company)} · Pack: ${esc(p.packId)} · Pace: ${esc(p.pace)}</p>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-soft btn-sm" data-load-preset="${esc(p.id)}">Load in Builder</button>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-preset-url="${esc(url)}">Copy Link</button>
              <a href="${esc(url)}" class="btn btn-primary btn-sm">Open Sim</a>
              ${assessmentStore.saved.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm" data-del-preset="${esc(p.id)}">Delete</button>` : ''}
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  const render = () => {
    container.innerHTML = `
      <div class="page-shell">
        <div class="page-intro">
          <div class="page-intro-copy">
            <div class="page-eyebrow">Employer Assessment Studio</div>
            <h1>Design role-matched simulations &amp; inspect candidate telemetry</h1>
            <p class="page-lead">Configure assessments on top of baseline or job-specific data, edit fake emails/Jira/KB/Ops records directly in the browser, and generate shareable candidate links.</p>
          </div>
          <div class="page-intro-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="admin-new-preset-btn">+ New Assessment</button>
          </div>
        </div>

        <nav class="subtabs" aria-label="Employer studio sections">
          <button type="button" class="subtab ${activeTab === 'builder' ? 'is-active' : ''}" data-admin-tab="builder">Builder &amp; Link Generator</button>
          <button type="button" class="subtab ${activeTab === 'data' ? 'is-active' : ''}" data-admin-tab="data">Workday Data Editor</button>
          <button type="button" class="subtab ${activeTab === 'submissions' ? 'is-active' : ''}" data-admin-tab="submissions">
            Candidate Telemetry <span class="subtab-count">${submissions.length}</span>
          </button>
          <button type="button" class="subtab ${activeTab === 'presets' ? 'is-active' : ''}" data-admin-tab="presets">
            Saved Presets <span class="subtab-count">${assessmentStore.saved.length}</span>
          </button>
        </nav>

        ${activeTab === 'builder' ? renderBuilderTab() : ''}
        ${activeTab === 'data' ? renderDataEditorTab() : ''}
        ${activeTab === 'submissions' ? renderSubmissionsTab() : ''}
        ${activeTab === 'presets' ? renderPresetsTab() : ''}
      </div>
    `;
    bindEvents();
  };

  const updateLinkUI = () => {
    const link = computeLink();
    const box = container.querySelector('#generated-link-box');
    const preview = container.querySelector('#open-preview-btn');
    if (box) box.textContent = link;
    if (preview) preview.setAttribute('href', link);
  };

  const bindEvents = () => {
    container.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.adminTab;
        if (activeTab !== 'submissions') selectedSubmissionId = null;
        render();
      });
    });

    container.querySelector('#admin-new-preset-btn')?.addEventListener('click', () => {
      const fresh = createDefaultAssessmentDraft();
      fresh.id = `asmt-${Date.now().toString(36)}`;
      fresh.title = 'Untitled Role Assessment';
      assessmentStore.activeDraft = fresh;
      saveDraft();
      activeTab = 'builder';
      render();
      showToast('Created fresh draft assessment.');
    });

    // Builder bindings
    container.querySelector('#builder-title')?.addEventListener('input', (e) => {
      getDraft().title = e.target.value;
      saveDraft();
      updateLinkUI();
    });
    container.querySelector('#builder-company')?.addEventListener('input', (e) => {
      getDraft().company = e.target.value;
      saveDraft();
      updateLinkUI();
    });
    container.querySelector('#builder-instructions')?.addEventListener('input', (e) => {
      getDraft().instructions = e.target.value;
      saveDraft();
      updateLinkUI();
    });
    container.querySelectorAll('[data-select-pack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.selectPack;
        getDraft().packId = pid;
        editorPackId = pid;
        const p = BASE_ROLE_PACKS[pid];
        if (p) getDraft().company = p.org;
        saveDraft();
        render();
      });
    });
    container.querySelector('#jump-data-editor-btn')?.addEventListener('click', () => {
      editorPackId = getDraft().packId;
      activeTab = 'data';
      render();
    });
    container.querySelector('#mod-presim')?.addEventListener('change', (e) => {
      getDraft().modules.preSim = e.target.checked;
      saveDraft();
      updateLinkUI();
    });
    container.querySelector('#mod-popups')?.addEventListener('change', (e) => {
      getDraft().modules.popups = e.target.checked;
      saveDraft();
      updateLinkUI();
    });
    container.querySelector('#builder-pace')?.addEventListener('change', (e) => {
      getDraft().pace = e.target.value;
      saveDraft();
      updateLinkUI();
    });
    container.querySelectorAll('[data-weight-key]').forEach((input) => {
      input.addEventListener('input', () => {
        getDraft().weights[input.dataset.weightKey] = Number(input.value);
        saveDraft();
        const total = Object.values(getDraft().weights).reduce((a, b) => a + Number(b || 0), 0) || 1;
        Object.entries(getDraft().weights).forEach(([k, v]) => {
          const el = container.querySelector(`#w-val-${k}`);
          if (el) el.textContent = `${Math.round((Number(v) / total) * 100)}%`;
        });
        updateLinkUI();
      });
    });
    container.querySelector('#copy-link-btn')?.addEventListener('click', async () => {
      const ok = await copyToClipboard(computeLink());
      showToast(ok ? 'Candidate assessment link copied!' : 'Copy failed — select from box.', ok ? 'good' : 'warn');
    });
    container.querySelector('#save-preset-btn')?.addEventListener('click', () => {
      const copy = deepClone(getDraft());
      if (!copy.id) copy.id = `asmt-${Date.now().toString(36)}`;
      const idx = assessmentStore.saved.findIndex((x) => x.id === copy.id);
      if (idx >= 0) assessmentStore.saved[idx] = copy;
      else assessmentStore.saved.unshift(copy);
      saveDraft();
      showToast('Assessment preset saved.', 'good');
    });

    // Data Editor bindings
    container.querySelector('#editor-pack-select')?.addEventListener('change', (e) => {
      editorPackId = e.target.value;
      render();
    });
    container.querySelectorAll('[data-editor-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editorSection = btn.dataset.editorSec;
        render();
      });
    });
    container.querySelector('#export-pack-json-btn')?.addEventListener('click', () => {
      downloadJson(`rolebench-pack-${editorPackId}.json`, getPackForEditor());
      showToast('Exported role pack JSON.', 'good');
    });
    container.querySelector('#reset-pack-btn')?.addEventListener('click', () => {
      delete customPacks[editorPackId];
      saveCustomPacks(customPacks);
      if (getDraft().packId === editorPackId) {
        getDraft().customPack = null;
        saveDraft();
      }
      render();
      showToast('Restored baseline pack data.');
    });
    container.querySelector('#import-pack-json-btn')?.addEventListener('click', () => {
      openModal({
        title: 'Import Custom Role Pack JSON',
        bodyHtml: `
          <div class="field">
            <label class="field-label" for="import-pack-ta">Paste valid pack JSON (must include emails, tickets, kbArticles, ops, popups)</label>
            <textarea id="import-pack-ta" class="textarea mono" rows="10" style="font-size:0.76rem;" placeholder='{ "name": "Custom Role", "emails": [...], "tickets": [...], ... }'></textarea>
          </div>
        `,
        footHtml: `<button type="button" class="btn btn-primary" id="confirm-import-pack">Apply Pack JSON</button>`,
        onMount: (root, close) => {
          root.querySelector('#confirm-import-pack')?.addEventListener('click', () => {
            try {
              const parsed = JSON.parse(root.querySelector('#import-pack-ta').value);
              if (!Array.isArray(parsed.emails) || !Array.isArray(parsed.tickets) || !Array.isArray(parsed.kbArticles)) {
                throw new Error('Missing required emails, tickets, or kbArticles arrays.');
              }
              parsed.id = editorPackId;
              parsed.ops = parsed.ops || { accounts: [], logs: [], flags: [] };
              parsed.popups = parsed.popups || [];
              commitPackEdit(parsed);
              close();
              render();
              showToast('Custom role pack applied!', 'good');
            } catch (err) {
              showToast(`Invalid JSON: ${err.message}`, 'crit');
            }
          });
        },
      });
    });

    // Item field editors
    const bindPackField = (selector, listKey, idxAttr, fieldAttr) => {
      container.querySelectorAll(selector).forEach((el) => {
        el.addEventListener('change', () => {
          const p = getPackForEditor();
          p[listKey][Number(el.dataset[idxAttr])][el.dataset[fieldAttr]] = el.value;
          commitPackEdit(p);
          showToast('Saved change to custom pack.', 'default', 1600);
        });
      });
    };
    bindPackField('[data-em-field]', 'emails', 'emIdx', 'emField');
    bindPackField('[data-tk-field]', 'tickets', 'tkIdx', 'tkField');
    bindPackField('[data-kb-field]', 'kbArticles', 'kbIdx', 'kbField');
    bindPackField('[data-pop-field]', 'popups', 'popIdx', 'popField');

    container.querySelectorAll('[data-flag-field]').forEach((el) => {
      el.addEventListener('change', () => {
        const p = getPackForEditor();
        p.ops.flags[Number(el.dataset.flagIdx)][el.dataset.flagField] = el.value;
        commitPackEdit(p);
      });
    });
    container.querySelectorAll('[data-acct-field]').forEach((el) => {
      el.addEventListener('change', () => {
        const p = getPackForEditor();
        p.ops.accounts[Number(el.dataset.acctIdx)][el.dataset.acctField] = el.value;
        commitPackEdit(p);
      });
    });

    // Add / delete CRUD buttons
    container.querySelector('#add-email-btn')?.addEventListener('click', () => {
      const p = getPackForEditor();
      p.emails.push({ id: `em-${Date.now().toString(36)}`, from: 'New Sender <team@company.com>', subject: 'New scenario email', time: '09:30 AM', unread: true, tag: 'Custom', relatedTicket: null, body: 'Describe the incoming request here.' });
      commitPackEdit(p);
      render();
    });
    container.querySelector('#add-ticket-btn')?.addEventListener('click', () => {
      const p = getPackForEditor();
      p.tickets.push({ id: `TK-${p.tickets.length + 101}`, title: 'New custom Jira ticket', reporter: 'Custom', priority: 'P2', status: 'Open', assignee: 'Unassigned', description: 'Describe investigation context here.', notes: '' });
      commitPackEdit(p);
      render();
    });
    container.querySelector('#add-kb-btn')?.addEventListener('click', () => {
      const p = getPackForEditor();
      p.kbArticles.push({ id: `kb-${Date.now().toString(36)}`, title: 'New Policy Article', category: 'Custom SOP', updated: 'Just now', keywords: ['policy'], policyHighlight: 'Key decision rule.', body: 'Document the policy details here.' });
      commitPackEdit(p);
      render();
    });
    container.querySelector('#add-popup-btn')?.addEventListener('click', () => {
      const p = getPackForEditor();
      p.popups.push({ id: `pop-${Date.now().toString(36)}`, sender: 'Slack Alert', title: 'Custom interruption', message: 'A new urgent ask arrives mid-shift.', options: [{ id: 'opt1', label: 'Handle per SLA policy', score: 100, tag: 'Optimal' }, { id: 'opt2', label: 'Drop everything blindly', score: 15, tag: 'Mis-prioritized' }] });
      commitPackEdit(p);
      render();
    });

    const bindDelete = (sel, key, attr) => {
      container.querySelectorAll(sel).forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = getPackForEditor();
          p[key].splice(Number(btn.dataset[attr]), 1);
          commitPackEdit(p);
          render();
        });
      });
    };
    bindDelete('[data-del-email]', 'emails', 'delEmail');
    bindDelete('[data-del-ticket]', 'tickets', 'delTicket');
    bindDelete('[data-del-kb]', 'kbArticles', 'delKb');
    bindDelete('[data-del-popup]', 'popups', 'delPopup');

    // Submissions bindings
    container.querySelectorAll('[data-open-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSubmissionId = btn.dataset.openSub;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    container.querySelectorAll('[data-del-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        submissions = deleteSubmission(btn.dataset.delSub, SAMPLE_SUBMISSIONS);
        render();
      });
    });
    container.querySelector('#back-to-subs-btn')?.addEventListener('click', () => {
      selectedSubmissionId = null;
      render();
    });
    container.querySelector('#export-sub-json-btn')?.addEventListener('click', () => {
      const found = submissions.find((s) => s.id === selectedSubmissionId);
      if (found) downloadJson(`dossier-${found.id}.json`, found);
    });
    container.querySelector('#import-token-btn')?.addEventListener('click', () => {
      openModal({
        title: 'Import Candidate Result Token or JSON',
        bodyHtml: `
          <div class="field">
            <label class="field-label" for="import-token-ta">Paste RB1. token or exported dossier JSON</label>
            <textarea id="import-token-ta" class="textarea mono" rows="7" style="font-size:0.76rem;" placeholder="RB1.eyJ..."></textarea>
          </div>
        `,
        footHtml: `<button type="button" class="btn btn-primary" id="confirm-import-token">Import Dossier</button>`,
        onMount: (root, close) => {
          root.querySelector('#confirm-import-token')?.addEventListener('click', () => {
            const parsed = decodeResultToken(root.querySelector('#import-token-ta').value);
            if (!parsed) {
              showToast('Could not decode token or JSON.', 'crit');
              return;
            }
            parsed.id = parsed.id || `sub-imp-${Date.now().toString(36)}`;
            submissions = appendSubmission(parsed, SAMPLE_SUBMISSIONS);
            selectedSubmissionId = parsed.id;
            close();
            render();
            showToast(`Imported dossier for ${parsed.candidateName || 'Candidate'}.`, 'good');
          });
        },
      });
    });

    // Presets bindings
    container.querySelectorAll('[data-load-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = assessmentStore.saved.find((p) => p.id === btn.dataset.loadPreset);
        if (found) {
          assessmentStore.activeDraft = deepClone(found);
          saveDraft();
          activeTab = 'builder';
          render();
          showToast(`Loaded "${found.title}" into Builder.`);
        }
      });
    });
    container.querySelectorAll('[data-copy-preset-url]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await copyToClipboard(btn.dataset.copyPresetUrl);
        showToast(ok ? 'Preset link copied!' : 'Copy failed.', ok ? 'good' : 'warn');
      });
    });
    container.querySelectorAll('[data-del-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        assessmentStore.saved = assessmentStore.saved.filter((p) => p.id !== btn.dataset.delPreset);
        saveDraft();
        render();
      });
    });
  };

  render();
  return () => {};
}
