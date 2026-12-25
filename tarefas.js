// As tarefas do governo: começam no 3º mandato, aumentam a cada mandato e ficam mais difíceis a cada 2 anos.
// e.tar: { t0: mês em que começaram (ou null), a: as de agora [{ id, de: valor no começo, v: meta, m, ate, p: país, i: recurso }], ok e nao: contas deste mandato, total, prox: mês da próxima, vistas: { id: mês } }
const Tarefas = (() => {
  const R = () => Regras, lim = (v, a, b) => Math.max(a, Math.min(b, v)), MIN = 3, CADA = 24, grupo = g => Object.keys(Obras.TIPOS).filter(o => (Obras.TIPOS[o].grupo === 'Transporte') === (g === 'transporte'));
  const feitas = (e, l) => l.reduce((t, o) => t + Obras.tem(e, o), 0), cabem = (e, l) => l.length * Obras.MAX - feitas(e, l), novos = (e, t, x) => e.trat.filter(q => q.t === t && q.desde >= x.m).length;
  const REC = ['energia', 'comida', 'industria', 'tecnologia'], RNOME = ['energia', 'comida', 'indústria', 'tecnologia'], n = (v, um, varios) => `${v} ${v === 1 ? um : varios}`;
  // se: quando pode aparecer; meta: até onde levar, conforme o grau k; val: como está agora; de: 1 quando a barra conta a partir de zero; menor: 1 quando precisa baixar; nome e sobre recebem a tarefa
  const TIPOS = {
    obras: { icone: 'obra', tela: 'obras', nome: x => `Entregar ${n(x.v, 'obra', 'obras')}`, sobre: 'Vale qualquer uma: ponte, metrô, escola, hospital.', meses: 18, zero: 1, se: (e, k) => cabem(e, Object.keys(Obras.TIPOS)) > 6, meta: (e, k) => Math.min(4, 1 + Math.ceil(k / 3)), val: (e, x) => e.obras.total - x.de, ini: e => e.obras.total },
    transporte: { icone: 'ferrovia', tela: 'obras', nome: x => `Melhorar o transporte${x.v > 1 ? ' em ' + x.v + ' lugares' : ''}`, sobre: 'Entregue ponte, estrada, ferrovia, metrô ou aeroporto.', meses: 20, zero: 1, se: e => cabem(e, grupo('transporte')) > 3, meta: (e, k) => Math.min(3, 1 + Math.floor(k / 3)), val: (e, x) => feitas(e, grupo('transporte')) - x.de, ini: e => feitas(e, grupo('transporte')) },
    bairros: { icone: 'hospital', tela: 'obras', nome: x => `Cuidar ${x.v > 1 ? 'de ' + x.v + ' bairros' : 'de um bairro'}`, sobre: 'Entregue hospital, escolas, casas, água ou parque.', meses: 16, zero: 1, se: e => cabem(e, grupo('bairros')) > 3, meta: (e, k) => Math.min(3, 1 + Math.floor(k / 3)), val: (e, x) => feitas(e, grupo('bairros')) - x.de, ini: e => feitas(e, grupo('bairros')) },
    povo: { icone: 'aprov', tela: 'acoes', nome: () => 'Reconquistar o povo', sobre: 'Suba a aprovação com ajuda social, saúde e obras.', meses: 10, se: e => e.aprov < 74, meta: (e, k) => Math.min(82, Math.round(e.aprov + 5 + k)), val: e => e.aprov },
    cofre: { icone: 'caixa', tela: 'orcamento', un: 'caixa', nome: x => x.de < 0 ? 'Diminuir a dívida' : 'Guardar para o futuro', sobre: 'Gaste menos ou arrecade mais no orçamento.', meses: 14, se: e => e.caixa < 14, meta: (e, k) => e.caixa + 1.2 + k * .25, val: e => e.caixa },
    economia: { icone: 'eco', tela: 'acoes', un: '%', nome: () => 'Acelerar a economia', sobre: 'Reformas, acordos e obras fazem o país crescer mais.', meses: 14, se: (e, k) => e.eco < e.base.eco + 3, meta: (e, k) => Math.round((e.eco + .5 + k * .1) * 10) / 10, val: e => e.eco },
    comercio: { icone: 'comercio', tela: 'mundo', nome: x => `Assinar ${n(x.v, 'acordo comercial', 'acordos comerciais')}`, sobre: 'Procure países que gostam de você e ofereça um acordo.', meses: 12, zero: 1, se: (e, k) => Mundo.ativos(e).filter(p => !Mundo.tem(e, p.id, 'comercio') && Mundo.relacao(e, p.id) > -10).length > 5, meta: (e, k) => Math.min(4, 1 + Math.floor(k / 2)), val: (e, x) => novos(e, 'comercio', x) },
    alianca: { icone: 'alianca', tela: 'mundo', nome: () => 'Fazer um aliado novo', sobre: 'Melhore a relação com um país e proponha uma aliança.', meses: 16, zero: 1, se: e => !Regime.conquista(e) && Mundo.ativos(e).filter(p => !Mundo.tem(e, p.id, 'alianca') && Mundo.relacao(e, p.id) > 20).length > 3, meta: () => 1, val: (e, x) => novos(e, 'alianca', x) },
    amigo: { icone: 'visita', tela: x => 'pais:' + x.p, nome: x => `Fazer as pazes ${Tarefas.com(x.p)}`, sobre: 'Visitas, ajuda e acordos melhoram a relação.', meses: 12, quem: e => Mundo.ativos(e).filter(p => !Guerra.com(e, p.id) && Mundo.relacao(e, p.id) > -60 && Mundo.relacao(e, p.id) < 5).map(p => p.id), meta: (e, k, x) => Math.round(Math.min(45, Mundo.relacao(e, x.p) + 16 + k * 3)), val: (e, x) => Mundo.relacao(e, x.p), vale: (e, x) => !!Mundo.ativos(e).find(p => p.id === x.p) },
    mundo: { icone: 'tensao', tela: 'onu', menor: 1, nome: () => 'Acalmar o mundo', sobre: 'Cúpulas, pactos e votos na ONU baixam a tensão.', meses: 12, se: e => e.tensao > 48 && !e.mundial && !Regime.conquista(e), meta: (e, k) => Math.round(e.tensao - 7 - k), val: e => e.tensao },
    forca: { icone: 'forca', tela: 'exercito', nome: () => 'Reforçar as Forças', sobre: 'Compre armas ou gaste mais com a defesa.', meses: 12, se: e => e.forca < 80, meta: (e, k) => Math.round(e.forca + 4 + k), val: e => e.forca },
    imagem: { icone: 'prest', tela: 'acoes', nome: () => 'Melhorar a imagem lá fora', sobre: 'Receba cúpulas, ajude países e cumpra a palavra.', meses: 14, se: e => e.prest < 78, meta: (e, k) => Math.round(e.prest + 4 + k), val: e => e.prest },
    onu: { icone: 'mundo', tela: 'onu', nome: x => `Aprovar ${n(x.v, 'proposta', 'propostas')} na ONU`, sobre: 'Escolha um tema que muitos países apoiem.', meses: 16, zero: 1, se: e => Mundo.ativos(e).length > 14 && !Regime.conquista(e), meta: (e, k) => k > 4 ? 2 : 1, val: (e, x) => e.onu.sim - x.de, ini: e => e.onu.sim },
    recurso: { icone: x => REC[x.i], tela: 'acoes', nome: x => `Produzir mais ${RNOME[x.i]}`, sobre: 'Use a ação de investir, nas ações do mês.', meses: 12, se: e => Math.min(...e.res) < 65, pega: e => ({ i: e.res.indexOf(Math.min(...e.res)) }), meta: (e, k, x) => Math.round(Math.min(95, e.res[x.i] + 9 + k * 2)), val: (e, x) => e.res[x.i] },
    segredo: { icone: 'agencia', tela: 'exercito', nome: () => 'Proteger os segredos do país', sobre: 'Avance uma etapa da agência secreta ou da defesa digital.', meses: 10, zero: 1, se: e => e.sec + e.digital < 6, meta: () => 1, val: (e, x) => e.sec + e.digital - x.de, ini: e => e.sec + e.digital },
    perigo: { icone: e => 'perigo-' + e.cen, tela: 'acoes', menor: 1, nome: () => 'Segurar o perigo', sobre: 'Use as ações especiais deste mundo e o orçamento.', meses: 10, se: e => CENARIOS[e.cen].perigo && e.perigo > 35, meta: (e, k) => Math.round(e.perigo - 5 - k), val: e => e.perigo },
    calma: { icone: 'imperio', tela: 'poder', nome: () => 'Acalmar os países anexados', sobre: 'Autonomia, festas e guarnições ajudam.', meses: 12, se: e => Regime.conquista(e) && Regime.anexadas(e).length > 0 && Regime.calma(e) < 70, meta: (e, k) => Math.round(Regime.calma(e) + 7 + k), val: e => Regime.anexadas(e).length ? Regime.calma(e) : 0, vale: e => Regime.conquista(e) && Regime.anexadas(e).length > 0 },
    regime: { icone: 'estrela', tela: 'poder', nome: () => 'Firmar o seu governo', sobre: 'Ganhe o respeito de quem sustenta você no cargo.', meses: 10, se: e => !Regime.eleito(e) && e.reg.apoio < 72, meta: (e, k) => Math.round(e.reg.apoio + 6 + k), val: e => e.reg.apoio, vale: e => !Regime.eleito(e) }
  };
  const abriu = e => e.tar.t0 != null, vagas = e => e.mandato < MIN ? 0 : Math.min(6, e.mandato - 1), grau = e => !abriu(e) ? 0 : 1 + Math.floor((e.mes - e.tar.t0) / CADA), proximo = e => e.tar.t0 + grau(e) * CADA;
  const comeca = e => { e.tar = { t0: null, a: [], ok: 0, nao: 0, total: 0, prox: 0, vistas: {} }; inicio(e); };
  // no começo de cada mandato: as contas voltam a zero, e as tarefas em aberto continuam
  function inicio(e) { if (!e.tar) return; e.tar.ok = e.tar.nao = 0; if (e.mandato >= MIN && !abriu(e)) { e.tar.t0 = e.mes; e.tar.prox = e.mes + 1; } }
  // a dificuldade que cresce vale só para as tarefas: metas maiores, prazos menores e multa um pouco maior
  const voto = e => lim((e.tar.ok - e.tar.nao) * .8, -5, 5);
  const premio = e => ({ aprov: 4, prest: 1, ...(Regime.eleito(e) ? {} : { apoio: 4 }) }), multa = e => ({ aprov: -Math.min(5, 2 + grau(e) * .3), prest: -1, ...(Regime.eleito(e) ? {} : { apoio: -4 }) });
  const f = (v, ...a) => typeof v === 'function' ? v(...a) : v;
  const agora = (e, x) => { const t = TIPOS[x.id]; if (t.vale && !t.vale(e, x)) return { morta: 1, feito: false, parte: 0, v: 0 }; const v = t.val(e, x), feito = t.menor ? v <= x.v : v >= x.v - .0001, de = t.zero ? 0 : x.de; return { v, feito, parte: feito ? 1 : lim((v - de) / (x.v - de || 1), 0, .99) }; };
  const ver = (e, x) => { const t = TIPOS[x.id]; return { ...agora(e, x), nome: t.nome(x), sobre: t.sobre, icone: x.id === 'perigo' ? f(t.icone, e) : f(t.icone, x), tela: f(t.tela, x), un: t.un, menor: t.menor, meta: x.v, falta: x.ate - e.mes }; };
  const lista = e => e.tar.a.map(x => ver(e, x)).sort((a, b) => a.falta - b.falta);
  function nova(e) {
    const k = grau(e), b = e.tar, l = Object.keys(TIPOS).filter(id => { const t = TIPOS[id]; return !b.a.some(x => x.id === id) && (b.vistas[id] == null || e.mes - b.vistas[id] > 14) && (!t.se || t.se(e, k)) && (!t.quem || t.quem(e).length); }); if (!l.length) return null;
    // as que ainda não apareceram vêm primeiro, para variar
    const virgens = l.filter(id => b.vistas[id] == null), id = R().sorteia(e, virgens.length ? virgens : l), t = TIPOS[id], x = { id, m: e.mes, ...(t.quem ? { p: R().sorteia(e, t.quem(e)) } : {}), ...(t.pega ? t.pega(e) : {}) };
    x.de = t.ini ? t.ini(e) : t.val(e, x); x.v = t.meta(e, k, x); x.ate = e.mes + t.meses - Math.min(3, Math.floor((k - 1) / 2)); b.a.push(x); b.vistas[id] = e.mes; return x;
  }
  function mes(e) {
    const b = e.tar; if (!abriu(e) || e.fim) return; const nota = (x, c, feito = []) => e.noticias.push({ x, seu: 1, c, feito });
    if (e.mes > b.t0 && (e.mes - b.t0) % CADA === 0) { nota('Mais dois anos no poder, e as próximas tarefas ficam mais difíceis.', 'parlamento'); }
    if (e.mundial) for (const x of b.a) x.ate++; // o relógio para enquanto o mundo está em guerra
    b.a = b.a.filter(x => {
      const s = agora(e, x), nome = TIPOS[x.id].nome(x); if (s.morta) return false;
      if (s.feito) { b.ok++; b.total++; b.prox = Math.max(b.prox, e.mes + 2); nota(`Tarefa cumprida: ${nome.toLowerCase()}. O governo {do:M} fez o que prometeu.`, 'palacio', R().aplica(e, premio(e), 'Tarefa cumprida')); return false; }
      if (e.mes >= x.ate) { b.nao++; b.prox = Math.max(b.prox, e.mes + 2); nota(`Acabou o prazo de uma tarefa: ${nome.toLowerCase()}. O povo {do:M} percebeu.`, 'vaias', R().aplica(e, multa(e), 'Tarefa perdida')); return false; } return true;
    });
    if (b.a.length < vagas(e) && e.mes >= b.prox && !e.mundial) { const x = nova(e); b.prox = e.mes + 2; if (x) nota(`Tarefa nova para o governo {do:M}: ${TIPOS[x.id].nome(x).toLowerCase()}. O prazo é de ${x.ate - e.mes} meses.`, 'parlamento'); }
  }
  const com = id => { const p = R().pais(id); return 'com ' + (p.art ? p.art + ' ' : '') + p.nome; };
  return { TIPOS, MIN, CADA, comeca, inicio, abriu, vagas, grau, proximo, voto, premio, multa, agora, ver, lista, nova, mes, com };
})();
