// O esqueleto das telas: nomes e números por extenso, o alto da tela, o painel, o palco (tela cheia), as caixas e os botões.
// Cada tela registra o que faz com Tela.em('nome', função). Um botão com data-g="nome:a:b" chama essa função com (a, b).
const Tela = (() => {
  const $ = s => document.querySelector(s), painel = $('#painel'), palco = $('#palco'), topo = $('#alto'), caixa = $('#caixa'), calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const PAIS = {}, TUDO = {}, CHAVE = 'chefe-de-estado', JOGAVEIS = ['BRA', 'ARG', 'MEX', 'USA', 'CAN', 'PRT', 'ESP', 'FRA', 'GBR', 'DEU', 'ITA', 'RUS', 'CHN', 'IND', 'JPN', 'KOR', 'ZAF'];
  for (const p of PAISES) PAIS[p.id] = TUDO[p.id] = p; for (const t of TERRITORIOS) TUDO[t.id] = t;

  // ---------- o que fica guardado ----------
  const limpa = d => { if (!d || typeof d !== 'object') d = {}; if (d.jogo && (d.jogo.v !== Regras.VERSAO || !JOGAVEIS.includes(d.jogo.pais))) delete d.jogo; if (d.jogo) try { Regras.atualiza(d.jogo); } catch (x) { console.error(x); delete d.jogo; } return d; };
  let dados; try { dados = JSON.parse(localStorage.getItem(CHAVE)); } catch {} dados = limpa(dados); if (dados.eu) Rostos.meu = Rostos.limpa(dados.eu);
  let jogo = dados.jogo || null, meu = jogo ? PAIS[jogo.pais] : null, verRel = false;
  const grava = () => { dados.quando = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch {} Nuvem.guarda(dados); };

  // ---------- palavras e números ----------
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`), curto = p => p.curto || p.nome, plural = p => p.art === 'os' || p.art === 'as';
  const O = p => (p.art ? p.art + ' ' : '') + p.nome, junta = (t, p) => t[p.art] + ' ' + p.nome;
  const DE = { o: 'do', a: 'da', os: 'dos', as: 'das', '': 'de' }, EM = { o: 'no', a: 'na', os: 'nos', as: 'nas', '': 'em' }, A = { o: 'ao', a: 'à', os: 'aos', as: 'às', '': 'a' }, POR = { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas', '': 'por' };
  const com = (f, p) => f === 'o' ? O(p) : junta({ do: DE, no: EM, ao: A, pelo: POR }[f], p), frase = t => t.replace(/(^|[.!?] )([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase());
  const texto = (t, q = {}) => frase(t.replace(/\{(\w+):(\w)\}/g, (_, f, l) => { const p = l === 'M' ? meu : PAIS[q[l]]; return p ? com(f, p) : ''; }));
  const num = (v, c = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: c }), MESES = 'Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
  const data = m => MESES[m % 12] + ' de ' + (2027 + Math.floor(m / 12)), vezes = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
  const dolar = b => { for (const [t, um, varios] of [[1000, 'trilhão', 'trilhões'], [1, 'bilhão', 'bilhões'], [.001, 'milhão', 'milhões']]) if (b >= t) { const v = b / t; return 'US$ ' + num(v, v < 10 ? 2 : v < 100 ? 1 : 0) + ' ' + (v < 2 ? um : varios); } return 'US$ 0'; };
  const gente = n => { for (const [t, um, varios] of [[1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões']]) if (n >= t) { const v = n / t; return num(v, t === 1e9 ? 2 : v < 10 ? 1 : 0) + ' ' + (v < 2 ? um : varios); } return n >= 1000 ? num(n / 1000, n < 1e4 ? 1 : 0) + ' mil' : n ? num(n) : 'Nenhuma'; };
  const bi = v => v / 100 * meu.pib * (jogo ? jogo.pib : 1); // de % da economia para bilhões de dólares
  const dinheiro = v => { const b = bi(v); return (b < -.0005 ? '−' : '') + dolar(Math.abs(b)); };
  const trocado = v => { const a = Math.abs(bi(v)), [t, n] = a >= 1000 ? ['tri', a / 1000] : a >= 1 ? ['bi', a] : ['mi', a * 1000]; return a < .0005 ? '0' : num(n, n < 10 ? 1 : 0) + ' ' + t; };
  const band = p => `<i class="band" style="--c:${p.band % 16};--l:${Math.floor(p.band / 16)}" aria-hidden="true"></i>`;

  // ---------- medidores ----------
  const MED = {
    caixa: ['Caixa', 'O dinheiro do governo. Abaixo de zero vira dívida, com juros. Se a dívida passar de um quarto da economia, ninguém mais empresta e o governo acaba. Durante uma guerra, os credores esperam.'],
    eco: ['Economia', 'Quanto o país cresce por ano. Move os impostos e o humor do povo.'], aprov: ['Aprovação', 'O apoio do povo, de 0 a 100. Três meses seguidos abaixo de 10 derrubam o governo, menos em tempo de guerra. É o que mais pesa na votação.'],
    forca: ['Forças', 'O poder militar, de 1 a 100, comparado com o dos outros países. Pesa nas guerras, nos ultimatos e nas alianças.'],
    prest: ['Prestígio', 'Quanto os outros países ouvem você, de 0 a 100. Ajuda em acordos, na ONU e para mediar guerras.'], tensao: ['Tensão', 'A tensão do mundo inteiro, de 0 a 100. Em 100 começa a guerra mundial. A partida continua, mas nada fica igual.']
  };
  const MEDS = Object.keys(MED), REC = ['energia', 'comida', 'industria', 'tecnologia'], RNOME = ['Energia', 'Comida', 'Indústria', 'Tecnologia'], perigo = () => jogo && CENARIOS[jogo.cen].perigo;
  const nomeDe = k => k === 'perigo' ? perigo().nome : MED[k] ? MED[k][0] : /^r\d$/.test(k) ? RNOME[+k[1]] : k === 'frente' ? 'Linha de frente' : k === 'apoio' ? Regime.tipo(jogo).sustenta || 'Apoio' : k === 'cofre' ? 'Cofre secreto' : k === 'votos' ? 'Apoio comprado' : 'Relação', eDinheiro = k => k === 'caixa' || k === 'cofre';
  const paisDe = (k, q) => k[3] === ':' ? k.slice(4) : q[k[3]], iconeDe = (k, q = {}) => k === 'perigo' ? Icone('perigo-' + jogo.cen) : MED[k] ? Icone(k) : /^r\d$/.test(k) ? Icone(REC[+k[1]]) : k === 'frente' ? Icone('guerra') : k === 'apoio' ? Icone(Regime.tipo(jogo).icone) : k === 'cofre' ? Icone('mala') : k === 'votos' ? Icone('voto') : PAIS[paisDe(k, q)] ? band(PAIS[paisDe(k, q)]) : Icone('relacao');
  const bom = (k, v) => (k === 'tensao' || k === 'perigo') ? v < 0 : v > 0, valor = (k, v) => k === 'caixa' ? dinheiro(v) : k === 'eco' ? num(v, 1) + '%' : num(v), breve = (k, v) => k === 'caixa' ? (v < -.0005 ? '−' : '') + trocado(v) : valor(k, v);
  const sinal = (k, v) => (v > 0 ? '+' : '−') + (eDinheiro(k) ? 'US$ ' + trocado(v) : num(Math.abs(v), k === 'eco' || Math.abs(v) < .95 ? 1 : 0));
  const triang = v => `<svg class="seta" viewBox="0 0 10 8" aria-hidden="true"><path d="${v > 0 ? 'M5 0 10 8H0Z' : 'M5 8 0 0H10Z'}"/></svg>`;
  // antes de decidir, só o dinheiro é exato; o resto mostra a direção e a força (de uma a três setas)
  const setas = (k, v) => { const f = k === 'eco' ? [.3, .7] : k.startsWith('rel') ? [8, 18] : /^r\d/.test(k) ? [5, 10] : [3, 7], a = Math.abs(v), n = a < f[0] ? 1 : a < f[1] ? 2 : 3; return triang(v).repeat(n) + `<span class="fora">${v > 0 ? 'sobe' : 'desce'} ${['pouco', '', 'muito'][n - 1]}</span>`; };
  const chip = (k, v, exato, q) => `<li class="${bom(k, v) ? 'bom' : 'ruim'}">${iconeDe(k, q)}<span>${k === 'caixa' ? sinal(k, v) : k === 'cofre' ? 'Cofre secreto ' + sinal(k, v) : k.startsWith('rel') && PAIS[paisDe(k, q)] ? 'Relação' : nomeDe(k)}</span>${eDinheiro(k) ? '' : exato ? `<b>${sinal(k, v)}</b>` : setas(k, v)}</li>`;
  const previa = (ef, q = {}, depois) => `<ul class="chips">${Object.entries(ef || {}).filter(([, v]) => Math.abs(v) >= .005).map(([k, v]) => chip(k, v, false, q)).join('')}${depois ? `<li>${Icone('relogio')}<span>Pode ter volta depois</span></li>` : ''}</ul>`;
  const efeitos = (feito, q = {}) => { const m = new Map(); for (const [k, v] of feito) m.set(k, (m.get(k) || 0) + v); const l = [...m].filter(([k, v]) => Math.abs(v) >= (eDinheiro(k) ? .002 : .05)); return l.length ? `<ul class="chips">${l.map(([k, v]) => chip(k, v, true, q)).join('')}</ul>` : ''; };
  const motivos = (k, l) => `<ul class="motivos">${l.filter(x => Math.abs(x[1]) >= (k === 'caixa' ? .002 : .05)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([p, v]) => `<li><span>${p}</span><b class="${bom(k, v) ? 'bom' : 'ruim'}">${sinal(k, v)}</b></li>`).join('') || '<li><span>Quase nada mudou.</span></li>'}</ul>`;
  const cena = (id, q = {}, titulo) => Cenas.de(id, { M: q.M || meu.id, A: q.A, B: q.B }, titulo);
  const governoDe = j => { const t = Regime.reg(j); return j.nome ? Regime.TIPOS[t].lider + ' ' + esc(j.nome) : { ditadura: 'Seu regime', monarquia: 'Seu reino', imperio: 'Seu império' }[t] || 'Seu governo'; }, governo = () => jogo ? governoDe(jogo) : 'Seu governo';

  // ---------- um gráfico de linha pequeno: a linha estica com a tela e o texto fica fora dela ----------
  function grafico(k, titulo) {
    const i = ['eco', 'aprov', 'caixa', 'forca', 'prest', 'tensao', 'perigo'].indexOf(k), v = jogo.hist.map(h => h[i] ?? 0); if (v.length < 2) return ''; let a = Math.min(...v), b = Math.max(...v);
    if (k !== 'eco' && k !== 'caixa') { a = 0; b = 100; } else { const m = Math.max((b - a) * .15, k === 'eco' ? .5 : .4); a -= m; b += m; } const x = n => n / (v.length - 1) * 100, y = n => 40 - (n - a) / (b - a) * 40, d = v.map((n, j) => (j ? 'L' : 'M') + x(j).toFixed(2) + ' ' + y(n).toFixed(2)).join('');
    const guias = (k === 'eco' || k === 'caixa' ? [0] : k === 'aprov' ? [50] : k === 'perigo' ? [100] : []).filter(n => n > a && n <= b);
    return `<figure class="grafico" data-graf="${k}" data-v="${v.join(' ')}"><figcaption><span>${titulo || nomeDe(k)}</span><b>${valor(k, v[v.length - 1])}</b></figcaption><div><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${guias.map(n => `<path class="guia" d="M0 ${y(n).toFixed(2)}H100"/>`).join('')}<path class="area" d="${d}L100 40L0 40Z"/><path class="linha" d="${d}"/></svg><i class="ponto" style="left:100%;top:${(y(v[v.length - 1]) / .4).toFixed(1)}%"></i></div><p><span>${data(0)}</span><span>${data(v.length - 1)}</span></p></figure>`;
  }
  const noGrafico = ev => { const f = ev.target.closest?.('.grafico'); if (!f) return; const v = f.dataset.v.split(' ').map(Number), cx = f.querySelector('div'), r = cx.getBoundingClientRect(), i = ev.type === 'pointerleave' ? v.length - 1 : Math.round(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * (v.length - 1)), k = f.dataset.graf; let a = Math.min(...v), b = Math.max(...v); if (k !== 'eco' && k !== 'caixa') { a = 0; b = 100; } else { const m = Math.max((b - a) * .15, k === 'eco' ? .5 : .4); a -= m; b += m; } const p = f.querySelector('.ponto'); p.style.left = i / (v.length - 1) * 100 + '%'; p.style.top = 100 - (v[i] - a) / (b - a) * 100 + '%'; f.classList.toggle('lendo', ev.type !== 'pointerleave'); f.querySelector('figcaption b').textContent = (ev.type === 'pointerleave' ? '' : data(i) + ': ') + valor(k, v[i]); };
  document.addEventListener('pointermove', noGrafico); document.addEventListener('pointerdown', noGrafico); document.addEventListener('pointerleave', noGrafico, true);

  // ---------- o alto da tela ----------
  let visto = null; const humor = a => a < 22 ? -2 : a < 40 ? -1 : a < 56 ? 0 : a < 70 ? 1 : 2;
  const alerta = k => (k === 'aprov' && jogo.aprov < 20) || (k === 'caixa' && jogo.caixa < -15) || (k === 'tensao' && jogo.tensao > 75) || (k === 'perigo' && jogo.perigo > 70);
  function alto() {
    topo.hidden = !jogo; if (!jogo) { visto = null; topo.innerHTML = ''; return; } const p = perigo();
    if (!visto) topo.innerHTML = `<button type="button" class="eu" data-g="pais:${meu.id}"><span class="retrato"></span><span class="quem"><b>${band(meu)}<span>${curto(meu)}</span></b><small></small></span></button><div class="ferramentas"><button type="button" data-g="busca" aria-label="Procurar país">${Icone('lupa')}</button><button type="button" data-g="menu" aria-label="Menu">${Icone('menu')}</button></div>
      <div class="medidores">${MEDS.map(k => `<button type="button" data-g="medidor:${k}" data-k="${k}">${Icone(k)}<span><b></b><small>${MED[k][0]}</small></span></button>`).join('')}</div>${p ? `<button type="button" class="perigo" data-g="medidor:perigo" data-k="perigo">${Icone('perigo-' + jogo.cen)}<span>${p.nome}</span><i><u></u></i><b></b></button>` : ''}`;
    const h = humor(jogo.aprov); if (!visto || visto.humor !== h) topo.querySelector('.retrato').innerHTML = Rostos.meuSvg(h);
    topo.querySelector('.quem small').textContent = jogo.fim ? (jogo.fim === 'mandato' ? 'Fim do mandato' : jogo.fim === 'conquista' ? 'Fim da partida' : 'Fim do governo') : `${data(jogo.mes)}`; topo.querySelector('.eu').title = `Mês ${jogo.mes - jogo.inicio + 1} de ${jogo.ate - jogo.inicio}`;
    for (const b of topo.querySelectorAll('[data-k]')) {
      const k = b.dataset.k, v = jogo[k], de = visto ? visto[k] : v, el = b.querySelector('b'), d = v - de; b.classList.toggle('alerta', alerta(k)); b.setAttribute('aria-label', `${nomeDe(k)}: ${valor(k, v)}`);
      if (k === 'perigo') b.querySelector('u').style.width = v + '%';
      if (Math.abs(d) >= (k === 'caixa' ? .01 : k === 'eco' ? .05 : .5)) { conta(el, de, v, x => breve(k, x)); const i = document.createElement('i'); i.className = 'flutua ' + (bom(k, d) ? 'bom' : 'ruim'); i.textContent = k === 'caixa' ? (d > 0 ? '+' : '−') + trocado(d) : sinal(k, d); b.append(i); setTimeout(() => i.remove(), 1900); } else el.textContent = breve(k, v);
    }
    visto = { humor: h, perigo: jogo.perigo, ...Object.fromEntries(MEDS.map(k => [k, jogo[k]])) };
  }
  function conta(el, de, ate, f, ms = 700) { const n = el._n = (el._n || 0) + 1; if (calmo.matches || document.hidden) { el.textContent = f(ate); return; } const t0 = performance.now(), passo = t => { if (el._n !== n) return; const x = Math.min(1, (t - t0) / ms), q = 1 - (1 - x) ** 3; el.textContent = f(de + (ate - de) * q); if (x < 1) requestAnimationFrame(passo); }; el.textContent = f(de); requestAnimationFrame(passo); }

  // ---------- painel, palco, caixas e avisos ----------
  // o foco só vai para o título depois do primeiro toque: antes disso o navegador não deixa
  function foca(el) { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; el?.querySelector('h1[tabindex],h2[tabindex]')?.focus({ preventScroll: true }); }
  function mostra(html, { classe = '', rola = 0, foco = true } = {}) { painel.className = classe; painel.innerHTML = html; painel.hidden = !html; painel.scrollTop = rola; mede(); if (foco) foca(painel); }
  function noPalco(html, classe = '') { palco.className = classe; palco.innerHTML = html; palco.hidden = !html; palco.scrollTop = 0; document.body.classList.toggle('no-palco', !!html); if (html) foca(palco); mede(); }
  function abre(html, classe = '') { caixa.className = classe; caixa.innerHTML = `<div class="dentro">${html}</div><button type="button" class="fecha" data-g="fecha" data-som="fecha" aria-label="Fechar">${Icone('fecha')}</button>`; if (!caixa.open) caixa.showModal(); foca(caixa); }
  const fecha = () => { if (caixa.open) caixa.close(); };
  let some = 0; function avisa(t) { const a = $('#avisos'); a.innerHTML = `<p>${t}</p>`; clearTimeout(some); some = setTimeout(() => { a.innerHTML = ''; }, 4200); }
  const titulo = (t, g = 'casa', ic = '') => `<div class="titulo">${ic ? Icone(ic) : ''}<h2 tabindex="-1">${t}</h2><button type="button" class="fecha" data-g="${g}" data-som="fecha" aria-label="Voltar">${Icone('fecha')}</button></div>`;
  // o mapa se ajeita na parte que os painéis deixam livre
  const largo = () => innerWidth >= 820 || (innerWidth >= 600 && innerHeight <= 480);
  function mede() {
    const r = painel.getBoundingClientRect(), a = topo.hidden ? 0 : topo.getBoundingClientRect().bottom, est = document.documentElement.style, l = largo(), baixo = l || painel.hidden ? 0 : r.height;
    est.setProperty('--topo', a + 'px'); est.setProperty('--baixo', baixo + 'px'); if (!palco.hidden) return; if (l) Mapa.folga({ e: painel.hidden ? 0 : r.right + 8, d: 0, c: a, b: 0 }); else if (innerHeight - a - baixo > 130) Mapa.folga({ e: 0, d: 0, c: a + 4, b: baixo });
  }
  new ResizeObserver(mede).observe(painel); new ResizeObserver(mede).observe(topo); addEventListener('resize', mede);

  // ---------- a partida e o mapa ----------
  function mapa() {
    const j = jogo; if (!j) { Vivo.mostra({}); Mapa.pinta({ ocup: [], anex: [], rel: null }); return; }
    // durante a guerra mundial, o mapa mostra os dois blocos em vez das relações
    const blocos = !verRel && j.mundial, leg = $('#legenda'); leg.hidden = !verRel && !blocos; leg.innerHTML = blocos ? `Guerra mundial<i class="blocos-cor"></i><span><span>${curto(PAIS[j.mundial.E])}</span><span>${j.mundial.neutro ? curto(PAIS[Mundial.chefe(j, 'nos')] || meu) : 'Seu bloco'}</span></span>` : 'Relação com você<i></i><span><span>Péssima</span><span>Ótima</span></span>';
    const anex = Object.keys(j.anex); if (blocos) Mapa.pinta({ ocup: j.ocup, anex, rel: Object.fromEntries(PAISES.filter(p => p.id !== j.pais && !j.ocup.includes(p.id)).map(p => { const l = Mundial.lado(j, p.id); return [p.id, l === 'eles' ? -92 : l === 'nos' ? 92 : 0]; }).concat(j.mundial.neutro ? [] : [[j.pais, 100]])) }); else
    Mapa.pinta({ ocup: j.ocup, anex, rel: verRel ? Object.fromEntries(PAISES.filter(p => p.id !== j.pais && !j.ocup.includes(p.id)).map(p => [p.id, Math.round(Mundo.relacao(j, p.id) / 4) * 4])) : null });
    Vivo.mostra({ eu: j.pais, lacos: j.trat.map(t => ({ id: t.com, t: t.t })), guerras: j.guerras.map(g => ({ id: g.com, frente: g.frente })), outras: [...j.outras, ...Mundial.batalhas(j)].filter(w => w.A !== j.pais || !Guerra.com(j, w.B)), rival: j.rival, perigo: perigo() && j.perigo > 0 ? { cen: j.cen, v: j.perigo, sem: j.raiz } : null });
  }
  function poe(novo, { nova } = {}) { jogo = novo; if (novo) { meu = PAIS[novo.pais]; dados.jogo = novo; } else delete dados.jogo; if (nova || !novo) visto = null; grava(); alto(); mapa(); }
  // sai da partida sem apagar o que está guardado, e volta para ela
  function larga() { jogo = null; visto = null; verRel = false; $('#legenda').hidden = true; topo.hidden = true; topo.innerHTML = ''; Mapa.governa(null); mapa(); }
  function retoma() { jogo = dados.jogo || null; if (!jogo) return; meu = PAIS[jogo.pais]; visto = null; Mapa.governa(meu.id); Mapa.pinos([]); alto(); mapa(); }
  function relacoes(liga) { if (verRel === liga) return; verRel = liga; mapa(); }

  const acoes = { fecha }, em = (n, f) => { acoes[n] = f; };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-g]'); if (!b || b.disabled) return; const [n, ...a] = b.dataset.g.split(':'); if (b.dataset.som !== 'nenhum') Sons.toca(b.dataset.som || 'clique');
    try { acoes[n](...a); } catch (x) { console.error(x); avisa('Algo deu errado nesta tela. O jogo voltou para o mês.'); fecha(); if (jogo) { noPalco(''); acoes.casa(); } }
  });
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', ev => { if (ev.target === d) d.close(); });
  return { $, painel, PAIS, TUDO, JOGAVEIS, dados, grava, limpa, esc, curto, plural, O, com, texto, frase, num, MESES, data, vezes, dolar, gente, dinheiro, trocado, band, MED, MEDS, REC, RNOME, nomeDe, iconeDe, bom, valor, breve, sinal, triang, previa, efeitos, motivos, cena, governo, governoDe, grafico, humor, conta, calmo, mostra, noPalco, abre, fecha, avisa, titulo, largo, mede, mapa, poe, larga, retoma, relacoes, em, acoes, get meu() { return meu; }, set meu(p) { meu = p; }, get jogo() { return jogo; }, get verRel() { return verRel; } };
})();
