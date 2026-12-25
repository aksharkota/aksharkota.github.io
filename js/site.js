// Hero: cross-section of a steel wall (grey) with aluminum (light) built on top.
// Proportions follow the published trend, not measured geometry.
{
  const svg = document.getElementById('wall');
  if (svg) {
    const CX = 270, BASE = 452, H = 25;
    const STEEL = 6, ALU = 8;
    const uneven = [64, 50, 70, 54, 73, 52, 66];
    const modes = {
      hybrid: { contact: 54, first: 68, width: () => 63 },
      low: { contact: 38, first: 60, width: i => uneven[i % uneven.length] }
    };
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; svg.append(e); return e; };
    const bead = (y, bottom, wide, top) =>
      `M${CX - bottom} ${y}C${CX - wide * 1.12} ${y - H * .1} ${CX - wide * 1.12} ${y - H * .9} ${CX - top} ${y - H}` +
      `L${CX + top} ${y - H}C${CX + wide * 1.12} ${y - H * .9} ${CX + wide * 1.12} ${y - H * .1} ${CX + bottom} ${y}Z`;
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let timer = 0;

    const draw = name => {
      clearTimeout(timer);
      svg.replaceChildren();
      const m = modes[name];
      const layers = [];
      for (let i = 0; i < STEEL; i++) layers.push({ d: bead(BASE - i * H, 58, 64, 58), c: '#8a86a0' });
      const y0 = BASE - STEEL * H;
      layers.push({ d: bead(y0, m.contact, m.first, Math.min(m.first, m.width(0)) - 6), c: '#e9e6ef' });
      for (let i = 0; i < ALU - 1; i++) {
        const w = m.width(i), below = i ? m.width(i - 1) : m.first, above = m.width(i + 1);
        layers.push({ d: bead(y0 - (i + 1) * H, Math.min(w, below) - 6, w, Math.min(w, above) - 6), c: '#e9e6ef' });
      }
      el('rect', { x: 110, y: BASE, width: 320, height: 26, fill: '#5b5075' });
      el('text', { x: 124, y: BASE + 18, fill: '#fff' }, 'Build plate');
      el('text', { x: 20, y: BASE - 60, fill: '#fff' }, 'Stainless steel');
      el('text', { x: 20, y: y0 - 96, fill: '#fff' }, 'Aluminum');
      const paths = layers.map(l => el('path', { d: l.d, fill: l.c, stroke: '#2a1348', 'stroke-width': 1.5, opacity: 0 }));
      const mark = el('g', { opacity: 0 });
      const put = (n, a, t) => { const e = el(n, a, t); mark.append(e); };
      put('path', { d: `M${CX - m.contact} ${y0}H${CX + m.contact}`, stroke: '#edb93f', 'stroke-width': 5 });
      put('path', { d: `M${CX + m.contact + 4} ${y0}H372`, stroke: '#edb93f', 'stroke-width': 1.5 });
      put('text', { x: 378, y: y0 + 5, fill: '#edb93f' }, 'Bonded length');
      const torch = el('g', {});
      const tp = (n, a) => { const e = el(n, a); torch.append(e); };
      tp('path', { d: `M${CX - 16} -84H${CX + 16}V-40L${CX + 9} -26H${CX - 9}L${CX - 16} -40Z`, fill: '#edb93f' });
      tp('path', { d: `M${CX} -26V-14`, stroke: '#fff', 'stroke-width': 3 });
      tp('path', { d: `M${CX - 3} -14L${CX - 17} 0H${CX + 17}L${CX + 3} -14Z`, fill: '#fff3c4' });
      const finish = () => { paths.forEach(p => p.setAttribute('opacity', 1)); mark.setAttribute('opacity', 1); torch.setAttribute('transform', `translate(0 ${BASE - layers.length * H - 14})`); };
      if (still) return finish();
      let i = 0;
      const step = () => {
        if (i >= paths.length) return finish();
        const p = paths[i];
        p.setAttribute('opacity', 1);
        p.animate([{ fill: '#fff3c4' }, { fill: '#f39a3c', offset: .35 }, { fill: '#a34a3a', offset: .65 }, { fill: layers[i].c }], { duration: i === STEEL && name === 'hybrid' ? 1900 : 1000 });
        torch.setAttribute('transform', `translate(0 ${BASE - (i + 1) * H})`);
        if (i === STEEL) mark.setAttribute('opacity', 1);
        const wait = i === STEEL ? 620 : 190;
        i++;
        timer = setTimeout(step, wait);
      };
      step();
    };
    const btns = [...document.querySelectorAll('.seg button')];
    const data = { hybrid: [615.5, 153.6], low: [233.5, 46.08] };
    const $ = id => document.getElementById(id);
    const pick = name => {
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === name));
      const [load, gap] = data[name];
      $('v1').textContent = load.toFixed(1) + ' N'; $('b1').style.setProperty('--v', load / 6.155);
      $('v2').textContent = gap.toFixed(1) + ' µm'; $('b2').style.setProperty('--v', gap / 1.536);
      draw(name);
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.mode)));
    const seen = new IntersectionObserver(e => { if (e[0].isIntersecting) { seen.disconnect(); pick('hybrid'); } }, { threshold: .35 });
    pick('hybrid');
    seen.observe(svg);
  }

  // Hero film: plays unless the visitor prefers reduced motion or pauses it
  const film = document.getElementById('film'), pause = document.getElementById('pause');
  if (film) {
    const label = () => { pause.textContent = film.paused ? 'Play' : 'Pause'; };
    film.addEventListener('play', label); film.addEventListener('pause', label);
    pause.addEventListener('click', () => film.paused ? film.play() : film.pause());
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) label(); else film.play().catch(label);
  }

  // Figure viewer
  const zooms = document.querySelectorAll('.zoom');
  if (zooms.length) {
    const box = document.createElement('dialog');
    box.innerHTML = '<img alt=""><button type="button">Close</button>';
    document.body.append(box);
    const big = box.querySelector('img');
    zooms.forEach(z => z.addEventListener('click', () => { const i = z.querySelector('img'); big.src = i.src; big.alt = i.alt; box.showModal(); }));
    box.addEventListener('click', e => { if (e.target !== big) box.close(); });
  }

  // Publications filter
  const f = [...document.querySelectorAll('.filter button')];
  f.forEach(b => b.addEventListener('click', () => {
    f.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.pubs li').forEach(li => { li.hidden = b.dataset.f !== 'all' && li.dataset.role !== b.dataset.f; });
  }));
}
