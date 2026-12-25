// Desenha o mapa-múndi em quadros guardados e cuida de arrastar, aproximar e tocar.
// Quem usa: Mapa.vai, Mapa.seleciona, Mapa.governa, Mapa.pinos, Mapa.folga, Mapa.aproxima e Mapa.aoTocar.
const Mapa = (() => {
  const { L, H } = MAPA, Q = 512, ZMAX = 5, SMAX = 16384 / L;
  const tela = document.getElementById('mapa'), cx = tela.getContext('2d'), mira = document.createElement('canvas').getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const lim = (n, a, b) => Math.max(a, Math.min(b, n)), mod = (a, n) => ((a % n) + n) % n;

  // ---------- cores: claro por dentro, forte na faixa da fronteira ----------
  const MAR = '#8ec7da', RIO = '#5fa9c6', LAGO = '#a5d5e4', FRONTEIRA = 'rgba(92,48,84,.8)', COSTA = 'rgba(34,88,116,.85)', TINTA = '#1b2b3f';
  const TERRA = [['#f8e6a6', '#dda92a'], ['#f6cbc8', '#d56a72'], ['#d2e4b0', '#78a441'], ['#dfd0ec', '#9276bd'], ['#f9d4a9', '#de8a3f'], ['#ecdec3', '#a5875a']];
  const SEU = ['#c4204f', '#7f0c31'], MIUDO = ['#eeeade', '#b9b2a0'];
  const AGUAS = [['Oceano Atlântico', -46, 28, 21, 0], ['Oceano Atlântico Sul', -13, -30, 19, 0], ['Oceano Pacífico', -146, 6, 23, 0], ['Oceano Pacífico Sul', -118, -36, 21, 0], ['Oceano Índico', 78, -24, 21, 0], ['Oceano Ártico', -3, 79.5, 15, 2.6], ['Mar do Caribe', -75.5, 14.8, 14, 3.6], ['Golfo do México', -90.5, 25, 14, 3.4], ['Mar Mediterrâneo', 18.2, 34.6, 14, 3.6], ['Mar do Norte', 3, 56.6, 13, 4.2], ['Mar da China Meridional', 114, 14, 14, 3.6], ['Mar Arábico', 64, 15, 15, 3.2], ['Golfo de Bengala', 88.5, 14, 14, 3.4], ['Mar do Japão', 134.6, 39.8, 13, 4], ['Mar de Coral', 154, -17, 14, 3.4], ['Baía de Hudson', -85, 59.6, 14, 3.4], ['Mar Negro', 34.4, 43.2, 13, 4.2], ['Mar Cáspio', 50.6, 41.4, 12, 4.6], ['Mar Vermelho', 38, 20.6, 12, 4.6], ['Golfo Pérsico', 51.3, 27.2, 12, 4.8]];
  const mil = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * Math.PI / 180)), Y0 = mil(84.2);
  const xDe = lon => (lon + 180) / 360 * L, yDe = lat => (Y0 - mil(lat)) * L / (2 * Math.PI);

  // ---------- leitura das linhas do mapa ----------
  const VALOR = new Uint8Array(128); [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c, i) => { VALOR[c.charCodeAt(0)] = i; });
  const le = s => { const o = []; let x = 0, y = 0, i = 0; const n = () => { let r = 0, d = 0, c; do { c = VALOR[s.charCodeAt(i++)]; r |= (c & 31) << d; d += 5; } while (c & 32); return r & 1 ? -(r >>> 1) : r >>> 1; }; while (i < s.length) { x += n(); y += n(); o.push(x, y); } return o; };
  const caixa = (listas, b = [1e9, 1e9, -1e9, -1e9]) => { for (const p of listas) for (let q = 0; q < p.length; q += 2) { if (p[q] < b[0]) b[0] = p[q]; if (p[q] > b[2]) b[2] = p[q]; if (p[q + 1] < b[1]) b[1] = p[q + 1]; if (p[q + 1] > b[3]) b[3] = p[q + 1]; } return b; };
  const linhas = t => t.split('.').map(s => { const p = le(s); return { p, b: caixa([p]) }; });
  const arcos = linhas(MAPA.arcos), lagos = linhas(MAPA.lagos), rios = linhas(MAPA.rios), n = k => k < 0 ? ~k : k;
  const formas = [...PAISES, ...TERRITORIOS, ...MIUDOS.map(forma => ({ forma, miudo: 1 }))].map((d, i) => ({ d, i, id: d.id, forma: d.forma })), porId = {};
  for (const a of arcos) a.usos = [];
  for (const f of formas) {
    if (f.id) porId[f.id] = f;
    for (const poli of f.forma) for (const anel of poli) for (const k of anel) { const u = arcos[n(k)].usos; if (!u.includes(f.i)) u.push(f.i); }
    f.b = caixa(f.forma.flat(2).map(k => arcos[n(k)].p));
    // o foco ignora ilhas distantes: França sem a Guiana, Estados Unidos sem o Havaí
    const polis = f.forma.map(poli => { const b = caixa(poli[0].map(k => arcos[n(k)].p)); return { b, a: (b[2] - b[0]) * (b[3] - b[1]) }; }), maior = Math.max(...polis.map(p => p.a));
    const g = polis.filter(p => p.a > maior * .14), m = polis.find(p => p.a === maior).b, mx = (m[0] + m[2]) / 2, my = (m[1] + m[3]) / 2, raio = Math.max(m[2] - m[0], m[3] - m[1]) * 1.6 + 500;
    f.foco = g.filter(p => Math.hypot((p.b[0] + p.b[2]) / 2 - mx, (p.b[1] + p.b[3]) / 2 - my) < raio).reduce((t, p) => [Math.min(t[0], p.b[0]), Math.min(t[1], p.b[1]), Math.max(t[2], p.b[2]), Math.max(t[3], p.b[3])], m.slice());
  }
  porId.USA.foco = [xDe(-125), yDe(49.5), xDe(-66.5), yDe(24.5)]; // sem o Alasca
  for (const f of formas) f.front = [...new Set(f.forma.flat(2).map(n))].filter(k => arcos[k].usos.length > 1);

  // ---------- traços em cada nível de aproximação, com menos pontos quando de longe ----------
  const niveis = [], nivel = z => niveis[z] || (niveis[z] = { k: 1024 * 2 ** z / L, W: 1024 * 2 ** z, formas: [], faixas: [] });
  const pontos = (z, a) => {
    a.z = a.z || []; if (a.z[z]) return a.z[z];
    const k = nivel(z).k, p = a.p, u = p.length - 2, o = [p[0] * k, p[1] * k]; let ax = o[0], ay = o[1];
    for (let q = 2; q < u; q += 2) { const x = p[q] * k, y = p[q + 1] * k; if (Math.abs(x - ax) + Math.abs(y - ay) >= .9) { o.push(x, y); ax = x; ay = y; } }
    o.push(p[u] * k, p[u + 1] * k); return a.z[z] = o;
  };
  const segue = (c, o) => { c.moveTo(o[0], o[1]); for (let q = 2; q < o.length; q += 2) c.lineTo(o[q], o[q + 1]); };
  const contorno = (z, f) => {
    const g = nivel(z); if (g.formas[f.i]) return g.formas[f.i]; const c = new Path2D();
    for (const poli of f.forma) for (const anel of poli) {
      let ini = true; const vai = (x, y) => { if (ini) c.moveTo(x, y); else c.lineTo(x, y); ini = false; };
      for (const k of anel) { const o = pontos(z, arcos[n(k)]); if (k < 0) for (let q = o.length - 2; q >= 0; q -= 2) vai(o[q], o[q + 1]); else for (let q = 0; q < o.length; q += 2) vai(o[q], o[q + 1]); }
      c.closePath();
    }
    return g.formas[f.i] = c;
  };
  const faixa = (z, f) => { const g = nivel(z); if (g.faixas[f.i]) return g.faixas[f.i]; const c = new Path2D(); for (const k of f.front) segue(c, pontos(z, arcos[k])); return g.faixas[f.i] = c; };

  // ---------- um quadro do mapa ----------
  let seu = null, relevo = null, ocupados = [], anexados = [], relacoes = null;
  const OCUPADO = ['#eda9bb', '#9c1540'], ANEXADO = ['#d43f69', '#8f1236'], FORA = ['#efece1', '#c3bda9'];
  // vermelho para quem não gosta de você, azul para quem gosta
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mistura = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const corRel = r => { const t = Math.min(1, Math.abs(r) / 80); return r < 0 ? [mistura('#f4efe0', '#d9566f', t), mistura('#c9bfa5', '#8f1236', t)] : [mistura('#f4efe0', '#4f9ec4', t), mistura('#c9bfa5', '#155a80', t)]; };
  const cores = f => {
    const id = f.d.dono || f.id; if (f.d.miudo || (!f.d.dono && f.d.cor == null)) return MIUDO;
    if (id === seu) return relacoes && relacoes[id] ? ['#1470a6', '#0b3a59'] : SEU; if (anexados.includes(id)) return ANEXADO; if (ocupados.includes(id)) return OCUPADO;
    return relacoes ? relacoes[id] == null ? FORA : corRel(relacoes[id]) : TERRA[porId[id].d.cor];
  };
  const riscos = (() => { const c = document.createElement('canvas'); c.width = c.height = 10; const g = c.getContext('2d'); g.strokeStyle = 'rgba(120,100,80,.55)'; g.lineWidth = 1.4; g.beginPath(); for (const d of [-10, 0, 10]) { g.moveTo(d, 10); g.lineTo(d + 10, 0); } g.stroke(); return c; })();
  function pinta(z, tx, ty) {
    const { k, W } = nivel(z), c = document.createElement('canvas'), x0 = tx * Q, y0 = ty * Q; c.width = c.height = Q;
    const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.fillStyle = MAR; g.fillRect(0, 0, Q, Q);
    const passos = [-W, 0, W], move = d => g.setTransform(1, 0, 0, 1, d - x0, -y0);
    const ve = (b, d, m) => b[0] * k + d < x0 + Q + m && b[2] * k + d > x0 - m && b[1] * k < y0 + Q + m && b[3] * k > y0 - m;
    // paralelos e meridianos, com o Equador e os trópicos tracejados
    move(0); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath();
    for (let o = -180; o < 180; o += 15) { const x = xDe(o) * k; g.moveTo(x, y0); g.lineTo(x, y0 + Q); }
    for (let a = -45; a <= 75; a += 15) if (a) { const y = yDe(a) * k; g.moveTo(x0, y); g.lineTo(x0 + Q, y); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.3; g.setLineDash([8, 8]); g.beginPath();
    for (const a of [0, 23.44, -23.44, 66.56]) { const y = yDe(a) * k; g.moveTo(x0, y); g.lineTo(x0 + Q, y); } g.stroke(); g.setLineDash([]);
    const costas = passos.map(d => { const p = new Path2D(); for (const a of arcos) if (a.usos.length === 1 && ve(a.b, d, 40)) segue(p, pontos(z, a)); return p; });
    const vistas = []; for (const d of passos) for (const f of formas) if (ve(f.b, d, 4)) vistas.push([f, d]);
    // água mais clara perto da praia
    for (const [w, o] of [[44, .1], [28, .14], [15, .2], [6, .3]]) { g.lineWidth = w * (.7 + z * .12); g.strokeStyle = `rgba(255,255,255,${o})`; passos.forEach((d, i) => { move(d); g.stroke(costas[i]); }); }
    for (const [f, d] of vistas) {
      const p = contorno(z, f), [claro, forte] = cores(f); move(d); g.fillStyle = claro; g.fill(p, 'evenodd');
      if (!f.d.miudo && f.d.cor == null && !f.d.dono) { g.fillStyle = g.createPattern(riscos, 'repeat'); g.fill(p, 'evenodd'); }
      if (f.front.length) { g.save(); g.clip(p, 'evenodd'); g.strokeStyle = forte; const q = faixa(z, f), l = 5 + z * 2.6; for (const [w, o] of [[2.6, .2], [1.5, .3], [.7, .35]]) { g.globalAlpha = o; g.lineWidth = l * w; g.stroke(q); } g.restore(); }
    }
    if (relevo) { const e = relevo.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.drawImage(relevo, x0 * e, y0 * e, Q * e, Q * e, 0, 0, Q, Q); g.globalCompositeOperation = 'source-over'; }
    if (z) { g.strokeStyle = RIO; g.lineWidth = .7 + z * .35; g.globalAlpha = .8; for (const d of passos) { move(d); g.beginPath(); for (const a of rios) if (ve(a.b, d, 4)) segue(g, pontos(z, a)); g.stroke(); } g.globalAlpha = 1; }
    for (const d of passos) { move(d); g.beginPath(); for (const a of lagos) if (ve(a.b, d, 4)) { segue(g, pontos(z, a)); g.closePath(); } g.fillStyle = LAGO; g.fill(); g.strokeStyle = COSTA; g.lineWidth = .7; g.stroke(); }
    g.strokeStyle = COSTA; g.lineWidth = .9 + z * .12; passos.forEach((d, i) => { move(d); g.stroke(costas[i]); });
    g.strokeStyle = FRONTEIRA; g.lineWidth = 1 + z * .22;
    for (const d of passos) { move(d); g.beginPath(); for (const a of arcos) if (a.usos.length > 1 && ve(a.b, d, 4)) segue(g, pontos(z, a)); g.stroke(); }
    return c;
  }

  // ---------- a vista ----------
  const v = { x: L / 2, y: H / 2, s: .04 }, guarda = new Map();
  let larg = 0, alt = 0, dpr = 1, pedido = 0, voo = null, solto = null, escolhido = null, pinos = [], folga = { e: 0, d: 0, c: 0, b: 0 }, borda = { c: 0, b: 0 }, antes = 0, api, letras = 0;
  const sMin = () => Math.max((alt / dpr - borda.c - borda.b) / H, larg / dpr / L);
  const prende = () => { v.s = lim(v.s, sMin(), SMAX); v.x = mod(v.x, L); const m = alt / dpr / 2 / v.s, a = m - borda.c / v.s, b = H - m + borda.b / v.s; v.y = a > b ? (a + b) / 2 : lim(v.y, a, b); };
  const pede = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
  const pega = (z, a, b) => { const c = z + '/' + a + '/' + b, t = guarda.get(c); if (t) { guarda.delete(c); guarda.set(c, t); } return t; };

  // o mundo inteiro, pequeno, fica sempre guardado: aparece por baixo enquanto os detalhes não chegam
  const fundo = () => { for (let b = 0; b < Math.ceil(H * nivel(0).k / Q); b++) for (let a = 0; a < 2; a++) { const c = '0/' + a + '/' + b; if (!guarda.has(c)) guarda.set(c, pinta(0, a, b)); } };
  function quadro(agora) {
    pedido = 0; fundo();
    // quando o painel encolhe, o limite do mapa acompanha aos poucos: a imagem desliza em vez de pular
    if (borda.c !== folga.c || borda.b !== folga.b) { const q = calmo.matches ? 1 : 1 - Math.exp(-Math.min(20, agora - antes) / 110); for (const k of ['c', 'b']) borda[k] = borda[k] - folga[k] > .5 ? borda[k] + (folga[k] - borda[k]) * q : folga[k]; prende(); pede(); }
    antes = agora;
    if (voo) {
      const t = lim((agora - voo.t0) / voo.ms, 0, 1), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      v.x = voo.x + voo.dx * e; v.y = voo.y + voo.dy * e; v.s = Math.exp(voo.ls + voo.dls * e) * (1 - voo.funda * Math.sin(Math.PI * e)); prende();
      if (t < 1) pede(); else voo = null;
    } else if (solto) {
      const dt = Math.min(40, agora - solto.t); solto.t = agora; v.x -= solto.vx * dt / v.s; v.y -= solto.vy * dt / v.s; const f = Math.exp(-dt / 260); solto.vx *= f; solto.vy *= f; prende();
      if (Math.hypot(solto.vx, solto.vy) < .02) solto = null; else pede();
    }
    const W = L * v.s * dpr, z = lim(Math.ceil(Math.log2(W / 1024) - .2), 0, ZMAX), T = Q * W / nivel(z).W, ox = larg / 2 - v.x * v.s * dpr, oy = alt / 2 - v.y * v.s * dpr;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = MAR; cx.fillRect(0, 0, larg, alt);
    const col = 2 ** (z + 1), a0 = Math.floor(-ox / T), a1 = Math.floor((larg - ox) / T), b0 = Math.max(0, Math.floor(-oy / T)), b1 = Math.min(Math.ceil(H * nivel(z).k / Q) - 1, Math.floor((alt - oy) / T)), falta = [];
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
      const m = mod(a, col), x = Math.round(ox + a * T), y = Math.round(oy + b * T), w = Math.round(ox + (a + 1) * T) - x, h = Math.round(oy + (b + 1) * T) - y; let t = pega(z, m, b);
      if (t) { cx.drawImage(t, x, y, w, h); continue; }
      falta.push([Math.hypot(x + w / 2 - larg / 2, y + h / 2 - alt / 2), z, m, b]);
      for (let q = z - 1; q >= 0; q--) { const d = z - q; if ((t = pega(q, m >> d, b >> d))) { const l = Q / 2 ** d; cx.drawImage(t, (m % 2 ** d) * l, (b % 2 ** d) * l, l, l, x, y, w, h); break; } }
    }
    realce(z, W, ox, oy); textos(); api.aoMover();
    if (falta.length) { falta.sort((p, q) => p[0] - q[0]); const t0 = performance.now(); for (const [, q, a, b] of falta) { const c = q + '/' + a + '/' + b; if (guarda.has(c)) continue; guarda.set(c, pinta(q, a, b)); if (performance.now() - t0 > 9) break; } pede(); }
    const teto = Math.max(36, (a1 - a0 + 1) * (b1 - b0 + 1) * 2 + 8); for (const c of guarda.keys()) { if (guarda.size <= teto) break; if (c[0] !== '0') guarda.delete(c); }
  }

  function realce(z, W, ox, oy) {
    const f = porId[escolhido]; if (!f) return; const e = W / nivel(z).W, p = contorno(z, f);
    for (const d of [-W, 0, W]) { if (f.b[2] * v.s * dpr + ox + d < 0 || f.b[0] * v.s * dpr + ox + d > larg) continue; cx.setTransform(e, 0, 0, e, ox + d, oy); cx.lineJoin = 'round'; if (escolhido !== seu) { cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fill(p, 'evenodd'); } cx.strokeStyle = '#fff'; cx.lineWidth = 5.5 * dpr / e; cx.stroke(p); cx.strokeStyle = TINTA; cx.lineWidth = 2 * dpr / e; cx.stroke(p); }
    cx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---------- nomes ----------
  const FN = '"Cabin Condensed","Arial Narrow",Arial,sans-serif', FA = '"Libre Caslon Text",Georgia,serif', temEsp = 'letterSpacing' in cx, medidas = {};
  const mede = (fonte, t) => { const c = letras + fonte + t; if (medidas[c]) return medidas[c]; cx.font = fonte.replace('@', 100); return medidas[c] = cx.measureText(t).width / 100; };
  const nomesPais = formas.filter(f => f.id).map(f => { const t = (f.d.curto || f.d.nome).toLocaleUpperCase('pt-BR'), q = t.split(' '); let duas = null; if (q.length > 1) { let m = 1e9; for (let i = 1; i < q.length; i++) { const a = q.slice(0, i).join(' '), b = q.slice(i).join(' '), d = Math.max(a.length, b.length); if (d < m) { m = d; duas = [a, b]; } } } return { f, uma: [t], duas }; }).sort((a, b) => a.f.d.min - b.f.d.min);
  const BAND = new Image(); BAND.src = 'img/bandeiras.webp'; BAND.onload = () => pede();
  let placas = [], pontinhos = []; // onde cada nome e cada capital ficaram na tela, para o toque
  function textos() {
    placas = []; pontinhos = [];
    const w = larg / dpr, h = alt / dpr, WW = L * v.s, zw = Math.log2(WW / 256), sx = x => w / 2 + (x - v.x) * v.s, sy = y => h / 2 + (y - v.y) * v.s, cheias = [];
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    const cabe = (x, y, l, a) => { const b = [x - l / 2, y - a / 2, x + l / 2, y + a / 2]; for (const c of cheias) if (b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) return false; cheias.push(b); return true; };
    const copias = (x, m, faz) => { for (let i = Math.ceil((-m - x) / WW); x + i * WW < w + m; i++) faz(x + i * WW); };
    const escreve = (ls, x, y, t, fonte, cor, halo, esp) => { cx.font = fonte.replace('@', t); if (temEsp) cx.letterSpacing = esp + 'px'; ls.forEach((l, i) => { const yy = y + (i - (ls.length - 1) / 2) * t * 1.02; if (halo) { cx.strokeStyle = halo; cx.lineWidth = Math.max(2.5, t * .24); cx.strokeText(l, x + esp / 2, yy); } cx.fillStyle = cor; cx.fillText(l, x + esp / 2, yy); }); if (temEsp) cx.letterSpacing = '0px'; };
    // bandeiras espetadas nos países que dá para governar
    for (const id of pinos) { const f = porId[id]; copias(sx(f.d.rot[0]), 30, x => { const y = sy(f.d.rot[1]) - 6; if (y < -10 || y > h + 40) return; cheias.push([x - 19, y - 34, x + 19, y + 2]); pino(f.d, x, y, id === escolhido); }); }
    const fila = nomesPais.slice().sort((a, b) => (b.f.id === escolhido) - (a.f.id === escolhido) || (b.f.id === seu) - (a.f.id === seu) || pinos.includes(b.f.id) - pinos.includes(a.f.id));
    for (const { f, uma, duas } of fila) {
      const d = f.d, forca = f.id === escolhido || pinos.includes(f.id); if (zw < d.min - .4 && !forca) continue;
      const vao = (f.foco[2] - f.foco[0]) * v.s, y = sy(d.rot[1]) + (pinos.includes(f.id) ? 8 : 0); if (y < -20 || y > h + 20) continue;
      const t = lim(10.5 + (zw - d.min) * 2.1 + (d.min < 2.5 ? 1.5 : 0), 11.5, d.min < 2.5 ? 26 : 19), fonte = '700 @px ' + FN, esp = temEsp ? Math.min(3, t * .07) : 0;
      let ls = uma, l = mede(fonte, uma[0]) * t + uma[0].length * esp; if (duas && l > vao * .85) { ls = duas; l = Math.max(...duas.map(q => mede(fonte, q) * t + q.length * esp)); }
      if (l > vao * 1.7 && zw < d.min + 1 && !forca) continue; // de longe, só entra o nome que cabe no país
      const meu = (d.dono || f.id) === seu || ocupados.includes(d.dono || f.id);
      const a = ls.length * t * 1.05 + 3; let yy = y; if (zw >= 4.4 && d.capP) { const cy = sy(d.capP[1]); if (Math.abs(d.capP[0] - d.rot[0]) * v.s < l / 2 + 6 && Math.abs(cy - y) < a / 2 + 6) yy = cy + (cy > y ? -1 : 1) * (a / 2 + 7); }
      copias(sx(d.rot[0]), 80, x => { if (cabe(x, yy, l + 6, a)) { escreve(ls, x, yy, t, fonte, meu ? '#fff' : TINTA, meu ? 'rgba(127,12,49,.75)' : 'rgba(255,255,255,.72)', esp); placas.push([x - l / 2 - 3, yy - a / 2 - 1, x + l / 2 + 3, yy + a / 2 + 1, f.id]); } });
    }
    if (zw >= 4.4) for (const p of PAISES) { const y = sy(p.capP[1]); if (y < 0 || y > h) continue; const nome = p.cap.split(' (')[0], t = 12.5, fonte = '600 @px ' + FN, l = mede(fonte, nome) * t; copias(sx(p.capP[0]), 60, x => { pontinhos.push([x, y, p.id]); cx.beginPath(); cx.arc(x, y, 3.2, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 1.8; cx.strokeStyle = TINTA; cx.stroke(); for (const s of [1, -1]) { const m = x + s * (8 + l / 2); if (cabe(m, y, l + 4, 14)) { escreve([nome], m, y, t, fonte, TINTA, 'rgba(255,255,255,.8)', 0); placas.push([m - l / 2 - 6, y - 8, m + l / 2 + 6, y + 8, p.id]); break; } } }); }
    for (const [nome, lon, lat, t0, min] of AGUAS) { if (zw < min) continue; const y = sy(yDe(lat)), t = Math.min(t0 + Math.max(0, zw - 3) * 2, 34) * (w < 500 ? .8 : 1), fonte = 'italic 400 @px ' + FA, esp = temEsp ? t * .12 : 0, l = mede(fonte, nome) * t + nome.length * esp; copias(sx(xDe(lon)), 160, x => { if (cabe(x, y, l + 10, t * 1.3)) escreve([nome], x, y, t, fonte, 'rgba(24,84,116,.78)', null, esp); }); }
  }
  function pino(d, x, y, ativo) {
    const l = ativo ? 40 : 32, a = l * .75, yb = y - a - 7;
    cx.shadowColor = 'rgba(20,40,60,.4)'; cx.shadowBlur = 5; cx.shadowOffsetY = 2; cx.fillStyle = ativo ? SEU[0] : '#fff'; cx.beginPath(); cx.roundRect(x - l / 2 - 2.5, yb - 2.5, l + 5, a + 5, 4); cx.moveTo(x - 6, yb + a + 2); cx.lineTo(x, y); cx.lineTo(x + 6, yb + a + 2); cx.fill(); cx.shadowColor = 'transparent';
    if (BAND.complete && BAND.naturalWidth) { const bl = BAND.naturalWidth / 16, ba = bl * .75; cx.save(); cx.beginPath(); cx.roundRect(x - l / 2, yb, l, a, 2); cx.clip(); cx.imageSmoothingQuality = 'high'; cx.drawImage(BAND, d.band % 16 * bl, Math.floor(d.band / 16) * ba, bl, ba, x - l / 2, yb, l, a); cx.restore(); }
  }

  // ---------- toque ----------
  const noPonto = (x, y) => { const u = v.x + (x - larg / dpr / 2) / v.s, w = v.y + (y - alt / dpr / 2) / v.s, z = 4, k = nivel(z).k; for (const d of [-L, 0, L]) for (const f of formas) if (!f.d.miudo && u + d >= f.b[0] && u + d <= f.b[2] && w >= f.b[1] && w <= f.b[3] && mira.isPointInPath(contorno(z, f), (u + d) * k, w * k, 'evenodd')) return f; return null; };
  function acha(x, y) {
    const w = larg / dpr, WW = L * v.s;
    for (const id of pinos) { const d = porId[id].d, px = mod(w / 2 + (d.rot[0] - v.x) * v.s + 30, WW) - 30, py = alt / dpr / 2 + (d.rot[1] - v.y) * v.s - 6; if (Math.abs(x - px) < 21 && y > py - 38 && y < py + 3) return id; }
    // vale a terra sob o dedo; o ponto da capital ganha dela, e o nome só decide quando está sobre o mar
    const capital = pontinhos.map(p => [Math.hypot(x - p[0], y - p[1]), p[2]]).filter(p => p[0] < 7).sort((a, b) => a[0] - b[0])[0]; if (capital) return capital[1];
    const f = noPonto(x, y); if (!f) for (const p of placas) if (x >= p[0] && x <= p[2] && y >= p[1] && y <= p[3]) return p[4];
    const tam = q => Math.max(q.foco[2] - q.foco[0], q.foco[3] - q.foco[1]) * v.s; if (f && tam(f) < 40) return f.id;
    // perto de um país pequenino, o dedo quer o pequenino
    let melhor = null, dist = 17; for (const q of formas) { if (q.d.miudo || q === f || tam(q) > 26) continue; const px = mod(w / 2 + ((q.foco[0] + q.foco[2]) / 2 - v.x) * v.s, WW), py = alt / dpr / 2 + ((q.foco[1] + q.foco[3]) / 2 - v.y) * v.s, d = Math.hypot(px - x, py - y); if (d < dist && zVisivel(q)) { dist = d; melhor = q; } }
    if (melhor && (!f || dist < 11)) return melhor.id; if (f) return f.id;
    for (const r of [7, 14]) for (let a = 0; a < 8; a++) { const q = noPonto(x + r * Math.cos(a * Math.PI / 4), y + r * Math.sin(a * Math.PI / 4)); if (q) return q.id; }
    return null;
  }
  const zVisivel = q => Math.log2(L * v.s / 256) >= q.d.min - .4;
  const aproximaEm = (x, y, f) => { const w = larg / dpr / 2, h = alt / dpr / 2, u = v.x + (x - w) / v.s, q = v.y + (y - h) / v.s; v.s = lim(v.s * f, sMin(), SMAX); v.x = u - (x - w) / v.s; v.y = q - (y - h) / v.s; prende(); pede(); };
  const lugar = e => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; // offsetX erra quando a tela tem ampliação
  const dedos = new Map(); let toque = null, rastro = [];
  tela.addEventListener('pointerdown', e => { if (e.button) return; const [x, y] = lugar(e); try { tela.setPointerCapture(e.pointerId); } catch {} dedos.set(e.pointerId, { x, y }); voo = solto = null; rastro = [[e.timeStamp, x, y]]; toque = dedos.size === 1 ? { x, y, longe: 0 } : null; });
  tela.addEventListener('pointermove', e => {
    const p = dedos.get(e.pointerId), [x, y] = lugar(e); if (!p) { if (e.pointerType === 'mouse') tela.style.cursor = acha(x, y) ? 'pointer' : 'grab'; return; }
    if (dedos.size === 1) { if (toque) toque.longe = Math.max(toque.longe, Math.hypot(x - toque.x, y - toque.y)); if (!toque || toque.longe > 5) { v.x -= (x - p.x) / v.s; v.y -= (y - p.y) / v.s; tela.style.cursor = 'grabbing'; } rastro.push([e.timeStamp, x, y]); if (rastro.length > 6) rastro.shift(); p.x = x; p.y = y; }
    else if (dedos.size === 2) { const q = [...dedos.values()].find(o => o !== p), d0 = Math.hypot(p.x - q.x, p.y - q.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; p.x = x; p.y = y; const nx = (x + q.x) / 2, ny = (y + q.y) / 2; if (d0 > 10) aproximaEm(mx, my, Math.hypot(x - q.x, y - q.y) / d0); v.x -= (nx - mx) / v.s; v.y -= (ny - my) / v.s; }
    prende(); pede();
  });
  const solta = e => {
    if (!dedos.delete(e.pointerId)) return; tela.style.cursor = 'grab';
    if (toque && toque.longe <= 7 && e.type === 'pointerup') { toque = null; api.aoTocar(acha(...lugar(e))); return; }
    if (!dedos.size && rastro.length > 1 && !calmo.matches) { const a = rastro[0], b = rastro[rastro.length - 1], dt = b[0] - a[0]; if (dt > 8 && e.timeStamp - b[0] < 60) { const vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt; if (Math.hypot(vx, vy) > .15) { solto = { vx, vy, t: performance.now() }; pede(); } } }
    toque = null; rastro = [];
  };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  tela.addEventListener('wheel', e => { e.preventDefault(); voo = solto = null; aproximaEm(...lugar(e), Math.exp(-e.deltaY * (e.deltaMode ? 24 : 1) * (e.ctrlKey ? .01 : .0017))); }, { passive: false });
  tela.addEventListener('keydown', e => { const p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (p) { v.x += p[0] * 90 / v.s; v.y += p[1] * 90 / v.s; prende(); pede(); } else if (e.key === '+' || e.key === '=') api.aproxima(1.6); else if (e.key === '-') api.aproxima(1 / 1.6); else if (e.key === 'Enter') api.aoTocar(acha(larg / dpr / 2, alt / dpr / 2)); else return; e.preventDefault(); });

  function voa(x, y, s, ms = 900) {
    s = lim(s, sMin(), SMAX); solto = null; const dx = mod(x - v.x + L / 2, L) - L / 2, dy = y - v.y;
    if (calmo.matches || !ms) { v.x = x; v.y = y; v.s = s; voo = null; prende(); pede(); return; }
    voo = { x: v.x, y: v.y, dx, dy, ls: Math.log(v.s), dls: Math.log(s / v.s), funda: lim(Math.hypot(dx, dy) * Math.min(v.s, s) / (larg / dpr) * .16 - .04, 0, .5), t0: performance.now(), ms }; pede();
  }
  const meio = () => [folga.e + (larg / dpr - folga.e - folga.d) / 2, folga.c + (alt / dpr - folga.c - folga.b) / 2];
  new ResizeObserver(() => { const r = tela.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); larg = tela.width = Math.round(r.width * dpr); alt = tela.height = Math.round(r.height * dpr); prende(); pede(); }).observe(tela);
  const im = new Image(); im.onload = () => { relevo = im; guarda.clear(); pede(); }; im.src = 'img/relevo.webp';
  if (document.fonts) Promise.all(['700 20px "Cabin Condensed"', '600 20px "Cabin Condensed"', 'italic 400 20px "Libre Caslon Text"'].map(f => document.fonts.load(f, 'Ação'))).then(() => { letras++; pede(); }, () => {});

  return api = {
    aoTocar() {}, aoMover() {}, corRel,
    // o que muda de cor durante a partida: países ocupados, países anexados (quase da sua cor) e, se ligado, a relação de cada um com você
    pinta({ ocup = ocupados, anex = anexados, rel = relacoes }) { if (JSON.stringify([ocup, anex, rel]) === JSON.stringify([ocupados, anexados, relacoes])) return; ocupados = ocup.slice(); anexados = anex.slice(); relacoes = rel; guarda.clear(); pede(); },
    // posição na tela de um ponto do mapa, na cópia do mundo mais perto do meio
    tela: (x, y) => [larg / dpr / 2 + (mod(x - v.x + L / 2, L) - L / 2) * v.s, alt / dpr / 2 + (y - v.y) * v.s],
    latitude: y => (Math.atan(Math.exp((Y0 - y * 2 * Math.PI / L) / 1.25)) - Math.PI / 4) / .4,
    ponto: id => porId[id].d.capP || porId[id].d.rot, centro: id => porId[id].d.rot,
    // os contornos em pontos de uma esfera, para o globo da abertura
    globo() {
      const k = nivel(1).k, esfera = o => { const r = new Float32Array(o.length / 2 * 3); for (let q = 0, i = 0; q < o.length; q += 2) { const lon = (o[q] / k / L * 360 - 180) * Math.PI / 180, lat = (Math.atan(Math.exp((Y0 - o[q + 1] / k * 2 * Math.PI / L) / 1.25)) - Math.PI / 4) / .4; r[i++] = Math.cos(lat) * Math.sin(lon); r[i++] = Math.sin(lat); r[i++] = Math.cos(lat) * Math.cos(lon); } return r; };
      return formas.map(f => ({ id: f.id, cor: cores(f), aneis: f.forma.map(poli => { const o = []; for (const q of poli[0]) { const p = pontos(1, arcos[n(q)]); if (q < 0) for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); else o.push(...p); } return esfera(o); }).filter(a => a.length > 8) }));
    },
    vai(id, { ms, perto = 1 } = {}) { const f = porId[id], b = f.foco, w = larg / dpr - folga.e - folga.d, h = alt / dpr - folga.c - folga.b, s = lim(Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])) * .6 * perto, sMin(), .24), [mx, my] = meio(); voa((b[0] + b[2]) / 2 - (mx - larg / dpr / 2) / s, (b[1] + b[3]) / 2 - (my - alt / dpr / 2) / s, s, ms); },
    // traz o país para a parte livre da tela, sem mudar a aproximação
    mostra(id) { const d = porId[id].d, w = larg / dpr, h = alt / dpr, [mx, my] = meio(), x = w / 2 + (mod(d.rot[0] - v.x + L / 2, L) - L / 2) * v.s, y = h / 2 + (d.rot[1] - v.y) * v.s; if (x < folga.e + 40 || x > w - folga.d - 40 || y < folga.c + 40 || y > h - folga.b - 40) voa(v.x + (x - mx) / v.s, v.y + (y - my) / v.s, v.s, 500); },
    seleciona(id) { escolhido = id; pede(); },
    governa(id) { seu = id; guarda.clear(); pede(); },
    pinos(ids) { pinos = ids; pede(); },
    folga(f) { folga = { ...folga, ...f }; for (const k of ['c', 'b']) borda[k] = Math.max(borda[k], folga[k]); prende(); pede(); },
    aproxima(f) { const [x, y] = meio(), w = larg / dpr / 2, h = alt / dpr / 2, s = lim(v.s * f, sMin(), SMAX), u = v.x + (x - w) / v.s, q = v.y + (y - h) / v.s; voa(u - (x - w) / s, q - (y - h) / s, s, 260); },
    vista(lon, lat, s) { voa(xDe(lon), yDe(lat), s, 0); },
    estado: () => ({ ...v, larg, alt, dpr, quadros: guarda.size })
  };
})();
