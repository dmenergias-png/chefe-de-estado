// O que os outros países pensam e fazem. 30 países têm vontade própria (modo 1 ou 2); os demais só respondem.
// As relações iniciais são estimativas do jogo, a partir de blocos e disputas conhecidas. Governantes e temperamentos são inventados.
const Mundo = (() => {
  const R = () => Regras, g = t => new Set(t.split(' ')), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const NORTE = g('USA CAN GBR FRA DEU ITA ESP PRT POL NLD BEL LUX NOR DNK ISL GRC CZE HUN SVK SVN HRV ALB MNE MKD BGR ROU EST LVA LTU FIN SWE TUR');
  const OCIDENTE = g('USA CAN GBR FRA DEU ITA ESP PRT POL NLD BEL LUX NOR DNK ISL GRC CZE SVN HRV BGR ROU EST LVA LTU FIN SWE IRL AUT CHE JPN KOR AUS NZL TWN UKR');
  const BLOCOS = [
    [NORTE, 28], [OCIDENTE, 24],
    [g('AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX NLD POL PRT ROU SVK SVN ESP SWE'), 26],
    [g('BRA ARG URY PRY BOL'), 30], [g('BRA RUS IND CHN ZAF EGY ETH IRN ARE IDN'), 18],
    [g('BRA ARG MEX URY PRY BOL CHL PER ECU COL VEN GUY SUR PAN CRI NIC HND SLV GTM BLZ CUB HTI DOM JAM'), 16],
    [g('SAU EGY ARE QAT KWT OMN YEM IRQ JOR LBN SYR LBY TUN DZA MAR SDN SOM DJI MRT PSE'), 26], [g('IDN MYS THA VNM PHL KHM LAO MMR BRN TLS'), 30],
    [g('ZAF NGA EGY ETH KEN TZA UGA GHA SEN CIV MLI NER BFA TCD CMR COD COG AGO MOZ ZMB ZWE BWA NAM MDG RWA BDI MWI SOM SDN SSD DZA MAR TUN LBY MRT GIN GNB GMB SLE LBR TGO BEN GAB GNQ CAF ERI DJI SWZ LSO CPV'), 14],
    [g('BRA PRT AGO MOZ GNB CPV TLS GNQ'), 24], [g('GBR CAN AUS NZL IND ZAF NGA KEN GHA PAK BGD MYS LKA JAM BHS TTO GUY'), 8],
    [g('RUS BLR KAZ KGZ TJK UZB ARM'), 26], [g('RUS CHN PRK IRN BLR'), 28], [g('USA JPN KOR AUS PHL TWN'), 18]
  ];
  const RIVAIS = {}, par = (a, b) => a < b ? a + b : b + a;
  for (const l of 'RUS UKR -95/BLR UKR -60/PRK UKR -55/IRN UKR -45/IRN ISR -95/IRN USA -85/ISR LBN -60/ISR SYR -35/ISR YEM -70/ISR PSE -90/ISR SAU -15/ISR TUR -50/IRQ ISR -50/ISR PAK -45/IDN ISR -35/ISR ZAF -45/BRA ISR -15/EGY ISR -10/ESP ISR -20/IRN SAU -35/ARE IRN -30/KOR PRK -85/PRK USA -75/JPN PRK -80/IND PAK -75/CHN IND -18/CHN TWN -75/CHN JPN -45/CHN USA -30/CHN PHL -40/AUS CHN -8/CAN CHN -15/CHN KOR 5/RUS TUR -5/HUN RUS -10/RUS SVK -20/CUB USA -60/USA VEN -35/NIC USA -35/BRA USA 18/MEX USA 28/CAN USA 42/USA ZAF -20/GUY VEN -60/ARG GBR -15/ARG VEN -25/MAR DZA -60/DZA MAR -60/ERI ETH -50/EGY ETH -40/ARE SDN -50/ARM AZE -40/ARM TUR -30/GRC TUR -20/CYP TUR -60/ALB SRB -30/COD RWA -70/SAU YEM -55/AFG PAK -50/KHM THA -50/IND RUS 40/CHN PAK 55/SAU USA 38/ISR USA 68/EGY SAU 45/AUS USA 66/JPN USA 68/KOR USA 66/JPN KOR 22/IND JPN 35/FRA IND 35/ARG USA 45'.split('/')) { const [a, b, v] = l.split(' '); RIVAIS[par(a, b)] = +v; }
  const guardado = {};
  function laco(a, b) {
    const k = par(a, b); if (k in guardado) return guardado[k]; let v;
    const contra = (x, m, n) => a === x && m.has(b) || b === x && m.has(a) ? n : null, duro = RIVAIS[k] ?? contra('RUS', OCIDENTE, -52) ?? contra('BLR', OCIDENTE, -35) ?? contra('PRK', OCIDENTE, -40) ?? contra('IRN', OCIDENTE, -35);
    if (duro != null) v = duro; else { v = 0; for (const [m, p] of BLOCOS) if (m.has(a) && m.has(b)) v += p; if (R().pais(a)?.viz.includes(b)) v += 6; v = Math.min(82, v); }
    return guardado[k] = v;
  }

  const TEMPERAMENTO = {
    n: { nome: 'Negociante', sobre: 'Gosta de fazer negócio.' }, c: { nome: 'Cauteloso', sobre: 'Pensa duas vezes antes de tudo.' },
    a: { nome: 'Ambicioso', sobre: 'Quer crescer, nem que seja empurrando.' }, m: { nome: 'Mediador', sobre: 'Prefere acordo a briga.' }
  };
  const LIDERES = { BRA: 'Helena Vasconcelos Prado', ARG: 'Ignacio Belmonte Rey', MEX: 'Lucía Arriaga Montes', USA: 'Margaret Halloway', CAN: 'Étienne Marlowe', PRT: 'Duarte Avelar', ESP: 'Inés Carvajal Soto', FRA: 'Camille Dorat', GBR: 'Arthur Pennington', DEU: 'Katrin Vogelsang', ITA: 'Lorenzo Bellandi', RUS: 'Arkady Volkonin', CHN: 'Shen Guowei', IND: 'Anjali Raghavendra', JPN: 'Haruto Minazuki', KOR: 'Seo Ji-hwan', ZAF: 'Thandeka Khathide', POL: 'Zofia Lipnicka', UKR: 'Oksana Hrynko', TUR: 'Selim Karadere', IRN: 'Dariush Farahmand', ISR: 'Noa Shamirel', SAU: 'Nasser al-Hadrani', EGY: 'Karim el-Masiri', NGA: 'Adaeze Okonrende', PAK: 'Bilal Qureshani', IDN: 'Sari Prameswara', AUS: 'Fiona Tarrant', PRK: 'Ri Chol-min', VEN: 'Mariela Contreras Pino' };
  // tratados que já existem quando você assume: aliança (a) e comércio (c)
  const ANTES = { USA: 'aGBR aJPN aCAN cMEX cCAN', CAN: 'aUSA cUSA cMEX', MEX: 'cUSA cCAN', BRA: 'cARG', ARG: 'cBRA', PRT: 'aESP cESP cFRA', ESP: 'aPRT cPRT cFRA', FRA: 'aDEU cDEU cITA', GBR: 'aUSA cFRA', DEU: 'aFRA cFRA cPOL', ITA: 'aFRA cFRA cDEU', RUS: 'aPRK cCHN', CHN: 'cRUS cPAK', IND: 'cJPN', JPN: 'aUSA cUSA', KOR: 'aUSA cUSA', ZAF: 'cCHN' };

  const ativos = e => PAISES.filter(p => p.modo && p.id !== e.pais && !e.ocup.includes(p.id));
  const dist = (a, b) => { const dx = Math.abs(a.rot[0] - b.rot[0]); return Math.hypot(Math.min(dx, MAPA.L - dx), a.rot[1] - b.rot[1]); };
  const relacao = (e, id) => lim(laco(e.pais, id) + (e.rel[id] || 0), -100, 100);
  const entre = (e, a, b) => a === e.pais ? relacao(e, b) : b === e.pais ? relacao(e, a) : lim(laco(a, b) + (e.dx[par(a, b)] || 0), -100, 100);
  const mexe = (e, id, v) => { const a = relacao(e, id), n = lim(a + v, -100, 100); e.rel[id] = Math.round((n - laco(e.pais, id)) * 10) / 10; return n - a; };
  const mexeOutros = (e, a, b, v) => { const k = par(a, b); e.dx[k] = Math.round(((e.dx[k] || 0) + v) * 10) / 10; };
  const tem = (e, id, t) => e.trat.find(x => x.com === id && x.t === t);

  function comeca(e) {
    Object.assign(e, { rel: {}, dx: {}, trat: [], sanc: {}, sancE: {}, palavra: 100, temp: {}, guerras: [], outras: [], ocup: [], onu: { sim: 0, nao: 0, mes: -9 }, semProposta: 0, semAmeaca: 0, rival: null, proxRival: 0 });
    for (const p of ativos(e)) { e.temp[p.id] = R().sorteia(e, 'nnccaamm'); e.rel[p.id] = Math.round((R().dado(e) - .5) * 12); }
    for (const x of (ANTES[e.pais] || '').split(' ').filter(Boolean)) { const id = x.slice(1); e.trat.push({ t: x[0] === 'a' ? 'alianca' : 'comercio', com: id, desde: -1, g: x[0] === 'c' ? ganho(e, id) : 0 }); }
    e.g0 = e.trat.reduce((t, x) => t + x.g, 0); e.al0 = e.trat.filter(x => x.t === 'alianca').length;
    escolheRival(e);
  }
  // Toda partida tem um rival: um governo que disputa espaço com o seu e esfria a relação mês a mês, até você resolver isso.
  const podeRival = (e, p) => !tem(e, p.id, 'alianca') && !tem(e, p.id, 'pacto') && relacao(e, p.id) < 45 && !Guerra.com(e, p.id);
  function escolheRival(e) {
    const l = ativos(e).filter(p => podeRival(e, p)); if (!l.length) { e.rival = null; e.proxRival = e.mes + 8; return; }
    const w = p => ({ n: .7, c: .4, a: 3, m: .15 })[e.temp[p.id]] * lim(Exercito.forca(e, p.id) / e.forca, .3, 1.6) * (1 + lim(-relacao(e, p.id), 0, 70) / 40) * (Exercito.nuclear(e, p.id) ? .5 : 1);
    let t = R().dado(e) * l.reduce((s, p) => s + w(p), 0), r = l[0]; for (const p of l) { t -= w(p); if (t <= 0) { r = p; break; } }
    e.rival = r.id; if (!'amn'.includes(e.temp[r.id]) || e.temp[r.id] === 'm') e.temp[r.id] = 'a'; mexe(e, r.id, -12 - 6 * R().nivel(e).mundo);
  }

  // ---------- comércio ----------
  // quanto um acordo comercial soma ao crescimento: país grande e recursos que se completam valem mais
  function ganho(e, id) {
    const p = R().pais(id), eu = R().pais(e.pais), tam = lim(Math.sqrt(p.pib / eu.pib), .3, 1.2); let v = .06;
    p.res.forEach((r, i) => { if (r >= 15 && e.res[i] < 15) v += .1 * Math.min(1, r / 60); if (r <= -15 && e.res[i] >= 15) v += .08; });
    return Math.round(v * tam * 100) / 100;
  }
  const curva = s => 1.15 * (1 - Math.exp(-s / 1.1));
  function efeitos(e) {
    const s = e.trat.reduce((t, x) => t + (x.g || 0), 0), pesa = id => lim(Math.sqrt(R().pais(id).pib / R().pais(e.pais).pib), .25, 1.4);
    return { comercio: curva(s) - curva(e.g0), aliancas: (e.trat.filter(x => x.t === 'alianca').length - e.al0) * 3, sancoes: -Object.keys(e.sancE).reduce((t, id) => t + .22 * pesa(id), 0) - Object.keys(e.sanc).reduce((t, id) => t + .08 * pesa(id), 0) };
  }
  function firma(e, id, t) {
    if (tem(e, id, t)) return; if (t === 'alianca') e.trat = e.trat.filter(x => !(x.com === id && x.t === 'pacto'));
    e.trat.push({ t, com: id, desde: e.mes, g: t === 'comercio' ? ganho(e, id) : 0 }); mexe(e, id, t === 'alianca' ? 10 : 6);
    if (t === 'alianca') for (const c of ativos(e)) if (c.id !== id && entre(e, c.id, id) < -45) mexe(e, c.id, -9);
    R().marco(e, { comercio: 'Foi assinado um acordo comercial com o governo {do:A}.', alianca: 'Foi assinada uma aliança de defesa com o governo {do:A}.', pacto: 'Foi assinado um pacto de não agressão com o governo {do:A}.' }[t], { A: id }, t === 'alianca' ? 3 : 1);
  }
  function rompe(e, id, t) {
    e.trat = e.trat.filter(x => !(x.com === id && x.t === t)); e.palavra = Math.max(0, e.palavra - (t === 'alianca' ? 25 : 14)); mexe(e, id, t === 'alianca' ? -35 : -22);
    for (const c of ativos(e)) if (c.id !== id) mexe(e, c.id, -3); R().marco(e, 'O governo {do:M} rompeu um tratado com o governo {do:A}.', { A: id }, 3);
  }

  // ---------- o que cada país acha de uma proposta ----------
  const REC = ['energia', 'comida', 'indústria', 'tecnologia'];
  const soma = l => { const motivos = l.filter(m => Math.abs(m[1]) >= 1).map(([t, v]) => [t, Math.round(v)]), total = motivos.reduce((t, m) => t + m[1], 0); return { motivos, total, chance: lim(.5 + total / 24, 0, 1) }; };
  const rivalComum = (e, id) => ativos(e).find(c => c.id !== id && entre(e, c.id, id) < -45 && relacao(e, c.id) < -30);
  const defesa = e => e.forca + e.trat.filter(t => t.t === 'alianca').reduce((s, t) => s + Exercito.forca(e, t.com) * .35, 0);
  function tende(e, id, t) {
    const p = R().pais(id), pf = Exercito.forca(e, id), r = relacao(e, id), h = e.temp[id] || 'c', l = [], gov = v => l.push(['Governo ' + TEMPERAMENTO[h].nome.toLowerCase(), v[h]]);
    if (t === 'visita') l.push(['Receber visita é fácil', 26], ['Relação com você', r * .45]);
    if (t === 'comercio') {
      const ja = e.trat.filter(x => x.t === 'comercio').length; l.push(['Todo acordo dá trabalho', -12], ['Relação com você', r * .35]); if (ja > 3) l.push(['Você já tem muitos acordos', -(ja - 3) * 2.2]);
      p.res.forEach((v, i) => { if (v <= -15 && e.res[i] >= 15) l.push([`Precisa de ${REC[i]}, que você tem`, 13]); else if (v >= 15 && e.res[i] <= -15) l.push([`Quer vender ${REC[i]}`, 8]); });
      gov({ n: 12, c: -5, a: 0, m: 4 }); l.push(['Seu prestígio', (e.prest - 50) * .2]);
    }
    if (t === 'alianca') {
      l.push(['Aliança é compromisso sério', -36], ['Relação com você', r * .62]); const c = rivalComum(e, id); if (c) l.push([`Vocês têm um rival em comum: ${c.nome}`, 12]);
      if (e.forca > pf * 1.2) l.push(['Suas Forças protegem', 9]); else if (e.forca < pf * .5) l.push(['Suas Forças são pequenas', -9]);
      gov({ n: 0, c: -7, a: -3, m: 6 }); l.push(['Seu prestígio', (e.prest - 50) * .25]); if (tem(e, id, 'pacto')) l.push(['Já existe um pacto', 6]);
    }
    if (t === 'pacto') { l.push(['Ninguém gosta de se amarrar', -5], ['Relação com você', r * .3]); if (e.forca > pf * 1.3) l.push(['Medo das suas Forças', 10]); gov({ n: 4, c: 9, a: -12, m: 9 }); }
    if (t === 'ultimato') { const f = defesa(e) / Math.max(1, pf + ativos(e).filter(c => entre(e, c.id, id) > 58).slice(0, 2).reduce((s, c) => s + Exercito.forca(e, c.id) * .35, 0)); l.push(['Ninguém cede de graça', -22], ['Suas Forças contra as deles', lim((f - 1) * 26, -40, 42)], ['Relação com você', r > 0 ? -r * .2 : r * .1]); gov({ n: 6, c: 9, a: -16, m: 3 }); if (Exercito.nuclear(e, id)) l.push(['Tem armas nucleares', -30]); if (Exercito.nuclear(e)) l.push(['Você tem armas nucleares', 16]); l.push(['Seu prestígio', (e.prest - 50) * .2]); }
    if (e.palavra < 95 && t !== 'visita' && t !== 'ultimato') l.push(['Você já quebrou acordos', (e.palavra - 100) * .45]);
    if (e.sanc[id] != null && t !== 'ultimato') l.push(['Você aplica sanções', -40]); if (e.guerras.length && t === 'alianca') l.push(['Você está em guerra', -20]);
    return soma(l);
  }

  // ---------- o que você pode fazer com um país (cada uma gasta 1 ação) ----------
  const DIPLOMACIA = {
    visita: { nome: 'Visita oficial', custo: .03, sobre: 'Melhora a relação.', pede: 1 }, comercio: { nome: 'Acordo comercial', custo: 0, sobre: 'As duas economias crescem.', pede: 1 },
    ajuda: { nome: 'Mandar ajuda', custo: .14, sobre: 'Dinheiro, remédios e técnicos.' }, pacto: { nome: 'Pacto de não agressão', custo: 0, sobre: 'Os dois prometem não atacar.', pede: 1 },
    alianca: { nome: 'Aliança de defesa', custo: 0, sobre: 'Um defende o outro. Os rivais deles não vão gostar.', pede: 1 }, sancao: { nome: 'Aplicar sanções', custo: 0, sobre: 'Aperta a economia deles, e um pouco a sua.' },
    tropas: { nome: 'Tropas na fronteira', custo: .08, sobre: 'Um recado forte, que o mundo todo vê.' }, ultimato: { nome: 'Ultimato', custo: 0, sobre: 'Exigir que cedam. Se recusarem, você perde a pose.', pede: 1 }, guerra: { nome: 'Declarar guerra', custo: 0, sobre: 'A última saída.' }
  };
  function pode(e, id, t) {
    if (e.fim) return 'A partida acabou.'; if (Guerra.com(e, id)) return 'Vocês estão em guerra.'; if (e.anex[id]) return 'Já faz parte do seu país.'; if (e.ocup.includes(id)) return 'O país está ocupado por você.'; if (Mundial.lado(e, id) === 'eles') return 'Está no bloco inimigo.';
    if ((t === 'comercio' || t === 'alianca' || t === 'pacto') && tem(e, id, t)) return 'Já existe.'; if (t === 'pacto' && tem(e, id, 'alianca')) return 'A aliança já garante isso.'; if (t === 'sancao' && e.sanc[id] != null) return 'Já aplicadas.';
    if ((t === 'sancao' || t === 'tropas' || t === 'ultimato' || t === 'guerra') && tem(e, id, 'alianca')) return 'É um país aliado. Rompa a aliança antes.'; if (t === 'guerra' && e.guerras.length >= Regime.frentes(e)) return `Você já luta em ${['', '', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete'][e.guerras.length] || 'muitas'} frentes.`;
    if (e.acoes < 1) return 'Acabaram as ações do mês.'; if (e.feitas.includes(t + ':' + id)) return 'Já tentou neste mês.'; return '';
  }
  function faz(e0, id, t) {
    if (pode(e0, id, t)) return { e: e0, feito: [] };
    const e = R().copia(e0), d = DIPLOMACIA[t], q = { A: id }, feito = [], ap = (ef, por = d.nome) => feito.push(...R().aplica(e, ef, por, q)), m = d.pede ? tende(e, id, t) : null, sim = !m || R().dado(e) < m.chance, k = R().peso(e, t + ':' + id);
    e.acoes--; e.feitas.push(t + ':' + id); if (d.custo) ap({ caixa: -d.custo }); let x = '';
    if (t === 'visita') { if (sim) { ap({ relA: 11 * k, prest: 1 * k }); R().cansa(e, 'visita:' + id); x = 'A visita correu bem. Fotos, jantar e boas conversas.'; } else { ap({ prest: -1 }); x = 'O governo {do:A} preferiu não receber você agora.'; } }
    if (t === 'ajuda') { ap({ relA: 14 * k, prest: 2 * k, aprov: -.5 }); R().cansa(e, 'ajuda:' + id); x = 'Os aviões chegaram, e a televisão {do:A} mostrou a sua bandeira.'; }
    if (t === 'comercio' || t === 'alianca' || t === 'pacto') { if (sim) { const a = relacao(e, id); firma(e, id, t); feito.push(['rel:' + id, relacao(e, id) - a]); if (t === 'alianca') ap({ prest: 2, tensao: 1 }); if (t === 'pacto') ap({ tensao: -2 }); x = { comercio: 'Acordo assinado. Os primeiros navios já estão carregando.', alianca: 'Aliança assinada. A partir de hoje, um ataque a um é um ataque aos dois.', pacto: 'Pacto assinado. As tropas dos dois lados podem descansar.' }[t]; } else { ap({ relA: -1 }); x = 'O governo {do:A} agradeceu, mas disse não.'; } }
    if (t === 'sancao') { e.sanc[id] = e.mes; ap({ relA: -26, tensao: 3 }); for (const c of ativos(e)) if (c.id !== id) mexe(e, c.id, entre(e, c.id, id) < -30 ? 5 : entre(e, c.id, id) > 35 ? -8 : 0); if (relacao(e, id) < -30 && R().dado(e) < .6 && R().pais(id).modo) e.sancE[id] = e.mes; x = 'As sanções começam à meia-noite.' + (e.sancE[id] != null ? ' O outro lado respondeu na mesma moeda.' : ''); R().marco(e, 'O governo {do:M} aplicou sanções contra o governo {do:A}.', q, 2); }
    if (t === 'tropas') { ap({ relA: -13, tensao: 4, forca: 1, aprov: 1 }); x = 'Colunas de caminhões cruzam o país. Do outro lado, eles contam cada um.'; }
    if (t === 'ultimato') { if (sim) { ap({ caixa: .18, aprov: 5, prest: 3, relA: -9, tensao: 3 }); x = 'O governo {do:A} cedeu, com má vontade.'; } else { ap({ aprov: -3, prest: -5, relA: -14, tensao: 6 }); x = 'O governo {do:A} rasgou o seu ultimato diante das câmeras.'; } }
    if (t === 'guerra') { const r = Guerra.comeca(e, id, 'eu'); feito.push(...r.feito); x = 'Suas tropas cruzaram a fronteira antes do amanhecer.' + (r.g.aliados.length ? ' Aliados seus entraram junto.' : '') + (r.g.aliadosE.length ? ' Aliados deles também entraram na guerra.' : ''); }
    R().confere(e); return { e, feito: feito.filter(f => f[1]), aceito: m ? sim : null, motivos: m, x, quem: q };
  }
  function tiraSancao(e0, id) { const e = R().copia(e0); delete e.sanc[id]; mexe(e, id, 9); if (relacao(e, id) > -45) delete e.sancE[id]; return e; }
  function rasga(e0, id, t) { const e = R().copia(e0), a = relacao(e, id); if (!tem(e, id, t)) return { e: e0, feito: [] }; rompe(e, id, t); return { e, feito: [['rel:' + id, relacao(e, id) - a], ['prest', R().muda(e, 'prest', -4, 'Tratado rompido')]] }; }

  // ---------- ONU ----------
  const TEMAS = {
    fundo: { nome: 'Fundo de ajuda mundial', sobre: 'Os ricos ajudam os mais pobres.', vies: 4, ef: { prest: 6, tensao: -4, caixa: -.1 } }, armas: { nome: 'Corte de armas', sobre: 'Todos diminuem um pouco os exércitos.', vies: -8, ef: { prest: 5, tensao: -11, forca: -2 } },
    comercio: { nome: 'Comércio mais livre', sobre: 'Menos barreiras entre os países.', vies: -2, ef: { prest: 4, eco: .6, tensao: -2 } }, oceanos: { nome: 'Proteção dos oceanos', sobre: 'Regras de pesca e menos lixo no mar.', vies: 2, ef: { prest: 6, aprov: 2, tensao: -2 } },
    juntos: { nome: 'Resposta conjunta', sobre: 'Todos contra o perigo do cenário.', vies: 6, ef: { prest: 5, perigo: -12, tensao: -4 }, perigo: 1 }
  };
  const ESPERA = 4;
  function votos(e, tema) { return ativos(e).map(p => { const v = relacao(e, p.id) * .42 + (e.prest - 48) * .7 + TEMAS[tema].vies + { n: 0, c: -5, a: -8, m: 9 }[e.temp[p.id]] - (Guerra.com(e, p.id) ? 60 : 0) - (100 - e.palavra) * .3; return { id: p.id, v }; }); }
  const previaVotos = (e, tema) => { const l = votos(e, tema); return { sim: l.filter(x => x.v > 10).length, nao: l.filter(x => x.v < -10).length, talvez: l.filter(x => Math.abs(x.v) <= 10).length }; };
  function onu(e0, tema) {
    if (e0.acoes < 1 || e0.mes - e0.onu.mes < ESPERA || e0.fim) return { e: e0, feito: [] };
    const e = R().copia(e0), T = TEMAS[tema], l = votos(e, tema).map(x => ({ id: x.id, v: x.v + (R().dado(e) - .5) * 26 })), sim = l.filter(x => x.v > 3).map(x => x.id), nao = l.filter(x => x.v < -3).map(x => x.id), fora = l.filter(x => Math.abs(x.v) <= 3).map(x => x.id), passou = sim.length > nao.length;
    e.acoes--; e.onu.mes = e.mes; const feito = passou ? R().aplica(e, T.ef, 'Proposta na ONU') : R().aplica(e, { prest: -3 }, 'Proposta na ONU');
    if (passou) { e.onu.sim++; R().marco(e, `A ONU aprovou a proposta “${T.nome}”, apresentada pelo governo {do:M}.`, {}, 4); } else e.onu.nao++;
    R().confere(e); return { e, feito, passou, sim, nao, fora, tema: T };
  }
  // mediar uma guerra entre outros países
  function media(e0, k) {
    const e = R().copia(e0), w = e.outras[k]; if (!w || e.acoes < 1 || e.feitas.includes('media')) return { e: e0, feito: [] };
    const c = chanceMedia(e, w); e.acoes--; e.feitas.push('media'); if (R().dado(e) >= c.chance) return { e, aceito: false, feito: R().aplica(e, { prest: -1 }, 'Mediação'), motivos: c, w };
    e.outras.splice(k, 1); mexeOutros(e, w.A, w.B, 25); R().marco(e, 'O governo {do:M} conseguiu a paz entre os governos {do:A} e {do:B}.', w, 5);
    return { e, aceito: true, feito: R().aplica(e, { prest: 9, tensao: -11, aprov: 3, relA: 12, relB: 12 }, 'Mediação', w), motivos: c, w };
  }
  const chanceMedia = (e, w) => soma([['Guerras são teimosas', -10], ['Seu prestígio', (e.prest - 50) * .35], ['Relação com os dois lados', (relacao(e, w.A) + relacao(e, w.B)) * .1], ['Tempo de guerra', Math.min(12, (e.mes - w.desde) * 2)]]);

  // ---------- o mês dos outros ----------
  const BOAS = [['Os governos {do:A} e {do:B} assinaram um acordo comercial.', 4, -2], ['Cientistas {do:A} e {do:B} anunciaram uma descoberta em conjunto.', 3, -1], ['Os governos {do:A} e {do:B} criaram bolsas para trocar estudantes.', 3, -1], ['Tropas {do:A} e {do:B} treinaram juntas.', 3, 1], ['Os governos {do:A} e {do:B} vão construir um porto juntos.', 4, -1]];
  const DEGELO = [['Os governos {do:A} e {do:B} voltaram a trocar embaixadores.', 8, -4], ['Os governos {do:A} e {do:B} marcaram uma conversa depois de meses de silêncio.', 6, -3], ['Os governos {do:A} e {do:B} trocaram prisioneiros.', 7, -3]];
  const RUINS = [['O governo {do:A} expulsou diplomatas {do:B}.', -6, 4], ['O governo {do:A} proibiu a entrada de produtos {do:B}.', -5, 2], ['Navios {do:A} e {do:B} quase bateram em alto-mar.', -5, 4], ['As conversas entre os governos {do:A} e {do:B} terminaram sem acordo.', -3, 2], ['O governo {do:A} acusou o governo {do:B} de espionagem.', -5, 3]];
  const SOLO = [['O parlamento {do:A} aprovou mais dinheiro para a defesa.', { tensao: 2 }], ['O governo {do:A} ofereceu mediar um conflito distante.', { tensao: -3 }], ['Uma onda de calor bateu recorde {no:A}.', {}], ['Uma safra recorde {no:A} baixou o preço da comida.', {}, 1, -1], ['Uma seca {no:A} encareceu a comida no mundo todo.', { tensao: 1 }, 1, 1], ['O preço da energia disparou depois de um acidente num oleoduto {do:A}.', { tensao: 1 }, 0, 1], ['A descoberta de um campo de gás {no:A} baixou o preço da energia.', {}, 0, -1], ['Uma greve parou os portos {do:A} por uma semana.', {}], ['O governo {do:A} mandou um robô para Marte.', {}]];
  function mes(e) {
    const l = ativos(e), aliados = e.trat.filter(t => t.t === 'alianca').map(t => t.com);
    for (const p of l) { // a relação com você também anda sozinha
      let v = -(e.rel[p.id] || 0) * .012; if (tem(e, p.id, 'comercio')) v += .45; if (tem(e, p.id, 'alianca')) v += .3; if (e.sanc[p.id] != null) v -= .9; for (const a of aliados) if (a !== p.id && entre(e, a, p.id) < -50) v -= .35;
      if (p.id === e.rival && !Guerra.com(e, p.id)) v -= (tem(e, p.id, 'comercio') ? .5 : 1) * .9 * R().nivel(e).mundo;
      if (v) mexe(e, p.id, v); const r = relacao(e, p.id);
      if (e.sancE[p.id] != null) { if (r > -40 && R().dado(e) < .3) delete e.sancE[p.id]; } else if (r < -72 && !Guerra.com(e, p.id) && R().dado(e) < .02) { e.sancE[p.id] = e.mes; e.noticias.push({ x: 'O governo {do:A} aplicou sanções contra o seu país.', A: p.id, seu: 1, feito: [] }); }
    }
    const noticia = (x, a, b, feito = []) => e.noticias.push({ x, A: a, B: b, feito }), outros = l.filter(p => !Guerra.com(e, p.id));
    for (let i = CENARIOS[e.cen].noticias ? 1 : 0; i < 2 && outros.length > 2; i++) {
      const a = R().sorteia(e, outros);
      if (R().dado(e) < .4) { const [x, ef, rec, s] = R().sorteia(e, SOLO), tudo = { ...ef }; if (rec != null) tudo.eco = lim(e.res[rec] / 100, -.8, .8) * .45 * s; noticia(x, a.id, null, R().aplica(e, tudo, 'Notícias do mundo')); continue; }
      let t = R().dado(e) * outros.reduce((s, p) => s + (p === a ? 0 : .2 + Math.abs(entre(e, a.id, p.id)) / 100), 0), b = null; for (const p of outros) if (p !== a) { t -= .2 + Math.abs(entre(e, a.id, p.id)) / 100; if (t <= 0) { b = p; break; } } b = b || outros.find(p => p !== a);
      const r = entre(e, a.id, b.id), h = e.temp[a.id], calmo = R().dado(e) < { n: .42, c: .38, a: .2, m: .62 }[h], [x, v, ten] = R().sorteia(e, r > 28 ? BOAS : r > -15 ? (calmo ? BOAS : RUINS) : calmo ? DEGELO : RUINS);
      mexeOutros(e, a.id, b.id, v); noticia(x, a.id, b.id, R().aplica(e, { tensao: ten }, 'Notícias do mundo'));
    }
    // guerras entre os outros: só quando o mundo já está nervoso
    for (const w of e.outras.slice()) { R().muda(e, 'tensao', 1.3, 'Guerra entre outros países'); if (e.mes >= w.ate) { e.outras = e.outras.filter(x => x !== w); mexeOutros(e, w.A, w.B, 22); noticia('A guerra entre os governos {do:A} e {do:B} terminou com um tratado.', w.A, w.B, R().aplica(e, { tensao: -7 }, 'Fim de guerra entre outros')); } }
    if (!e.mundial && !e.outras.length && e.tensao > 58 && R().dado(e) < (e.tensao - 55) / 220) {
      const ps = []; for (const a of outros) for (const b of outros) if (a.id < b.id && entre(e, a.id, b.id) < -68) ps.push([a.id, b.id]);
      if (ps.length) { const [A, B] = R().sorteia(e, ps); e.outras.push({ A, B, desde: e.mes, ate: e.mes + 4 + Math.floor(R().dado(e) * 6) }); noticia('Começou uma guerra entre os governos {do:A} e {do:B}.', A, B, R().aplica(e, { tensao: 9, eco: -.2 }, 'Guerra entre outros países')); R().marco(e, 'Começou uma guerra entre os governos {do:A} e {do:B}.', { A, B }, 2); const al = aliados.find(x => x === A || x === B); if (al) e.fila.push({ id: 'p-socorro', A: al, B: al === A ? B : A }); }
    }
    // o rival: some quando vocês se acertam, e outro pode aparecer meses depois
    if (e.mundial) return;
    if (e.rival) { const p = R().pais(e.rival); if (e.ocup.includes(e.rival) || tem(e, e.rival, 'alianca') || (tem(e, e.rival, 'pacto') && relacao(e, e.rival) > 0) || relacao(e, e.rival) > 45) { if (!e.ocup.includes(e.rival)) { e.noticias.push({ x: 'O governo {do:A} deixou de tratar o seu país como rival.', A: p.id, seu: 1, feito: R().aplica(e, { prest: 2, tensao: -3 }, 'Fim da rivalidade') }); R().marco(e, 'O governo {do:M} encerrou a rivalidade com o governo {do:A}.', { A: p.id }, 3); } e.rival = null; e.proxRival = e.mes + 7 + Math.floor(R().dado(e) * 8); } }
    else if (e.mes >= e.proxRival && !e.guerras.length) { escolheRival(e); if (e.rival) e.noticias.push({ x: 'O governo {do:A} começou a disputar espaço com o seu país.', A: e.rival, seu: 1, feito: [] }); }
    // ameaça contra você: nasce de relação ruim, temperamento e fraqueza
    e.semAmeaca++; if (e.semAmeaca > 7 && e.guerras.length < 1) for (const p of l) if (R().dado(e) < risco(e, p.id) * .07) { e.semAmeaca = 0; e.fila.push({ id: 'p-ultimato', A: p.id }); break; }
  }
  // de 0 a 1 ou mais: vontade de atacar você
  function risco(e, id) {
    const p = R().pais(id), r = relacao(e, id); if (r > -35 || !p.modo || tem(e, id, 'alianca')) return 0;
    return (-r - 35) / 65 * { n: .5, c: .4, a: 1.6, m: .2 }[e.temp[id]] * lim(Exercito.forca(e, id) / defesa(e), .15, 1.8) * (.4 + e.tensao / 90) * (tem(e, id, 'pacto') ? .2 : 1) * (Exercito.nuclear(e) ? .4 : 1) * (id === e.rival ? 1.8 : 1) * R().nivel(e).mundo;
  }

  // ---------- propostas que chegam a você ----------
  function proposta(e) {
    e.semProposta++; if (R().dado(e) > .3 + e.semProposta * .2) return null; const l = ativos(e).filter(p => !Guerra.com(e, p.id) && Mundial.lado(e, p.id) !== 'eles'), tenta = [];
    for (const p of l) {
      const r = relacao(e, p.id), h = e.temp[p.id], id = p.id, poe = (t, w, B) => tenta.push({ q: { id: t, A: id, ...(B && { B }) }, w });
      if (!tem(e, id, 'comercio') && r > -5 && e.sanc[id] == null && tende(e, id, 'comercio').total > 4) poe('p-comercio', h === 'n' ? 3 : 1.4);
      if (!tem(e, id, 'alianca') && r > 42 && tende(e, id, 'alianca').total > 0) poe('p-alianca', 1.3);
      if (!tem(e, id, 'pacto') && !tem(e, id, 'alianca') && r < 30 && r > -60 && h !== 'a') poe('p-pacto', .5);
      if (r > -20 && p.pib < R().pais(e.pais).pib * .7) poe('p-ajuda', .45); if (r > 5 && e.res.some((v, i) => v >= 15 && p.res[i] <= -15)) poe('p-compra', .8);
      if (r > 10) { const c = l.find(c => c !== p && entre(e, id, c.id) < -55 && relacao(e, c.id) < 45 && !tem(e, c.id, 'alianca') && e.sanc[c.id] == null); if (c) poe('p-sancao', .7, c.id); }
      if (r < -28) poe('p-reclama', h === 'a' ? 1.6 : .7);
    }
    if (!tenta.length) return null; let t = R().dado(e) * tenta.reduce((s, x) => s + x.w, 0); for (const x of tenta) { t -= x.w; if (t <= 0) { if (e.ultProp === x.q.id + x.q.A) return null; e.ultProp = x.q.id + x.q.A; e.semProposta = 0; return x.q; } } return null;
  }
  return { TEMPERAMENTO, LIDERES, DIPLOMACIA, TEMAS, ESPERA, laco, ativos, dist, relacao, entre, mexe, tem, comeca, ganho, efeitos, firma, rompe, tende, soma, pode, faz, tiraSancao, rasga, votos, previaVotos, onu, media, chanceMedia, mes, risco, defesa, proposta, escolheRival };
})();

// As propostas e os momentos de guerra usam o mesmo molde das crises. op pode depender da situação (e) e dos países (q).
const PROPOSTAS = {
  'p-comercio': { t: 'Proposta de comércio', x: (e, q) => { const p = Regras.pais(q.A), n = ['energia', 'comida', 'indústria', 'tecnologia'], quer = n.filter((_, i) => p.res[i] <= -15 && e.res[i] >= 15), da = n.filter((_, i) => p.res[i] >= 15 && e.res[i] <= -15); return `O governo {do:A} quer um acordo comercial.${quer.length ? ` Eles precisam de ${quer.join(' e ')}.` : ''}${da.length ? ` E têm ${da.join(' e ')} para vender.` : ''} Para você, vale cerca de ${String(Mundo.ganho(e, q.A)).replace('.', ',')} ponto de crescimento por ano.`; }, op: [
    { t: 'Assinar', nota: 'Comércio com eles todo mês.', x: 'Acordo assinado. Os primeiros navios já estão carregando.', ef: { aprov: 1 }, faz: (e, q) => { const a = Mundo.relacao(e, q.A); Mundo.firma(e, q.A, 'comercio'); return { feito: [['rel:' + q.A, Mundo.relacao(e, q.A) - a]] }; } },
    { t: 'Pedir condições melhores', nota: 'Eles podem aceitar ou ir embora.', x: '', ef: {}, faz: (e, q) => { if (Regras.dado(e) < .35 + e.prest / 250) { Mundo.firma(e, q.A, 'comercio'); return { x: 'Eles resmungam e aceitam. O acordo sai com um bônus para você.', feito: Regras.aplica(e, { caixa: .12, prest: 1 }, 'Proposta de comércio', q) }; } return { x: 'Eles se levantam da mesa e vão embora sem acordo.', feito: Regras.aplica(e, { relA: -7 }, 'Proposta de comércio', q) }; } },
    { t: 'Recusar', x: 'A delegação volta para casa de mãos vazias.', ef: { relA: -5 } }] },
  'p-alianca': { t: 'Convite para uma aliança', x: (e, q) => { const p = Regras.pais(q.A), r = Mundo.ativos(e).filter(c => c.id !== q.A && Mundo.entre(e, c.id, q.A) < -45).slice(0, 3).map(c => c.nome); return `O governo {do:A} propõe uma aliança de defesa. As Forças deles valem ${Math.round(Exercito.forca(e, q.A))} de 100.${r.length ? ` Países que podem não gostar: ${r.join(', ')}.` : ''}`; }, op: [
    { t: 'Assinar a aliança', nota: 'Um defende o outro em caso de ataque.', x: 'A partir de hoje, um ataque a um é um ataque aos dois.', ef: { prest: 2, tensao: 1 }, faz: (e, q) => { const a = Mundo.relacao(e, q.A); Mundo.firma(e, q.A, 'alianca'); return { feito: [['rel:' + q.A, Mundo.relacao(e, q.A) - a]] }; } },
    { t: 'Oferecer só um pacto', nota: 'Só a promessa de não atacar.', x: 'Não é o que eles queriam, mas é um começo.', ef: { relA: 2, tensao: -1 }, faz: (e, q) => { Mundo.firma(e, q.A, 'pacto'); } },
    { t: 'Recusar', x: 'O convite volta para a gaveta.', ef: { relA: -9 } }] },
  'p-pacto': { t: 'Pacto de não agressão', x: 'O governo {do:A} propõe um pacto: nenhum dos dois ataca o outro, aconteça o que acontecer.', op: [
    { t: 'Assinar', nota: 'Nenhum dos dois ataca o outro.', x: 'As tropas dos dois lados podem descansar.', ef: { tensao: -2, prest: 1 }, faz: (e, q) => { const a = Mundo.relacao(e, q.A); Mundo.firma(e, q.A, 'pacto'); return { feito: [['rel:' + q.A, Mundo.relacao(e, q.A) - a]] }; } },
    { t: 'Recusar', x: 'Eles anotam a recusa e reforçam a guarda.', ef: { relA: -8, tensao: 1 } }] },
  'p-ajuda': { t: 'Pedido de ajuda', x: 'O governo {do:A} passa por um momento difícil e pede dinheiro e remédios ao seu país.', op: [
    { t: 'Ajudar com tudo', x: 'O gesto aparece na primeira página dos jornais de lá.', ef: { caixa: -.18, relA: 18, prest: 3, aprov: -1 } },
    { t: 'Mandar um pouco', x: 'É pouco, mas chega depressa.', ef: { caixa: -.06, relA: 7, prest: 1 } },
    { t: 'Dizer que não dá', x: 'O embaixador agradece com um sorriso curto.', ef: { relA: -8 } }] },
  'p-compra': { t: 'Compra urgente', x: (e, q) => { const p = Regras.pais(q.A), i = e.res.findIndex((v, i) => v >= 15 && p.res[i] <= -15); return `O governo {do:A} quer comprar ${['energia', 'comida', 'máquinas e produtos de fábrica', 'tecnologia'][Math.max(0, i)]} do seu país, e paga bem. Mas vai faltar um pouco em casa.`; }, op: (e, q) => { const p = Regras.pais(q.A), i = Math.max(0, e.res.findIndex((v, i) => v >= 15 && p.res[i] <= -15)); return [
    { t: 'Vender tudo o que pedem', x: 'Os caminhões fazem fila no porto.', ef: { caixa: .28, ['r' + i]: -5, relA: 8, aprov: -2 } },
    { t: 'Vender a metade', x: 'Um bom negócio, sem exagero.', ef: { caixa: .14, ['r' + i]: -2, relA: 4 } },
    { t: 'Guardar para o seu povo', x: 'As prateleiras continuam cheias.', ef: { relA: -6, aprov: 2 } }]; } },
  'p-sancao': { t: 'De que lado você está?', x: 'O governo {do:A} vai aplicar sanções contra o governo {do:B} e pede que você faça o mesmo.', op: [
    { t: 'Aplicar também', nota: 'Também atrapalha um pouco o seu comércio.', x: 'O comunicado sai com as duas bandeiras.', ef: { relA: 16, relB: -26, tensao: 3 }, faz: (e, q) => { e.sanc[q.B] = e.mes; if (Regras.dado(e) < .5) e.sancE[q.B] = e.mes; Regras.marco(e, 'O governo {do:M} aplicou sanções contra o governo {do:B}, a pedido do governo {do:A}.', q, 2); } },
    { t: 'Criticar, sem sanções', x: 'Palavras duras, portos abertos.', ef: { relA: 3, relB: -8, tensao: 1 } },
    { t: 'Ficar de fora', x: 'Um lado se decepciona. O outro respira.', ef: { relA: -10, relB: 7, prest: -1 } }] },
  'p-reclama': { t: 'Reclamação oficial', x: 'O governo {do:A} diz que o seu país está atrapalhando os interesses deles e exige um pedido de desculpas.', op: [
    { t: 'Pedir desculpas', x: 'A nota é curta e resolve. Em casa, há quem ache fraqueza.', ef: { relA: 12, aprov: -4, tensao: -2 } },
    { t: 'Chamar para uma conversa', x: 'Três horas de reunião e um aperto de mão morno.', ef: { relA: 5, prest: 1 } },
    { t: 'Responder à altura', x: 'A resposta vira camiseta. E manchete.', ef: { relA: -11, aprov: 4, tensao: 3 } }] },
  'p-ultimato': { t: 'Ultimato', x: (e, q) => { const r = Exercito.forca(e, q.A) / Mundo.defesa(e); return `O governo {do:A} exige que o seu país ceda numa disputa antiga, e deu dez dias. ${r > 1.15 ? 'As Forças deles são maiores que as suas.' : r > .8 ? 'As Forças dos dois lados são parecidas.' : 'Com seus aliados, você é mais forte.'}`; }, op: [
    { t: 'Ceder', x: 'A crise passa. O orgulho dói.', ef: { caixa: -.2, aprov: -8, prest: -6, relA: 16, tensao: -3 } },
    { t: 'Ganhar tempo negociando', nota: 'Pode virar acordo ou virar guerra.', x: '', ef: {}, faz: (e, q) => { if (Regras.dado(e) < .3 + e.prest / 180 + { n: .15, c: .1, a: -.12, m: .25 }[e.temp[q.A]]) return { x: 'Depois de muitas noites sem dormir, sai um acordo discreto.', feito: Regras.aplica(e, { relA: 9, tensao: 1, prest: 2 }, 'Ultimato', q) }; e.pend.push({ mes: e.mes + 1, guerra: q.A }); return { x: 'As conversas fracassam. Os satélites mostram tropas em movimento.', feito: Regras.aplica(e, { tensao: 5, relA: -10 }, 'Ultimato', q) }; } },
    { t: 'Recusar', nota: 'Pode ser um blefe. Ou não.', x: '', ef: { aprov: 5, relA: -12, tensao: 6 }, faz: (e, q) => { if (Regras.dado(e) < Regras.lim(Mundo.risco(e, q.A) * .75, .08, .7)) { e.pend.push({ mes: e.mes + 1, guerra: q.A }); return { x: 'Você diz não. Os satélites mostram tropas em movimento.' }; } return { x: 'Você diz não. O prazo passa, e nada acontece. Era um blefe.' }; } }] },
  'p-socorro': { t: 'Um aliado em guerra', x: 'O governo {do:A} está em guerra com o governo {do:B} e lembra a aliança que vocês assinaram.', op: [
    { t: 'Mandar tropas', nota: 'Ajuda a guerra deles a acabar logo.', x: 'Suas tropas embarcam ao som da banda.', ef: { forca: -3, caixa: -.3, relA: 22, relB: -30, tensao: 5, aprov: -3, prest: 3 }, faz: (e, q) => { const w = e.outras.find(w => [w.A, w.B].includes(q.A)); if (w) w.ate = Math.min(w.ate, e.mes + 3); } },
    { t: 'Mandar dinheiro e armas', x: 'Os aviões de carga decolam de madrugada.', ef: { caixa: -.25, relA: 9, relB: -16, tensao: 2 } },
    { t: 'Ficar fora', nota: 'A aliança acaba.', x: 'O telefone toca, e você deixa tocar.', ef: { aprov: 2 }, faz: (e, q) => { const a = Mundo.relacao(e, q.A); Mundo.rompe(e, q.A, 'alianca'); return { x: 'A aliança acabou ali. Os outros países também tomaram nota.', feito: [['rel:' + q.A, Mundo.relacao(e, q.A) - a], ['prest', Regras.muda(e, 'prest', -5, 'Aliado abandonado')]] }; } }] },
  'p-paz': { t: 'Pedido de paz', x: 'O governo {do:A} mandou uma carta pedindo o fim da guerra. As tropas deles estão cansadas.', op: (e, q) => { const g = Guerra.com(e, q.A), so = t => (e, q) => { const w = Guerra.com(e, q.A); return w ? { feito: Guerra.acaba(e, w, t) } : {}; }; return [
    { t: 'Paz sem vencedor', nota: 'A guerra acaba hoje.', x: 'Os sinos tocam nos dois países.', ef: {}, faz: so('empate') },
    ...(g && g.frente > 25 ? [{ t: 'Aceitar, se pagarem pela guerra', nota: 'A guerra acaba hoje, com dinheiro para você.', x: 'Eles assinam, de cabeça baixa.', ef: {}, faz: so('recebe') }] : []),
    { t: 'Continuar a guerra', nota: 'Suas tropas seguem na frente de batalha.', x: 'A carta fica sem resposta.', ef: { aprov: -2, tensao: 2 } }]; } },
  'p-mediador': { t: 'Alguém quer mediar', x: 'O governo {do:B} se oferece para mediar a paz entre você e o governo {do:A}.', op: [
    { t: 'Aceitar a mediação', nota: 'Tem boa chance de acabar com a guerra.', x: '', ef: { relB: 6 }, faz: (e, q) => { const g = Guerra.com(e, q.A); if (g && Regras.dado(e) < .75) return { x: 'As conversas numa cidade neutra dão certo. A guerra acabou.', feito: Guerra.acaba(e, g, 'empate') }; return { x: 'O outro lado abandona a mesa no terceiro dia. A guerra continua.' }; } },
    { t: 'Agradecer e recusar', x: 'A guerra continua.', ef: { relB: -5, prest: -2 } }] },
  'p-vitoria': { t: 'Vitória', x: 'A capital {do:A} se rendeu. O tratado está em branco, esperando por você.', op: e => [
    { t: 'Cobrar um pagamento', nota: 'Dinheiro e aprovação, mas eles guardam rancor.', x: 'Eles vão pagar durante anos. E lembrar durante décadas.', ef: {}, faz: (e, q) => { const g = Guerra.com(e, q.A); return g ? { feito: Guerra.acaba(e, g, 'recebe') } : {}; } },
    { t: 'Fazer um acordo generoso', nota: 'Prestígio, menos tensão e uma relação nova.', x: 'Você ajuda a reconstruir o que a guerra quebrou. O mundo se surpreende.', ef: { caixa: -.2 }, faz: (e, q) => { const g = Guerra.com(e, q.A); return g ? { feito: Guerra.acaba(e, g, 'acordo') } : {}; } },
    Regime.conquista(e) ? { t: 'Anexar o país', nota: 'Ele passa a fazer parte do seu, com as terras, a economia e as tropas. Os países pequenos da região vêm junto.', x: 'Os marcos da fronteira foram arrancados naquela tarde. O mapa da sua parede já não serve mais.', ef: {}, faz: (e, q) => { const g = Guerra.com(e, q.A); return g ? { feito: Guerra.acaba(e, g, 'anexa') } : {}; } } : { t: 'Ocupar o país', nota: 'Você fica com parte dos recursos, e o mundo se afasta.', x: 'Sua bandeira sobe num prédio que não é seu. Vai custar caro todo mês.', ef: {}, faz: (e, q) => { const g = Guerra.com(e, q.A); return g ? { feito: Guerra.acaba(e, g, 'ocupa') } : {}; } }] },
  'p-campanha': { t: 'Hora da campanha', x: e => `A votação que decide se você continua é daqui a dois meses. ${{ eleicao: 'O povo vai às urnas.', parlamento: 'Quem decide é o parlamento, de olho nas pesquisas.', partido: 'Quem decide é o congresso do partido, de olho no país.' }[Regras.sistema(e.pais)]} Como você quer chegar lá?`, op: [
    { t: 'Mostrar o que foi feito', nota: 'Vale mais se o país vai bem.', x: 'Você viaja o país com fotos de antes e depois.', ef: { caixa: -.05 }, faz: e => { e.campanha = Regras.lim((e.eco - e.base.eco) * 2 + (e.aprov - 45) * .06, -2, 5); } },
    { t: 'Prometer dinheiro a todos', nota: 'Vale um pouco na votação.', x: 'As promessas agradam. A conta vem depois.', ef: { caixa: -.6, aprov: 5 }, faz: e => { e.campanha = 1; } },
    { t: 'Atacar os adversários', nota: 'Pode render muitos votos ou custar alguns.', x: 'Os debates viram gritaria. Dá audiência.', ef: { prest: -3, aprov: -1 }, faz: e => { e.campanha = Regras.dado(e) < .5 ? 5 : -3; } }] }
};
