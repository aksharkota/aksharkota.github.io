// Portfolio site scripts. Numbers in the three demos come from the papers named beside them.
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
      $('.v2', root).textContent = W[m].gap.toFixed(1) + ' µm'; $('.b2', root).style.setProperty('--v', W[m].gap / 1.536);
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

  /* Bead calculator: wire in = metal out, bead drawn as half an ellipse. */
  const calc = $('#calc');
  if (calc) {
    const RHO = { ss: 7.99, al: 2.69, cs: 7.85 }, key = 'bead-calculator';
    const set = { ss: { mat: 'ss', dia: 1.143, wfs: 4800, ts: 300, bw: 6 }, al: { mat: 'al', dia: 1.143, wfs: 2500, ts: 500, bw: 4 } };
    const f = calc.elements, out = id => $('#' + id);
    const run = () => {
      const g = n => parseFloat(f[n].value), ok = ['dia', 'wfs', 'ts', 'bw'].every(n => g(n) > 0);
      out('bad').hidden = ok; if (!ok) return;
      const A = Math.PI / 4 * g('dia') ** 2 * g('wfs') / g('ts'), h = 4 * A / (Math.PI * g('bw'));
      const rate = Math.PI / 4 * g('dia') ** 2 * g('wfs') * 60 * RHO[f.mat.value] / 1e6;
      const heat = g('volt') * g('amp') * g('eff') / 100 * 60 / g('ts') / 1000;
      out('area').textContent = A.toFixed(1) + ' mm²'; out('high').textContent = h.toFixed(1) + ' mm'; out('rate').textContent = rate.toFixed(2) + ' kg/h';
      out('heat').textContent = heat > 0 ? heat.toFixed(2) + ' kJ/mm' : 'Add voltage and current';
      const s = Math.min(400 / g('bw'), 200 / h), a = g('bw') / 2 * s, b = h * s;
      out('beadshape').setAttribute('d', `M${270 - a} 250A${a} ${b} 0 0 1 ${270 + a} 250Z`);
      out('wlab').textContent = g('bw') + ' mm'; out('hlab').textContent = h.toFixed(1) + ' mm'; out('hlab').setAttribute('y', Math.max(250 - b / 2, 24));
      try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(new FormData(calc)))); } catch {}
    };
    const fill = o => { for (const k in o) if (f[k]) f[k].value = o[k]; run(); };
    $$('button[data-set]').forEach(b => b.addEventListener('click', () => fill(set[b.dataset.set])));
    calc.addEventListener('input', run); calc.addEventListener('submit', e => e.preventDefault());
    let old = null; try { old = JSON.parse(sessionStorage.getItem(key)); } catch {}
    old ? fill(old) : run();
  }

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
