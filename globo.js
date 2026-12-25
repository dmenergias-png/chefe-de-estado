// O globo da abertura: os mesmos países do mapa, girando numa esfera. Dá para girar com o dedo.
const Globo = (() => {
  let tela, cx, paises, larg = 0, dpr = 1, giro = .75, vel = .1, pedido = 0, antes = 0, dedo = null, ligado = false, olho = null; const TOMBO = .32;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), BAND = new Image();
  function desenha() {
    const r = larg / 2 * .9, m = larg / 2, sg = Math.sin(giro), cg = Math.cos(giro), st = Math.sin(TOMBO), ct = Math.cos(TOMBO);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, larg, larg);
    let g = cx.createRadialGradient(m, m, r * .96, m, m, r * 1.11); g.addColorStop(0, 'rgba(160,220,240,.6)'); g.addColorStop(1, 'rgba(160,220,240,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(m, m, r * 1.11, 0, 7); cx.fill();
    g = cx.createRadialGradient(m - r * .4, m - r * .45, r * .1, m, m, r); g.addColorStop(0, '#b4dfeb'); g.addColorStop(.6, '#7dbdd3'); g.addColorStop(1, '#3f86a6'); cx.fillStyle = g; cx.beginPath(); cx.arc(m, m, r, 0, 7); cx.fill();
    cx.save(); cx.beginPath(); cx.arc(m, m, r, 0, 7); cx.clip(); cx.lineJoin = 'round';
    // gira em volta do eixo e inclina para a frente
    const lugar = (x, y, z) => { const a = x * cg - z * sg, b = x * sg + z * cg; return [a, y * ct - b * st, y * st + b * ct]; };
    cx.strokeStyle = 'rgba(255,255,255,.28)'; cx.lineWidth = dpr * .8; cx.beginPath();
    for (let i = 0; i < 12; i++) { let ini = 1; const o = i * Math.PI / 12; for (let t = 0; t <= 48; t++) { const a = t / 48 * 2 * Math.PI, [x, y, z] = lugar(Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)); if (z < 0) { ini = 1; continue; } cx[ini ? 'moveTo' : 'lineTo'](m + x * r, m - y * r); ini = 0; } }
    for (const l of [-60, -30, 0, 30, 60]) { let ini = 1; const c = Math.cos(l * Math.PI / 180), s = Math.sin(l * Math.PI / 180); for (let t = 0; t <= 48; t++) { const a = t / 48 * 2 * Math.PI, [x, y, z] = lugar(c * Math.sin(a), s, c * Math.cos(a)); if (z < 0) { ini = 1; continue; } cx[ini ? 'moveTo' : 'lineTo'](m + x * r, m - y * r); ini = 0; } } cx.stroke();
    cx.lineWidth = dpr * .8; cx.strokeStyle = 'rgba(92,48,84,.62)';
    for (const p of paises) {
      cx.beginPath(); let tem = 0;
      for (const o of p.aneis) {
        let v = 0; const q = o.t; for (let i = 0, j = 0; i < o.length; i += 3, j += 2) { const a = o[i] * cg - o[i + 2] * sg, b = o[i] * sg + o[i + 2] * cg, z = o[i + 1] * st + b * ct; let x = a, y = o[i + 1] * ct - b * st; if (z > 0) v = 1; else { const d = Math.hypot(x, y) || 1; x /= d; y /= d; } q[j] = m + x * r; q[j + 1] = m - y * r; }
        if (!v) continue; tem = 1; cx.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) cx.lineTo(q[j], q[j + 1]); cx.closePath();
      }
      if (tem) { cx.fillStyle = p.tom; cx.fill('evenodd'); cx.stroke(); }
    }
    g = cx.createRadialGradient(m - r * .42, m - r * .5, r * .2, m - r * .1, m - r * .1, r * 1.16); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(9,28,52,.62)'); cx.fillStyle = g; cx.fillRect(0, 0, larg, larg); cx.restore();
    // bandeiras dos países que dá para governar
    if (BAND.complete && BAND.naturalWidth) for (const p of Globo.pinos) {
      const [x, y, z] = lugar(...p.v); if (z < .22) continue; const w = r * .115 * (.55 + z * .45), h = w * .75, px = m + x * r, py = m - y * r, bl = BAND.naturalWidth / 16, ba = bl * .75; cx.globalAlpha = Math.min(1, (z - .22) * 5);
      cx.fillStyle = 'rgba(10,30,50,.35)'; cx.beginPath(); cx.ellipse(px, py, w * .16, w * .07, 0, 0, 7); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = dpr * 1.6; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px, py - h * 1.75); cx.stroke();
      cx.fillStyle = '#fff'; cx.fillRect(px - dpr, py - h * 1.8 - dpr, w + dpr * 2, h + dpr * 2); cx.drawImage(BAND, p.band % 16 * bl, Math.floor(p.band / 16) * ba, bl, ba, px, py - h * 1.8, w, h); cx.globalAlpha = 1;
    }
  }
  function passo(t) {
    pedido = 0; if (!ligado || document.hidden) return; const d = t - antes;
    if (d > 30 || dedo) { antes = t; if (!dedo) { giro -= vel * Math.min(d, 80) / 1000; vel += (.1 - vel) * .03; } desenha(); }
    if (!calmo.matches || dedo) pedido = requestAnimationFrame(passo);
  }
  const acorda = () => { if (ligado && !pedido) { antes = performance.now(); pedido = requestAnimationFrame(passo); } };
  function mede() { const r = tela.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); larg = tela.width = tela.height = Math.round(Math.min(r.width, 900) * dpr); desenha(); }
  return {
    pinos: [],
    liga(t, ids) {
      ligado = true;
      if (!paises) {
        const cor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); // a cor do mapa, um pouco mais viva
        paises = Mapa.globo().map(p => { const a = cor(p.cor[0]), b = cor(p.cor[1]); p.tom = `rgb(${a.map((v, i) => Math.round(v * .68 + b[i] * .32))})`; p.aneis.forEach(o => { o.t = new Float32Array(o.length / 3 * 2); }); return p; }); BAND.onload = () => ligado && desenha(); BAND.src = 'img/bandeiras.webp';
        this.pinos = ids.map(id => { const p = PAISES.find(q => q.id === id), lon = (p.rot[0] / MAPA.L * 2 - 1) * Math.PI, lat = Mapa.latitude(p.rot[1]); return { band: p.band, v: [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)] }; });
        document.addEventListener('visibilitychange', acorda);
      }
      // a abertura é refeita a cada visita, e a tela do globo vem nova com ela
      if (tela !== t) {
        tela = t; cx = t.getContext('2d'); dedo = null; olho?.disconnect(); olho = new ResizeObserver(() => { if (ligado) mede(); }); olho.observe(t);
        t.addEventListener('pointerdown', e => { dedo = { x: e.clientX }; try { t.setPointerCapture(e.pointerId); } catch {} acorda(); });
        t.addEventListener('pointermove', e => { if (!dedo) return; const d = (e.clientX - dedo.x) / (larg / dpr) * 2.4; giro -= d; vel = Math.max(-3, Math.min(3, d * 26)); dedo.x = e.clientX; });
        for (const n of ['pointerup', 'pointercancel']) t.addEventListener(n, () => { dedo = null; });
      }
      mede(); acorda();
    },
    para() { ligado = false; if (pedido) cancelAnimationFrame(pedido); pedido = 0; }
  };
})();
