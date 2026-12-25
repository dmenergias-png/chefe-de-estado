// As contas do jogo. Não sabe nada da tela: recebe a situação e o que foi feito, e devolve a situação seguinte.
// Dinheiro (caixa e custos) é sempre em % da economia anual do país, para valer igual para todos.
// Usa Mundo (computador.js) para os outros países e Guerra (guerra.js) para os conflitos.
const Regras = (() => {
  const MANDATO = 48, LIMITE_DIVIDA = -25, VERSAO = 6;
  const FAIXA = { eco: [-12, 12], aprov: [0, 100], forca: [1, 100], prest: [0, 100], tensao: [0, 100], perigo: [0, 100], caixa: [-999, 999] };
  // crescimento normal de cada país, em % por ano: estimativas do jogo
  const RITMO = { BRA: 2.2, ARG: 2.5, MEX: 1.6, USA: 2.1, CAN: 1.7, PRT: 1.9, ESP: 2.1, FRA: 1.1, GBR: 1.3, DEU: .9, ITA: .7, RUS: 1.2, CHN: 4.4, IND: 6.3, JPN: .8, KOR: 2, ZAF: 1.3 };
  // cada nível (0, 1, 2): dinheiro em % ao ano e efeito na economia e na aprovação
  const ORCAMENTO = {
    imposto: { nome: 'Impostos', niveis: ['Baixo', 'Médio', 'Alto'], caixa: [27, 31, 34.5], eco: [.6, 0, -.7], aprov: [6, 0, -9], sobre: 'Alto enche o caixa, mas freia a economia e irrita o povo.' },
    saude: { nome: 'Saúde e educação', niveis: ['Pouco', 'Normal', 'Muito'], caixa: [-7.5, -9, -11], eco: [-.3, 0, .4], aprov: [-9, 0, 7], sobre: 'Agrada ao povo e ajuda a economia.' },
    obras: { nome: 'Obras', niveis: ['Pouco', 'Normal', 'Muito'], caixa: [-2.8, -4, -5.7], eco: [-.6, 0, .7], aprov: [-2, 0, 2], sobre: 'É o gasto que mais move a economia.' },
    defesa: { nome: 'Defesa', niveis: ['Pouco', 'Normal', 'Muito'], caixa: [-2, -3, -4.6], eco: [0, 0, 0], aprov: [0, 0, -1], sobre: 'Muda as Forças devagar.' },
    social: { nome: 'Ajuda social', niveis: ['Pouco', 'Normal', 'Muito'], caixa: [-8.6, -10, -11.8], eco: [-.1, 0, .1], aprov: [-9, 0, 7], sobre: 'Protege os mais pobres e segura a aprovação.' }
  };
  const GRUPO = 'Exército e armas', FIXO = -3; // funcionários, prédios e o resto da máquina
  const REFORMA = { passo: .5, teto: 2.5 }; // quanto cada reforma soma ao crescimento por ano, e até onde dá para ir
  const ACOES = {
    obra: { nome: 'Mutirão de consertos', grupo: 'Em casa', custo: .25, ef: { eco: .3, aprov: 1.5 }, sobre: 'Ruas, praças e luz. Ajuda agora e de novo quando terminar.' },
    social: { nome: 'Programa social', grupo: 'Em casa', custo: .2, ef: { aprov: 4 }, sobre: 'Dinheiro direto para quem precisa.' },
    reforma: { nome: 'Reforma', grupo: 'Em casa', custo: 0, ef: { aprov: -4, eco: .3 } },
    discurso: { nome: 'Discurso à nação', grupo: 'Em casa', custo: 0, ef: { aprov: 2.5 }, sobre: 'Funciona melhor quando a economia vai bem.' },
    energia: { nome: 'Investir em energia', grupo: 'Recursos', custo: .2, rec: 0 },
    comida: { nome: 'Investir em comida', grupo: 'Recursos', custo: .2, rec: 1 },
    industria: { nome: 'Investir em indústria', grupo: 'Recursos', custo: .2, rec: 2 },
    tecnologia: { nome: 'Investir em tecnologia', grupo: 'Recursos', custo: .2, rec: 3 },
    cupula: { nome: 'Receber uma cúpula', grupo: 'Mundo', custo: .15, ef: { prest: 5, tensao: -3 }, sobre: 'Líderes de fora na sua capital.' },
    // exército (exercito.js): arm diz o que compra; base, quanto das Forças fica para sempre
    soldados: { nome: 'Recrutar soldados', grupo: 'Exército e armas', custo: .12, ef: { forca: 1.6, aprov: -1 }, arm: 'soldados', base: 1.2, sobre: 'Barato. Ajuda a segurar a linha de frente.' },
    tanques: { nome: 'Comprar tanques', grupo: 'Exército e armas', custo: .2, ef: { forca: 2.2, tensao: 1 }, arm: 'tanques', base: 1.8, sobre: 'Ajudam a avançar nas guerras.' },
    avioes: { nome: 'Comprar aviões', grupo: 'Exército e armas', custo: .3, ef: { forca: 3, tensao: 1 }, arm: 'avioes', base: 2.5, sobre: 'Ajudam em qualquer guerra, atacando ou defendendo.' },
    navios: { nome: 'Construir navios', grupo: 'Exército e armas', custo: .25, ef: { forca: 2.4, tensao: 1 }, arm: 'navios', base: 2, sobre: 'Facilitam as guerras longe de casa.' },
    exercicio: { nome: 'Exercício militar', grupo: 'Exército e armas', custo: .08, ef: { forca: 2, prest: 1, tensao: 3 }, sobre: 'Mostra força e deixa o mundo nervoso.' },
    agencia: { nome: 'Agência secreta', grupo: 'Exército e armas', custo: .18, ef: {} },
    digital: { nome: 'Defesa digital', grupo: 'Exército e armas', custo: .2, ef: { prest: 1 } },
    antimissil: { nome: 'Escudo antimísseis', grupo: 'Exército e armas', custo: .4, ef: { forca: 1, tensao: 1 } },
    nuclear: { nome: 'Programa nuclear', grupo: 'Exército e armas', custo: .5, ef: { tensao: 4, prest: -3 } }
  };
  // Dificuldade. caixa e aprov: como o governo começa; povo: paciência (soma no alvo da aprovação); renda: sobra ou falta por ano, em % da economia;
  // crise e sorte: peso do lado ruim e do lado bom das crises; perigo: ritmo do perigo do cenário; mundo: ousadia dos outros; tensao: tensão de costume;
  // oposicao: pontos que o outro lado leva na votação; meta: quanto acima do normal o país precisa crescer no objetivo econômico.
  const NIVEIS = {
    facil: { nome: 'Fácil', sobre: 'Cofre cheio e povo paciente. Bom para aprender.', caixa: 5, aprov: 60, povo: 7, renda: .4, crise: .75, sorte: 1.1, perigo: .8, mundo: .5, tensao: -5, oposicao: 0, meta: 4.5 },
    medio: { nome: 'Médio', sobre: 'Dá para errar, mas não muito.', caixa: 2, aprov: 54, povo: 0, renda: 0, crise: 1, sorte: 1, perigo: 1, mundo: 1, tensao: 0, oposicao: 3, meta: 6 },
    dificil: { nome: 'Difícil', sobre: 'Cofre vazio, povo impaciente e crises mais pesadas.', caixa: 0, aprov: 49, povo: -2, renda: -.35, crise: 1.25, sorte: .93, perigo: 1.2, mundo: 1.6, tensao: 2, oposicao: 3, meta: 6.5 },
    impossivel: { nome: 'Impossível', sobre: 'Dívida, protestos e um mundo hostil desde o primeiro dia. Quase ninguém chega ao fim.', caixa: -6, aprov: 42, povo: -6, renda: -1, crise: 1.65, sorte: .82, perigo: 1.75, mundo: 3.2, tensao: 12, oposicao: 5, meta: 6 }
  };
  const nivel = e => NIVEIS[e.nivel];
  const PARLAMENTO = 'CAN PRT ESP GBR DEU ITA IND JPN ZAF'.split(' '), PARTIDO = ['CHN'];
  const sistema = id => PARLAMENTO.includes(id) ? 'parlamento' : PARTIDO.includes(id) ? 'partido' : 'eleicao';

  // ---------- ajudantes ----------
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), copia = e => JSON.parse(JSON.stringify(e));
  const INDICE = {}; for (const p of PAISES) INDICE[p.id] = p; const pais = id => INDICE[id];
  const dado = e => { e.sem = (e.sem + 0x6D2B79F5) | 0; let t = Math.imul(e.sem ^ (e.sem >>> 15), 1 | e.sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const sorteia = (e, l) => l[Math.floor(dado(e) * l.length)];
  const cenario = e => CENARIOS[e.cen], arr = (v, c = 1) => Math.round(v * c) / c;
  const foto = e => [arr(e.eco, 10), arr(e.aprov), arr(e.caixa, 100), arr(e.forca), arr(e.prest), arr(e.tensao), arr(e.perigo)]; // um retrato do mês, para os gráficos
  const marco = (e, x, q = {}, p = 1) => { e.marcos.push({ mes: e.mes, x, A: q.A, B: q.B, p }); };

  // muda um medidor e anota de onde veio
  function muda(e, m, v, por) {
    if (!v) return 0;
    const antes = e[m]; e[m] = lim(antes + v, ...FAIXA[m]); const d = e[m] - antes; if (!d) return 0;
    const l = e.porque[m] = e.porque[m] || [], igual = l.find(x => x[0] === por); if (igual) igual[1] += d; else l.push([por, d]);
    return d;
  }
  // chaves: medidores, r0 a r3 (recursos), relA e relB (relação com os países do papel A e B)
  function aplica(e, ef, por, q = {}) {
    const feito = [];
    for (const [k, v] of Object.entries(ef)) {
      if (k === 'relA' || k === 'relB') { const id = q[k[3]]; if (id && id !== e.pais) feito.push(['rel:' + id, Mundo.mexe(e, id, v)]); }
      else if (k === 'apoio') feito.push([k, Regime.apoia(e, v)]);
      else if (k === 'cofre' || k === 'votos') { const a = e.corr[k]; e.corr[k] = Math.max(0, a + v); feito.push([k, e.corr[k] - a]); }
      else if (/^r\d$/.test(k)) { const i = +k[1], a = e.res[i]; e.res[i] = lim(a + v, -100, 100); feito.push([k, e.res[i] - a]); }
      else feito.push([k, muda(e, k, v, por)]);
    }
    return feito.filter(f => f[1]);
  }
  // vai um pouco na direção do alvo, e cada parte do alvo vira um motivo
  function caminha(e, m, passo, base, partes) {
    const natural = passo * (base - e[m]); muda(e, m, natural, natural < 0 ? 'Desgaste natural' : 'Recuperação natural');
    for (const [por, v] of partes) muda(e, m, passo * v, por);
  }

  // ---------- começo ----------
  function nova(id, semente, { cen = 'hoje', obj = 'eco', nivel: n = 'medio', nome = '' } = {}) {
    const p = pais(id), s = CENARIOS[cen], N = NIVEIS[n], prest = Math.round(30 + p.forca * .45), tensao = s.tensao + N.tensao;
    const e = {
      v: VERSAO, pais: id, cen, obj, nivel: n, nome, raiz: semente | 0, sem: semente | 0, mes: 0, mandato: 1, ate: MANDATO, acoes: 3,
      caixa: N.caixa, eco: RITMO[id] || 2, aprov: N.aprov, forca: p.forca, prest, tensao, perigo: s.perigo ? s.perigo.inicio : 0,
      res: p.res.slice(), res0: p.res.slice(), base: { eco: RITMO[id] || 2, forca: p.forca, prest, tensao },
      orc: { imposto: 1, saude: 1, obras: 1, defesa: 1, social: 1 }, reforma: 0, pib: 1, pib0: 1, baixa: 0, semCrise: 0,
      fad: {}, feitas: [], usadas: {}, pend: [], fila: [], crise: null, noticias: [], porque: {}, ultimo: {}, fim: null,
      hist: [], marcos: [], decisoes: [], campanha: 0, invadido: 0
    };
    Exercito.comeca(e); Secreto.comeca(e); Mundo.comeca(e); Regime.comeca(e); Corrupcao.comeca(e); Obras.comeca(e); Tarefas.comeca(e); comecos(e); e.hist.push(foto(e)); e.crise = tiraCrise(e, true); return e;
  }
  const comecos = e => { e.pib0 = e.pib; e.inicio = e.mes; e.comeco = { caixa: e.caixa, eco: e.eco, aprov: e.aprov, forca: e.forca, prest: e.prest, tensao: e.tensao, perigo: e.perigo, res: e.res.slice() }; e.onu0 = e.onu.sim; Obras.inicio(e); Tarefas.inicio(e); };

  // ---------- crises e propostas ----------
  // junta o texto pronto com os países da vez; op pode depender da situação
  function roteiro(e) {
    if (!e.crise) return null;
    const c = CRISES.find(x => x.id === e.crise.id) || PROPOSTAS[e.crise.id], q = e.crise;
    const op = typeof c.op === 'function' ? c.op(e, q) : c.op, N = nivel(e);
    // a dificuldade muda o tamanho dos efeitos das crises, e a tela já mostra o valor mudado
    const pesa = ef => ef && Object.fromEntries(Object.entries(ef).map(([k, v]) => [k, v * (((k === 'tensao' || k === 'perigo') ? v > 0 : v < 0) ? N.crise : N.sorte)]));
    return { id: q.id, q, proposta: !!PROPOSTAS[q.id], t: c.t, x: typeof c.x === 'function' ? c.x(e, q) : c.x, op: PROPOSTAS[q.id] ? op : op.map(o => ({ ...o, ef: pesa(o.ef), ...(o.depois && { depois: { ...o.depois, ef: pesa(o.depois.ef) } }) })) };
  }
  // quem ainda pode aparecer numa crise: país com governo próprio e sem guerra com você
  const livres = e => Mundo.ativos(e).filter(p => !Guerra.com(e, p.id) && Mundial.lado(e, p.id) !== 'eles');
  function papeis(e) {
    if (livres(e).length < 2) return {}; const eu = pais(e.pais), perto = livres(e).sort((a, b) => Mundo.dist(eu, a) - Mundo.dist(eu, b)).slice(0, 7);
    const a = sorteia(e, perto), b = sorteia(e, perto.filter(p => p !== a)); return { A: a.id, B: b.id };
  }
  function tiraCrise(e, ja) {
    if (!ja && e.semCrise < 2 && dado(e) > (cenario(e).crises || .52)) { e.semCrise++; return null; }
    // quando você já tomou quase tudo, só servem as crises que não falam de outros países
    const vazio = livres(e).length < 6, pode = c => (!c.cen || c.cen === e.cen) && (!c.se || c.se(e)) && (!vazio || /^[dki]-/.test(c.id) || !(c.quem || /:[AB]\}|rel[AB]/.test(c.x + JSON.stringify(c.op)))), livre = (c, m) => e.usadas[c.id] == null || e.mes - e.usadas[c.id] > m;
    let l = CRISES.filter(c => pode(c) && e.usadas[c.id] == null); if (!l.length) l = CRISES.filter(c => pode(c) && livre(c, 24)); if (!l.length) return null;
    const suas = CRISES.filter(c => c.cen === e.cen && pode(c) && livre(c, 14)); if (suas.length && dado(e) < .5) l = suas; // no cenário, metade das crises é dele
    const certas = l.filter(c => c.se && !c.cen && !c.comum); if (certas.length && dado(e) < .4) l = certas; // as que nascem da sua situação vêm mais
    const c = sorteia(e, l); e.usadas[c.id] = e.mes; e.semCrise = 0; return { id: c.id, ...(c.quem ? c.quem(e) : papeis(e)) };
  }
  function decide(e0, i) {
    if (!e0.crise || e0.fim) return { e: e0, feito: [] };
    const e = copia(e0), c = roteiro(e), o = c.op[i], q = c.q, feito = o.semEf ? [] : aplica(e, o.ef || {}, c.t, q); // semEf: o efeito mostrado depende do sorteio
    if (o.depois && dado(e) < (o.depois.ch ?? 1)) { const [a, b] = o.depois.em; e.pend.push({ mes: e.mes + a + Math.floor(dado(e) * (b - a + 1)), por: c.t, x: o.depois.x, ef: o.depois.ef, A: q.A, B: q.B, c: c.id }); }
    const extra = o.faz ? o.faz(e, q) || {} : {};
    if (!c.proposta) e.decisoes.push([e.mes, c.id, i, q.A, q.B, Math.round(feito.reduce((t, f) => t + (f[0] in FAIXA && f[0] !== 'caixa' ? Math.abs(f[1]) : 0), 0))]);
    if (/^m-/.test(c.id)) Mundial.anota(e, c, o, extra.x || o.x);
    e.crise = e.fila.shift() || null; confere(e);
    return { e, feito: [...feito, ...(extra.feito || [])], titulo: o.t, texto: extra.x || o.x, quem: q };
  }

  // ---------- ações em casa ----------
  const peso = (e, a) => 1 / (1 + (e.fad[a] || 0));
  const cansa = (e, a) => { e.fad[a] = (e.fad[a] || 0) + 1; };
  function acoes(e) {
    const s = cenario(e), suas = Object.fromEntries(Object.entries(s.acoes || {}).map(([k, a]) => [k, { ...a, grupo: s.nome }]));
    return Object.entries({ ...suas, ...ACOES }).map(([id, a0]) => {
      const a = { ...a0, ...Exercito.acao(e, id, a0) }, q = peso(e, id), ef = a.rec != null ? { ['r' + a.rec]: 7 } : { ...a.ef };
      if (a.grupo === GRUPO && a.custo && Regime.reg(e) === 'ditadura') a.custo = Math.round(a.custo * 70) / 100;
      if (id === 'discurso' && e.eco < e.base.eco - .3) ef.aprov = 1;
      // a reforma ajuda um pouco na hora, e o resto vira crescimento que não se perde mais
      if (id === 'reforma') { const pc = v => v.toFixed(1).replace('.', ','), mais = Math.min(REFORMA.passo * q, REFORMA.teto - e.reforma), ja = e.reforma >= .05 ? ` As que você já fez somam ${pc(e.reforma)}%.` : ''; if (mais < .05) { a.cheio = `As reformas que cabiam já foram feitas.${ja}`; a.sobre = ''; } else a.sobre = `O povo reclama, mas a economia passa a crescer ${pc(mais)}% a mais por ano, para sempre.${ja}`; }
      return { id, ...a, ef: Object.fromEntries(Object.entries(ef).map(([k, v]) => [k, (k === 'tensao' || k === 'perigo' ? v < 0 : v > 0) ? v * q : v])), forte: q, feita: e.feitas.includes(id), pode: !e.fim && e.acoes > 0 && !e.feitas.includes(id) && !a.cheio };
    });
  }
  function agir(e0, id) {
    const a = acoes(e0).find(x => x.id === id); if (!a || !a.pode) return { e: e0, feito: [] };
    const e = copia(e0), feito = aplica(e, { ...(a.custo && { caixa: -a.custo }), ...a.ef }, a.nome);
    if (id === 'reforma') e.reforma = Math.min(REFORMA.teto, e.reforma + REFORMA.passo * a.forte);
    feito.push(...(Exercito.compra(e, id, a) || []).filter(f => f[1]));
    if (id === 'obra') e.pend.push({ mes: e.mes + 4 + Math.floor(dado(e) * 4), por: 'Mutirão pronto', x: 'O mutirão terminou. As ruas estão lisas, e as luzes acendem.', ef: { eco: .4 * a.forte, aprov: 3 * a.forte }, c: 'ob-estrada' });
    e.acoes--; e.feitas.push(id); cansa(e, id); confere(e); return { e, feito, ganhou: a.ganha };
  }
  function orcamento(e0, area, nivel) { const e = copia(e0); if (ORCAMENTO[area] && nivel >= 0 && nivel <= 2) e.orc[area] = nivel; return e; }

  // quanto entra e sai por mês com o orçamento atual, em % da economia
  function contas(e) {
    const c = a => ORCAMENTO[a].caixa[e.orc[a]] / 12, gastos = FIXO / 12 + ['saude', 'obras', 'defesa', 'social'].reduce((t, a) => t + c(a), 0);
    const impostos = c('imposto') + (nivel(e).renda + (e.eco - e.base.eco) * .35) / 12, juros = e.caixa < 0 ? e.caixa * .07 / 12 : 0, guerra = -Guerra.custo(e), tributo = Regime.renda(e) / 12, obras = -Obras.custo(e);
    return { impostos, gastos, juros, guerra, tributo, obras, saldo: impostos + gastos + juros + guerra + tributo + obras };
  }

  // ---------- objetivos ----------
  const cresceu = e => (e.pib / e.pib0 - 1) * 100, normal = e => ((1 + e.base.eco / 1200) ** MANDATO - 1) * 100;
  // ve: como vai cada item ([nome, valor, meta, unidade, 1 se precisa ficar abaixo]); regra: o que mais precisa valer; aviso: por que já não dá
  const conta = (e, t) => e.trat.filter(x => x.t === t).length, porNivel = (e, ...v) => v[Object.keys(NIVEIS).indexOf(e.nivel)];
  const objetivo = (grupo, nome, sobre, itens, regra, aviso) => ({ grupo, nome, sobre, ve(e) { const l = itens(e); return { feito: l.every(([, v, m, , menor]) => menor ? v < m : v >= m) && (!regra || regra(e)), itens: l, aviso: aviso ? aviso(e) : '' }; } });
  const OBJETIVOS = {
    perigo: objetivo('Este mundo', 'Vencer o perigo', 'Terminar o mandato com o perigo do cenário abaixo de 25.', e => [[cenario(e).perigo ? cenario(e).perigo.nome : 'Perigo', e.perigo, 25, '', 1]]),
    eco: objetivo('Em casa', 'Potência econômica', 'Fazer a economia crescer bem mais do que o normal do seu país.', e => [['Crescimento no mandato', cresceu(e), normal(e) + nivel(e).meta, '%']]),
    povo: objetivo('Em casa', 'Querido pelo povo', 'Terminar com a aprovação lá em cima.', e => [['Aprovação', e.aprov, porNivel(e, 72, 64, 54, 44), '']]),
    cofre: objetivo('Em casa', 'Cofre cheio', 'Guardar dinheiro para o futuro, sem largar o povo.', e => [['Caixa, em parte da economia', e.caixa, porNivel(e, 6, 5, 2, -4), '%'], ['Aprovação', e.aprov, porNivel(e, 50, 45, 42, 35), '']]),
    construtor: objetivo('Em casa', 'Mãos à obra', 'Entregar obras para o povo, como pontes, metrô, escolas e hospitais.', e => [['Obras entregues neste mandato', e.obras.total - e.obras.t0, porNivel(e, 6, 7, 7, 5), '']]),
    fartura: objetivo('Em casa', 'País que se basta', 'Investir em energia, comida, indústria e tecnologia até depender menos dos outros.', e => [['Pontos ganhos nos quatro recursos', e.res.reduce((t, x, i) => t + x - ((e.comeco.res || e.res0)[i]), 0), porNivel(e, 160, 170, 170, 120), '']]),
    voz: objetivo('Com o mundo', 'Voz do mundo', 'Fazer 2 alianças novas e aprovar 3 propostas na ONU.', e => [['Alianças novas', e.trat.filter(t => t.t === 'alianca' && t.desde >= e.inicio && t.desde >= 0).length, 2, ''], ['Propostas aprovadas', e.onu.sim - e.onu0, 3, '']]),
    comercio: objetivo('Com o mundo', 'Rei do comércio', 'Terminar com muitos acordos comerciais valendo ao mesmo tempo.', e => [['Acordos comerciais', conta(e, 'comercio'), porNivel(e, 9, 10, 11, 11), '']]),
    amigos: objetivo('Com o mundo', 'Amigo de todos', 'Terminar com muitos países que gostam de verdade de você.', e => [['Países com relação acima de 40', Mundo.ativos(e).filter(p => Mundo.relacao(e, p.id) >= 40).length, 9, '']]),
    respeito: objetivo('Com o mundo', 'Nome respeitado', 'Virar um dos países mais ouvidos do planeta.', e => [['Prestígio', e.prest, porNivel(e, 84, 88, 88, 84), '']]),
    paz: objetivo('Com o mundo', 'Paz armada', 'Terminar sem guerra no seu território, com a tensão mundial abaixo de 50 e sem perder Forças.', e => [['Tensão mundial', e.tensao, 50, '', 1], ['Forças', e.forca, e.comeco.forca - 1, '']], e => !e.invadido && !e.guerras.length, e => e.invadido ? 'Seu território já foi invadido neste mandato.' : ''),
    bloco: objetivo('Poder', 'Grande aliança', 'Juntar um bloco de aliados que promete lutar junto.', e => [['Alianças de defesa', conta(e, 'alianca'), 4, '']]),
    forca: objetivo('Poder', 'Potência militar', 'Deixar o exército muito mais forte do que no começo.', e => [['Forças', e.forca, Math.min(95, Math.round(e.comeco.forca) + porNivel(e, 18, 18, 16, 14)), '']]),
    bomba: objetivo('Poder', 'Potência nuclear', 'Terminar com armas nucleares e o escudo antimísseis completo.', e => [['Programa nuclear, em etapas', e.arm.nuc, 4, ''], ['Escudo antimísseis, em etapas', e.arm.escudo, 3, '']], e => e.arm.ogivas > 0),
    segredo: objetivo('Poder', 'Olhos em toda parte', 'Completar a agência secreta e a defesa digital, e ter espiões em 3 países.', e => [['Agência secreta, em etapas', e.sec, 3, ''], ['Defesa digital, em etapas', e.digital, 3, ''], ['Países com espiões seus', Mundo.ativos(e).filter(p => Secreto.sabe(e, p.id)).length, 3, '']]),
    imperio: objetivo('Poder', 'Conquistador', 'Terminar com 2 países ocupados ou anexados. O mundo não vai gostar.', e => [['Países ocupados ou anexados', e.ocup.filter(id => !(e.anex[id] || {}).com).length, 2, '']]),
    dominio: objetivo('Poder', 'Dono de meio mundo', 'Virar ditadura ou império e anexar 12 das 30 potências.', e => [['Potências anexadas', Regime.anexadas(e).length, 12, '']], null, e => Regime.conquista(e) ? '' : 'Para anexar, seu governo precisa virar ditadura ou império.'),
    coroa: objetivo('Poder', 'Coroa querida', 'Virar monarquia, com o respeito do povo e quem vai herdar já pronto.', e => [['Respeito pela coroa', Regime.reg(e) === 'monarquia' ? e.reg.apoio : 0, 66, ''], ['Preparo de quem vai herdar', Regime.reg(e) === 'monarquia' ? e.reg.herd : 0, 3, '']], null, e => Regime.reg(e) === 'monarquia' ? '' : 'Seu governo ainda não é uma monarquia.'),
    vitoria: objetivo('Poder', 'Vencer a guerra mundial', 'Entrar numa guerra mundial e levar o seu bloco à vitória.', e => [['Guerras mundiais vencidas', (e.mundiais || []).filter(m => m.como === 'vitoria' && !m.neutro && m.ate >= e.inicio).length, 1, '']])
  };
  // dá para trocar de objetivo 2 vezes por mandato, e só até faltar um ano para a votação
  const TROCA = 12, TROCAS = 2, restam = e => TROCAS - (e.trocas || 0), podeTrocar = e => !e.fim && restam(e) > 0 && e.ate - e.mes > TROCA;
  function trocaObjetivo(e0, k) {
    const o = OBJETIVOS[k]; if (!o || k === e0.obj || !podeTrocar(e0) || (k === 'perigo' && !cenario(e0).perigo)) return e0;
    const e = copia(e0); e.obj = k; e.trocas = (e.trocas || 0) + 1; marco(e, `O governo {do:M} mudou o objetivo do mandato: ${o.nome.toLowerCase()}.`, {}, 2); return e;
  }


  // ---------- votação no fim do mandato ----------
  function partesVoto(e) {
    return [['Aprovação do povo', (e.aprov - 50) * .62], ['Economia', lim((cresceu(e) - normal(e)) * .8, -7, 7)], ['Objetivo cumprido', OBJETIVOS[e.obj].ve(e).feito ? 5 : 0], ['Campanha', e.campanha], ['Apoio comprado', e.corr.votos], ['Parlamento fechado', Regime.eleito(e) && Regime.passo(e) ? -4 : 0], ['Desgaste de outro mandato', (1 - e.mandato) * 3], ['Guerra em andamento', emGuerra(e) ? -4 : 0], ...(e.mundiais || []).filter(m => m.ate >= e.inicio && !m.neutro).slice(-1).map(m => ({ vitoria: ['Vitória na guerra mundial', 6], derrota: ['Derrota na guerra mundial', -5], armisticio: ['Paz depois da guerra mundial', 2] })[m.como] || ['', 0]), ['Tarefas do governo', Tarefas.voto(e)], ['Força da oposição', -nivel(e).oposicao]].filter(p => p[1]);
  }
  function votacao(e) {
    const partes = partesVoto(e), acaso = (dado(e) - .5) * 4, pct = lim(50 + partes.reduce((t, p) => t + p[1], 0) + acaso, 8, 92);
    return { sistema: sistema(e.pais), pct: Math.round(pct * 10) / 10, partes, ganhou: pct >= 50 };
  }
  // quem vence pode seguir para outro mandato, com o mundo do jeito que ficou
  function segue(e0, obj) {
    if (!e0.voto || !e0.voto.ganhou) return e0;
    const e = copia(e0); Regime.venceuVoto(e); Corrupcao.vira(e); Object.assign(e, { fim: null, voto: null, mandato: e.mandato + 1, ate: e.ate + MANDATO, obj, acoes: 3, feitas: [], campanha: 0, invadido: 0, adiou: 0, trocas: 0 });
    muda(e, 'aprov', 6, 'Vitória na votação'); comecos(e); e.crise = tiraCrise(e, true); return e;
  }

  // Uma guerra não encerra a partida: enquanto ela dura, e nos 6 meses seguintes, o governo não cai por dívida nem por falta de apoio, e a votação espera.
  const emGuerra = e => e.guerras.length > 0 || !!e.mundial, protegido = e => emGuerra(e) || e.mes < e.folego;
  // no cenário de guerra nuclear, o relógio que chega a 100 não acaba com o jogo: ele dispara a guerra mundial
  function meiaNoite(e) {
    muda(e, 'perigo', -50, 'O relógio bateu'); const q = { A: e.rival || e.pais }, feito = [['aprov', muda(e, 'aprov', -8, 'A meia-noite')], ['eco', muda(e, 'eco', -2, 'A meia-noite')]]; if (e.dano) for (const p of Mundo.ativos(e)) if (Exercito.nuclear(e, p.id)) Exercito.fere(e, p.id, .85);
    e.noticias.push({ x: 'O relógio bateu meia-noite. Mísseis nucleares caíram sobre bases militares em vários países, antes que alguém conseguisse parar as máquinas.', seu: 1, c: 'nuc-meianoite', feito }); marco(e, 'O relógio do fim bateu meia-noite, e mísseis nucleares caíram em vários países.', q, 7);
    if (!e.mundial) { e.estopim = 'bomba'; e.tensao = 100; } else Mundial.conta(e, 'Meia-noite', 'Mísseis caíram sobre bases militares dos dois lados. As cidades apagaram as luzes, e o mundo esperou o amanhecer para se contar.', {}, 'nuc-meianoite');
  }
  // partidas guardadas antes do exército e da guerra mundial ganham o que falta; as que tinham acabado por causa de uma guerra continuam
  function atualiza(e) {
    if (!e.arm) Exercito.comeca(e); if (e.sec == null) Secreto.comeca(e); if (!e.reg) Regime.comeca(e); if (!e.corr) Corrupcao.comeca(e); if (!e.obras) Obras.comeca(e); if (!e.tar) Tarefas.comeca(e); if (e.fim !== 'guerra' && e.fim !== 'capital') return e;
    e.fim = null; e.visto = 0; e.crise = null; e.noticias = e.noticias || []; confere(e); return e;
  }

  function confere(e) {
    if (e.fim) return;
    if (e.perigo >= 100) { if (cenario(e).perigo.guerra) meiaNoite(e); else { e.fim = 'perigo'; e.crise = null; return; } }
    for (const g of e.guerras.filter(g => g.frente <= -100)) Guerra.acaba(e, g, 'derrota');
    if (e.tensao >= 100 && !e.mundial) { if (Regime.contraVoce(e)) Regime.estoura(e); else Mundial.comeca(e); }
    if (!e.crise && !e.virando && e.fila.length) e.crise = e.fila.shift();
  }

  // ---------- passar o mês ----------
  function avanca(e0) {
    if (e0.crise || e0.fim) return e0;
    const e = copia(e0); e.virando = 1; const orc = k => Object.entries(ORCAMENTO).map(([a, o]) => [o.nome, (o[k] || [0, 0, 0])[e.orc[a]]]), c = contas(e), s = cenario(e), r = s.perigo, risco = [[], []];
    muda(e, 'caixa', c.impostos, 'Impostos'); muda(e, 'caixa', c.gastos, 'Gastos do governo'); muda(e, 'caixa', c.juros, 'Juros da dívida'); muda(e, 'caixa', c.guerra, 'Guerra e ocupação'); muda(e, 'caixa', c.tributo, 'Países anexados'); muda(e, 'caixa', c.obras, 'Obras em construção'); const feitas = Obras.efeito(e); const G = Regime.peso(e), jeito = Regime.nomeFeito(e), dura = Regime.conquista(e);
    if (r) {
      muda(e, 'perigo', r.passo * nivel(e).perigo * (.6 + dado(e) * .8) * (.8 + .4 * lim((e.mes - e.inicio) / MANDATO, 0, 1)), 'Avanço de todo mês'); muda(e, 'perigo', -r.freio * (e.orc[r.area] - 1), ORCAMENTO[r.area].nome);
      risco[0].push([r.nome, r.eco * e.perigo / 100]); risco[1].push([r.nome, r.aprov * e.perigo / 100]);
    }
    const ganho = e.res.reduce((t, x, i) => t + x - e.res0[i], 0) / 100 * .8, aperto = e.caixa < -8 ? (e.caixa + 8) * .06 : 0, no = e.mes - e.inicio, dip = Mundo.efeitos(e);
    caminha(e, 'eco', .12, e.base.eco, [...orc('eco'), ['Reformas', e.reforma], ['Obras prontas', feitas.eco], ['Recursos do país', lim(ganho, -2, 1.5)], ['Peso da dívida', aperto], ['Acordos comerciais', dip.comercio], ['Sanções', dip.sancoes], ['Guerra', (dura ? Math.min(2, e.guerras.length) * .7 : e.guerras.length) * -1.2], [jeito, G.eco || 0], ['Guerra mundial', e.mundial ? (e.mundial.neutro ? -.7 : -1.5) : 0], ...risco[0]]);
    caminha(e, 'aprov', .1, 46 + nivel(e).povo - no * .12 - (Regime.eleito(e) ? e.mandato - 1 : 1) * 4, [[jeito, G.aprov || 0], ['Obras prontas', feitas.aprov], ...orc('aprov'), ['Economia', lim((e.eco - e.base.eco) * 6, -30, 12)], ['Medo da dívida', aperto * 6], ...risco[1]]);
    caminha(e, 'forca', .05, e.base.forca, [['Defesa', e.base.forca * [-.22, 0, .22][e.orc.defesa]]]);
    caminha(e, 'prest', .04, e.base.prest, [['Aprovação em casa', (e.aprov - 50) * .15], [jeito, G.prest || 0], ['Alianças', dip.aliancas], ['Palavra quebrada', (e.palavra - 100) * .3]]);
    caminha(e, 'tensao', .04, e.base.tensao, [[jeito, G.tensao || 0]]);
    e.pib *= 1 + e.eco / 1200; e.palavra = Math.min(100, e.palavra + .6);
    for (const a in e.fad) { e.fad[a] *= .8; if (e.fad[a] < .05) delete e.fad[a]; }
    e.mes++; e.acoes = Regime.acoesMes(e); e.feitas = []; e.noticias = [];

    Exercito.mes(e); Guerra.mes(e); Mundial.mes(e);
    for (const q of e.pend.filter(q => q.mes <= e.mes)) { if (q.guerra) { Guerra.ataque(e, q.guerra); continue; } e.noticias.push({ x: q.x, A: q.A, B: q.B, seu: 1, c: q.c, feito: aplica(e, q.ef, q.por, q) }); }
    e.pend = e.pend.filter(q => q.mes > e.mes);
    if (s.noticias && Mundo.ativos(e).length > 1) { const l = Mundo.ativos(e), [x, ef] = sorteia(e, s.noticias), a = sorteia(e, l), b = sorteia(e, l.filter(p => p !== a)); e.noticias.push({ x, A: a.id, B: b.id, feito: aplica(e, ef, 'Notícias do mundo') }); }
    Mundo.mes(e); Secreto.mes(e); Regime.mes(e); Corrupcao.mes(e); Obras.mes(e); Tarefas.mes(e);
    if (protegido(e) && e.caixa < LIMITE_DIVIDA + 1) muda(e, 'caixa', LIMITE_DIVIDA + 1 - e.caixa, 'Os credores esperam a paz');
    e.baixa = e.aprov < 10 && !protegido(e) ? e.baixa + 1 : 0; e.ultimo = e.porque; e.porque = {}; e.hist.push(foto(e));
    if (cenario(e).guerra && !e.mundial && !(e.mundiais || []).length && e.mes === e.inicio + 1 && e.mandato === 1) Mundial.comeca(e);
    confere(e); delete e.virando;
    if (!e.fim && !Regime.eleito(e) && e.mes >= e.ate) Regime.vira(e, comecos, OBJETIVOS[e.obj].ve(e).feito);
    if (!e.fim && e.mes >= e.ate && emGuerra(e) && e.ate < e.inicio + 72) { e.ate += 3; e.adiou = 1; e.noticias.push({ x: 'A votação foi adiada por três meses por causa da guerra.', seu: 1, c: 'parlamento', feito: [] }); }
    if (!e.fim) { if (e.caixa <= LIMITE_DIVIDA) e.fim = 'divida'; else if (e.baixa >= (Regime.eleito(e) ? 3 : 5)) Regime.eleito(e) ? e.fim = 'povo' : Regime.rua(e); else if (e.mes >= e.ate) { e.fim = 'mandato'; e.voto = votacao(e); } }
    if (e.fim) { e.crise = null; e.fila = []; return e; }
    if (e.mes === e.ate - 2 && !e.adiou && Regime.eleito(e)) e.fila.push({ id: 'p-campanha' });
    e.crise = e.fila.shift() || tiraCrise(e) || Mundo.proposta(e); return e;
  }
  return { GRUPO_ARMAS: GRUPO, RITMO, emGuerra, protegido, atualiza, cenario, MANDATO, VERSAO, LIMITE_DIVIDA, FAIXA, ORCAMENTO, ACOES, OBJETIVOS, TROCA, restam, podeTrocar, trocaObjetivo, NIVEIS, nivel, lim, copia, pais, dado, sorteia, muda, aplica, marco, cansa, peso, sistema, confere, cresceu, normal, nova, roteiro, acoes, agir, orcamento, decide, contas, avanca, segue, partesVoto };
})();
