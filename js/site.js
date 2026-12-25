// Portfolio site scripts. Numbers in the demos come from the papers named beside them.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

  // Tween from one array of numbers to another
  const tween = (own, from, to, draw, ms = 650) => {
    if (still) return draw(to);
    const id = (own.tween = (own.tween || 0) + 1), t0 = performance.now();
    const step = t => {
      const k = Math.min((t - t0) / ms, 1), e = 1 - (1 - k) ** 3;
      draw(from.map((v, i) => v + (to[i] - v) * e));
      if (k < 1 && id === own.tween) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (id === own.tween) draw(to); }, ms + 60);
  };

  /* Demo 1. Mean wall width (mm) every 0.25 mm above the steel.
     Read from Fig. 16, Kota et al. 2026. */
  $$('[data-demo=wall]').forEach(root => {
    const W = {
      hybrid: { w: [3.31, 3.94, 4.30, 4.57, 4.76, 4.87, 4.95, 4.95, 4.98, 4.96, 4.98, 5.02, 5.02, 5.00], load: 615.5, gap: 153.6 },
      low: { w: [2.31, 3.29, 3.76, 4.06, 4.29, 4.46, 4.63, 4.80, 4.97, 5.07, 5.19, 5.27, 5.32, 5.34], load: 233.5, gap: 46.08 }
    };
    const S = 84, CX = 330, Y0 = 318, dz = .25;
    const path = w => 'M' + w.map((v, i) => `${CX - v / 2 * S} ${Y0 - i * dz * S}`).join('L') + 'L' + w.map((v, i) => `${CX + v / 2 * S} ${Y0 - i * dz * S}`).reverse().join('L') + 'Z';
    const shape = $('.shape', root), ghost = $('.ghost', root), bond = $('.bond', root), line = $('.level', root), read = $('.read', root), range = $('input', root), btns = $$('button[data-mode]', root);
    let mode = 'hybrid', now = W.hybrid.w;
    const level = () => {
      const i = +range.value, v = W[mode].w[i], y = Y0 - i * dz * S;
      line.setAttribute('d', `M${CX - v / 2 * S} ${y}H${CX + v / 2 * S}`);
      read.textContent = i ? `${v.toFixed(1)} mm wide, ${(i * dz).toFixed(2)} mm above the steel` : `${v.toFixed(1)} mm wide where it meets the steel`;
    };
    const paint = w => { now = w; shape.setAttribute('d', path(w)); bond.setAttribute('d', `M${CX - w[0] / 2 * S} ${Y0}H${CX + w[0] / 2 * S}`); };
    const pick = m => {
      mode = m; press(btns, btns.find(b => b.dataset.mode === m));
      ghost.setAttribute('d', path(W[m === 'low' ? 'hybrid' : 'low'].w));
      tween(root, now, W[m].w, paint); level();
      $('.v1', root).textContent = W[m].load.toFixed(1) + ' N'; $('.b1', root).style.setProperty('--v', W[m].load / 6.155);
      $('.v2', root).textContent = W[m].gap.toFixed(1) + ' µm (' + (W[m].gap / 1000).toFixed(2) + ' mm)'; $('.b2', root).style.setProperty('--v', W[m].gap / 1.536);
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.mode)));
    range.addEventListener('input', level);
    paint(now); pick('hybrid');
  });

  /* Demo 2. Groove width and depth from Section 2, bead width and height from Fig. 7,
     position on the dilution line from Fig. 9b, Kota et al. 2025. The melted zone is a sketch. */
  $$('[data-demo=groove]').forEach(root => {
    const G = {
      CS: { m: 2.5, w: 0, d: 0, bw: 6.02, bh: 3.58, cr: 18.06, t: 'No groove. The most base steel mixes in, and the joint lands in the hot-cracking zone.' },
      A1: { m: 2.5, w: 1.8, d: 1, bw: 6.67, bh: 3.12, cr: 18.63, t: 'Small groove, fully filled. The joint moves just inside the stable zone.' },
      A4: { m: 2.4, w: 2.4, d: 1, bw: 6.12, bh: 3.05, cr: 19.15, t: 'Fully filled, with 35% less dilution than no groove. This is the size we chose.' },
      A5: { m: 2.2, w: 3, d: 1, bw: 6.43, bh: 3.03, cr: 19.33, t: 'Too wide. Less dilution, but the metal left cavities.' },
      A2: { m: 3.1, w: 1.8, d: 3, bw: 6.77, bh: 2.55, cr: 19.63, t: 'Too deep. Less dilution, but the metal left cavities.' },
      A3: { m: 2.9, w: 1.8, d: 4.5, bw: 6.97, bh: 2.37, cr: 19.84, t: 'Deepest. The least dilution, but the metal never reached the bottom.' }
    };
    const S = 40, CX = 270, Y = 172, btns = $$('button[data-g]', root);
    const pos = c => (c - 17.4) / (21.5 - 17.4) * 100;
    const vals = g => [g.w, g.d, g.bw, g.bh, pos(g.cr), g.m];
    const cut = $('.cut', root), bead = $('.bead', root), melt = $('.melt', root), gap = $('.gap', root), dot = $('.dot', root);
    let now = vals(G.A4);
    const paint = v => {
      now = v; const [w, d, bw, bh, p, m] = v, a = bw / 2 * S, h = bh * S, deep = (1.25 + (m - 1.25) / .75) * S, f = Math.max(.85, w / 2 + .3) * S;
      bead.setAttribute('d', `M${CX - a} ${Y}A${a} ${h} 0 0 1 ${CX + a} ${Y}Z`);
      melt.setAttribute('d', `M${CX - a} ${Y}C${CX - a * .9} ${Y + S * .95} ${CX - f * 1.1} ${Y + S * .55} ${CX - f} ${Y + S * 1.25}C${CX - f * .9} ${Y + deep} ${CX + f * .9} ${Y + deep} ${CX + f} ${Y + S * 1.25}C${CX + f * 1.1} ${Y + S * .55} ${CX + a * .9} ${Y + S * .95} ${CX + a} ${Y}Z`);
      cut.setAttribute('x', CX - w / 2 * S); cut.setAttribute('width', w * S); cut.setAttribute('height', d * S);
      dot.style.left = p + '%';
    };
    const pick = k => {
      const g = G[k]; press(btns, btns.find(b => b.dataset.g === k));
      const bottom = Y + g.d * S, half = g.w / 2 * S;
      gap.setAttribute('d', k === 'A3' ? `M${CX - half} ${bottom}V${Y + 2.5 * S}Q${CX} ${Y + 3.1 * S} ${CX + half} ${Y + 2.5 * S}V${bottom}Z`
        : k === 'A2' ? `M${CX - half} ${bottom}V${bottom - 26}Q${CX - half * .6} ${bottom - 2} ${CX} ${bottom - 2}Q${CX + half * .6} ${bottom - 2} ${CX + half} ${bottom - 26}V${bottom}Z`
        : k === 'A5' ? `M${CX - half} ${bottom}v-14q12 4 16 14ZM${CX + half} ${bottom}v-14q-12 4 -16 14Z` : '');
      tween(root, now, vals(g), paint);
      $('.size', root).textContent = g.w ? `${g.w} mm wide, ${g.d} mm deep` : 'Flat surface';
      $('.told', root).textContent = g.t;
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.g)));
    paint(now); pick('A4');
  });

  /* Demo 3. Table 5, Kota et al. 2024, in MJ for the whole build. */
  $$('[data-demo=energy]').forEach(root => {
    const T = [['Cutting parts off the plate', 55.26, 142.46], ['Machine idling', 2.58, 8.49], ['Ventilation fan', 2.52, 8.30], ['Laser melting metal', 2.15, 8.65], ['Setup, cleanup and motors', 1.22, 1.22], ['Laser on standby', .60, 1.99], ['Chiller', .53, 2.59]];
    const rows = $('.erows', root), parts = $$('button[data-n]', root), wire = $('input', root);
    rows.innerHTML = T.map(r => `<div><span>${r[0]}</span><b></b><i></i></div>`).join('');
    let n = 1;
    const draw = () => {
      const on = wire.checked, v = T.map(r => r[n === 1 ? 1 : 2] / n), max = on ? 55.26 : 2.58;
      $$('div', rows).forEach((d, i) => { d.hidden = !i && !on; $('b', d).textContent = v[i].toFixed(2) + ' MJ'; $('i', d).style.setProperty('--v', v[i] / max * 100); });
      const sum = v.reduce((a, x, i) => a + (i || on ? x : 0), 0);
      $('.sum', root).textContent = sum.toFixed(on ? 0 : 1) + ' MJ per part';
      $('.told', root).textContent = on
        ? (n === 1 ? 'Cutting a single part off its plate takes almost six times the energy that the printer used to make it.' : 'Sharing one plate among four parts cuts the total per part by about a third, mostly because cutting is shared.')
        : (n === 1 ? 'Inside the printer, melting metal takes less energy than idling or running the fan.' : 'With four parts, setup is shared and idling falls, but the chiller works harder. The printer uses 19% less per part.');
    };
    parts.forEach(b => b.addEventListener('click', () => { n = +b.dataset.n; press(parts, b); draw(); }));
    wire.addEventListener('change', draw); draw();
  });

  /* Demo 4. Mean wall width (mm) every 0.4 mm of height, with the height of each milled surface.
     Read from Fig. 7, Kota et al. 2024 (wall geometry). */
  $$('[data-demo=widen]').forEach(root => {
    const W = {
      A1: { c: [], w: [9.68,9.66,9.59,9.59,9.66,9.82,9.97,10.07,10.11,10.05,9.94,9.89,9.92,9.99,10.06,10.1,10.1,10.07,10,9.95,9.93,9.96,10.02,10.07,10.07,10.04,9.99,9.98,10.02,10.1,10.2,10.22,10.21,10.18,10.13,10.1,10.08,10.1,10.14,10.16,10.14,10.09,10.04,9.99,9.97,9.97,9.98,10,10.01,9.99,9.97,9.97,9.97,9.96,9.97,9.96,9.94,9.91,9.85,9.8], s: 'Never more than 10.2 mm wide', t: 'With no milling, the wall stays fairly even above its base.' },
      A2: { c: [13.9], w: [9.36,9.39,9.39,9.4,9.45,9.61,9.78,9.86,9.91,9.9,9.81,9.68,9.67,9.79,9.95,10.03,10.01,9.95,9.88,9.81,9.82,9.89,10.02,10.1,10.06,10,10.1,10.32,10.51,10.59,10.54,10.45,10.28,10.12,10.03,10.05,10.07,10.04,10,9.97,9.85,9.82,9.85,9.91,9.97,9.96,9.92,9.87,9.74,9.7,9.72,9.79,9.87,9.9,9.9,9.88,9.87,9.85,9.79,9.74], s: 'Bulges to 10.6 mm', t: 'One cut, one bulge. Its peak sits 2.2 mm below the cut.' },
      A3: { c: [9.5, 19.9], w: [9.38,9.4,9.45,9.49,9.5,9.51,9.55,9.67,9.83,9.98,10.07,10.08,10.1,10.11,10.09,10.12,10.19,10.34,10.47,10.53,10.48,10.38,10.27,10.19,10.16,10.13,10.15,10.18,10.18,10.14,10.11,10.09,10.07,10.06,10.1,10.16,10.16,10.1,10.02,9.99,9.98,9.99,10.05,10.19,10.26,10.29,10.22,10.11,9.97,9.9,9.88,9.88,9.94,10.03,10.05,10.07,10.09,10.07,10.05,10.08], s: 'Bulges to 10.5 mm', t: 'Two cuts, two bulges. They peak 2.1 and 2.2 mm below the cuts.' },
      A4: { c: [5.35, 10.15, 15.65, 20.85], w: [9.28,9.37,9.56,9.73,9.92,10.13,10.27,10.35,10.38,10.36,10.29,10.23,10.2,10.23,10.25,10.31,10.4,10.5,10.59,10.63,10.61,10.53,10.39,10.19,10.05,10.08,10.11,10.14,10.16,10.2,10.27,10.38,10.49,10.53,10.51,10.44,10.32,10.23,10.2,10.23,10.27,10.27,10.28,10.3,10.36,10.46,10.49,10.5,10.45,10.35,10.24,10.15,10.15,10.17,10.19,10.17,10.15,10.13,10.07,9.96], s: 'Bulges to 10.6 mm', t: 'Four cuts, four bulges, each 2.1 to 2.3 mm below a cut. A pattern this steady needs a cause.' }
    };
    const CX = 330, Y0 = 432, S = 16.4, half = w => 130 + (w - 10) * 85, y = i => Y0 - i * .4 * S;
    const mix = w => { const k = Math.max(0, Math.min(1, (w - 9.9) / .65)), a = [233, 220, 214], m = [237, 185, 63], z = [232, 88, 28], [p, q, u] = k < .5 ? [a, m, k * 2] : [m, z, k * 2 - 1]; return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * u))})`; };
    const wall = $('.wall', root), cuts = $('.cuts', root), btns = $$('button[data-k]', root);
    wall.innerHTML = W.A1.w.slice(1).map(() => '<path/>').join(''); const bits = $$('path', wall);
    let now = W.A1.w;
    const paint = w => { now = w; bits.forEach((b, i) => { const p = half(w[i]), q = half(w[i + 1]); b.setAttribute('d', `M${CX - p} ${y(i) + .5}L${CX - q} ${y(i + 1)}H${CX + q}L${CX + p} ${y(i) + .5}Z`); const c = mix((w[i] + w[i + 1]) / 2); b.setAttribute('fill', c); b.setAttribute('stroke', c); }); };
    const pick = k => {
      const g = W[k]; press(btns, btns.find(b => b.dataset.k === k)); tween(root, now, g.w, paint, 800);
      cuts.innerHTML = g.c.map(h => `<path d="M110 ${Y0 - h * S}H550" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/><text x="560" y="${Y0 - h * S + 6}" fill="#fff">Cut here</text>`).join('');
      $('.size', root).textContent = g.s; $('.told', root).textContent = g.t;
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.k)));
    paint(now); pick('A2');
  });

  /* Demo 5. Experiment 2 in the same paper: B1 (7 layers, cut) and B2 (7 layers, cut, 3 layers). */
  $$('[data-demo=blame]').forEach(root => {
    const btns = $$('button[data-a]', root);
    btns.forEach(b => b.addEventListener('click', () => {
      press(btns, b); $('.ans', root).setAttribute('opacity', 1); $('.ask0', root).setAttribute('opacity', 0);
      $('.told', root).textContent = (b.dataset.a === 'melt' ? 'Right. ' : 'That was a fair suspect, but no. ') + 'We cut two walls the same way. The one we left alone didn’t bulge. The one with three more layers did. The new layers melted the metal under the cut again, and it spread sideways.';
    }));
  });

  /* Demo 6. Longitudinal stress (MPa) against height (mm), read from Fig. 8, Kota et al. 2025 (residual stress). */
  $$('[data-demo=stress]').forEach(root => {
    const T = {
      plain: { e: [-700, -400], x: [[-417, 6], [-608, 9], [-643, 12], [-533, 15], [-548, 18], [-509, 21], [-471, 24], [-491, 27]], m: [[8.7, 6.1], [-14.6, 9.2], [-20, 11.9], [-12, 15], [5, 18.5], [38, 24.4], [11.5, 27.2]], c: [], s: 'The shapes roughly agree', t: 'For the wall that was only printed, my simulation follows the same overall trend as the real stress.' },
      milled: { e: [-900, -180], x: [[-361, 3], [-652, 6], [-314, 9], [-800, 12], [-734, 15], [-698, 18], [-586, 21], [-720, 24], [-242, 27]], m: [[24.4, 2.6], [43, 3.5], [19, 6.1], [-6.5, 8.8], [-23, 11.9], [-25, 14.9], [19, 17.6], [19.6, 20.8], [37, 24.3], [5.5, 27.2]], c: [10.6, 21], s: 'The shapes don’t agree', t: 'For the wall that was milled twice, the real stress jumps around and my simulation misses it. It removed the metal but ignored the cutting.' }
    };
    const L = 70, R = 630, Y = h => 420 - h * 12, btns = $$('button[data-s]', root), dots = $('.dots', root);
    const X = (v, a, b) => L + (v - a) / (b - a) * (R - L), path = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
    const pick = k => {
      const g = T[k], e = g.x.map(([v, h]) => [X(v, ...g.e), Y(h)]), m = g.m.map(([v, h]) => [X(v, -60, 60), Y(h)]); press(btns, btns.find(b => b.dataset.s === k));
      $('.axes', root).innerHTML = [0, 10, 20, 30].map(h => `<path d="M${L} ${Y(h)}H${R}" stroke="#d8d3dc"/><text x="${L - 12}" y="${Y(h) + 6}" text-anchor="end" fill="#5c5563">${h}</text>`).join('') + g.c.map(h => `<path d="M${L} ${Y(h)}H${R}" stroke="#2f7f5f" stroke-width="3" stroke-dasharray="3 6"/><text x="${R}" y="${Y(h) - 9}" text-anchor="end" fill="#22634a">Cut</text>`).join('') + `<text x="14" y="26" fill="#5c5563">Height (mm)</text><text x="${L}" y="452" fill="#17121c">${g.e[0]} MPa</text><text x="${(L + R) / 2}" y="452" text-anchor="middle" fill="#17121c">Measured</text><text x="${R}" y="452" text-anchor="end" fill="#17121c">${g.e[1]} MPa</text><text x="${R}" y="26" text-anchor="end" fill="#a5301e">Simulated, −60 to 60 MPa</text>`.replace(/>-(\d)/g, '>−$1');
      const a = $('.exp', root), b = $('.sim', root); a.setAttribute('d', path(e)); b.setAttribute('d', path(m));
      dots.innerHTML = m.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#c2412d"/>`).join('') + e.map(p => `<path d="M${p[0]} ${p[1] - 9}l9 16h-18Z" fill="#fff" stroke="#17121c" stroke-width="3"/>`).join('');
      if (!still && b.animate) [a, b, dots].forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], 450));
      $('.size', root).textContent = g.s; $('.told', root).textContent = g.t;
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.s))); pick('plain');
  });

  /* Demo 7. Training times from Rashid et al. 2025. One second of the race is one hour. */
  $$('[data-demo=race]').forEach(root => {
    const lanes = $$('.lane', root), go = $('.go', root), told = $('.told', root);
    const draw = h => lanes.forEach(l => { const e = +l.dataset.h, v = Math.min(h, e); $('u', l).style.width = v / 12.7 * 100 + '%'; $('b', l).textContent = v.toFixed(1) + ' hours' + (h >= e ? ', done' : ''); });
    const end = () => { draw(13); told.textContent = 'The coarser model finishes in 79% less time, on a quarter of the hardware, and its errors are almost the same.'; go.textContent = 'Race them again'; go.disabled = false; };
    draw(13); told.textContent = 'Both are already trained. Press the button to see how long each one took.';
    go.addEventListener('click', () => {
      if (still) return end();
      go.disabled = true; told.textContent = 'Training…'; const t0 = performance.now();
      const step = t => { const h = (t - t0) / 1000; if (h >= 12.7) return end(); draw(h); if (h > 2.7) told.textContent = 'The coarser model is done. The detailed one is still going.'; requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  });

  /* Demo 8. Two walls built side by side. The order of events follows Rashid et al. 2024 (grain structure);
     the grains are sketched. Hardness from its Fig. 13. */
  $$('[data-demo=grains]').forEach(root => {
    const raw = JSON.parse($('script', root).textContent), tone = ['#dfe3e8', '#c6ccd5', '#aab3bf', '#eef0f3'];
    const say = $('.say', root), go = $('.go', root), bar = $('input', root), hv = $$('.hv', root), N = 4, LW = 300, LH = 60, CUT = 12, MX = 20, BASE = 292;
    const walls = $$('canvas', root).map(c => ({ c, g: c.getContext('2d'), mil: c.dataset.w === 'mil' })), tex = {};
    const paths = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v.map(d => new Path2D(d))]));
    let dpr = 0;
    const size = () => {
      const s = Math.min(3, (walls[0].c.clientWidth || 340) * (devicePixelRatio || 1) / 340); if (Math.abs(s - dpr) < .02) return; dpr = s;
      walls.forEach(w => { w.c.width = 340 * s; w.c.height = 320 * s; });
      for (const k in paths) { const o = document.createElement('canvas'), z = 2.4; o.width = LW * s * z; o.height = LH * s * z; const g = o.getContext('2d'); g.scale(s * z, s * z); g.lineWidth = k === 'fine' ? .5 : .8; g.strokeStyle = '#3f4a57'; paths[k].forEach((p, i) => { g.fillStyle = tone[i]; g.fill(p); g.stroke(p); }); tex[k] = o; }
    };
    // Timeline: print a layer (1), mill it (.8), print the next, and so on; then a pause to compare
    const T = []; let end = 0;
    for (let i = 0; i < N; i++) { T.push({ k: 'print', i, a: end, b: end += 1 }); if (i < N - 1) T.push({ k: 'mill', i, a: end, b: end += .85 }); }
    const built = end; end += .5;
    const at = (k, i, t) => { const s = T.find(s => s.k === k && s.i === i); return s ? Math.max(0, Math.min(1, (t - s.a) / (s.b - s.a))) : 0; };
    const words = s => !s ? 'Both walls now have small, even grains inside. The milled wall’s are finer, and it’s 7% harder.'
      : s.k === 'print' ? s.i === 0 ? 'The torch prints the first layer. As it cools, long grains grow upward.' : s.i === 1 ? 'The next layer reheats the metal below. Its long grains turn into small, even ones.' : s.i === 2 ? 'In the milled wall, the broken grains are reheated too. They end up even smaller.' : 'The last layer keeps its long grains, because nothing reheats it.'
      : s.i === 0 ? 'Now a cutter shaves one wall flat. The pressure breaks its long grains up. The other wall waits.' : 'The cutter breaks up the new layer too.';
    const draw = t => {
      size(); const now = T.find(s => t < s.b), P = i => at('print', i, t);
      walls.forEach(({ g, mil }) => {
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, 340, 320);
        g.fillStyle = '#1d242c'; g.fillRect(0, BASE, 340, 28);
        const run = p => p * (LW + 90) - 20;                      // torch travels a little past the end
        let y = BASE;
        for (let i = 0; i < N; i++) {
          const p = P(i); if (!p) break;
          const m = mil && i < N - 1 ? at('mill', i, t) : 0, edge = Math.min(LW, Math.max(0, run(p))), q = i < N - 1 ? Math.min(LW, Math.max(0, run(P(i + 1)))) : 0, q2 = i < N - 2 ? Math.min(LW, Math.max(0, run(P(i + 2)))) : 0;
          const put = (k, x0, x1, top) => { if (x1 <= x0) return; g.save(); g.beginPath(); g.rect(MX + x0, y - LH + top, x1 - x0, LH - top); g.clip(); g.beginPath(); g.roundRect(MX, y - LH + top, LW, LH - top, top ? [0, 0, 9, 9] : [14, 14, 9, 9]); g.clip(); if (i % 2) { g.translate(MX * 2 + LW, 0); g.scale(-1, 1); } g.drawImage(tex[k], MX, y - LH, LW, LH); g.restore(); };
          const cutX = m * (LW + 60) - 30, cx = Math.min(LW, Math.max(0, cutX));
          if (!mil) { put('col', q, edge, 0); put('big', 0, q, 0); }
          else { put('col', cx, edge, 0); put('mix', q2, cx, CUT); put('fine', 0, i < N - 2 ? q2 : 0, CUT); if (i === N - 2 && q) put('fine', 0, q, CUT); }
          // heat behind the torch, in the new layer and the one below
          if (p < 1) {
            const x = MX + run(p), h = g.createLinearGradient(x - 150, 0, x, 0); h.addColorStop(0, 'rgba(255,120,30,0)'); h.addColorStop(1, 'rgba(255,150,50,.95)');
            g.save(); g.beginPath(); g.roundRect(MX, y - LH, Math.max(1, edge), LH, 12); g.clip(); g.fillStyle = h; g.fillRect(MX, y - LH, LW, LH); g.restore();
            if (i) { const d = g.createRadialGradient(x - 24, y, 4, x - 24, y, 74); d.addColorStop(0, 'rgba(255,130,40,.8)'); d.addColorStop(1, 'rgba(255,130,40,0)'); g.save(); g.beginPath(); g.rect(MX, y, LW, mil ? LH - CUT : LH); g.clip(); g.fillStyle = d; g.fillRect(MX, y, LW, 74); g.restore(); }
            if (x < 345) { g.fillStyle = '#c98a4b'; g.beginPath(); g.moveTo(x - 9, y - LH - 34); g.lineTo(x + 9, y - LH - 34); g.lineTo(x + 5, y - LH - 14); g.lineTo(x - 5, y - LH - 14); g.fill(); g.fillStyle = '#8d97a3'; g.fillRect(x - 11, y - LH - 70, 22, 36); const f = g.createRadialGradient(x, y - LH - 2, 1, x, y - LH - 2, 26); f.addColorStop(0, '#fff'); f.addColorStop(.3, 'rgba(255,225,150,.9)'); f.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = f; g.fillRect(x - 28, y - LH - 30, 56, 56); }
          }
          if (m && m < 1) { const x = MX + cutX; g.fillStyle = '#edb93f'; g.fillRect(x - 24, y - LH - 26, 48, CUT + 26); g.fillStyle = '#17121c'; for (let k = 0; k < 4; k++) g.fillRect(x - 24 + ((k * 13 + t * 260) % 52), y - LH + CUT - 13, 3, 13); g.fillStyle = '#8d97a3'; g.fillRect(x - 9, y - LH - 66, 18, 40); }
          y -= mil && i < N - 1 && m === 1 ? LH - CUT : LH;
        }
        if (t >= built) {                                          // magnify the finished inside
          const k = Math.min(1, (t - built) / .4), r = 58 * (1 - (1 - k) ** 3), x = 170, yy = 206; g.save(); g.beginPath(); g.arc(x, yy, r, 0, 7); g.clip(); g.drawImage(tex[mil ? 'fine' : 'big'], x - 360, yy - 72, LW * 2.4, LH * 2.4); g.restore(); g.lineWidth = 5; g.strokeStyle = '#edb93f'; g.beginPath(); g.arc(x, yy, r, 0, 7); g.stroke();
        }
      });
      const w = words(now); if (say.textContent !== w) say.textContent = w;
      hv.forEach(h => h.classList.toggle('on', t >= built)); bar.value = t / end * 1000;
    };
    let t = end, id = 0, last = 0;
    const label = () => { go.textContent = id ? 'Pause' : t >= end ? 'Play again' : 'Play'; };
    const stop = () => { cancelAnimationFrame(id); id = 0; label(); };
    const step = n => { t = Math.min(end, t + Math.min(60, n - last) / 2300); last = n; draw(t); if (t >= end) return stop(); id = requestAnimationFrame(step); };
    const start = () => { if (t >= end) t = 0; last = performance.now(); id = requestAnimationFrame(step); label(); };
    go.addEventListener('click', () => id ? stop() : start());
    bar.addEventListener('input', () => { if (id) stop(); t = bar.value / 1000 * end; draw(t); label(); });
    addEventListener('resize', () => draw(t)); draw(t); label();
    if (!still && 'IntersectionObserver' in window) { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (!id) start(); } }, { threshold: .6 }); o.observe($('.pans', root)); }
  });

  /* Demo 9. 44 of 49 and 27 of 33 give the 89.79% and 81.81% in Appidi et al. 2023. */
  $$('[data-demo=clinic]').forEach(root => {
    const sick = $$('.sick i', root), well = $$('.well i', root), go = $('.go', root), res = $$('.res', root), told = $('.told', root), first = told.textContent;
    const miss = new Set([6, 17, 25, 38, 44]), alarm = new Set([3, 9, 16, 21, 27, 30]); let on = false;
    go.addEventListener('click', () => {
      on = !on; [...sick, ...well].forEach((c, i) => { c.style.transitionDelay = on && !still ? i * 9 + 'ms' : '0ms'; });
      sick.forEach((c, i) => { c.className = on ? miss.has(i) ? 'blue off' : 'clear' : ''; });
      well.forEach((c, i) => { c.className = on ? alarm.has(i) ? 'clear off' : 'blue' : ''; });
      res[0].textContent = on ? '44 stayed clear, as they should. 5 turned blue and were missed.' : ''; res[1].textContent = on ? '27 turned blue, as they should. 6 stayed clear, a false alarm.' : '';
      told.textContent = on ? 'The test caught 90% of the cancer samples and cleared 82% of the healthy ones. Outlined dots are the mistakes.' : first;
      go.textContent = on ? 'Start over' : 'Run the color test';
    });
  });

  /* Pull test. Shapes read from Fig. 18 and values from Table 3 (specimen 1 of each setting), Kota et al. 2026. */
  $$('[data-demo=pull]').forEach(root => {
    const A = { p: [[0,0],[5,13],[10,22],[15,46],[20,77],[25,99],[30,115],[35,135],[40,157],[45,176],[50,196],[55,221],[60,239],[65,264],[70,285],[75,303]], end: 74.96, load: '332.5 N' };
    const B = { p: [[0,0],[5,12],[10,13],[15,33],[20,59],[25,76],[30,97],[35,116],[40,137],[45,157],[50,177],[55,194],[60,220],[65,238],[70,255],[75,275],[80,305],[85,342],[90,361],[95,395],[100,431],[105,465],[110,496],[115,525],[120,556],[125,595],[130,623],[135,651],[140,670],[145,654],[150,626],[155,616],[160,617],[165,618],[170,632],[175,641],[180,647],[182.3,640]], end: 182.27, load: '695.1 N' };
    const bar = $('input', root), go = $('.go', root), size = $('.size', root), told = $('.told', root); let id = 0;
    const line = (s, d) => 'M' + s.p.filter(q => q[0] <= d).map(q => `${(30 + q[0] * 2.2).toFixed(1)} ${(262 - q[1] * .35).toFixed(1)}`).join('L') + (d >= s.end ? 'V262' : '');
    const put = (k, s, d) => { const g = $('.' + k, root), off = d >= s.end; $('.up', g).style.transform = `translateY(${-(Math.min(d, s.end) * .11 + (off ? 26 : 0))}px)`; $('.gone', g).textContent = off ? `Broke. Peak ${s.load}` : ''; };
    const draw = () => {
      const d = +bar.value; $('.l1', root).setAttribute('d', line(A, d)); $('.l2', root).setAttribute('d', line(B, d)); put('low', A, d); put('hot', B, d);
      size.textContent = d ? `Stretched ${d} µm` : 'Nothing is pulling yet';
      told.textContent = d >= B.end ? 'The hot first layer held 2.1 times the load of the other in this pair. Across both pairs, the average was 2.64 times.' : d >= A.end ? 'The low-heat sample has let go. Its aluminum was only bonded across a narrow strip. The other one is still holding.' : 'Both samples are steel below and aluminum above. The yellow line is the joint.';
    };
    const stop = () => { cancelAnimationFrame(id); id = 0; go.textContent = +bar.value >= 195 ? 'Pull again' : 'Pull for me'; };
    bar.addEventListener('input', () => { stop(); draw(); });
    go.addEventListener('click', () => {
      if (id) return stop(); if (still) { bar.value = 195; draw(); return stop(); }
      let v = +bar.value >= 195 ? 0 : +bar.value, last = performance.now(); go.textContent = 'Pause';
      const step = n => { v = Math.min(195, v + Math.min(60, n - last) / 34); last = n; bar.value = v; draw(); if (v >= 195) return stop(); id = requestAnimationFrame(step); }; id = requestAnimationFrame(step);
    });
    draw();
  });

  // Hero film
  const film = $('#film'), pause = $('#pause');
  if (film) {
    const label = () => { pause.textContent = film.paused ? 'Play' : 'Pause'; };
    film.addEventListener('play', label); film.addEventListener('pause', label);
    pause.addEventListener('click', () => film.paused ? film.play() : film.pause());
    if (still) label(); else film.play().catch(label);
  }

  // Figure viewer
  const zooms = $$('.zoom');
  if (zooms.length) {
    const box = document.createElement('dialog');
    box.innerHTML = '<img alt=""><button type="button">Close</button>';
    document.body.append(box);
    const big = $('img', box);
    zooms.forEach(z => z.addEventListener('click', () => { const i = $('img', z); big.src = z.dataset.full || i.src; big.alt = i.alt; box.showModal(); }));
    box.addEventListener('click', e => { if (e.target !== big) box.close(); });
  }

  // About page: tabs, award filter and tool finder
  const tabs = $$('.tabs a');
  if (tabs.length) {
    const show = (h, move) => {
      const on = tabs.find(a => a.hash === h) || tabs[0];
      tabs.forEach(a => { a.setAttribute('aria-selected', a === on); a.tabIndex = a === on ? 0 : -1; $(a.hash).hidden = a !== on; });
      if (move) $('.tabs').scrollIntoView({ block: 'start' });
    };
    $('.tabs').setAttribute('role', 'tablist'); tabs.forEach(a => { a.setAttribute('role', 'tab'); a.setAttribute('aria-controls', a.hash.slice(1)); $(a.hash).setAttribute('role', 'tabpanel'); });
    tabs.forEach((a, i) => {
      a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', a.hash); show(a.hash, true); });
      a.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus({ preventScroll: true }); n.click(); } });
    });
    addEventListener('hashchange', () => show(location.hash, true)); show(location.hash, false);
  }
  const kinds = $$('.kinds button');
  kinds.forEach(b => b.addEventListener('click', () => { press(kinds, b); $$('.awards li').forEach(l => { l.classList.toggle('dim', b.dataset.k !== 'all' && l.dataset.k !== b.dataset.k); }); }));
  const asks = $$('.asks button');
  asks.forEach((b, i) => b.addEventListener('click', () => { press(asks, b); $$('.answer').forEach((a, n) => { a.hidden = n !== i; }); }));

  // Home page: project picker, the bar that shows where you are, and the card row
  const picks = $$('.ptabs a');
  if (picks.length) {
    const which = $('#which'), bar = $('.here'), links = $$('.here a'), line = $('.here > i'), box = $('.ptabs');
    let cur = 0;
    const open = i => {
      cur = i; picks.forEach((a, n) => { a.setAttribute('aria-selected', n === i); a.tabIndex = n === i ? 0 : -1; $(a.hash).hidden = n !== i; });
      which.textContent = `${i + 1} of ${picks.length}: ${$('strong', picks[i]).textContent}`;
      dispatchEvent(new Event('resize'));
      const s = $(picks[i].hash); if (!still && s.animate) s.animate([{ opacity: .35 }, { opacity: 1 }], 380);
    };
    const top = () => scrollTo({ top: (innerWidth < 700 ? $(picks[cur].hash) : box).getBoundingClientRect().top + scrollY - bar.offsetHeight, behavior: still ? 'auto' : 'smooth' });
    const go = (i, move) => { history.replaceState(null, '', picks[i].hash); open(i); if (move) top(); };
    box.setAttribute('role', 'tablist'); picks.forEach((a, i) => {
      a.setAttribute('role', 'tab'); a.setAttribute('aria-controls', a.hash.slice(1)); $(a.hash).setAttribute('role', 'tabpanel');
      a.addEventListener('click', e => { e.preventDefault(); go(i, box.getBoundingClientRect().top < bar.offsetHeight || innerWidth < 700); });
      a.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + picks.length) % picks.length; go(n); picks[n].focus({ preventScroll: true }); } });
    });
    $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(+a.dataset.go, true); }));
    const from = () => { const i = picks.findIndex(a => a.hash === location.hash); if (i >= 0) { open(i); setTimeout(top, 60); return true; } };
    addEventListener('hashchange', from); if (!from()) open(0);
    const spots = links.map(a => $(a.hash)); let was = -1;
    const spy = () => {
      const y = innerHeight * .4; let n = -1; spots.forEach((s, i) => { if (s.getBoundingClientRect().top < y) n = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = spots.length - 1;
      line.style.transform = `scaleX(${Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight))})`;
      if (n === was) return; was = n;
      links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      const a = links[Math.max(0, n)], r = $('.here > div'); r.scrollTo({ left: a.offsetLeft - 20, behavior: still ? 'auto' : 'smooth' });
    };
    addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();
    const row = $('.cards'), arr = $$('.arrows button');
    arr.forEach((b, i) => b.addEventListener('click', () => row.scrollBy({ left: (i ? 1 : -1) * ($('li', row).offsetWidth + 16) * (innerWidth > 1000 ? 2 : 1), behavior: still ? 'auto' : 'smooth' })));
    const ends = () => { arr[0].disabled = row.scrollLeft < 8; arr[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; };
    row.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
  }

  // Papers: filter and copy citation
  const filters = $$('.filter button');
  filters.forEach(b => b.addEventListener('click', () => {
    press(filters, b);
    $$('.pubs li').forEach(li => { li.hidden = b.dataset.f !== 'all' && li.dataset.role !== b.dataset.f; });
  }));
  $$('.cite').forEach(b => b.addEventListener('click', async () => {
    const pre = b.nextElementSibling;
    try { await navigator.clipboard.writeText(pre.textContent); b.textContent = 'Copied'; }
    catch { pre.hidden = false; b.textContent = 'Select the text below to copy'; }
    setTimeout(() => { b.textContent = 'Copy BibTeX'; }, 2500);
  }));
}
