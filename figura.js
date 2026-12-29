/* Junco · maniquí articulado propio.
   Cada postura se describe con ángulos absolutos (0 = derecha, 90 = arriba, -90 = abajo).
   Vista 's' = de lado mirando a la derecha; 'f' = de frente; 't' = desde arriba.
   Mayúscula = extremidad cercana (o derecha de la pantalla); minúscula = la otra.
     t: [lumbar, dorsal, cabeza]   A/a: [brazo, antebrazo]   L/l: [muslo, pierna, pie]
   Un segmento puede ser [ángulo, escala] para dar profundidad.
   A:{to:[punto,dx,dy],b:±1} lleva la mano a un punto; A:{at:[x,y],b} a una posición del piso.
   L:{at:[x,y],b,f} hace lo mismo con el tobillo (necesita y = altura de la pelvis). */
const LEN = { lum: 27, dor: 27, neck: 21, ua: 29, fa: 27, th: 43, sh: 42, ft: 13 };
const SW = 15, HW = 8; // medio ancho de hombros y caderas de frente
const rad = d => d * Math.PI / 180;
const sc = v => Array.isArray(v) ? v : [v, 1];

function ik(sx, sy, tx, ty, l1, l2, b) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || .01;
  const base = Math.atan2(dy, dx);
  if (d >= l1 + l2) { const k = Math.min(1.12, d / (l1 + l2)), g = base * 180 / Math.PI; return [[g, k], [g, k]]; }
  d = Math.max(d, Math.abs(l1 - l2) + .5);
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * b;
  const ex = sx + l1 * Math.cos(base + a), ey = sy + l1 * Math.sin(base + a);
  return [[(base + a) * 180 / Math.PI, 1], [Math.atan2(ty - ey, tx - ex) * 180 / Math.PI, 1]];
}
const step = (p, l, s) => [p[0] + l * s[1] * Math.cos(rad(s[0])), p[1] + l * s[1] * Math.sin(rad(s[0]))];

/* q = {x,y,t:[3],A,a:[2],L,l:[3]} todo ya resuelto a [ángulo, escala] */
function joints(q, view) {
  const f = view !== 's', j = {}, P = j.pel = [q.x, q.y];
  j.mid = step(P, LEN.lum, q.t[0]); j.neck = step(j.mid, LEN.dor, q.t[1]); j.head = step(j.neck, LEN.neck, q.t[2]);
  const perp = (p, ang, w) => [p[0] + w * Math.sin(rad(ang)), p[1] - w * Math.cos(rad(ang))];
  const sw = f ? SW * (q.sw ?? 1) : 0, hw = f ? HW * (q.hw ?? 1) : 0;
  const base = step(j.neck, -4, q.t[1]);
  for (const [k, s] of [['R', 1], ['L', -1]]) {
    const A = q[s > 0 ? 'A' : 'a'], G = q[s > 0 ? 'L' : 'l'];
    j['sho' + k] = perp(base, q.t[1][0], s * sw); j['hip' + k] = perp(P, q.t[0][0], s * hw);
    if (A) { j['elb' + k] = step(j['sho' + k], LEN.ua, A[0]); j['han' + k] = step(j['elb' + k], LEN.fa, A[1]); }
    if (G) { j['kne' + k] = step(j['hip' + k], LEN.th, G[0]); j['ank' + k] = step(j['kne' + k], LEN.sh, G[1]); j['toe' + k] = step(j['ank' + k], LEN.ft, G[2]); }
  }
  return j;
}
const RAD = { pel: 10, mid: 9, neck: 6, head: 10, elb: 4.5, han: 4, kne: 6, ank: 4, toe: 3 };
const low = j => Math.min(...Object.entries(j).map(([k, p]) => p[1] - (RAD[k] ?? RAD[k.slice(0, 3)] ?? 5)));

function solve(p, view) {
  const f = view !== 's', q = { x: p.x ?? 0, y: p.y ?? 0, t: (p.t || [90, 90, 90]).map(sc), sw: p.sw, hw: p.hw, ik: {} };
  const opp = v => { const [a, s] = sc(v); return [180 - a, s]; };
  const SWP = { R: 'L', L: 'R' }, other = n => n.replace(/[RL]$/, m => SWP[m]);
  const mir = v => Array.isArray(v) ? v.map(opp) : { ...v, b: -(v.b ?? 1), f: v.f && opp(v.f), at: v.at && [-v.at[0], v.at[1]], to: v.to && [other(v.to[0]), -(v.to[1] || 0), v.to[2]] };
  const L = p.L ?? (f ? [-86, -89, [-50, .7]] : [-90, -90, 0]), l = p.l ?? (f ? mir(L) : L);
  const leg = (k, v) => {
    if (Array.isArray(v)) return v.map(sc);
    const h = joints(q, view)['hip' + (k === 'L' ? 'R' : 'L')], r = ik(h[0], h[1], v.at[0], v.at[1], LEN.th, LEN.sh, v.b ?? 1);
    return [...r, sc(v.f ?? 0)];
  };
  q.L = leg('L', L); q.l = leg('l', l);
  if (p.y === undefined && view !== 't') q.y -= low(joints(q, view));
  const A = p.A ?? (f ? [-78, -86] : [-92, -84]), a = p.a ?? (f ? mir(A) : A);
  const arm = (k, v) => {
    if (Array.isArray(v)) return v.map(sc);
    q.ik[k] = 1;
    const j = joints(q, view), s = j['sho' + (k === 'A' ? 'R' : 'L')];
    let T = v.at; if (v.to) { const o = j[v.to[0]]; T = [o[0] + (v.to[1] || 0), o[1] + (v.to[2] || 0)]; }
    return ik(s[0], s[1], T[0], T[1], LEN.ua, LEN.fa, v.b ?? -1);
  };
  q.A = arm('A', A); q.a = arm('a', a);
  if (p.y === undefined && view !== 't') q.y -= Math.min(0, low(joints(q, view)));
  return q;
}
const lerp = (a, b, k) => a + (b - a) * k;
function mix(p, q, k, view, anchor) {
  const near = (a, b, c) => { // en IK no hay giro escrito a mano: se toma el camino corto
    let e = b[0]; if (c) { while (e - a[0] > 180) e -= 360; while (e - a[0] < -180) e += 360; }
    return [lerp(a[0], e, k), lerp(a[1], b[1], k)];
  };
  const m = { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), sw: lerp(p.sw ?? 1, q.sw ?? 1, k), hw: lerp(p.hw ?? 1, q.hw ?? 1, k) };
  for (const s of ['t', 'A', 'a', 'L', 'l']) m[s] = p[s].map((v, i) => near(v, q[s][i], p.ik[s] || q.ik[s] || s === 'L' || s === 'l'));
  if (view !== 't') { const d = low(joints(m, view)); if (d < 0) m.y -= d; }
  if (anchor) m.x += p.x + (joints(p, view)[anchor][0] - p.x) - joints(m, view)[anchor][0];
  return m;
}

/* ---- dibujo ---- */
const n1 = v => v.toFixed(1);
function cap(p, q, r1, r2) { // cápsula que se afina
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (d < Math.abs(r1 - r2) + .1) { const m = r1 > r2 ? p : q, r = Math.max(r1, r2); return `M${n1(m[0] - r)} ${n1(-m[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; }
  const b = Math.atan2(q[1] - p[1], q[0] - p[0]), o = Math.acos((r1 - r2) / d);
  const pt = (c, r, a) => `${n1(c[0] + r * Math.cos(a))} ${n1(-(c[1] + r * Math.sin(a)))}`;
  return `M${pt(p, r1, b + o)}A${r1} ${r1} 0 ${o < Math.PI / 2 ? 1 : 1} 0 ${pt(p, r1, b - o)}L${pt(q, r2, b - o)}A${r2} ${r2} 0 ${0} 0 ${pt(q, r2, b + o)}z`;
}
const SEG = {
  th: ['hip', 'kne', 9.5, 6.6], sh: ['kne', 'ank', 6.6, 4.1], ft: ['ank', 'toe', 4, 3],
  ua: ['sho', 'elb', 6.2, 4.7], fa: ['elb', 'han', 4.7, 3.6]
};
function draw(q, view, zones = [], glow = 1) {
  const j = joints(q, view), f = view !== 's', o = [];
  const seg = (n, s, c) => { const [a, b, r1, r2] = SEG[n]; o.push(`<path class="${c}" d="${cap(j[a + s], j[b + s], r1, r2)}"/>`); };
  const zone = list => {
    for (const z of zones) {
      const [name, side = 0, only] = z;
      if (name in SEG) for (const s of only ? [only] : ['L', 'R']) {
        if (!list.includes(name + s)) continue;
        const [a, b, r1, r2] = SEG[name], A = j[a + s], B = j[b + s], g = Math.atan2(B[1] - A[1], B[0] - A[0]);
        const m = f && s === 'L' ? -side : side, w = (r1 + r2) / 4 * m, ox = -Math.sin(g) * w, oy = Math.cos(g) * w;
        const at = t => [lerp(A[0], B[0], t) + ox, lerp(A[1], B[1], t) + oy];
        o.push(`<path class="z" style="opacity:${n1(glow)}" d="${cap(at(.12), at(.86), r1 * .46, r2 * .46)}"/>`);
      } else if (list.includes(name)) {
        const T = { lum: ['pel', 'mid', 5], dor: ['mid', 'neck', 5], neck: ['neck', 'head', 3] }[name]; if (!T) continue;
        const A = j[T[0]], B = j[T[1]], g = Math.atan2(B[1] - A[1], B[0] - A[0]), w = (name === 'neck' ? 2.6 : f ? 7 : 5) * side;
        const at = t => [lerp(A[0], B[0], t) - Math.sin(g) * w, lerp(A[1], B[1], t) + Math.cos(g) * w];
        o.push(`<path class="z" style="opacity:${n1(glow)}" d="${cap(at(.1), at(name === 'neck' ? .55 : .9), T[2], T[2])}"/>`);
      }
    }
  };
  const leg = (s, c) => { seg('ft', s, c); seg('sh', s, c); seg('th', s, c); zone(['th' + s, 'sh' + s, 'ft' + s]); };
  const arm = (s, c) => { seg('ua', s, c); seg('fa', s, c); zone(['ua' + s, 'fa' + s]); };
  const torso = () => {
    if (f) {
      const sR = j.shoR, sL = j.shoL, hR = j.hipR, hL = j.hipL, m = j.mid, p = v => `${n1(v[0])} ${n1(-v[1])}`;
      const g = rad(q.t[0][0]), w = 12.5 * (q.hw ?? 1), a = [m[0] + w * Math.sin(g), m[1] - w * Math.cos(g)], b = [m[0] - w * Math.sin(g), m[1] + w * Math.cos(g)];
      o.push(`<path class="c" d="${cap(hL, hR, 9.5, 9.6)}"/>`);
      o.push(`<path class="c tr" d="M${p(sR)}Q${p(a)} ${p(hR)}L${p(hL)}Q${p(b)} ${p(sL)}z"/>`);
    } else o.push(`<path class="c" d="${cap(j.pel, j.mid, 10.5, 9.4)}"/><path class="c" d="${cap(j.mid, j.neck, 9.4, 8)}"/>`);
    o.push(`<path class="c" d="${cap(j.neck, j.head, 5, 5)}"/>`);
    const h = j.head, a = q.t[2][0];
    o.push(`<g transform="translate(${n1(h[0])} ${n1(-h[1])}) rotate(${n1(90 - a)})">${f ? '' : ''}<ellipse class="c" cy="-3" rx="${f ? 9 : 9.8}" ry="11.4"/>${f ? "" : "<path class=\"c\" style=\"stroke:none\" d=\"M8-6.5L12.4-1.2 8 1.6z\"/>"}</g>`);
    zone(['lum', 'dor', 'neck']);
  };
  if (view === 's') { arm('L', 'd'); leg('L', 'd'); torso(); leg('R', 'c'); arm('R', 'c'); }
  else if (q.front) { torso(); leg('L', 'c'); leg('R', 'c'); arm('L', 'c'); arm('R', 'c'); }
  else { leg('L', 'c'); leg('R', 'c'); torso(); arm('L', 'c'); arm('R', 'c'); }
  return o.join('');
}

const cache = {};
function rig(e) { // resuelve una vez cada ejercicio y calcula su encuadre
  if (cache[e.id]) return cache[e.id];
  const v = e.v || 's', A = solve(e.k[0], v), B = solve(e.k[1], v), an = e.an === undefined ? (v === 't' ? null : 'ankR') : e.an;
  const C = e.k[2] ? solve(e.k[2], v) : null, fr = [];
  for (let i = 0; i <= 8; i++) { fr.push(joints(mix(A, B, i / 8, v, an), v)); if (C) fr.push(joints(mix(B, C, i / 8, v, an), v)); }
  const xs = [], ys = []; for (const j of fr) for (const k in j) { const r = k === 'head' ? 15 : RAD[k] ?? RAD[k.slice(0, 3)] ?? 6; xs.push(j[k][0] - r, j[k][0] + r); ys.push(j[k][1] - r, j[k][1] + r); }
  if (e.c) { ys.length = 0; for (const j of fr) for (const k of ['pel','head','hanR','hanL','elbR','elbL']) ys.push(j[k][1] - 4, j[k][1] + (k === 'head' ? 15 : 6)); ys.push(A.y - 6); }
  const last = joints(mix(A, B, 1, v, an), v), prop = props(e, last, v, joints(mix(A, B, 0, v, an), v));
  for (const x of prop.x) xs.push(x);
  const y0 = Math.min(...ys, v === 't' || e.c ? 1e9 : 0), y1 = Math.max(...ys);
  if (e.c) { const w = Math.max(30, ...xs.map(Math.abs)); xs.push(-w, w); }
  const x0 = Math.min(...xs), x1 = Math.max(...xs), s = Math.max(x1 - x0, y1 - y0, e.c ? 96 : 118) * 1 + (e.c ? 4 : 22), cx = (x0 + x1) / 2, box = `${n1(cx - s / 2)} ${n1(-(e.c ? y1 + (s - (y1 - y0)) * .4 : v === 't' ? (y0 + y1) / 2 + s / 2 : y1 < s - 40 ? s * .5 + y1 / 2 : s - 14))} ${n1(s)} ${n1(s)}`;
  return cache[e.id] = { v, A, B, C, an, box, s, cx, prop, front: e.front };
}
function props(e, j, v, j0) {
  const o = [], x = [], P = 'class="p"', line = (a, b, c, d, w = 4) => o.push(`<path ${P} style="stroke-width:${w}" d="M${n1(a)} ${n1(-b)}L${n1(c)} ${n1(-d)}"/>`);
  for (const p of [].concat(e.p || [])) {
    if (p === 'silla') {
      const [a, y] = j0.pel, h = y - 11;
      if (v === 's') { line(a - 15, h, a + 17, h, 5); line(a - 14, h, a - 14, 1); line(a + 15, h, a + 15, 1); line(a - 15, h, a - 18, h + 46); x.push(a - 26); }
      else { line(a - 20, h, a + 20, h, 5); line(a - 18, h, a - 18, 1); line(a + 18, h, a + 18, 1); line(a - 18, h, a - 18, h + 48); line(a + 18, h, a + 18, h + 48); line(a - 18, h + 46, a + 18, h + 46, 5); }
    }
    if (p === 'pared') { const a = Math.max(j.hanR[0], j.hanL[0]) + 6; line(a, 0, a, 185, 5); x.push(a + 4); }
    if (p === 'paredpies') { const a = Math.max(j.toeR[0], j.ankR[0], j.ankL[0]) + 7; line(a, 0, a, 125, 5); x.push(a + 4); }
    if (p === 'marco') { for (const s of ['L', 'R']) { const a = j['han' + s][0] + (s === 'R' ? 5 : -5); line(a, 0, a, 185, 6); x.push(a); } }
    if (p === 'apoyo') { const a = j.ankR; line(a[0] - 14, a[1] - 6, a[0] + 16, a[1] - 6, 5); line(a[0] - 12, a[1] - 6, a[0] - 12, 1); line(a[0] + 14, a[1] - 6, a[0] + 14, 1); x.push(a[0] + 20); }
  }
  return { svg: o.join(''), x };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function phase(e, t) { // t en segundos → [k, brillo]
  if (e.din) { const c = e.din, u = (t % c) / c; const k = (1 - Math.cos(u * 2 * Math.PI)) / 2; return [k, .45 + .55 * k]; }
  const c = 9, u = t % c;
  if (u < .6) return [0, 0]; if (u < 2.8) { const k = ease((u - .6) / 2.2); return [k, k]; }
  if (u < 7.2) return [1 - .035 * (1 - Math.cos((u - 2.8) / 2.2 * Math.PI)) / 2, 1];
  if (u < 8.8) { const k = 1 - ease((u - 7.2) / 1.6); return [k, k]; } return [0, 0];
}
function figure(e, k = 1, glow = 1, flip = false) {
  const r = rig(e); let q;
  if (r.C) q = k < .5 ? mix(r.A, r.B, k * 2, r.v, r.an) : mix(r.B, r.C, k * 2 - 1, r.v, r.an); else q = mix(r.A, r.B, k, r.v, r.an);
  q.front = r.front;
  const [bx, by, bs] = r.box.split(' ').map(Number), mat = r.v === 't'
    ? `<rect class="m" x="${n1(r.cx - 34)}" y="${n1(by + 6)}" width="68" height="${n1(bs - 12)}" rx="8"/>`
    : `<rect class="m" x="${n1(bx + 4)}" y="0" width="${n1(bs - 8)}" height="5" rx="2.5"/>`;
  const zs = e.z || [];
  const body = `${mat}${r.prop.svg}${draw(q, r.v, zs, glow)}`;
  return flip ? `<g transform="translate(${n1(2 * bx + bs)} 0) scale(-1 1)">${body}</g>` : body;
}
const thumb = (e, k) => `<svg class="fig" viewBox="${rig(e).box}" aria-hidden="true">${figure(e, k ?? (e.din ? e.tk ?? 1 : 1))}</svg>`;
