// As obras para o povo (pontes, metrô, ferrovias, hospitais...) e os pedidos dos moradores, que têm prazo. Também os números de cada país, que mudam com o tempo.
// e.obras: { f: quantas de cada já ficaram prontas, a: as que estão em construção [{ o, falta, m }], ped: { o, ate } ou null, prox: mês do próximo pedido, total, t0: total no começo do mandato }
const Obras = (() => {
  const R = () => Regras, MAX = 3, JUNTAS = 3;
  // custo: total, em % da economia, dividido pelos meses; fim: ganho na inauguração; sempre: o que fica valendo todo mês depois
  const TIPOS = {
    ponte: { grupo: 'Transporte', nome: 'Ponte', um: 'uma ponte', a: 'A ponte', sobre: 'Junta duas cidades que hoje dependem de balsa.', custo: .4, meses: 5, fim: { aprov: 3, eco: .3 }, sempre: { eco: .1, aprov: .5 } },
    estrada: { grupo: 'Transporte', nome: 'Estrada', um: 'uma estrada', a: 'A estrada', sobre: 'Asfalto novo, do interior até o porto.', custo: .45, meses: 6, fim: { aprov: 2, eco: .4 }, sempre: { eco: .12, aprov: .3 } },
    ferrovia: { grupo: 'Transporte', nome: 'Ferrovia', um: 'uma ferrovia', a: 'A ferrovia', sobre: 'Trem para levar gente e carga pelo país. Demora, mas rende.', custo: .9, meses: 12, fim: { aprov: 4, eco: .6, prest: 2 }, sempre: { eco: .25, aprov: .5 } },
    metro: { grupo: 'Transporte', nome: 'Metrô', um: 'um metrô', a: 'O metrô', sobre: 'Tira milhares de pessoas do trânsito todos os dias.', custo: 1, meses: 14, fim: { aprov: 5, eco: .4, prest: 3 }, sempre: { eco: .15, aprov: 1.5 } },
    aeroporto: { grupo: 'Transporte', nome: 'Aeroporto', um: 'um aeroporto', a: 'O aeroporto', sobre: 'Traz turistas, negócios e malas perdidas.', custo: .75, meses: 10, fim: { aprov: 2, eco: .5, prest: 3 }, sempre: { eco: .15 } },
    hospital: { grupo: 'Saúde e escola', nome: 'Hospital', um: 'um hospital', a: 'O hospital', sobre: 'Menos fila e mais médicos perto de casa.', custo: .6, meses: 8, fim: { aprov: 4 }, sempre: { aprov: 1.2 } },
    escola: { grupo: 'Saúde e escola', nome: 'Escolas novas', um: 'escolas novas', a: 'A primeira escola nova', sobre: 'Salas com janela, biblioteca e merenda boa.', custo: .5, meses: 7, fim: { aprov: 3.5, r3: 3 }, sempre: { eco: .08, aprov: .7 } },
    casas: { grupo: 'Bairros', nome: 'Casas populares', um: 'casas populares', a: 'O conjunto de casas', sobre: 'Chave na mão de quem paga aluguel há anos.', custo: .65, meses: 8, fim: { aprov: 5 }, sempre: { aprov: 1 } },
    agua: { grupo: 'Bairros', nome: 'Água e esgoto', um: 'água limpa e esgoto', a: 'A rede de água e esgoto', sobre: 'Ninguém vê os canos, mas todo mundo sente.', custo: .55, meses: 9, fim: { aprov: 3.5 }, sempre: { eco: .05, aprov: 1.2 } },
    parque: { grupo: 'Bairros', nome: 'Parque', um: 'um parque', a: 'O parque', sobre: 'Sombra, lago e bola. Barato e rápido.', custo: .2, meses: 4, fim: { aprov: 2.5 }, sempre: { aprov: .4 } }
  };
  const comeca = e => { e.obras = { f: {}, a: [], ped: null, prox: e.mes + 4, total: 0, t0: 0 }; };
  const tem = (e, o) => e.obras.f[o] || 0, forte = (e, o) => .7 ** tem(e, o), fazendo = (e, o) => e.obras.a.find(x => x.o === o), inicio = e => { if (e.obras) e.obras.t0 = e.obras.total; };
  const cabe = (e, o) => e.fim ? 'A partida acabou.' : fazendo(e, o) ? 'Em construção.' : tem(e, o) >= MAX ? 'Você já fez todas as que cabiam.' : e.obras.a.length >= JUNTAS ? 'Já há 3 obras ao mesmo tempo. Espere uma ficar pronta.' : '';
  const pode = (e, o) => cabe(e, o) || (e.acoes < 1 ? 'Acabaram as ações do mês.' : '');
  const inaugura = (e, o) => Object.fromEntries(Object.entries(TIPOS[o].fim).map(([k, v]) => [k, v * forte(e, o)])), porMes = o => TIPOS[o].custo / TIPOS[o].meses, custo = e => e.obras.a.reduce((t, x) => t + porMes(x.o), 0);
  // o que as obras prontas somam ao país, todo mês
  function efeito(e) { let eco = 0, aprov = 0; for (const [o, n] of Object.entries(e.obras.f)) for (let i = 0; i < n; i++) { eco += (TIPOS[o].sempre.eco || 0) * .7 ** i; aprov += (TIPOS[o].sempre.aprov || 0) * .7 ** i; } return { eco: Math.min(1.4, eco), aprov: Math.min(6, aprov) }; }
  const inicia = (e, o) => { e.obras.a.push({ o, falta: TIPOS[o].meses, m: e.mes }); return R().aplica(e, { aprov: 1 }, 'Obras para o povo'); };
  function faz(e0, o) { if (!TIPOS[o] || pode(e0, o)) return { e: e0, feito: [] }; const e = R().copia(e0), feito = inicia(e, o); e.acoes--; R().confere(e); return { e, feito }; }
  function pronta(e, o) {
    const t = TIPOS[o], feito = R().aplica(e, inaugura(e, o), 'Obra inaugurada'), pedida = e.obras.ped && e.obras.ped.o === o; e.obras.f[o] = tem(e, o) + 1; e.obras.total++;
    if (pedida) { e.obras.ped = null; feito.push(...R().aplica(e, { aprov: 5, apoio: 3 }, 'Promessa cumprida').filter(f => f[0] !== 'apoio' || !Regime.eleito(e))); }
    e.noticias.push({ x: `${t.a} {no:M} ${o === 'casas' || o === 'escola' || o === 'agua' ? 'foi entregue' : 'foi inaugurad' + (t.a[0] === 'O' ? 'o' : 'a')}.${pedida ? ' Os moradores pediram, e o governo cumpriu.' : ' Teve banda, fita e fila.'}`, seu: 1, c: 'ob-' + o, feito }); R().marco(e, `${t.a} {no:M} ficou pront${t.a[0] === 'O' ? 'o' : 'a'}.`, {}, 3);
  }
  function mes(e) {
    const b = e.obras; for (const x of b.a) x.falta--; const fim = b.a.filter(x => x.falta <= 0); b.a = b.a.filter(x => x.falta > 0); for (const x of fim) pronta(e, x.o);
    if (b.ped && e.mes > b.ped.ate) { const t = TIPOS[b.ped.o]; b.ped = null; e.noticias.push({ x: `Acabou o prazo para entregar ${t.um}. Os moradores {do:M} guardaram a promessa, com data e tudo.`, seu: 1, c: 'vaias', feito: R().aplica(e, { aprov: -5, prest: -1 }, 'Promessa quebrada') }); }
    if (!b.ped && e.mes >= b.prox && !e.fila.length && !R().emGuerra(e) && b.a.length < JUNTAS) { const l = Object.keys(TIPOS).filter(o => !cabe(e, o)); if (l.length) { e.fila.push({ id: 'o-' + R().sorteia(e, l) }); b.prox = e.mes + 9 + Math.floor(R().dado(e) * 5); } }
  }
  const prazo = o => TIPOS[o].meses + 8;
  return { TIPOS, MAX, comeca, inicio, tem, forte, fazendo, cabe, pode, inaugura, porMes, custo, efeito, inicia, faz, mes, prazo };
})();

// os pedidos dos moradores: uma carta para cada tipo de obra
Object.assign(PROPOSTAS, (() => {
  const FALA = {
    ponte: 'A balsa quebrou de novo. Crianças perdem aula, e o padeiro joga pão pela água. Os moradores querem uma ponte.', estrada: 'O caminhão da feira atolou pela quarta vez no mês. Trouxeram um tomate amassado como prova e querem uma estrada.',
    ferrovia: 'As cidades do interior juntaram assinaturas numa folha de vinte metros. Querem um trem, e desenharam um na última página.', metro: 'Uma enfermeira contou quantas horas passa no ônibus: três por dia. Ela e mais oitenta mil pessoas pedem um metrô.',
    aeroporto: 'O avião só desce a seis horas dali. Quem mora na região quer um aeroporto, e o prefeito já treinou o discurso.', hospital: 'O hospital mais perto fica a duas horas. Uma parteira veio falar em nome de cem bebês.',
    escola: 'A turma do terceiro ano estuda no corredor. Mandaram um bilhete com letra caprichada: “Queremos uma sala”.', casas: 'Famílias inteiras dividem um quarto só. Elas não pedem luxo, pedem uma porta com chave.',
    agua: 'A água chega marrom, quando chega. Deixaram um copo cheio na sua mesa.', parque: 'As crianças jogam bola entre os carros. Pediram um parque e já escolheram o lugar do gol.'
  };
  return Object.fromEntries(Object.entries(Obras.TIPOS).map(([o, t]) => ['o-' + o, { t: `O povo pede ${t.um}`, x: FALA[o], op: e => [
    ...(Obras.cabe(e, o) ? [] : [{ t: 'Começar a obra hoje', nota: `Não gasta ação. Leva ${t.meses} meses, e o custo é dividido entre eles.`, x: 'As máquinas chegaram antes do fim da reunião. Alguém trouxe café.', ef: { caixa: -t.custo, aprov: 1 }, semEf: 1, faz: e => { e.obras.ped = { o, ate: e.mes + Obras.prazo(o) }; return { feito: Obras.inicia(e, o) }; } }]),
    { t: 'Prometer para depois', nota: `Vira uma tarefa: entregar em até ${Obras.prazo(o)} meses. Cumprir rende aprovação. Esquecer custa.`, x: 'Você apertou muitas mãos. Uma senhora anotou a data num caderninho.', ef: { aprov: 2 }, faz: e => { e.obras.ped = { o, ate: e.mes + Obras.prazo(o) }; } },
    { t: 'Dizer que agora não dá', x: 'Agradeceram a sinceridade e saíram devagar.', ef: { aprov: -2 } }] }]));
})());

// População e economia de cada país no mês da partida. Os números da posse são reais; o que vem depois é conta do jogo.
const Numeros = (() => {
  const GENTE = [[/África|Africa/, 2.2], [/Oriente|Ásia Central/, 1.4], [/Sul da Ásia|Sudeste/, .9], [/Leste/, -.2], [/América/, .6], [/Oceania/, 1], [/Europa/, -.05]], VAI = { CHN: -.2, JPN: -.5, KOR: -.1, RUS: -.2, IND: .8, USA: .5, CAN: .9, ZAF: 1.1 };
  const anos = j => j.mes / 12, taxa = p => VAI[p.id] ?? (GENTE.find(([x]) => x.test(p.reg)) || [0, .7])[1], P = id => Regras.pais(id);
  const RITMO = Regras.RITMO, cresce = p => { const c = p.pib * 1e9 / p.pop; return RITMO[p.id] ?? (c < 2500 ? 4.2 : c < 7000 ? 3.6 : c < 16000 ? 2.8 : c < 40000 ? 2 : 1.4); };
  const so = (j, p) => p.pop * (1 + taxa(p) / 100) ** anos(j);
  const pop = (j, p) => j ? so(j, p) + (p.id === j.pais ? Object.keys(j.anex).reduce((t, id) => t + so(j, P(id)), 0) : 0) : p.pop;
  const pib = (j, p) => !j ? p.pib : p.id === j.pais ? p.pib * j.pib : p.pib * (1 + cresce(p) / 100) ** anos(j);
  // a posição entre os países: os anexados contam junto com o dono
  const posto = (j, p, f) => { const v = f(j, p); return 1 + PAISES.filter(q => q !== p && !(j && j.anex[q.id]) && f(j, q) > v).length; };
  return { pop, pib, posto };
})();
