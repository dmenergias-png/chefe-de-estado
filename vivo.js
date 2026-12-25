// O que se mexe por cima do mapa: guerras, alianças, rotas de comércio, o rival e o perigo do cenário se espalhando.
// Vivo.mostra(dados) recebe o que desenhar; o desenho para quando a página está escondida ou não há nada se mexendo.
const Vivo = (() => {
  const tela = document.getElementById('vivo'), cx = tela.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion: reduce)'), VAZIO = { eu: null, lacos: [], guerras: [], outras: [], rival: null, perigo: null, foco: null };
  let d = VAZIO, larg = 0, alt = 0, dpr = 1, pedido = 0, antes = 0;
  const IMG = {}, img = nome => { if (!IMG[nome]) { const i = IMG[nome] = new Image(); i.onload = acorda; i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-1 -1 34 34">${Icone.LISTA[nome]}</svg>`); } return IMG[nome]; };
  const poe = (nome, x, y, t, o = 1, giro = 0) => { const i = img(nome); if (!i.complete || !i.naturalWidth) return; cx.save(); cx.globalAlpha = o; cx.translate(x, y); if (giro) cx.rotate(giro); cx.drawImage(i, -t / 2, -t / 2, t, t); cx.restore(); };
  const placa = (nome, x, y, t) => { cx.beginPath(); cx.arc(x, y, t * .68, 0, 7); cx.fillStyle = '#fff'; cx.shadowColor = 'rgba(20,40,60,.35)'; cx.shadowBlur = 5; cx.fill(); cx.shadowColor = 'transparent'; poe(nome, x, y, t); };

  // o arco entre dois lugares, pelo lado mais curto do mundo; ponto(t) vai de 0 a 1
  function arco(A, B) {
    const L = MAPA.L, a = Mapa.ponto(A), b = Mapa.ponto(B), v = Mapa.estado(), [x0, y0] = Mapa.tela(...a), dx = ((b[0] - a[0] + L * 1.5) % L - L / 2) * v.s, dy = (b[1] - a[1]) * v.s, dist = Math.hypot(dx, dy), W = L * v.s;
    let x = x0; if (x + dx < 0 && x < 0) x += W; else if (x + dx > larg / dpr && x > larg / dpr) x -= W;
    const cxx = x + dx / 2, cy = y0 + dy / 2 - Math.min(130, dist * .24), ponto = t => { const u = 1 - t; return [u * u * x + 2 * u * t * cxx + t * t * (x + dx), u * u * y0 + 2 * u * t * cy + t * t * (y0 + dy)]; };
    return { x, y: y0, X: x + dx, Y: y0 + dy, cxx, cy, dist, ponto, risca() { cx.beginPath(); cx.moveTo(x, y0); cx.quadraticCurveTo(cxx, cy, x + dx, y0 + dy); cx.stroke(); } };
  }
  function trecho(a, t0, t1) { cx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = a.ponto(t0 + (t1 - t0) * i / 20); cx[i ? 'lineTo' : 'moveTo'](x, y); } cx.stroke(); }

  // onde o perigo aparece: a ordem é sorteada uma vez por partida, e cada ponto a mais no medidor traz mais lugares
  let lugares = [], semente = null;
  function sorteia(s) { if (s === semente) return; semente = s; let q = Math.abs(s) % 2147483646 + 1; const r = () => (q = q * 16807 % 2147483647) / 2147483647, l = PAISES.filter(p => p.min < 4.3).map(p => [r() - (p.modo ? .16 : 0), p.id]).sort((a, b) => a[0] - b[0]).map(p => p[1]); const i = l.indexOf(d.eu); if (i > 3) { l.splice(i, 1); l.splice(3, 0, d.eu); } lugares = l; }
  function explosao(x, y, t, i, r = 11) { const f = (t * 1.3 + i * .37) % 1; cx.globalAlpha = (1 - f) * .85; cx.fillStyle = '#ffd98a'; cx.beginPath(); cx.arc(x, y, r * (.3 + f), 0, 7); cx.fill(); cx.strokeStyle = '#e8642c'; cx.lineWidth = 2.4; cx.stroke(); cx.globalAlpha = 1; }

  function desenha(agora) {
    const v = Mapa.estado(), t = calmo.matches ? .3 : agora / 1000; if (tela.width !== v.larg || tela.height !== v.alt) { tela.width = v.larg; tela.height = v.alt; } larg = v.larg; alt = v.alt; dpr = v.dpr;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, larg, alt); if (!d.eu) return; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.lineCap = 'round';
    const longe = v.s < .055 ? .8 : 1;
    if (d.perigo) {
      const k = Math.min(lugares.length, Math.round(1 + d.perigo.v * .3)), nome = 'perigo-' + d.perigo.cen, ps = lugares.slice(0, k).map(id => Mapa.tela(...Mapa.centro(id)));
      if (d.perigo.cen === 'ia') { cx.strokeStyle = 'rgba(227,52,79,.5)'; cx.lineWidth = 1.4; cx.setLineDash([3, 6]); cx.lineDashOffset = -t * 14; cx.beginPath(); ps.forEach((p, i) => { if (!i) return; const q = ps[Math.floor((i - 1) / 2)]; if (Math.abs(p[0] - q[0]) < larg / dpr) { cx.moveTo(...p); cx.lineTo(...q); } }); cx.stroke(); cx.setLineDash([]); }
      ps.forEach(([x, y], i) => {
        const f = t * .9 + i * 1.7, T = (24 + (i * 7) % 9) * longe; let px = x, py = y + 15; if (d.perigo.cen === 'alien') { px += Math.sin(f * .5) * 13; py += Math.cos(f * .7) * 5 - 20; } else if (d.perigo.cen === 'zumbi') px += Math.sin(f) * 3.4;
        if (px < -30 || px > larg / dpr + 30 || py < -30 || py > alt / dpr + 30) return; cx.globalAlpha = .2; cx.fillStyle = '#c4204f'; cx.beginPath(); cx.arc(px, py, T * (.62 + Math.sin(f * 1.6) * .1), 0, 7); cx.fill(); cx.globalAlpha = 1;
        poe(nome, px, py, T, 1, d.perigo.cen === 'pandemia' ? f * .3 : d.perigo.cen === 'zumbi' ? Math.sin(f) * .16 : 0);
      });
    }
    for (const l of d.lacos) {
      const a = arco(d.eu, l.id); if (a.dist < 26) continue;
      if (l.t === 'alianca') { cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 5; a.risca(); cx.strokeStyle = '#33688a'; cx.lineWidth = 2.6; a.risca(); if (a.dist > 70) placa('alianca', ...a.ponto(.5), 15); }
      else if (l.t === 'comercio') { cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 3.6; a.risca(); cx.strokeStyle = '#a9761a'; cx.lineWidth = 1.7; cx.setLineDash([5, 6]); a.risca(); cx.setLineDash([]); for (let i = 0; i < 2; i++) { const [x, y] = a.ponto((t * .09 + i * .5 + (l.id.charCodeAt(0) % 7) / 7) % 1); cx.fillStyle = ['#c4504f', '#2f7fa3', '#5f8f3e'][(i + l.id.charCodeAt(1)) % 3]; cx.strokeStyle = '#fff'; cx.lineWidth = 1.2; cx.beginPath(); cx.roundRect(x - 4.4, y - 3.2, 8.8, 6.4, 1.4); cx.fill(); cx.stroke(); } }
      else { cx.strokeStyle = '#fff'; cx.lineWidth = 2.2; cx.setLineDash([1, 6]); a.risca(); cx.setLineDash([]); }
    }
    for (const w of d.outras) { const a = arco(w.A, w.B); cx.strokeStyle = 'rgba(232,100,44,.8)'; cx.lineWidth = 2.6; cx.setLineDash([6, 7]); cx.lineDashOffset = -t * 18; a.risca(); cx.setLineDash([]); const m = a.ponto(.5); explosao(m[0] - 9, m[1] + 5, t, 0, 9); explosao(m[0] + 9, m[1] - 3, t, 1, 9); placa('guerra', m[0], m[1], 15); }
    for (const g of d.guerras) {
      const a = arco(d.eu, g.id), f = Math.max(.08, Math.min(.92, .5 + g.frente / 200 * .84)); cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 7.4; a.risca(); cx.setLineDash([11, 7]); cx.lineDashOffset = -t * 30; cx.strokeStyle = '#c4204f'; cx.lineWidth = 4; trecho(a, 0, f); cx.lineDashOffset = t * 30; cx.strokeStyle = '#1b2b3f'; trecho(a, f, 1); cx.setLineDash([]);
      const m = a.ponto(f); for (let i = 0; i < 3; i++) explosao(m[0] + Math.sin(i * 2.4) * 17, m[1] + Math.cos(i * 2.9) * 12, t, i, 13); placa('guerra', m[0], m[1], 24 + Math.sin(t * 4) * 1.6);
    }
    if (d.rival && !d.guerras.some(g => g.id === d.rival)) { const [x, y] = Mapa.tela(...Mapa.ponto(d.rival)), f = (t * .6) % 1; cx.strokeStyle = '#c4204f'; cx.globalAlpha = 1 - f; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, 6 + f * 24, 0, 7); cx.stroke(); cx.globalAlpha = 1; placa('rival', x, y - 1, 13); }
    if (d.foco) { const [x, y] = Mapa.tela(...Mapa.centro(d.foco)); for (let i = 0; i < 2; i++) { const f = (t * .7 + i * .5) % 1; cx.strokeStyle = '#fff'; cx.globalAlpha = (1 - f) * .95; cx.lineWidth = 4; cx.beginPath(); cx.arc(x, y, 10 + f * 46, 0, 7); cx.stroke(); } cx.globalAlpha = 1; }
  }
  const mexe = () => d.eu && !calmo.matches && (d.perigo || d.guerras.length || d.outras.length || d.rival || d.foco || d.lacos.some(l => l.t === 'comercio'));
  function passo(t) { pedido = 0; if (document.hidden) return; if (t - antes > 38) { antes = t; desenha(t); } if (mexe()) pedido = requestAnimationFrame(passo); }
  function acorda() { if (!pedido && !document.hidden) pedido = requestAnimationFrame(passo); }
  document.addEventListener('visibilitychange', acorda);
  Mapa.aoMover = () => { if (d.eu) { antes = performance.now(); desenha(antes); acorda(); } };
  return { mostra(n) { d = { ...VAZIO, ...n }; if (d.perigo) sorteia(d.perigo.sem); acorda(); if (!d.eu) desenha(0); }, foco(id) { d = { ...d, foco: id }; acorda(); } };
})();

// papel picado na tela inteira, para as vitórias
const Festa = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = document.createElement('canvas'), cx = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), CORES = ['#c4204f', '#f2c14e', '#1f6f93', '#6d9a3c', '#fff', '#8465b3', '#de8a3f'];
  c.className = 'festa'; c.width = innerWidth * k; c.height = innerHeight * k; document.body.append(c); const t0 = performance.now();
  const l = Array.from({ length: 150 }, (_, i) => ({ x: (i % 2 ? .02 : .98) * innerWidth, y: innerHeight * .62, vx: (i % 2 ? 1 : -1) * (120 + Math.random() * 620), vy: -(420 + Math.random() * 640), g: Math.random() * 6, w: (Math.random() - .5) * 13, a: 5 + Math.random() * 6, c: CORES[i % 7] })); let antes = t0;
  requestAnimationFrame(function passo(t) { const dt = Math.min(.04, (t - antes) / 1000); antes = t; cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); for (const p of l) { p.vy += 780 * dt; p.vx *= 1 - .9 * dt; p.vy *= 1 - .5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.w * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.g); cx.fillStyle = p.c; cx.fillRect(-p.a / 2, -p.a * .3 * Math.abs(Math.cos(p.g * 1.7)), p.a, p.a * .6 * Math.abs(Math.cos(p.g * 1.7)) + 1); cx.restore(); } if (t - t0 < 3600) requestAnimationFrame(passo); else c.remove(); });
};
