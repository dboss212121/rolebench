/**
 * Pure SVG data visualization renderers (no external chart libraries).
 */

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderQuadrantChart(dimensions) {
  const w = 520;
  const h = 380;
  const pad = { top: 28, right: 26, bottom: 44, left: 52 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const midX = pad.left + plotW * 0.6; // 60 threshold
  const midY = pad.top + plotH * 0.4; // 60 threshold (inverted Y)

  const xPos = (val) => pad.left + (Math.max(0, Math.min(100, val)) / 100) * plotW;
  const yPos = (val) => pad.top + ((100 - Math.max(0, Math.min(100, val))) / 100) * plotH;

  const palette = {
    thrive: '#16654E',
    develop: '#1D4ED8',
    burnout: '#B45309',
    avoid: '#64748B',
  };

  const nodes = dimensions.map((d) => {
    const cx = xPos(d.aptitude);
    const cy = yPos(d.enjoyment);
    const labelAnchor = d.aptitude > 78 ? 'end' : 'start';
    const labelDx = d.aptitude > 78 ? -12 : 12;
    const labelDy = d.enjoyment > 88 ? 14 : 4;
    return {
      d,
      cx,
      cy,
      labelAnchor,
      labelX: cx + labelDx,
      labelY: cy + labelDy,
    };
  });

  // Two-pass collision nudge so nearby dots (e.g. Strategy & Analytical) never overlap
  const sorted = [...nodes].sort((a, b) => a.labelY - b.labelY || a.labelX - b.labelX);
  const minY = pad.top + 12;
  const maxY = pad.top + plotH - 6;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i];
        const b = sorted[j];
        if (Math.abs(a.labelX - b.labelX) < 72 && Math.abs(a.labelY - b.labelY) < 15) {
          b.labelY = Math.min(maxY, Math.max(minY, a.labelY + 14));
        }
      }
    }
  }

  const dots = nodes.map(({ d, cx, cy, labelAnchor, labelX, labelY }) => {
    const color = palette[d.quadrant] || '#161B22';
    return `
      <g class="quad-point">
        <title>${escapeXml(d.label)}: Enjoyment ${d.enjoyment}, Aptitude ${d.aptitude} (${escapeXml(d.quadrantLabel)})</title>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11" fill="${color}" opacity="0.16" />
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="${color}" stroke="#FFFFFF" stroke-width="2" />
        <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${labelAnchor}" font-size="11.5" font-weight="600" fill="#161B22">${escapeXml(d.shortLabel)}</text>
      </g>
    `;
  }).join('');

  const ticks = [0, 20, 40, 60, 80, 100];
  const gridX = ticks.map((t) => {
    const x = xPos(t);
    return `<line x1="${x}" y1="${pad.top}" x2="${x}" y2="${pad.top + plotH}" stroke="rgba(22,27,34,${t === 60 ? 0.25 : 0.06})" stroke-dasharray="${t === 60 ? '4 4' : ''}" />
            <text x="${x}" y="${pad.top + plotH + 17}" text-anchor="middle" font-size="10.5" fill="#768291" font-family="JetBrains Mono, monospace">${t}</text>`;
  }).join('');

  const gridY = ticks.map((t) => {
    const y = yPos(t);
    return `<line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="rgba(22,27,34,${t === 60 ? 0.25 : 0.06})" stroke-dasharray="${t === 60 ? '4 4' : ''}" />
            <text x="${pad.left - 10}" y="${y + 3.5}" text-anchor="end" font-size="10.5" fill="#768291" font-family="JetBrains Mono, monospace">${t}</text>`;
  }).join('');

  return `
    <svg class="svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Enjoyment vs Aptitude 2x2 Quadrant Plot">
      <!-- Subtle quadrant backgrounds -->
      <rect x="${midX}" y="${pad.top}" width="${pad.left + plotW - midX}" height="${midY - pad.top}" fill="#E9F5F0" opacity="0.7" />
      <rect x="${pad.left}" y="${pad.top}" width="${midX - pad.left}" height="${midY - pad.top}" fill="#EDF3FF" opacity="0.65" />
      <rect x="${midX}" y="${midY}" width="${pad.left + plotW - midX}" height="${pad.top + plotH - midY}" fill="#FEF6EA" opacity="0.68" />
      <rect x="${pad.left}" y="${midY}" width="${midX - pad.left}" height="${pad.top + plotH - midY}" fill="#F3F2EE" opacity="0.75" />

      <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="none" stroke="rgba(22,27,34,0.14)" />
      ${gridX}
      ${gridY}

      <!-- Quadrant labels placed cleanly outside the plot bounds so dots never overlap -->
      <text x="${pad.left + 4}" y="${pad.top - 9}" font-size="10" font-weight="700" fill="#1D4ED8" letter-spacing="0.04em">DEVELOP INTO</text>
      <text x="${pad.left + plotW - 4}" y="${pad.top - 9}" text-anchor="end" font-size="10" font-weight="700" fill="#16654E" letter-spacing="0.04em">THRIVE / SWEET SPOT</text>
      <text x="${pad.left + 4}" y="${pad.top + plotH + 32}" font-size="9.5" font-weight="700" fill="#64748B" letter-spacing="0.04em">DELEGATE</text>
      <text x="${pad.left + plotW - 4}" y="${pad.top + plotH + 32}" text-anchor="end" font-size="9.5" font-weight="700" fill="#B45309" letter-spacing="0.04em">BURNOUT RISK</text>

      <!-- Axis labels -->
      <text x="${pad.left + plotW / 2}" y="${h - 8}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#4E5968">Demonstrated Aptitude →</text>
      <text transform="translate(15 ${pad.top + plotH / 2}) rotate(-90)" text-anchor="middle" font-size="11.5" font-weight="600" fill="#4E5968">Enjoyment &amp; Energy →</text>

      ${dots}
    </svg>
  `;
}

export function renderRadarChart(dimensions) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = 112;
  const count = dimensions.length;

  const angleAt = (i) => (Math.PI * 2 * i) / count - Math.PI / 2;
  const pointAt = (i, val) => {
    const r = (Math.max(0, Math.min(100, val)) / 100) * radius;
    const a = angleAt(i);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };

  const rings = [25, 50, 75, 100].map((lvl) => {
    const pts = dimensions.map((_, i) => pointAt(i, lvl).map((v) => v.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="rgba(22,27,34,${lvl === 100 ? 0.18 : 0.08})" />`;
  }).join('');

  const spokes = dimensions.map((d, i) => {
    const [ex, ey] = pointAt(i, 100);
    const [lx, ly] = pointAt(i, 122);
    const anchor = Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';
    return `
      <line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="rgba(22,27,34,0.1)" />
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="600" fill="#4E5968">${escapeXml(d.shortLabel)}</text>
    `;
  }).join('');

  const enjoyPts = dimensions.map((d, i) => pointAt(i, d.enjoyment).map((v) => v.toFixed(1)).join(',')).join(' ');
  const aptPts = dimensions.map((d, i) => pointAt(i, d.aptitude).map((v) => v.toFixed(1)).join(',')).join(' ');

  return `
    <svg class="svg-chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="6-Axis Enjoyment vs Aptitude Radar Chart">
      ${rings}
      ${spokes}
      <polygon points="${enjoyPts}" fill="rgba(22, 101, 78, 0.22)" stroke="#16654E" stroke-width="2" />
      <polygon points="${aptPts}" fill="rgba(29, 78, 216, 0.18)" stroke="#1D4ED8" stroke-width="2" stroke-dasharray="4 3" />
      ${dimensions.map((d, i) => {
        const [x1, y1] = pointAt(i, d.enjoyment);
        const [x2, y2] = pointAt(i, d.aptitude);
        return `
          <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.5" fill="#16654E" />
          <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.5" fill="#1D4ED8" />
        `;
      }).join('')}
    </svg>
  `;
}

export function renderHorizontalBars(items) {
  return `
    <div class="hbar-list">
      ${items.map((item) => {
        const pct = Math.max(0, Math.min(100, Math.round(item.value)));
        const color = item.color || 'var(--accent)';
        return `
          <div class="hbar-row">
            <span class="hbar-label" title="${escapeXml(item.label)}">${escapeXml(item.label)}</span>
            <div class="hbar-track">
              <div class="hbar-fill" style="width:${pct}%;background:${color};"></div>
            </div>
            <span class="hbar-val">${pct}${item.suffix || ''}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderClickPathTimeline(events = []) {
  const meaningful = events.filter((e) =>
    ['app_switch', 'kb_search', 'kb_view', 'ops_action', 'ops_flag', 'ticket_update', 'email_reply', 'popup_decide'].includes(e.type)
  );
  if (!meaningful.length) {
    return `<p class="field-hint">No tracked workflow transitions recorded yet.</p>`;
  }

  const maxNodes = 26;
  const shown = meaningful.slice(0, maxNodes);
  const gap = 82;
  const padX = 48;
  const width = Math.max(520, padX * 2 + (shown.length - 1) * gap);
  const height = 104;

  const colorMap = {
    app_switch: '#475569',
    kb_search: '#0369A1',
    kb_view: '#0284C7',
    ops_action: '#1D4ED8',
    ops_flag: '#7C2D12',
    ticket_update: '#B45309',
    email_reply: '#15803D',
    popup_decide: '#B91C1C',
  };

  const labelMap = {
    app_switch: 'Switch',
    kb_search: 'Search',
    kb_view: 'Read KB',
    ops_action: 'Ops Act',
    ops_flag: 'Flag',
    ticket_update: 'Jira',
    email_reply: 'Reply',
    popup_decide: 'Popup',
  };

  const nodes = shown.map((ev, i) => {
    const x = padX + i * gap;
    const y = 48;
    const c = colorMap[ev.type] || '#334155';
    const sec = ((ev.elapsedMs || 0) / 1000).toFixed(0) + 's';
    const sub = String(ev.target || ev.app || '').slice(0, 12);
    return `
      <g>
        <title>${escapeXml(`${sec} — ${ev.type}: ${ev.detail || ev.target || ev.app || ''}`)}</title>
        <circle cx="${x}" cy="${y}" r="8" fill="${c}" stroke="#FFFFFF" stroke-width="2" />
        <text x="${x}" y="${y - 16}" text-anchor="middle" font-size="10" font-weight="700" fill="${c}">${escapeXml(labelMap[ev.type] || ev.type)}</text>
        <text x="${x}" y="${y + 22}" text-anchor="middle" font-size="9.5" fill="#4E5968" font-family="JetBrains Mono, monospace">${escapeXml(sec)}</text>
        <text x="${x}" y="${y + 36}" text-anchor="middle" font-size="9" fill="#768291">${escapeXml(sub)}</text>
      </g>
    `;
  }).join('');

  return `
    <div class="timeline-scroll">
      <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Candidate click-path timeline">
        <line x1="${padX}" y1="48" x2="${padX + (shown.length - 1) * gap}" y2="48" stroke="rgba(22,27,34,0.16)" stroke-width="2" />
        ${nodes}
      </svg>
    </div>
    ${meaningful.length > maxNodes ? `<p class="field-hint">Showing first ${maxNodes} of ${meaningful.length} workflow steps.</p>` : ''}
  `;
}
