/**
 * Job Seeker Discovery Lab View (`#/seeker`)
 * Standalone experience with 4 interactive assessment modules + rich analytics.
 */

import {
  ENERGY_ITEMS,
  PUZZLE_DEFS,
  SCENARIO_ITEMS,
  SPRINT_ITEMS,
  SPRINT_MICRO_WRITE_PROMPT,
  SAMPLE_SEEKER_ANSWERS,
} from '../data/seekerData.js';
import {
  evaluateSeekerProfile,
  evaluateDependencyPuzzle,
  evaluateAllocatorPuzzle,
} from '../engines/seekerEngine.js';
import {
  renderQuadrantChart,
  renderRadarChart,
  renderHorizontalBars,
} from '../charts.js';
import {
  loadSeekerState,
  saveSeekerState,
  resetSeekerState,
} from '../store.js';
import { esc, showToast, downloadJson, deepClone } from '../ui.js';

export function mountSeekerView(container) {
  let state = loadSeekerState();
  let activeTab = 'energy';
  let activeCareerTab = 'bestFit';
  let sprintTimer = null;
  let sprintRemaining = 60;
  let sprintRunning = false;

  const stopTimer = () => {
    if (sprintTimer) {
      clearInterval(sprintTimer);
      sprintTimer = null;
    }
    sprintRunning = false;
  };

  const persist = () => {
    saveSeekerState(state);
  };

  const renderEnergyTab = () => `
    <div class="energy-list">
      ${ENERGY_ITEMS.map((item, idx) => {
        const picked = state.energy[item.id];
        return `
          <article class="energy-card">
            <div class="energy-card-head">
              <div>
                <span class="badge badge-neutral">Question ${idx + 1} of ${ENERGY_ITEMS.length}</span>
                <h4 style="margin-top:8px;">${esc(item.prompt)}</h4>
              </div>
              ${picked ? '<span class="badge badge-good">Answered</span>' : ''}
            </div>
            <div class="energy-options">
              ${['a', 'b'].map((key) => {
                const opt = item[key];
                const isSel = picked === key;
                return `
                  <button type="button" class="choice-card ${isSel ? 'is-selected' : ''}" data-energy="${item.id}" data-choice="${key}">
                    <strong>${esc(opt.title)}</strong>
                    <span>${esc(opt.sub)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </article>
        `;
      }).join('')}
      <div class="row-between">
        <span class="field-hint">Tip: go with instinct — this measures what energizes you, not what looks impressive.</span>
        <button type="button" class="btn btn-primary" data-goto-tab="puzzles">Continue to Puzzles →</button>
      </div>
    </div>
  `;

  const renderPuzzlesTab = () => {
    const depOrder = state.puzzles.dependencyOrder || [];
    const depRemaining = PUZZLE_DEFS.dependency.tasks.filter((t) => !depOrder.includes(t.id));
    const depEval = evaluateDependencyPuzzle(depOrder);

    const alloc = state.puzzles.allocation || { reliability: 25, growth: 25, support: 25, security: 25 };
    const allocEval = evaluateAllocatorPuzzle(alloc);

    return `
      <div class="stack-6">
        <!-- Puzzle 1: Dependency Scheduler -->
        <section class="puzzle-card">
          <div class="row-between">
            <h3>${esc(PUZZLE_DEFS.dependency.title)}</h3>
            ${depEval.complete ? `<span class="badge ${depEval.solved ? 'badge-good' : 'badge-warn'}">${depEval.solved ? 'Valid order' : `Score: ${depEval.score}%`}</span>` : ''}
          </div>
          <p style="margin-top:6px;">${esc(PUZZLE_DEFS.dependency.prompt)}</p>
          <div class="puzzle-rules">
            <strong>Constraints:</strong>
            <ul>${PUZZLE_DEFS.dependency.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          </div>
          <div class="stack-3">
            <div>
              <div class="row-between" style="margin-bottom:6px;">
                <span class="field-label">Your Execution Sequence (click a chip to remove)</span>
                <button type="button" class="btn btn-ghost btn-sm" id="dep-clear-btn">Reset sequence</button>
              </div>
              <div class="seq-slots" id="dep-slots">
                ${depOrder.length
                  ? depOrder.map((id, i) => {
                      const t = PUZZLE_DEFS.dependency.tasks.find((x) => x.id === id);
                      return `<button type="button" class="seq-chip" data-dep-remove="${id}"><span class="seq-num">${i + 1}</span>${esc(t?.label || id)}</button>`;
                    }).join('')
                  : '<span class="field-hint">Click tasks below in order to schedule them…</span>'}
              </div>
            </div>
            <div>
              <span class="field-label" style="display:block;margin-bottom:6px;">Remaining Tasks</span>
              <div class="seq-bank">
                ${depRemaining.length
                  ? depRemaining.map((t) => `<button type="button" class="seq-chip" data-dep-add="${t.id}">${esc(t.label)}</button>`).join('')
                  : '<span class="field-hint">All 5 tasks scheduled!</span>'}
              </div>
            </div>
          </div>
        </section>

        <!-- Puzzle 2: Funnel Anomaly -->
        <section class="puzzle-card">
          <div class="row-between">
            <h3>${esc(PUZZLE_DEFS.anomaly.title)}</h3>
            ${state.puzzles.anomalyCell && state.puzzles.anomalyCause ? '<span class="badge badge-good">Completed</span>' : ''}
          </div>
          <p style="margin-top:6px;">${esc(PUZZLE_DEFS.anomaly.prompt)}</p>
          <div style="overflow-x:auto;margin-top:14px;">
            <table class="matrix-table">
              <thead>
                <tr>${PUZZLE_DEFS.anomaly.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${PUZZLE_DEFS.anomaly.rows.map((row) => `
                  <tr>
                    <th style="text-align:left;color:var(--ink-primary);font-size:0.84rem;">${esc(row.region)}</th>
                    ${row.cells.map((val, cIdx) => {
                      const colName = PUZZLE_DEFS.anomaly.headers[cIdx + 1];
                      const cellKey = `${row.region}:${colName}`;
                      const isSel = state.puzzles.anomalyCell === cellKey;
                      return `<td><button type="button" class="matrix-cell-btn ${isSel ? 'is-selected' : ''}" data-anomaly-cell="${esc(cellKey)}">${esc(val)}</button></td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="stack-2" style="margin-top:16px;">
            <span class="field-label">Most likely root-cause check?</span>
            ${PUZZLE_DEFS.anomaly.causes.map((c) => `
              <button type="button" class="choice-card ${state.puzzles.anomalyCause === c.id ? 'is-selected' : ''}" data-anomaly-cause="${c.id}">
                <span>${esc(c.label)}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Puzzle 3: Access Policy Conflict -->
        <section class="puzzle-card">
          <div class="row-between">
            <h3>${esc(PUZZLE_DEFS.policy.title)}</h3>
            ${state.puzzles.policyUser && state.puzzles.policyResolution ? '<span class="badge badge-good">Completed</span>' : ''}
          </div>
          <p style="margin-top:6px;">${esc(PUZZLE_DEFS.policy.prompt)}</p>
          <div class="puzzle-rules">
            <strong>Access Rules:</strong>
            <ul>${PUZZLE_DEFS.policy.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          </div>
          <div class="grid-3">
            ${PUZZLE_DEFS.policy.users.map((u) => `
              <button type="button" class="choice-card ${state.puzzles.policyUser === u.id ? 'is-selected' : ''}" data-policy-user="${u.id}">
                <strong>${esc(u.name)}</strong>
                <span>${esc(u.detail)}</span>
              </button>
            `).join('')}
          </div>
          <div class="stack-2" style="margin-top:16px;">
            <span class="field-label">Safest policy resolution?</span>
            ${PUZZLE_DEFS.policy.resolutions.map((r) => `
              <button type="button" class="choice-card ${state.puzzles.policyResolution === r.id ? 'is-selected' : ''}" data-policy-res="${r.id}">
                <span>${esc(r.label)}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Puzzle 4: Escalation Routing -->
        <section class="puzzle-card">
          <div class="row-between">
            <h3>${esc(PUZZLE_DEFS.routing.title)}</h3>
            ${PUZZLE_DEFS.routing.cases.every((c) => state.puzzles.routing?.[c.id]) ? '<span class="badge badge-good">Completed</span>' : ''}
          </div>
          <p style="margin-top:6px;">${esc(PUZZLE_DEFS.routing.prompt)}</p>
          <div class="stack-3" style="margin-top:14px;">
            ${PUZZLE_DEFS.routing.cases.map((c) => `
              <div class="panel-recessed row-between" style="flex-wrap:wrap;">
                <span style="font-size:0.88rem;font-weight:500;max-width:520px;">${esc(c.text)}</span>
                <select class="select" style="max-width:280px;" data-route-case="${c.id}">
                  <option value="">Choose destination…</option>
                  ${PUZZLE_DEFS.routing.options.map((o) => `
                    <option value="${o.id}" ${state.puzzles.routing?.[c.id] === o.id ? 'selected' : ''}>${esc(o.label)}</option>
                  `).join('')}
                </select>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Puzzle 5: Resource Allocator -->
        <section class="puzzle-card">
          <div class="row-between">
            <h3>${esc(PUZZLE_DEFS.allocator.title)}</h3>
            <span class="alloc-total ${allocEval.valid ? 'is-valid' : 'is-invalid'}" id="alloc-total-readout">Total: ${allocEval.total} / 100</span>
          </div>
          <p style="margin-top:6px;">${esc(PUZZLE_DEFS.allocator.prompt)}</p>
          <div class="puzzle-rules">
            <ul>${PUZZLE_DEFS.allocator.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          </div>
          <div>
            ${PUZZLE_DEFS.allocator.categories.map((cat) => `
              <div class="alloc-row">
                <div>
                  <div class="field-label">${esc(cat.label)}</div>
                  <div class="field-hint">Min: ${cat.min} pts</div>
                </div>
                <input type="range" class="range-input" min="0" max="70" step="5" value="${Number(alloc[cat.id] || 0)}" data-alloc-id="${cat.id}" />
                <span class="mono" style="text-align:right;font-weight:700;" id="alloc-val-${cat.id}">${Number(alloc[cat.id] || 0)}</span>
              </div>
            `).join('')}
          </div>
          <div class="row-between" style="margin-top:14px;">
            <span class="field-hint">${state.puzzles.allocationSaved ? 'Allocation saved to your profile.' : 'Adjust sliders and lock in your allocation.'}</span>
            <button type="button" class="btn btn-primary btn-sm" id="alloc-save-btn">Lock Allocation</button>
          </div>
        </section>

        <div class="row-between">
          <button type="button" class="btn btn-secondary" data-goto-tab="energy">← Back to Work Energy</button>
          <button type="button" class="btn btn-primary" data-goto-tab="scenarios">Continue to Scenarios →</button>
        </div>
      </div>
    `;
  };

  const renderScenariosTab = () => `
    <div class="stack-4">
      ${SCENARIO_ITEMS.map((sc, idx) => {
        const ans = state.scenarios[sc.id] || {};
        return `
          <article class="energy-card">
            <div class="row-between">
              <span class="badge badge-neutral">Scenario ${idx + 1} of ${SCENARIO_ITEMS.length}</span>
              ${ans.choice && ans.enjoy ? '<span class="badge badge-good">Rated</span>' : ''}
            </div>
            <h4 style="margin-top:8px;">${esc(sc.title)}</h4>
            <p style="margin-top:6px;font-size:0.9rem;">${esc(sc.prompt)}</p>
            <div class="stack-2" style="margin-top:14px;">
              ${sc.options.map((opt) => `
                <button type="button" class="choice-card ${ans.choice === opt.id ? 'is-selected' : ''}" data-sc-id="${sc.id}" data-sc-choice="${opt.id}">
                  <span>${esc(opt.text)}</span>
                </button>
              `).join('')}
            </div>
            <div class="likert-row">
              <span class="field-label" style="margin-right:8px;">How energized would you feel handling this?</span>
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" class="likert-btn ${Number(ans.enjoy) === n ? 'is-selected' : ''}" data-sc-id="${sc.id}" data-sc-enjoy="${n}" title="${n} of 5">${n}</button>
              `).join('')}
              <span class="field-hint" style="margin-left:6px;">(1 = drained, 5 = energized)</span>
            </div>
          </article>
        `;
      }).join('')}
      <div class="row-between">
        <button type="button" class="btn btn-secondary" data-goto-tab="puzzles">← Back to Puzzles</button>
        <button type="button" class="btn btn-primary" data-goto-tab="sprint">Continue to 60s Sprint →</button>
      </div>
    </div>
  `;

  const renderSprintTab = () => {
    const actions = [
      { id: 'act_now', label: 'Act Now' },
      { id: 'schedule', label: 'Schedule' },
      { id: 'delegate', label: 'Delegate' },
      { id: 'ignore', label: 'Ignore' },
    ];
    return `
      <div class="panel stack-4">
        <div class="sprint-banner">
          <div>
            <h3>60-Second Triage &amp; Micro-Write Sprint</h3>
            <p class="panel-subtitle">Sort 5 quick pings and write one calm customer outage update before the clock hits zero.</p>
          </div>
          <div class="row-wrap">
            <span class="sprint-clock ${sprintRemaining <= 15 ? 'is-low' : ''}" id="sprint-clock-display">0:${String(sprintRemaining).padStart(2, '0')}</span>
            <button type="button" class="btn btn-soft btn-sm" id="sprint-start-btn">${sprintRunning ? 'Pause' : 'Start Timer'}</button>
          </div>
        </div>

        <div class="stack-2">
          ${SPRINT_ITEMS.map((item) => {
            const pick = state.sprint.triage?.[item.id];
            return `
              <div class="triage-item">
                <div>
                  <div style="font-size:0.75rem;color:var(--ink-muted);font-weight:600;">${esc(item.sender)}</div>
                  <div style="font-size:0.89rem;font-weight:600;color:var(--ink-primary);">${esc(item.subject)}</div>
                </div>
                <div class="triage-btns">
                  ${actions.map((a) => `
                    <button type="button" class="triage-btn ${pick === a.id ? 'is-selected' : ''}" data-triage-id="${item.id}" data-triage-val="${a.id}">${esc(a.label)}</button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <hr class="subtle-divider" />

        <div class="field">
          <label class="field-label" for="sprint-write-input">Micro-Write Communication Check</label>
          <p class="field-hint">${esc(SPRINT_MICRO_WRITE_PROMPT)}</p>
          <textarea id="sprint-write-input" class="textarea" rows="4" placeholder="Write a concise, reassuring update…">${esc(state.sprint.microWrite || '')}</textarea>
        </div>

        <div class="row-between">
          <button type="button" class="btn btn-secondary" data-goto-tab="scenarios">← Back to Scenarios</button>
          <button type="button" class="btn btn-primary" id="sprint-finish-btn">View My Career Analytics →</button>
        </div>
      </div>
    `;
  };

  const renderAnalyticsTab = (profile) => {
    const careerList = profile.careers[activeCareerTab] || [];
    const dimBarsEnjoy = profile.dimensions.map((d) => ({
      label: d.shortLabel,
      value: d.enjoyment,
      color: '#16654E',
    }));
    const dimBarsApt = profile.dimensions.map((d) => ({
      label: d.shortLabel,
      value: d.aptitude,
      color: '#1D4ED8',
    }));

    return `
      <div class="stack-6">
        <section class="kpi-strip">
          <div class="kpi-cell">
            <div class="kpi-label">Assessment Complete</div>
            <div class="kpi-value">${profile.completionPct}%</div>
            <div class="kpi-note">${profile.modules.energyDone}/${profile.modules.energyTotal} energy · ${profile.modules.puzzlesDone}/5 puzzles</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">Sweet Spot Traits</div>
            <div class="kpi-value">${profile.quadrants.thrive.length}</div>
            <div class="kpi-note">${profile.quadrants.thrive.map((d) => d.shortLabel).join(', ') || 'Complete more items'}</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">Develop Into</div>
            <div class="kpi-value">${profile.quadrants.develop.length}</div>
            <div class="kpi-note">${profile.quadrants.develop.map((d) => d.shortLabel).join(', ') || 'High energy growth gaps'}</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">Top Role Match</div>
            <div class="kpi-value" style="font-size:1.08rem;font-family:var(--font-sans);margin-top:6px;">${esc(profile.careers.bestFit[0]?.title || '—')}</div>
            <div class="kpi-note">${profile.careers.bestFit[0]?.overallFit ?? 0}% combined fit</div>
          </div>
        </section>

        <div class="grid-2">
          <section class="panel">
            <div class="panel-header">
              <div>
                <h3>Enjoyment vs. Aptitude Map</h3>
                <p class="panel-subtitle">Separates what actually energizes you from what you merely score well on.</p>
              </div>
            </div>
            ${renderQuadrantChart(profile.dimensions)}
            <div class="quadrant-legend">
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#16654E;"></span><strong>Thrive:</strong> High Enjoy + High Aptitude</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#1D4ED8;"></span><strong>Develop Into:</strong> High Enjoy + Growth Gap</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#B45309;"></span><strong>Burnout Risk:</strong> High Aptitude + Low Enjoy</div>
              <div class="quadrant-legend-item"><span class="quadrant-swatch" style="background:#64748B;"></span><strong>Delegate / Avoid:</strong> Lower on both</div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-header">
              <div>
                <h3>6-Dimension Balance</h3>
                <p class="panel-subtitle">Solid green = Enjoyment &nbsp;·&nbsp; Dashed blue = Demonstrated Aptitude</p>
              </div>
            </div>
            ${renderRadarChart(profile.dimensions)}
            <div class="grid-2" style="gap:14px;margin-top:10px;">
              <div>
                <div class="field-label" style="margin-bottom:6px;color:#16654E;">Enjoyment Profile</div>
                ${renderHorizontalBars(dimBarsEnjoy)}
              </div>
              <div>
                <div class="field-label" style="margin-bottom:6px;color:#1D4ED8;">Aptitude Profile</div>
                ${renderHorizontalBars(dimBarsApt)}
              </div>
            </div>
          </section>
        </div>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Career Path Recommendations</h3>
              <p class="panel-subtitle">12 roles mapped across your enjoyment signals, puzzle results, and workplace judgment.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="export-seeker-json-btn">Export Profile JSON</button>
          </div>

          <div class="subtabs" style="margin-bottom:18px;">
            <button type="button" class="subtab ${activeCareerTab === 'bestFit' ? 'is-active' : ''}" data-career-tab="bestFit">
              Enjoy &amp; Excel <span class="subtab-count">${profile.careers.bestFit.length}</span>
            </button>
            <button type="button" class="subtab ${activeCareerTab === 'developInto' ? 'is-active' : ''}" data-career-tab="developInto">
              Could Develop Into <span class="subtab-count">${profile.careers.developInto.length}</span>
            </button>
            <button type="button" class="subtab ${activeCareerTab === 'capableButDraining' ? 'is-active' : ''}" data-career-tab="capableButDraining">
              Capable But Draining <span class="subtab-count">${profile.careers.capableButDraining.length}</span>
            </button>
          </div>

          ${careerList.length
            ? `<div class="grid-2">
                ${careerList.map((c) => `
                  <article class="career-card">
                    <div class="row-between">
                      <div>
                        <span class="badge badge-accent">${esc(c.track)}</span>
                        <h4 style="margin-top:6px;">${esc(c.title)}</h4>
                      </div>
                      <span class="score-pill ${c.overallFit >= 75 ? 'score-pill--high' : 'score-pill--mid'}">${c.overallFit}%</span>
                    </div>
                    <p style="font-size:0.86rem;">${esc(c.summary)}</p>
                    ${c.gaps.length
                      ? `<div class="panel-recessed" style="padding:10px 12px;">
                          <div style="font-size:0.74rem;font-weight:700;color:var(--admin-accent);text-transform:uppercase;letter-spacing:0.04em;">Bridge to unlock</div>
                          ${c.gaps.map((g) => `<div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:3px;"><strong>${esc(g.label)} (${g.aptitude}):</strong> ${esc(g.tip)}</div>`).join('')}
                        </div>`
                      : ''}
                    <div class="career-scores">
                      <div class="career-score-mini">Enjoyment<strong>${c.enjoyFit}%</strong></div>
                      <div class="career-score-mini">Aptitude<strong>${c.aptFit}%</strong></div>
                      <div class="career-score-mini">Overall<strong>${c.overallFit}%</strong></div>
                    </div>
                  </article>
                `).join('')}
              </div>`
            : `<div class="empty-state">
                <h3>No roles in this bucket yet</h3>
                <p>Complete more Work Energy pairs, Puzzles, and Scenarios to unlock sharp contrasts between enjoyment and aptitude.</p>
              </div>`}
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Module Evidence Breakdown</h3>
              <p class="panel-subtitle">Exact scores feeding your analytics above.</p>
            </div>
          </div>
          <div class="kpi-strip">
            <div class="kpi-cell"><div class="kpi-label">Dependency Puzzle</div><div class="kpi-value">${profile.modules.puzzleScores.dependency ?? '—'}${profile.modules.puzzleScores.dependency !== undefined ? '%' : ''}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Funnel Anomaly</div><div class="kpi-value">${profile.modules.puzzleScores.anomaly ?? '—'}${profile.modules.puzzleScores.anomaly !== undefined ? '%' : ''}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Policy Conflict</div><div class="kpi-value">${profile.modules.puzzleScores.policy ?? '—'}${profile.modules.puzzleScores.policy !== undefined ? '%' : ''}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Routing Matrix</div><div class="kpi-value">${profile.modules.puzzleScores.routing ?? '—'}${profile.modules.puzzleScores.routing !== undefined ? '%' : ''}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Triage Sprint</div><div class="kpi-value">${profile.modules.triageScore ?? '—'}${profile.modules.triageScore !== null ? '%' : ''}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Micro-Write</div><div class="kpi-value">${profile.modules.writeScore ?? '—'}${profile.modules.writeScore !== null ? '%' : ''}</div></div>
          </div>
        </section>

        <div class="roadmap-note">
          <div>
            <strong>Employer Sharing (v3 Roadmap)</strong>
            <p style="font-size:0.84rem;margin-top:3px;">Your Job Seeker profile stays strictly private and standalone today. In a future v3 release, you’ll be able to opt in and share verified RoleBench badges directly with employers.</p>
          </div>
          <a href="#/admin" class="btn btn-secondary btn-sm">Preview Employer Studio →</a>
        </div>
      </div>
    `;
  };

  const render = () => {
    const profile = evaluateSeekerProfile(state);
    const tabs = [
      { id: 'energy', num: '01', title: 'Work Energy', status: `${profile.modules.energyDone}/${profile.modules.energyTotal}`, done: profile.modules.energyDone === profile.modules.energyTotal },
      { id: 'puzzles', num: '02', title: 'Logic Puzzles', status: `${profile.modules.puzzlesDone}/5`, done: profile.modules.puzzlesDone === 5 },
      { id: 'scenarios', num: '03', title: 'Judgment Scenarios', status: `${profile.modules.scenariosDone}/${profile.modules.scenariosTotal}`, done: profile.modules.scenariosDone === profile.modules.scenariosTotal },
      { id: 'sprint', num: '04', title: '60s Triage Sprint', status: profile.modules.sprintDone ? 'Done' : 'Open', done: profile.modules.sprintDone },
      { id: 'analytics', num: '05', title: 'Career Analytics', status: `${profile.completionPct}% data`, done: profile.completionPct >= 80 },
    ];

    container.innerHTML = `
      <div class="page-shell">
        <div class="page-intro">
          <div class="page-intro-copy">
            <div class="page-eyebrow">Job Seeker Discovery Lab</div>
            <h1>Find work you enjoy — not just work you can tolerate</h1>
            <p class="page-lead">Work through quick energy tradeoffs, interactive puzzles, workplace scenarios, and a 60-second triage sprint to map Enjoyment vs. Aptitude vs. Growth Horizon.</p>
          </div>
          <div class="page-intro-actions">
            <button type="button" class="btn btn-soft btn-sm" id="load-sample-seeker-btn">Preview Sample Analytics</button>
            <button type="button" class="btn btn-ghost btn-sm" id="reset-seeker-btn">Reset</button>
          </div>
        </div>

        <nav class="seeker-progress-bar" aria-label="Discovery modules">
          ${tabs.map((t) => `
            <button type="button" class="step-pill ${activeTab === t.id ? 'is-active' : ''} ${t.done ? 'is-complete' : ''}" data-seeker-tab="${t.id}">
              <div class="step-pill-top">
                <span>Step ${t.num}</span>
                <span>${t.done ? '✓' : ''}</span>
              </div>
              <span class="step-pill-title">${esc(t.title)}</span>
              <span class="step-pill-status">${esc(t.status)}</span>
            </button>
          `).join('')}
        </nav>

        ${activeTab === 'energy' ? renderEnergyTab() : ''}
        ${activeTab === 'puzzles' ? renderPuzzlesTab() : ''}
        ${activeTab === 'scenarios' ? renderScenariosTab() : ''}
        ${activeTab === 'sprint' ? renderSprintTab() : ''}
        ${activeTab === 'analytics' ? renderAnalyticsTab(profile) : ''}
      </div>
    `;

    bindEvents(profile);
  };

  const bindEvents = (profile) => {
    container.querySelector('#load-sample-seeker-btn')?.addEventListener('click', () => {
      state = deepClone(SAMPLE_SEEKER_ANSWERS);
      persist();
      activeTab = 'analytics';
      render();
      showToast('Loaded sample discovery profile analytics.', 'good');
    });

    container.querySelector('#reset-seeker-btn')?.addEventListener('click', () => {
      stopTimer();
      sprintRemaining = 60;
      state = resetSeekerState();
      activeTab = 'energy';
      render();
      showToast('Seeker assessment reset.');
    });

    container.querySelectorAll('[data-seeker-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.seekerTab;
        if (activeTab !== 'sprint') stopTimer();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    container.querySelectorAll('[data-goto-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.gotoTab;
        if (activeTab !== 'sprint') stopTimer();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Energy
    container.querySelectorAll('[data-energy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.energy[btn.dataset.energy] = btn.dataset.choice;
        persist();
        render();
      });
    });

    // Puzzle 1: Dependency
    container.querySelectorAll('[data-dep-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.depAdd;
        if (!state.puzzles.dependencyOrder.includes(id)) {
          state.puzzles.dependencyOrder.push(id);
          persist();
          render();
        }
      });
    });
    container.querySelectorAll('[data-dep-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.depRemove;
        state.puzzles.dependencyOrder = state.puzzles.dependencyOrder.filter((x) => x !== id);
        persist();
        render();
      });
    });
    container.querySelector('#dep-clear-btn')?.addEventListener('click', () => {
      state.puzzles.dependencyOrder = [];
      persist();
      render();
    });

    // Puzzle 2: Anomaly
    container.querySelectorAll('[data-anomaly-cell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.puzzles.anomalyCell = btn.dataset.anomalyCell;
        persist();
        render();
      });
    });
    container.querySelectorAll('[data-anomaly-cause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.puzzles.anomalyCause = btn.dataset.anomalyCause;
        persist();
        render();
      });
    });

    // Puzzle 3: Policy
    container.querySelectorAll('[data-policy-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.puzzles.policyUser = btn.dataset.policyUser;
        persist();
        render();
      });
    });
    container.querySelectorAll('[data-policy-res]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.puzzles.policyResolution = btn.dataset.policyRes;
        persist();
        render();
      });
    });

    // Puzzle 4: Routing
    container.querySelectorAll('[data-route-case]').forEach((sel) => {
      sel.addEventListener('change', () => {
        state.puzzles.routing = state.puzzles.routing || {};
        state.puzzles.routing[sel.dataset.routeCase] = sel.value;
        persist();
        render();
      });
    });

    // Puzzle 5: Allocator
    container.querySelectorAll('[data-alloc-id]').forEach((input) => {
      input.addEventListener('input', () => {
        const id = input.dataset.allocId;
        state.puzzles.allocation = state.puzzles.allocation || {};
        state.puzzles.allocation[id] = Number(input.value);
        const valEl = container.querySelector(`#alloc-val-${id}`);
        if (valEl) valEl.textContent = input.value;
        const ev = evaluateAllocatorPuzzle(state.puzzles.allocation);
        const readout = container.querySelector('#alloc-total-readout');
        if (readout) {
          readout.textContent = `Total: ${ev.total} / 100`;
          readout.className = `alloc-total ${ev.valid ? 'is-valid' : 'is-invalid'}`;
        }
        persist();
      });
    });
    container.querySelector('#alloc-save-btn')?.addEventListener('click', () => {
      state.puzzles.allocationSaved = true;
      persist();
      const ev = evaluateAllocatorPuzzle(state.puzzles.allocation);
      showToast(ev.valid ? 'Allocation saved — all constraints met!' : 'Allocation saved (review constraints).', ev.valid ? 'good' : 'warn');
      render();
    });

    // Scenarios
    container.querySelectorAll('[data-sc-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.scId;
        state.scenarios[id] = { ...(state.scenarios[id] || {}), choice: btn.dataset.scChoice };
        persist();
        render();
      });
    });
    container.querySelectorAll('[data-sc-enjoy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.scId;
        state.scenarios[id] = { ...(state.scenarios[id] || {}), enjoy: Number(btn.dataset.scEnjoy) };
        persist();
        render();
      });
    });

    // Sprint
    container.querySelector('#sprint-start-btn')?.addEventListener('click', () => {
      if (sprintRunning) {
        stopTimer();
        render();
        return;
      }
      sprintRunning = true;
      if (sprintRemaining <= 0) sprintRemaining = 60;
      const btn = container.querySelector('#sprint-start-btn');
      if (btn) btn.textContent = 'Pause';
      sprintTimer = setInterval(() => {
        sprintRemaining = Math.max(0, sprintRemaining - 1);
        state.sprint.elapsedSec = 60 - sprintRemaining;
        const clock = container.querySelector('#sprint-clock-display');
        if (clock) {
          clock.textContent = `0:${String(sprintRemaining).padStart(2, '0')}`;
          clock.className = `sprint-clock ${sprintRemaining <= 15 ? 'is-low' : ''}`;
        }
        if (sprintRemaining === 0) {
          stopTimer();
          showToast('60 seconds up! Review your sprint and view analytics.', 'warn');
        }
      }, 1000);
    });

    container.querySelectorAll('[data-triage-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sprint.triage = state.sprint.triage || {};
        state.sprint.triage[btn.dataset.triageId] = btn.dataset.triageVal;
        persist();
        render();
      });
    });

    container.querySelector('#sprint-write-input')?.addEventListener('input', (e) => {
      state.sprint.microWrite = e.target.value;
      persist();
    });

    container.querySelector('#sprint-finish-btn')?.addEventListener('click', () => {
      stopTimer();
      state.sprint.completed = true;
      persist();
      activeTab = 'analytics';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Analytics
    container.querySelectorAll('[data-career-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCareerTab = btn.dataset.careerTab;
        render();
      });
    });
    container.querySelector('#export-seeker-json-btn')?.addEventListener('click', () => {
      downloadJson('rolebench-seeker-profile.json', { exportedAt: new Date().toISOString(), profile });
      showToast('Exported Job Seeker profile JSON.', 'good');
    });
  };

  render();

  return () => {
    stopTimer();
  };
}
