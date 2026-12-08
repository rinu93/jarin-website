// Small SVG charts for the member app. Colours come from CSS (--acc and its shades), so the accent picker recolours them.
import { esc } from './lib.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const f1 = n => Number(n).toFixed(1);

// Shared gradients, rendered once in the app shell.
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc-2)"/><stop offset="1" style="stop-color:var(--acc-4)"/></linearGradient>
  <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></linearGradient>
  <linearGradient id="gArc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--acc-2)"/><stop offset="1" style="stop-color:var(--acc)"/></linearGradient>
</defs></svg>`;

// Concentric rings: [{ v, of, label }] outer to inner.
export function rings(list, { size = 150, center = '' } = {}) {
  const w = 11, gap = 6, R0 = 65 - w / 2;
  const arcs = list.map((r, i) => { const R = R0 - i * (w + gap); const c = 2 * Math.PI * R; const p = clamp(r.of ? r.v / r.of : 0);
    return `<circle cx="65" cy="65" r="${R}" class="c-track" stroke-width="${w}"/>${p ? `<circle cx="65" cy="65" r="${R}" class="c-arc a${i}" stroke-width="${w}" stroke-dasharray="${f1(c * p)} ${f1(c)}" transform="rotate(-90 65 65)"/>` : ''}`; }).join('');
  return `<svg class="c-rings" viewBox="0 0 130 130" width="${size}" height="${size}" role="img" aria-label="${esc(list.map(r => `${r.label}: ${Math.round(r.v)} of ${r.of}`).join(', '))}">${arcs}${center}</svg>`;
}

// Single ring gauge with a big number in the middle.
export function gauge(pct, { big = '', sub = '', size = 170, w = 14 } = {}) {
  const R = 65 - w / 2, c = 2 * Math.PI * R, p = clamp(pct);
  return `<svg class="c-gauge" viewBox="0 0 130 130" width="${size}" height="${size}" role="img" aria-label="${esc(`${big} ${sub}`)}"><circle cx="65" cy="65" r="${R}" class="c-track" stroke-width="${w}"/>
    ${p ? `<circle cx="65" cy="65" r="${R}" class="c-arc a0" stroke-width="${w}" stroke-dasharray="${f1(c * p)} ${f1(c)}" transform="rotate(-90 65 65)"/>` : ''}
    <text x="65" y="${sub ? 66 : 74}" class="c-big">${esc(big)}</text>${sub ? `<text x="65" y="86" class="c-sub">${esc(sub)}</text>` : ''}</svg>`;
}

// Donut of parts [{ v, label }]; shades go from accent to dark.
export function donut(parts, { big = '', sub = '', size = 170, w = 22 } = {}) {
  const tot = parts.reduce((t, p) => t + p.v, 0); const R = 65 - w / 2, c = 2 * Math.PI * R; let off = 0;
  const segs = tot ? parts.map((p, i) => { if (!p.v) return ''; const len = c * p.v / tot; const s = `<circle cx="65" cy="65" r="${R}" class="c-seg s${i}" stroke-width="${w}" stroke-dasharray="${f1(Math.max(0, len - 2.5))} ${f1(c)}" stroke-dashoffset="${f1(-off)}" transform="rotate(-90 65 65)"><title>${esc(p.label)}: ${Math.round(p.v / tot * 100)}%</title></circle>`; off += len; return s; }).join('') : '';
  return `<svg class="c-donut" viewBox="0 0 130 130" width="${size}" height="${size}" role="img" aria-label="${esc(parts.map(p => `${p.label} ${tot ? Math.round(p.v / tot * 100) : 0}%`).join(', '))}"><circle cx="65" cy="65" r="${R}" class="c-track" stroke-width="${w}"/>${segs}
    <text x="65" y="${sub ? 66 : 74}" class="c-big">${esc(big)}</text>${sub ? `<text x="65" y="85" class="c-sub">${esc(sub)}</text>` : ''}</svg>`;
}

// Vertical bars in HTML (labels stay crisp at any width): pts [{ label, v, on }]; optional target line.
export function bars(pts, { h = 150, target = null, fmt = v => Math.round(v), unit = '' } = {}) {
  const max = Math.max(1, target || 0, ...pts.map(p => p.v)) * 1.1;
  return `<div class="c-bars" style="--h:${h}px" role="img" aria-label="${esc(pts.map(p => `${p.label} ${fmt(p.v)}${unit}`).join(', '))}">
    ${target ? `<span class="c-target" style="bottom:calc(22px + (100% - 22px) * ${(target / max).toFixed(3)})"></span>` : ''}
    ${pts.map(p => `<div class="${p.on ? 'on' : ''}" title="${esc(`${p.label}: ${fmt(p.v)}${unit}`)}"><span class="c-col">${p.v ? `<i style="height:${Math.max(4, p.v / max * 100).toFixed(1)}%"></i>` : ''}</span><small>${esc(p.label)}</small></div>`).join('')}</div>`;
}

// Line chart: series [{ vals, cls }] over shared labels. Lines are SVG at a fixed height; dots and labels are HTML so they never stretch.
export function line(series, labels, { h = 160, fmt = v => Math.round(v), axis = true } = {}) {
  const H = 100, all = series.flatMap(s => s.vals.filter(v => v != null)); const max = Math.max(1, ...all) * 1.15;
  const n = Math.max(1, labels.length - 1); const x = i => i / n * 100; const y = v => H - H * v / max;
  const grid = [0.25, 0.5, 0.75].map(t => `<line x1="0" x2="100" y1="${f1(y(max * t))}" y2="${f1(y(max * t))}" class="c-grid"/>`).join('');
  const paths = series.map((s, k) => { const pts = s.vals.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean); if (!pts.length) return '';
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join(' ');
    const area = k === 0 && pts.length > 1 ? `<path d="${d} L${f1(pts[pts.length - 1][0])} ${H} L${f1(pts[0][0])} ${H}Z" fill="url(#gArea)"/>` : '';
    return `${area}<path d="${d}" class="c-line ${s.cls || ''}"/>`; }).join('');
  const dots = series[0].vals.map((v, i) => v == null ? '' : `<span class="c-dot" style="left:${f1(x(i))}%;top:${f1(y(v))}%" title="${esc(`${labels[i]}: ${fmt(v)}`)}"></span>`).join('');
  return `<div class="c-lc" role="img" aria-label="${esc(labels.map((l, i) => `${l} ${fmt(series[0].vals[i] || 0)}`).join(', '))}">
    <div class="c-plot" style="height:${axis ? h - 22 : h}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${axis ? grid : ''}${paths}</svg>${axis ? dots : ''}</div>
    ${axis ? `<div class="c-axis">${labels.map((l, i) => `<small style="left:${f1(x(i))}%">${esc(l)}</small>`).join('')}</div>` : ''}</div>`;
}
// Small trend line without axis.
export const spark = (vals, h = 34) => line([{ vals }], vals.map(() => ''), { h, axis: false });

// Tiny bar strip for KPI tiles.
export function mini(vals) {
  const max = Math.max(1, ...vals);
  return `<span class="c-mini" aria-hidden="true">${vals.map((v, i) => `<i class="${i === vals.length - 1 ? 'on' : ''}" style="height:${Math.max(8, Math.round(v / max * 100))}%"></i>`).join('')}</span>`;
}

// Horizontal progress bar.
export const meter = (v, of, cls = '') => `<span class="c-meter ${cls}" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="${Math.round(of)}"><i style="width:${Math.round(clamp(of ? v / of : 0) * 100)}%"></i></span>`;

// Heat grid: rows × cols of 0..1 levels.
export function heat(matrix, rowLabels, colLabels) {
  return `<div class="c-heat" style="--cols:${colLabels.length}" role="img" aria-label="When you usually train"><span></span>${colLabels.map(c => `<small>${esc(c)}</small>`).join('')}
    ${matrix.map((row, r) => `<small>${esc(rowLabels[r])}</small>${row.map(v => `<i style="--a:${v ? (0.18 + 0.82 * v).toFixed(2) : 0}" class="${v ? 'on' : ''}"></i>`).join('')}`).join('')}</div>`;
}
