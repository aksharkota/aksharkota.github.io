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

  /* Demo 8. Steps described in Rashid et al. 2024 (grain structure). Hardness from its Fig. 13. */
  $$('[data-demo=grains]').forEach(root => {
    const btns = $$('button[data-t]', root), cap = $$('figcaption span', root), bars = $('.bars', root);
    const S = [['Long grains form', 'As the bead cools, grains grow tall in the direction the heat leaves. Both walls start the same.', 'Long grains', 'Long grains'],
      ['The cutter breaks them up', 'A slightly blunt cutting edge squeezes the surface hard and breaks up the hardest parts of the metal. The other wall isn’t touched.', 'No change', 'Broken up'],
      ['New layers reheat both walls', 'Heat turns the grains small and even. The milled wall ends up finer, and 7% harder.', 'Even grains', 'Finer, even grains']];
    const pick = i => {
      press(btns, btns[i]); root.dataset.step = i; $('.size', root).textContent = S[i][0]; $('.told', root).textContent = S[i][1];
      cap[0].textContent = S[i][2]; cap[1].textContent = S[i][3]; bars.hidden = i < 2;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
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
    zooms.forEach(z => z.addEventListener('click', () => { const i = $('img', z); big.src = i.src; big.alt = i.alt; box.showModal(); }));
    box.addEventListener('click', e => { if (e.target !== big) box.close(); });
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
