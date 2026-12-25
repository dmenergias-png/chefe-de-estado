// O exército de cada país: soldados, tanques, aviões, navios e ogivas. O seu muda com o que você compra e perde; o dos outros, com as guerras.
// Soldados: Banco Mundial (paises.js). Ogivas: valores aproximados de 2026 publicados por FAS e SIPRI. Tanques, aviões e navios: estimativas do jogo.
const Exercito = (() => {
  const R = () => Regras, P = id => Regras.pais(id), TIPOS = ['soldados', 'tanques', 'avioes', 'navios'], ETAPAS = 4;
  const NOMES = { soldados: 'Soldados', tanques: 'Tanques', avioes: 'Aviões', navios: 'Navios', ogivas: 'Ogivas nucleares' };
  const OGIVAS = { RUS: 5400, USA: 5100, CHN: 620, FRA: 290, GBR: 225, IND: 190, PAK: 170, ISR: 90, PRK: 60 };
  const SEM_MAR = new Set('AFG AND ARM AUT AZE BLR BTN BOL BWA BFA BDI CAF TCD CZE SWZ ETH HUN KAZ XKX KOS KGZ LAO LSO LUX MWI MLI MDA MNG NPL NER MKD PRY RWA SRB SVK SSD CHE TJK TKM UGA UZB ZMB ZWE'.split(' '));
  const CONTA = {
    USA: [4600, 13000, 290], RUS: [5700, 4200, 260], CHN: [6800, 3300, 370], IND: [4200, 2200, 140], JPN: [520, 1450, 110], KOR: [2200, 1600, 120], FRA: [215, 980, 110], GBR: [225, 630, 65], ITA: [200, 730, 110], DEU: [300, 580, 60],
    ESP: [320, 460, 95], PRT: [35, 100, 35], CAN: [75, 350, 65], MEX: [0, 440, 120], BRA: [290, 510, 95], ARG: [230, 230, 40], ZAF: [190, 180, 30], AUS: [60, 330, 45], POL: [650, 460, 45], UKR: [1100, 320, 30],
    TUR: [2200, 1080, 150], IRN: [1700, 550, 90], ISR: [1300, 610, 60], SAU: [1000, 910, 50], EGY: [3600, 1090, 140], NGA: [270, 160, 100], PAK: [2600, 1400, 70], IDN: [330, 460, 180], PRK: [4300, 860, 250], VEN: [170, 230, 30]
  };
  const red = v => { if (v < 20) return Math.max(0, Math.round(v)); const k = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; };
  function base(p) {
    const s = p.semNum ? null : p.tropas || 0, n = s ?? p.pop * .004, c = CONTA[p.id] || (p.semEx ? [0, Math.min(12, n / 900), SEM_MAR.has(p.id) ? 0 : 2 + n / 3000] : [n * .0018, 3 + p.forca ** 1.35, SEM_MAR.has(p.id) ? 0 : 2 + p.forca * .8]);
    return { soldados: s, tanques: red(c[0]), avioes: red(c[1]), navios: red(c[2]), ogivas: OGIVAS[p.id] || 0 };
  }
  const dano = (e, id) => e && e.dano && e.dano[id] != null ? e.dano[id] : 1;
  const forca = (e, id) => e && id === e.pais ? e.forca : Math.max(1, P(id).forca * dano(e, id));
  function de(e, id) {
    if (e && id === e.pais) return e.arm; const b = base(P(id)), g = e && Guerra.com(e, id), d = g ? g.forcaE / P(id).forca : dano(e, id); if (d < 1) for (const t of TIPOS) if (b[t]) b[t] = t === 'soldados' ? Math.round(b[t] * d) : red(b[t] * d);
    b.ogivas = Math.max(0, b.ogivas - ((e && e.gastas && e.gastas[id]) || 0)); return b;
  }
  const nuclear = (e, id = e.pais) => de(e, id).ogivas > 0;
  // e.arm: o que você tem agora; e.inv: quantas compras de cada tipo já fez, que valem vantagem nas guerras; nuc: etapa do programa; escudo: 0 a 3
  const comeca = e => { const b = base(P(e.pais)); e.arm = { ...b, escudo: 0, nuc: b.ogivas ? ETAPAS : 0 }; e.inv = { soldados: 0, tanques: 0, avioes: 0, navios: 0 }; e.dano = {}; e.gastas = {}; e.folego = -1; e.mundial = null; e.mundiais = []; };
  const MINIMO = { soldados: 3000, tanques: 10, avioes: 6, navios: 1 }, PASSO = { soldados: .06, tanques: .07, avioes: .05, navios: .04 };
  const ganha = (e, t, k = 1) => Math.max(1, Math.round(Math.max(MINIMO[t], (e.arm[t] || 0) * PASSO[t]) * k));

  // o que cada investimento mostra agora; cheio diz por que não dá mais
  function acao(e, id, a) {
    if (a.arm) return { ganha: ganha(e, a.arm, R().peso(e, id)) };
    if (id === 'antimissil') return e.arm.escudo >= 3 ? { cheio: 'O escudo está completo.', sobre: 'Pode derrubar 3 de cada 4 mísseis nucleares.' } : { sobre: `Etapa ${e.arm.escudo + 1} de 3. Cada uma aumenta a chance de derrubar um míssil nuclear.` };
    if (id === 'agencia') return { ...(CENARIOS[e.cen].perigo?.guerra && { ef: { perigo: -4 } }), ...(e.sec >= 3 ? { cheio: 'A agência está completa.', sobre: 'Seus espiões estão entre os melhores do mundo.' } : { sobre: `Etapa ${e.sec + 1} de 3. Espionagem e ataques cibernéticos dão mais certo.` }) };
    if (id === 'digital') return { ...(CENARIOS[e.cen].perigo?.guerra && { ef: { prest: 1, perigo: -5 } }), ...(e.digital >= 3 ? { cheio: 'A defesa digital está completa.', sobre: 'Quase todos os ataques param na porta.' } : { sobre: `Etapa ${e.digital + 1} de 3. Segura ataques cibernéticos contra bancos, luz e exército.` }) };
    if (id === 'nuclear') return e.arm.nuc >= ETAPAS ? { nome: 'Fabricar ogivas', custo: .3, ef: { forca: 1.5, tensao: 3, prest: -2 }, sobre: 'Assusta quem pensa em atacar você. O mundo não gosta.', ganha: ogivasNovas(e) } : { nome: 'Programa nuclear', sobre: `Etapa ${e.arm.nuc + 1} de ${ETAPAS}. ${['Reunir cientistas e construir o laboratório.', 'Construir as usinas.', 'Fazer o primeiro teste, no deserto ou no mar.', 'Montar as primeiras ogivas.'][e.arm.nuc]} Os outros países vão reclamar.` };
    return {};
  }
  const ogivasNovas = e => Math.max(4, Math.round(e.arm.ogivas * .03));
  function compra(e, id, a) {
    if (a.arm) { e.arm[a.arm] = (e.arm[a.arm] || 0) + a.ganha; e.inv[a.arm]++; e.base.forca = Math.min(100, e.base.forca + a.base * a.forte); }
    if (id === 'antimissil') { e.arm.escudo++; e.base.forca = Math.min(100, e.base.forca + 1); }
    if (id === 'agencia') e.sec++; if (id === 'digital') e.digital++;
    if (id !== 'nuclear') return; const feito = [];
    for (const c of Mundo.ativos(e)) { const amigo = Mundo.tem(e, c.id, 'alianca'); Mundo.mexe(e, c.id, amigo ? -1 : Mundo.relacao(e, c.id) < -20 ? -6 : -3); }
    if (e.arm.nuc < ETAPAS) { e.arm.nuc++; if (e.arm.nuc === 3) R().marco(e, 'O governo {do:M} fez um teste nuclear, e o mundo inteiro sentiu.', {}, 4); if (e.arm.nuc === ETAPAS) { e.arm.ogivas = 4; e.base.forca = Math.min(100, e.base.forca + 7); feito.push(['forca', R().muda(e, 'forca', 7, 'Armas nucleares')]); R().marco(e, 'O governo {do:M} anunciou que tem armas nucleares.', {}, 5); } }
    else { e.arm.ogivas += ogivasNovas(e); e.base.forca = Math.min(100, e.base.forca + 1); }
    return feito;
  }
  const perde = (e, f) => { for (const t of TIPOS) if (e.arm[t]) e.arm[t] = Math.max(1, Math.round(e.arm[t] * f)); };
  const fere = (e, id, f) => { e.dano[id] = Math.max(.15, dano(e, id) * f); };
  // quem saiu de uma guerra se recupera devagar
  function mes(e) { for (const id in e.dano) { if (Guerra.com(e, id) || Mundial.lado(e, id)) continue; e.dano[id] += .012; if (e.dano[id] >= 1) delete e.dano[id]; } }

  // ---------- usar uma ogiva: a pior decisão do jogo ----------
  const podeLancar = (e, id) => e.fim ? 'A partida acabou.' : !e.arm.ogivas ? 'Você não tem ogivas.' : !Guerra.com(e, id) && Mundial.lado(e, id) !== 'eles' ? 'Vocês não estão em guerra.' : e.acoes < 1 ? 'Acabaram as ações do mês.' : '';
  const revida = (e, id) => de(e, id).ogivas ? id : Mundial.lado(e, id) === 'eles' ? [e.mundial.E, ...e.mundial.eles].find(c => de(e, c).ogivas) || null : null;
  const chanceRevide = (e, id) => { const q = revida(e, id); return q ? (q === id ? .8 : .5) : 0; };
  function lanca(e0, id) {
    if (podeLancar(e0, id)) return { e: e0, feito: [] };
    const e = R().copia(e0), q = { A: id }, feito = [], nome = 'Ataque nuclear', poe = (k, v) => feito.push([k, R().muda(e, k, v, nome)]), quem = revida(e, id), ch = chanceRevide(e, id), g = Guerra.com(e, id); e.acoes--; e.arm.ogivas--; e.bombas = (e.bombas || 0) + 1;
    if (g) { const a = Math.round(g.frente); g.frente = R().lim(g.frente + 45, -99, 100); g.moralE = Math.max(0, g.moralE - 35); g.forcaE *= .6; feito.push(['frente', Math.round(g.frente) - a]); }
    fere(e, id, .55); if (Mundial.lado(e, id) === 'eles') feito.push(['frente', Mundial.empurra(e, id, 30)]);
    poe('prest', -25); poe('aprov', -6); Mundo.mexe(e, id, -80);
    for (const c of Mundo.ativos(e)) if (c.id !== id) { const nosso = Mundial.lado(e, c.id) === 'nos'; Mundo.mexe(e, c.id, nosso ? -10 : -20); if (!nosso && !e.sancE[c.id] && R().dado(e) < .4) e.sancE[c.id] = e.mes; }
    R().marco(e, 'O governo {do:M} usou uma arma nuclear contra uma base militar {do:A}.', q, 6);
    let x = 'A ogiva caiu sobre uma base militar {do:A}. O céu clareou antes da hora e, depois, veio o silêncio. Naquela noite, ninguém dormiu em lugar nenhum do mundo.', resposta = null;
    if (quem && R().dado(e) < ch) {
      q.B = quem; if (R().dado(e) < e.arm.escudo * .25) { resposta = 'escudo'; x += ' A resposta veio em onze minutos. O seu escudo derrubou o míssil sobre o mar.'; poe('aprov', 5); }
      else { resposta = 'atingido'; x += ' A resposta veio em onze minutos: um míssil {do:B} atingiu uma base do seu país.'; poe('aprov', -12); poe('eco', -2.5); poe('caixa', -.8); poe('forca', -e.forca * .2); perde(e, .85); if (g) g.frente = Math.max(-95, g.frente - 25); R().marco(e, 'Um míssil nuclear {do:B} atingiu uma base militar {do:M}.', q, 6); }
      e.gastas[quem] = (e.gastas[quem] || 0) + 1;
    }
    if (e.mundial) Mundial.conta(e, 'O clarão', x, q, 'm-bomba'); else e.estopim = 'bomba';
    poe('tensao', 35); R().confere(e); return { e, feito: feito.filter(f => f[1]), x, quem: q, resposta };
  }
  return { TIPOS, NOMES, ETAPAS, base, de, forca, nuclear, comeca, acao, compra, perde, fere, mes, podeLancar, revida, chanceRevide, lanca, SEM_MAR };
})();
