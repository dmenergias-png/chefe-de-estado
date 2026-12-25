// Os caminhos do governo: continuar eleito ou virar ditadura, monarquia ou império. Também cuida dos países anexados e da conquista do mundo.
// e.reg: { t: caminho, apoio: 0 a 100 (quem sustenta o governo sem votação), prep: preparo de cada caminho, herd: 0 a 3, ... }
// e.anex: países que viraram parte do seu. { m: mês, c: calma, k: quanto a economia cresceu } ou { m, com: o país com que vieram junto }.
// Todo país anexado também está em e.ocup, para o resto do jogo saber que ele não age mais sozinho.
const Regime = (() => {
  const R = () => Regras, P = id => Regras.pais(id), lim = (v, a, b) => Math.max(a, Math.min(b, v)), F = (e, id) => Exercito.forca(e, id);
  const TIPOS = {
    eleito: { nome: 'Governo eleito', curto: 'Eleito', icone: 'voto', lider: 'Governo', sobre: 'O povo, o parlamento ou o partido decide a cada quatro anos se você continua.', bons: ['O mundo confia mais em você.', 'Dá para sair pela porta da frente.'], ruins: ['A votação pode tirar você do cargo.', 'Pode ocupar países, mas não anexar.'], acoes: 3, frentes: 2 },
    ditadura: { nome: 'Ditadura', curto: 'Ditadura', icone: 'ditadura', lider: 'Regime', sustenta: 'Lealdade dos generais', sobre: 'A sua palavra é a lei. Ainda há eleições, mas é você quem anuncia o resultado. Quem segura você no cargo são os generais.', bons: ['Você decide como contar os votos.', '4 ações por mês.', 'Armas mais baratas e até 4 guerras ao mesmo tempo.', 'Pode anexar outros países, até dominar o mundo.'], ruins: ['Se os generais perderem a confiança, vem um golpe.', 'Se descobrirem uma eleição inventada, há protestos e sanções.', 'Menos prestígio, menos aprovação e mais países contra você.'], acoes: 4, frentes: 4, conquista: 1 },
    monarquia: { nome: 'Monarquia', curto: 'Monarquia', icone: 'coroa', lider: 'Reino de', sustenta: 'Respeito pela coroa', sobre: 'Você recebe uma coroa com poder de verdade. É o caminho calmo: povo contente, mundo tranquilo e uma dinastia.', bons: ['Sem votação, com mais aprovação e mais prestígio.', 'A coroa pode passar para a sua família.', 'Final próprio: fundar uma dinastia.'], ruins: ['Se a coroa perder o respeito, o país vira república.', 'A sucessão pode dar errado.', 'Não pode anexar outros países.'], acoes: 3, frentes: 2 },
    imperio: { nome: 'Império', curto: 'Império', icone: 'imperio', lider: 'Império de', sustenta: 'Firmeza do império', sobre: 'Seu país passa a ser o centro de um império. Cada país anexado deixa você mais forte, e o mundo mais unido contra você.', bons: ['Sem votação e com 4 ações por mês.', 'Até 5 guerras ao mesmo tempo, com tropas dos países anexados.', 'Pode anexar outros países, até dominar o mundo.'], ruins: ['Os outros países formam coalizões contra você.', 'Países anexados se revoltam.', 'Golpe e sucessão também podem derrubar você.'], acoes: 4, frentes: 5, conquista: 1 }
  };
  const PREPARO = {
    plano: { nome: 'Juntar aliados em segredo', sobre: 'Jantares longos, com as pessoas certas.', ef: { caixa: -.1, prest: -1 } },
    ditadura: { nome: 'Conquistar os generais', sobre: 'Jantares, promoções e quartéis novos.', ef: { caixa: -.1, prest: -1 } },
    monarquia: { nome: 'Falar com o povo sobre a coroa', sobre: 'Festas antigas, museus e um brasão bonito.', ef: { caixa: -.1, aprov: 1 } },
    imperio: { nome: 'Preparar a ideia de império', sobre: 'Mapas nas escolas e desfiles nas praças.', ef: { caixa: -.1, tensao: 2 } }
  };
  const reg = e => e.reg.t, tipo = e => TIPOS[e.reg.t], eleito = e => e.reg.t === 'eleito', conquista = e => !!tipo(e).conquista;
  const comeca = e => { e.reg = { t: 'eleito', desde: 0, apoio: 0, prep: {}, herd: 0, ger: 1, espera: 0, coal: 0, coalMes: -99, plano: -99, mao: 'firme', revolta: -99 }; e.anex = {}; };
  const acoesMes = e => tipo(e).acoes, frentes = e => tipo(e).frentes;

  // ---------- os países anexados ----------
  const potencias = e => PAISES.filter(p => p.modo && p.id !== e.pais), anexadas = e => Object.keys(e.anex).filter(id => P(id).modo), tomadas = e => potencias(e).filter(p => e.ocup.includes(p.id)).length;
  // cada país pequeno vive perto de uma das 30 potências, e vai com ela quando ela é anexada
  let sombras = null;
  function sombra(id) {
    if (!sombras) { sombras = {}; const g = PAISES.filter(p => p.modo); for (const p of PAISES) if (!p.modo) { const d = g.slice().sort((a, b) => Mundo.dist(p, a) - Mundo.dist(p, b))[0].id; (sombras[d] = sombras[d] || []).push(p.id); } }
    return sombras[id] || [];
  }
  // tira um país da vida diplomática: ele deixou de ter governo próprio
  function apaga(e, id) {
    e.trat = e.trat.filter(t => t.com !== id); delete e.sanc[id]; delete e.sancE[id]; e.guerras = e.guerras.filter(g => g.com !== id); for (const g of e.guerras) { g.aliados = g.aliados.filter(x => x !== id); g.aliadosE = g.aliadosE.filter(x => x !== id); }
    e.outras = e.outras.filter(w => w.A !== id && w.B !== id); e.pend = e.pend.filter(q => q.guerra !== id); e.fila = e.fila.filter(q => q.id === 'p-campanha' || (q.A !== id && q.B !== id)); if (e.rival === id) { e.rival = null; e.proxRival = e.mes + 8; }
    if (e.reg.membros) e.reg.membros = e.reg.membros.filter(x => x !== id);
  }
  function anexa(e, id, paz) {
    const p = P(id), eu = P(e.pais), feito = [], poe = (k, v) => feito.push([k, R().muda(e, k, v, 'País anexado')]), k = p.modo ? 1 + .5 * Math.min(3, p.pib / (eu.pib * e.pib)) : 1; if (id === e.pais || e.anex[id]) return feito;
    if (!e.ocup.includes(id)) { e.ocup.push(id); const q = Math.min(.25, p.pib / eu.pib * .5); p.res.forEach((v, i) => { if (v > 0) e.res[i] = lim(e.res[i] + v * q, -100, 100); }); }
    e.anex[id] = p.modo ? { m: e.mes, c: paz ? 58 : 34, k } : { m: e.mes, c: 60, k: 1 }; e.pib *= k; e.pib0 *= k; apaga(e, id);
    if (p.modo) for (const s of sombra(id)) if (!e.ocup.includes(s)) { e.ocup.push(s); e.anex[s] = { m: e.mes, com: id }; apaga(e, s); }
    if (p.modo) { const f = 1 + p.forca * .04; e.base.forca = Math.min(100, e.base.forca + f); poe('forca', f + 2); poe('caixa', paz ? .3 : .75); poe('aprov', reg(e) === 'imperio' ? 4 : 3); feito.push(['apoio', apoia(e, paz ? 4 : 6)]); }
    poe('prest', paz ? -1 : -3); poe('tensao', p.modo ? 4 : 1.5); for (const c of Mundo.ativos(e)) Mundo.mexe(e, c.id, p.modo ? -4 : -1);
    const n = p.modo ? sombra(id).filter(s => e.anex[s] && e.anex[s].com === id).length : 0; R().marco(e, `O território {do:A} foi anexado ${paz ? 'sem guerra ' : ''}e passou a fazer parte {do:M}.${n > 1 ? ` Mais ${n} países pequenos da região vieram junto.` : ''}`, { A: id }, 5);
    venceu(e); return feito.filter(f => f[1]);
  }
  // devolve a independência; quem veio junto vai junto
  function solta(e, id) {
    const a = e.anex[id]; if (!a) return; const vao = [id, ...Object.keys(e.anex).filter(s => e.anex[s].com === id)]; if (a.k) { e.pib /= a.k; e.pib0 /= a.k; } if (P(id).modo) e.base.forca = Math.max(3, e.base.forca - 1 - P(id).forca * .04);
    for (const s of vao) { delete e.anex[s]; e.ocup = e.ocup.filter(x => x !== s); Mundo.mexe(e, s, 15 - Mundo.relacao(e, s) * .5); if (P(s).modo) e.dano[s] = .6; }
  }
  // sem nenhuma potência de pé, os últimos países pequenos aceitam a sua bandeira
  function venceu(e) {
    if (e.fim || !conquista(e) || Mundo.ativos(e).length) return; for (const p of PAISES) if (p.id !== e.pais && !e.ocup.includes(p.id)) { e.ocup.push(p.id); e.anex[p.id] = { m: e.mes, com: e.pais }; }
    R().marco(e, 'O último governo independente entregou as chaves. O mundo inteiro passou a ter uma bandeira só, a {do:M}.', {}, 9); e.guerras = []; e.fim = 'conquista'; e.crise = null; e.fila = [];
  }

  // exigir que um país aceite entrar no seu, sem guerra
  function pedeAnexar(e, id) {
    const p = P(id), pf = F(e, id), r = Mundo.relacao(e, id), n = tomadas(e), l = [[p.modo ? 'Ninguém entrega o próprio país' : 'É um país pequeno, mas tem orgulho', p.modo ? -40 : -13], ['Suas Forças contra as deles', lim((e.forca * (1 + n * .04) / pf - 1) * (p.modo ? 6 : 1.6), -30, p.modo ? 26 : 14)], ['Relação com você', r * (r > 0 ? .12 : .04)]];
    if (n) l.push(['Quantos países você já tomou', Math.min(17, n * .75)]); if (Exercito.nuclear(e, id)) l.push(['Tem armas nucleares', -14]); if (Exercito.nuclear(e)) l.push(['Você tem armas nucleares', 5]); if (T(id) && p.modo) l.push(['Governo ' + Mundo.TEMPERAMENTO[e.temp[id]].nome.toLowerCase(), { n: 3, c: 4, a: -8, m: -2 }[e.temp[id]]]); if (P(e.pais).viz.includes(id)) l.push(['Faz fronteira com você', 3]);
    return Mundo.soma(l); function T(i) { return e.temp[i]; }
  }
  function podePedir(e, id) {
    if (!conquista(e)) return 'Só numa ditadura ou num império.'; if (e.fim) return 'A partida acabou.'; if (e.anex[id]) return 'Já faz parte do seu país.'; if (e.ocup.includes(id)) return e.acoes < 1 ? 'Acabaram as ações do mês.' : ''; if (Guerra.com(e, id)) return 'Vocês estão em guerra.'; if (Mundial.lado(e, id) === 'eles') return 'Está no bloco inimigo.';
    if (Mundo.tem(e, id, 'alianca')) return 'É um país aliado. Rompa a aliança antes.'; if (e.acoes < 1) return 'Acabaram as ações do mês.'; if (e.feitas.includes('anexa:' + id)) return 'Já tentou neste mês.'; return '';
  }
  function pede(e0, id) {
    if (podePedir(e0, id)) return { e: e0, feito: [] }; const e = R().copia(e0), q = { A: id }, ocupado = e.ocup.includes(id), m = ocupado ? null : pedeAnexar(e, id), sim = ocupado || R().dado(e) < m.chance; e.acoes--; e.feitas.push('anexa:' + id);
    if (sim) { const feito = anexa(e, id, !ocupado); R().confere(e); return { e, feito, aceito: true, motivos: m, quem: q, x: ocupado ? 'O governo de ocupação foi embora. No lugar dele, ficou um governador {do:M}.' : 'O governo {do:A} assinou a união numa sala sem janelas. À tarde, os guardas trocaram a bandeira.' }; }
    const feito = R().aplica(e, { relA: -16, tensao: P(id).modo ? 4 : 1, prest: -2 }, 'Pedido de anexação', q); R().confere(e); return { e, feito, aceito: false, motivos: m, quem: q, x: 'O governo {do:A} respondeu com uma linha: “Este país não está à venda.”' };
  }
  const MAOS = { firme: { nome: 'Mão firme', sobre: 'Rendem mais dinheiro. A calma sobe devagar.', calma: .7, rende: 1 }, solta: { nome: 'Autonomia', sobre: 'Rendem a metade. A calma sobe depressa.', calma: 1.7, rende: .5 } };
  const calma = e => { const l = anexadas(e); return l.length ? l.reduce((t, id) => t + e.anex[id].c, 0) / l.length : 100; };
  // o que os anexados mandam para o cofre por ano, em % da sua economia
  const renda = e => Math.min(4, anexadas(e).reduce((t, id) => t + .32 * e.anex[id].c / 100, 0) * MAOS[e.reg.mao].rende);

  // ---------- quem sustenta o governo ----------
  const apoia = (e, v) => { if (eleito(e)) return 0; const a = e.reg.apoio; e.reg.apoio = lim(a + v, 0, 100); return e.reg.apoio - a; };
  function partesApoio(e) {
    const t = reg(e), l = [], n = anexadas(e).length, mal = e.guerras.filter(g => g.frente < -40).length; if (t === 'eleito') return l;
    if (t === 'ditadura') l.push(['Ponto de partida', 46], ['Dinheiro para a defesa', (e.orc.defesa - 1) * 12], ['Aprovação do povo', (e.aprov - 40) * .3], ['Países anexados', Math.min(14, n * 1.4)]);
    if (t === 'monarquia') l.push(['Ponto de partida', 46], ['Aprovação do povo', (e.aprov - 45) * .5], ['Prestígio', (e.prest - 45) * .2], ['Impostos', [4, 0, -7][e.orc.imposto]], ['Preparo de quem vai herdar', (e.reg.herd - 1) * 4]);
    if (t === 'imperio') l.push(['Ponto de partida', 44], ['Dinheiro para a defesa', (e.orc.defesa - 1) * 8], ['Aprovação do povo', (e.aprov - 40) * .25], ['Países anexados', Math.min(12, n * 1)], ['Calma nos países anexados', n ? (calma(e) - 50) * .25 : 0]);
    if (e.caixa < -8) l.push(['Dívida do governo', Math.max(-16, (e.caixa + 8) * 1.1)]); if (mal) l.push(['Guerras indo mal', -9 * mal]); if (e.guerras.length > 2) l.push(['Muitas guerras juntas', -(e.guerras.length - 2) * 3]); if (t === 'monarquia' && e.guerras.length) l.push(['País em guerra', -5]);
    l.push(['Dificuldade do jogo', { facil: 6, medio: -1, dificil: -7, impossivel: -15 }[e.nivel]]); return l.filter(x => Math.abs(x[1]) >= .5);
  }
  const alvo = e => lim(partesApoio(e).reduce((t, x) => t + x[1], 0), 0, 100);
  const perigo = e => !eleito(e) && e.reg.apoio < 26;

  // ---------- o que dá para fazer em cada caminho (cada uma gasta 1 ação) ----------
  const GESTOS = {
    premia: { em: ['ditadura'], nome: 'Premiar os generais', sobre: 'Medalhas, casas e carros novos.', ef: { caixa: -.16, apoio: 11 }, icone: 'estrela' },
    radio: { em: ['ditadura', 'imperio'], nome: 'Encher o rádio de elogios', sobre: 'Todo programa começa com o seu nome.', ef: { aprov: 6, prest: -2 }, icone: 'discurso' },
    baile: { em: ['monarquia'], nome: 'Dar um baile no palácio', sobre: 'Títulos, música e fotos na varanda.', ef: { caixa: -.12, apoio: 10 }, icone: 'coroa' },
    viagem: { em: ['monarquia'], nome: 'Fazer uma viagem real', sobre: 'Todos os países gostam um pouco mais de você.', ef: { caixa: -.08, prest: 4, tensao: -2 }, icone: 'visita', todos: 4 },
    festa: { em: ['imperio'], nome: 'Festa em todas as províncias', sobre: 'Acalma os países anexados.', ef: { caixa: -.18, apoio: 7 }, icone: 'imperio', calma: 7 },
    guarda: { em: ['ditadura', 'imperio'], nome: 'Reforçar as guarnições', sobre: 'Mais soldados nos países anexados.', ef: { forca: -2, prest: -1 }, icone: 'soldados', calma: 10, precisa: e => anexadas(e).length > 0 },
    herdeiro: { em: ['monarquia', 'imperio'], nome: 'Preparar quem vai herdar', sobre: 'Aulas, viagens e discursos de treino.', ef: { caixa: -.06, apoio: 2 }, icone: 'historia', herd: 1, precisa: e => e.reg.herd < 3 }
  };
  const gestos = e => Object.entries(GESTOS).filter(([, g]) => g.em.includes(reg(e)) && (!g.precisa || g.precisa(e))).map(([id, g]) => { const k = R().peso(e, id); return { id, ...g, forte: k, ef: Object.fromEntries(Object.entries(g.ef).map(([m, v]) => [m, (m === 'tensao' ? v < 0 : v > 0) ? v * k : v])), feita: e.feitas.includes(id), pode: !e.fim && e.acoes > 0 && !e.feitas.includes(id) }; });
  function gesto(e0, id) {
    const g = gestos(e0).find(x => x.id === id); if (!g || !g.pode) return { e: e0, feito: [] }; const e = R().copia(e0), feito = R().aplica(e, g.ef, g.nome); e.acoes--; e.feitas.push(id); R().cansa(e, id);
    if (g.calma) for (const a of anexadas(e)) e.anex[a].c = Math.min(100, e.anex[a].c + g.calma * g.forte); if (g.herd) e.reg.herd++; if (g.todos) for (const c of Mundo.ativos(e)) Mundo.mexe(e, c.id, g.todos * g.forte); R().confere(e); return { e, feito, nome: g.nome };
  }
  const poeMao = (e0, m) => { const e = R().copia(e0); if (MAOS[m]) e.reg.mao = m; return e; };

  // ---------- quando os outros caminhos abrem ----------
  // a força da campanha, de 0 a 100: [nome, pontos, máximo]
  function campanha(e) {
    const c = e.reg.camp || { obj: 0, folga: 0 }, l = [['Aprovação do povo', (e.aprov - 40) * .6, 24], ['Forças do país', (e.forca - 20) * .3, 20], ['Prestígio', (e.prest - 40) * .3, 16], ['Objetivos cumpridos em outros mandatos', c.obj * 10, 20], ['Votações vencidas com folga', c.folga * 5, 10], ['Países que você ocupa', e.ocup.filter(id => !(e.anex[id] || {}).com).length * 5, 10]];
    return l.map(([n, v, m]) => [n, Math.round(lim(v, 0, m)), m]);
  }
  // pontos pedidos conforme os mandatos já completos: nunca no primeiro, sempre depois do quarto
  const PEDE = [Infinity, 82, 72, 42, 0], pontos = e => campanha(e).reduce((t, x) => t + x[1], 0), pedeAgora = (e, mais = 0) => PEDE[Math.min(4, e.mandato - 1 + mais)];
  const livre = (e, mais = 0) => !eleito(e) || !!e.reg.livre || pontos(e) >= pedeAgora(e, mais);
  // guarda como foi o mandato que acabou de ser vencido
  function venceuVoto(e) { const c = e.reg.camp = e.reg.camp || { obj: 0, folga: 0 }; if (R().OBJETIVOS[e.obj].ve(e).feito) c.obj++; if (e.voto.pct >= 56) c.folga++; }

  // ---------- a tomada do poder: fechar o parlamento, comandar as Forças Armadas e virar a lei absoluta ----------
  const passo = e => eleito(e) ? e.reg.passo || 0 : 3, dif = e => ({ facil: 10, medio: 0, dificil: -5, impossivel: -8 })[e.nivel];
  function passos(e) {
    const partido = R().sistema(e.pais) === 'partido'; return [
      { id: 'parlamento', nome: partido ? 'Dissolver o congresso do partido' : 'Dissolver o parlamento', sobre: partido ? 'Ninguém mais se reúne para votar contra você.' : 'Sem parlamento, ninguém mais vota contra as suas leis.', ef: { aprov: -4, prest: -6, tensao: 1 } },
      { id: 'forcas', nome: 'Tomar conta das Forças Armadas', sobre: 'Todos os generais passam a obedecer só a você.', ef: { forca: 3, prest: -4, aprov: -2 } },
      { id: 'lei', nome: 'Ser a lei absoluta', sobre: 'Você escolhe como vai governar: ditadura, monarquia ou império.', ef: {} }];
  }
  function chancePasso(e) {
    const n = passo(e), l = n ? [['Os generais desconfiam', 20], ['Forças do país', (e.forca - 25) * .3], ['Dinheiro para a defesa', (e.orc.defesa - 1) * 9], ['Aprovação do povo', (e.aprov - 45) * .35]] : [['Ninguém fecha a própria porta', 20], ['Aprovação do povo', (e.aprov - 45) * .65]];
    l.push(['A força da sua campanha', pontos(e) * .22], ['Aliados em segredo', (e.reg.prep.plano || 0) * 12], ['Dificuldade do jogo', dif(e)]); const m = l.map(([x, v]) => [x, Math.round(v)]).filter(x => x[1]); return { chance: lim(m.reduce((s, x) => s + x[1], 0) / 100, .04, .95), motivos: m };
  }
  const demora = e => e.mes < e.reg.espera ? `Tente de novo em ${e.reg.espera - e.mes} ${e.reg.espera - e.mes === 1 ? 'mês' : 'meses'}.` : '';
  const podePasso = e => e.fim ? 'A partida acabou.' : !eleito(e) || passo(e) > 1 ? 'Já foi feito.' : !livre(e) ? 'Ainda não abriu.' : demora(e) || (e.acoes < 1 ? 'Acabaram as ações do mês.' : '');
  function daPasso(e0) {
    if (podePasso(e0)) return { e: e0, feito: [] }; const e = R().copia(e0), n = passo(e), P = passos(e)[n], c = chancePasso(e), deu = R().dado(e) < c.chance; e.acoes = 0; e.reg.livre = 1;
    if (deu) { const feito = R().aplica(e, P.ef, P.nome); e.reg.passo = n + 1; e.reg.espera = e.mes + 2; e.reg.prep.plano = Math.max(0, (e.reg.prep.plano || 0) - 1); R().marco(e, n ? 'O governo {do:M} tomou o comando das Forças Armadas.' : 'O governo {do:M} mandou fechar o parlamento.', {}, 6); R().confere(e); return { e, feito, deu, passo: n, x: n ? 'Os generais fizeram fila para bater continência. Um deles demorou dois segundos a mais, e foi cuidar de um farol.' : 'De madrugada, um cadeado apareceu na porta. De manhã, as cadeiras já estavam empilhadas.' }; }
    return { ...recua(e, 4), deu, passo: n, x: n ? 'Um capitão recusou a ordem, e outros vinte fizeram o mesmo. O parlamento voltou a abrir naquela tarde.' : 'O cadeado não fechou. Havia gente demais segurando a porta.' };
  }
  // quando um passo falha, o anterior se perde
  function recua(e, meses) { e.reg.prep.plano = Math.floor((e.reg.prep.plano || 0) / 2); e.reg.passo = Math.max(0, (e.reg.passo || 0) - 1); e.reg.espera = e.mes + meses; const feito = R().aplica(e, { aprov: -9, prest: -6 }, 'Tomada do poder'); R().marco(e, 'Uma tentativa de tomar o poder absoluto {no:M} fracassou.', {}, 4); R().confere(e); return { e, feito }; }
  function reabre(e0) { if (!eleito(e0) || !passo(e0) || e0.fim) return e0; const e = R().copia(e0); e.reg.passo = 0; R().aplica(e, { aprov: 3, prest: 4 }, 'Parlamento aberto'); R().marco(e, 'O governo {do:M} reabriu o parlamento.', {}, 3); R().confere(e); return e; }

  // ---------- a eleição na ditadura ----------
  const FRAUDES = [55, 75, 98], real = e => Math.round(lim(50 + (e.aprov - 50) * .7, 6, 94));
  // quanto maior a mentira, maior a chance de descobrirem; a tela mostra o mesmo número do sorteio
  const riscoFraude = (e, res, mais = 0) => Math.round(lim(.04 + Math.max(0, res - real(e)) * .009 + (e.reg.fraudes || 0) * .05 - (e.sec || 0) * .02 + { facil: -.03, medio: 0, dificil: .03, impossivel: .06 }[e.nivel] + mais, .03, .85) * 100) / 100;
  function frauda(e, res, c = riscoFraude(e, res)) {
    const k = FRAUDES.indexOf(res) + 1; e.reg.fraudes = (e.reg.fraudes || 0) + 1;
    if (R().dado(e) >= c) { R().marco(e, `O governo {do:M} anunciou que venceu a eleição com ${res}% dos votos.`, {}, 4); return { x: k > 2 ? 'O locutor leu o número duas vezes, para ter certeza. Ninguém riu alto.' : 'O número saiu no jornal, e as pessoas dobraram o jornal devagar.', feito: R().aplica(e, { apoio: k * 5, ...(k > 2 ? { prest: -3 } : {}) }, 'Eleição') }; }
    const feito = R().aplica(e, { aprov: -(5 + k * 3), prest: -(5 + k * 3), apoio: -(4 + k * 3), tensao: 2 }, 'Eleição inventada'), l = Mundo.ativos(e).filter(p => e.sancE[p.id] == null && !Mundo.tem(e, p.id, 'alianca') && !Guerra.com(e, p.id)).sort((a, b) => Mundo.relacao(e, a.id) - Mundo.relacao(e, b.id)).slice(0, k);
    for (const p of Mundo.ativos(e)) Mundo.mexe(e, p.id, -5); for (const p of l) e.sancE[p.id] = e.mes; R().marco(e, 'Descobriram que o resultado da eleição {do:M} era inventado.', {}, 6);
    return { x: `A conta não fechava, e alguém fez a conta em voz alta. Em uma cidade, havia mais votos do que gente.${l.length ? ` As ruas encheram, e ${l.length === 1 ? 'um país aplicou' : l.length + ' países aplicaram'} sanções contra o seu.` : ' As ruas encheram.'}`, feito };
  }

  // ---------- mudar de caminho ----------
  function chance(e, t) {
    const l = []; if (t === 'eleito') return { chance: 1, motivos: [['Ninguém é contra devolver o voto ao povo', 100]] }; const pre = (e.reg.prep[t] || 0) * 13;
    if (t === 'ditadura') l.push(['Fechar um parlamento é difícil', 18], ['Aprovação do povo', (e.aprov - 45) * .6], ['Forças do país', (e.forca - 25) * .25]);
    if (t === 'monarquia') l.push(['Muita gente gosta de coroas', 24], ['Aprovação do povo', (e.aprov - 48) * 1.1], ['Prestígio', (e.prest - 45) * .35]);
    if (t === 'imperio') l.push(['Um império precisa convencer', 18], ['Aprovação do povo', (e.aprov - 45) * .5], ['Forças do país', (e.forca - 25) * .3], ['Países que você já tomou', Math.min(25, tomadas(e) * 9)]);
    if (pre) l.push(['O que você já preparou', pre]); if (eleito(e) && passo(e) > 1) l.push(['Parlamento e generais já são seus', 16]); if (!eleito(e)) l.push(['Você já manda sem votação', 22]); if (e.tensao > 65 && t !== 'monarquia') l.push(['Mundo com medo', 6]); l.push(['Dificuldade do jogo', dif(e)]);
    const m = l.map(([x, v]) => [x, Math.round(v)]).filter(x => x[1]); return { chance: lim(m.reduce((s, x) => s + x[1], 0) / 100, .04, .95), motivos: m };
  }
  function pode(e, t) {
    if (e.fim) return 'A partida acabou.'; if (t === reg(e)) return 'É o seu caminho de agora.'; if (!livre(e)) return 'Ainda não abriu.'; if (passo(e) < 2) return 'Antes, feche o parlamento e tome conta das Forças Armadas.'; if (demora(e)) return demora(e);
    if (e.acoes < 1) return 'Acabaram as ações do mês.'; return '';
  }
  const podePreparar = (e, t) => t === 'plano' ? podePlano(e) : t === reg(e) || !PREPARO[t] ? 'Não precisa.' : e.fim ? 'A partida acabou.' : (e.reg.prep[t] || 0) >= 4 ? 'Já está tudo pronto.' : e.acoes < 1 ? 'Acabaram as ações do mês.' : e.feitas.includes('prep:' + t) ? 'Já fez neste mês.' : '';
  function prepara(e0, t) { if (podePreparar(e0, t)) return { e: e0, feito: [] }; const e = R().copia(e0), feito = R().aplica(e, PREPARO[t].ef, PREPARO[t].nome); e.reg.prep[t] = (e.reg.prep[t] || 0) + 1; e.acoes--; e.feitas.push('prep:' + t); R().confere(e); return { e, feito }; }
  const podePlano = e => e.fim ? 'A partida acabou.' : !livre(e) ? 'Ainda não abriu.' : passo(e) > 1 ? 'Não precisa.' : (e.reg.prep.plano || 0) >= 3 ? 'Já está tudo pronto.' : e.acoes < 1 ? 'Acabaram as ações do mês.' : e.feitas.includes('prep:plano') ? 'Já fez neste mês.' : '';
  const ENTRA = {
    eleito: { ef: { prest: 12, aprov: 9, tensao: -6 }, rel: 8, x: 'As urnas voltaram para as escolas. Gente de cabelo branco levou os netos para ver como se vota.', m: 'O governo {do:M} devolveu o voto ao povo.' },
    ditadura: { ef: { prest: -12, tensao: 4, aprov: -6 }, rel: -6, x: 'A lei nova tem uma linha só, e é o seu nome. De manhã, o rádio só tocava marchas, e o seu retrato já estava nas repartições.', m: 'A palavra do governo {do:M} virou a lei absoluta, e o país, uma ditadura.' },
    monarquia: { ef: { caixa: -.3, prest: 3, aprov: 5 }, rel: 1, x: 'Os sinos tocaram por uma hora. A coroa pesa mais do que parece nas fotos, e a praça inteira cantou.', m: 'O governo {do:M} virou uma monarquia, com festa na praça.' },
    imperio: { ef: { caixa: -.3, prest: -4, tensao: 9, aprov: 6 }, rel: -9, x: 'Os mapas das escolas foram trocados numa noite só. Nos novos, o seu país fica no meio, e as bordas estão em branco.', m: 'O governo {do:M} anunciou o nascimento de um império.' }
  };
  function tenta(e0, t) {
    if (pode(e0, t)) return { e: e0, feito: [] }; const e = R().copia(e0), c = chance(e, t), deu = R().dado(e) < c.chance, era = reg(e), nome = 'Mudança de governo'; e.acoes = 0;
    if (!deu) {
      e.reg.prep[t] = Math.floor((e.reg.prep[t] || 0) / 2); e.reg.espera = e.mes + 5; const feito = R().aplica(e, { aprov: -9, prest: -6, ...(era === 'eleito' ? {} : { apoio: -12 }) }, nome); if (era === 'eleito') { e.reg.passo = 1; e.reg.espera = e.mes + 4; } R().marco(e, `O plano de transformar o país em ${TIPOS[t].nome.toLowerCase()} fracassou.`, {}, 4); R().confere(e);
      return { e, feito, deu, motivos: c, x: { ditadura: 'Um capitão recusou a ordem, e outros vinte fizeram o mesmo. O parlamento amanheceu cercado de gente, não de soldados.', monarquia: 'O povo votou, e a coroa voltou para o museu. As piadas vão durar meses.', imperio: 'Os governadores leram a proposta e olharam para o chão. Ninguém quis assinar primeiro.' }[t] };
    }
    const N = ENTRA[t], feito = R().aplica(e, N.ef, nome); for (const p of Mundo.ativos(e)) Mundo.mexe(e, p.id, N.rel); R().marco(e, N.m, {}, 7);
    e.fila = e.fila.filter(q => q.id !== 'p-campanha'); if (t === 'eleito') { for (const id of Object.keys(e.anex)) if (e.anex[id] && !e.anex[id].com) solta(e, id); e.fila = e.fila.filter(q => !/^r-/.test(q.id)); }
    e.reg = { ...e.reg, t, desde: e.mes, apoio: t === 'eleito' ? 0 : Math.round(lim(42 + e.aprov * .2 + (e.reg.prep[t] || 0) * 4, 40, 78)), prep: {}, livre: 1, passo: 0, espera: e.mes + 12, plano: e.mes, membros: null, suc: 0 }; if (t === 'eleito') { e.ate = Math.max(e.ate, e.mes + 12); e.adiou = 0; }
    venceu(e); R().confere(e); return { e, feito, deu, motivos: c, x: N.x };
  }
  function sai(e0) { if (eleito(e0) || e0.fim) return e0; const e = R().copia(e0); R().marco(e, 'Depois de tantos anos, o governo {do:M} deixou o poder por vontade própria.', {}, 7); e.fim = 'renuncia'; e.crise = null; e.fila = []; return e; }

  // ---------- cada mês ----------
  // o que o caminho muda no alvo de cada medidor
  const peso = e => ({ eleito: passo(e) ? { aprov: -2 * passo(e), prest: -3 * passo(e) } : {}, ditadura: { aprov: -5, prest: -9, eco: -.2 }, monarquia: { aprov: 5, prest: 6 }, imperio: { aprov: -1, prest: -5, tensao: 8 } })[reg(e)];
  const NOTAS = {
    ditadura: [['O relógio da praça passou a tocar o hino a cada hora. Os pombos foram embora.', { aprov: -1 }], ['O único jornal que resta deu dez páginas ao seu aniversário.', { aprov: 1, prest: -1 }], ['Um professor foi solto depois de uma carta assinada por cem escritores.', { prest: 1 }], ['Os generais ganharam uma ala nova no clube militar.', { apoio: 2 }], ['Alguém pintou uma flor no muro do quartel. Apagaram, e ela voltou.', { apoio: -2 }]],
    monarquia: [['Uma fila de três quarteirões se formou para ver a troca da guarda.', { apoio: 2 }], ['A coroa saiu num selo. O carteiro virou celebridade.', { aprov: 1 }], ['Um deputado perguntou quanto custam as cortinas do palácio.', { apoio: -2 }], ['Embaixadores disputam convites para o jantar do palácio.', { prest: 1 }], ['O cachorro do palácio fugiu, e o país inteiro ajudou a procurar.', { aprov: 2 }]],
    imperio: [['Uma estrada nova liga duas pontas do império.', { eco: .1 }], ['As moedas novas têm o seu rosto. Os vendedores ainda pedem as antigas.', { apoio: -1 }], ['Cozinheiros de todas as províncias dividiram a mesma cozinha num festival.', { aprov: 1 }], ['Um mapa do império não coube mais na parede do escritório.', { apoio: 2 }], ['Nos portos de fora, navios esperam mais tempo quando levam a sua bandeira.', { prest: -1 }]]
  };
  function mes(e) {
    if (e.fim) return; const r = e.reg, l = anexadas(e), noticia = (x, q = {}, feito = [], c = '') => e.noticias.push({ x, ...q, seu: 1, feito, ...(c && { c }) });
    for (const id of l) e.anex[id].c = lim(e.anex[id].c + MAOS[r.mao].calma + (reg(e) === 'imperio' ? .3 : 0) - e.guerras.length * .12 - (e.aprov < 25 ? .4 : 0), 0, 100);
    if (l.length && e.mes - r.revolta > 2 && !e.fila.some(q => q.id === 'r-revolta')) for (const id of l.slice().sort((a, b) => e.anex[a].c - e.anex[b].c)) if (R().dado(e) < Math.max(0, 55 - e.anex[id].c) / 55 * .2) { r.revolta = e.mes; e.fila.push({ id: 'r-revolta', A: id }); break; }
    if (eleito(e)) { if (!r.livre && livre(e)) { r.livre = 1; noticia('Nos corredores, já se diz que o seu governo pode tudo. Alguém perguntou, baixinho, para que serve o parlamento.', {}, [], 'r-parlamento'); R().marco(e, 'O governo {do:M} ficou forte o bastante para tomar o poder absoluto.', {}, 4); } return; }
    r.apoio = lim(r.apoio + (alvo(e) - r.apoio) * .09, 0, 100); if (R().dado(e) < .3) { const [x, ef] = R().sorteia(e, NOTAS[r.t]); noticia(x, {}, R().aplica(e, ef, 'Vida no regime'), 'r-' + r.t); }
    if (r.apoio < 14 && e.mes - r.desde > 4 && R().dado(e) < .06 + (14 - r.apoio) * .03) { cai(e); return; }
    if (r.apoio < 32 && e.mes - r.plano > 7) { r.plano = e.mes; e.fila.push({ id: 'r-conspira' }); }
    const anos = (e.mes - r.desde) / 12; if (r.t !== 'ditadura' && !r.suc && anos > 5 && R().dado(e) < .012 + (anos - 5) * .004) { r.suc = 1; e.fila.push({ id: 'r-sucessao' }); }
    if (r.t === 'monarquia' && r.apoio >= 66 && r.herd >= 3 && anos >= 5 && e.mes - (r.dinastia ?? -99) > 11) { r.dinastia = e.mes; e.fila.push({ id: 'r-dinastia' }); }
    if (conquista(e)) coalizao(e);
  }
  function cai(e) { const t = reg(e); R().marco(e, t === 'monarquia' ? 'O povo {do:M} trocou a coroa por uma república.' : 'Os generais {do:M} derrubaram o governo durante a noite.', {}, 8); e.fim = t === 'monarquia' ? 'republica' : 'golpe'; e.crise = null; e.fila = []; }
  // a cada tantos países tomados, os que sobraram se juntam
  const MARCOS = [2, 5, 9, 14, 19, 24];
  function coalizao(e, forca) {
    const r = e.reg, n = tomadas(e); if (r.membros && !e.fila.some(q => q.id === 'r-coalizao') && (!e.crise || e.crise.id !== 'r-coalizao')) r.membros = null; if (e.mundial || r.membros || e.mes - r.coalMes < (forca ? 12 : 7) || (!forca && n < (MARCOS[r.coal] ?? 99))) return; const l = Mundo.ativos(e).filter(p => !Guerra.com(e, p.id) && !Mundo.tem(e, p.id, 'alianca') && !Mundo.tem(e, p.id, 'pacto') && Mundo.relacao(e, p.id) < 25).sort((a, b) => F(e, b.id) * (60 - Mundo.relacao(e, b.id)) - F(e, a.id) * (60 - Mundo.relacao(e, a.id)));
    if (l.length < 2) { if (n >= (MARCOS[r.coal] ?? 99)) r.coal++; return; } const k = Math.min(l.length, 6 - e.guerras.length, (e.nivel === 'facil' ? 1 : 2) + (n > 8 ? 1 : 0) + (n > 16 ? 1 : 0), R().nivel(e).mundo > 2 ? 3 : 9); if (n >= (MARCOS[r.coal] ?? 99)) r.coal++; if (k < 1) return;
    r.coalMes = e.mes; r.membros = l.slice(0, Math.max(k, 2)).map(p => p.id); e.fila.push({ id: 'r-coalizao', A: r.membros[0], B: r.membros[1] });
  }
  // quando a tensão chega a 100 e você já tomou países, o mundo se une contra você em vez de se dividir em dois blocos
  const contraVoce = e => conquista(e) && tomadas(e) >= 2;
  function estoura(e) { e.tensao = 92; coalizao(e, 1); }
  // no fim de cada período de quatro anos não há votação: há uma data para o país olhar para trás
  function vira(e, comecos, feito) { e.mandato++; e.ate += R().MANDATO; e.trocas = 0; e.invadido = 0; e.campanha = 0; const v = apoia(e, feito ? 9 : -4); e.noticias.push({ x: feito ? 'Fim de mais um período de quatro anos. O objetivo do governo foi cumprido, e quem sustenta o regime gostou.' : 'Fim de mais um período de quatro anos. O objetivo do governo ficou para trás, e há cochichos nos corredores.', seu: 1, feito: [['apoio', v]].filter(f => f[1]), c: 'r-' + reg(e) }); comecos(e); Corrupcao.vira(e); e.fila.push({ id: reg(e) === 'ditadura' ? 'r-eleicao' : 'r-balanco' }); }
  const nomeFeito = e => eleito(e) && passo(e) ? 'Parlamento fechado' : tipo(e).nome;
  // tropas que vêm dos países anexados: quanto mais calmos, mais ajudam
  const tropas = e => anexadas(e).reduce((t, id) => t + P(id).forca * (reg(e) === 'imperio' ? .1 : .07) * e.anex[id].c / 100, 0);
  // na ditadura e no império, o país aguenta mais guerras ao mesmo tempo; divide: o cansaço é repartido entre elas
  const folga = (e, divide) => !conquista(e) ? 1 : divide ? .55 / Math.max(1, e.guerras.length * .55) : .5;
  // perder a capital custa caro para quem manda sem votação: o respeito cai e o país anexado mais agitado vai embora
  function perdeu(e) { if (eleito(e)) return []; const l = anexadas(e).sort((a, b) => e.anex[a].c - e.anex[b].c); if (l.length) { solta(e, l[0]); R().marco(e, 'O território {do:A} aproveitou a derrota {do:M} e recuperou a independência.', { A: l[0] }, 4); } return [['apoio', apoia(e, -16)]]; }
  // o povo cansou de vez
  function rua(e) { R().marco(e, reg(e) === 'monarquia' ? 'O povo {do:M} trocou a coroa por uma república.' : 'O povo {do:M} encheu as ruas, e o regime caiu.', {}, 8); e.fim = reg(e) === 'monarquia' ? 'republica' : 'revolucao'; }
  return { TIPOS, PREPARO, MAOS, reg, tipo, eleito, conquista, comeca, acoesMes, frentes, potencias, anexadas, tomadas, sombra, apaga, anexa, solta, venceu, pedeAnexar, podePedir, pede, calma, renda, apoia, partesApoio, alvo, perigo, gestos, gesto, poeMao, campanha, pontos, PEDE, pedeAgora, livre, venceuVoto, passo, passos, chancePasso, podePasso, daPasso, reabre, FRAUDES, real, riscoFraude, frauda, chance, pode, podePreparar, prepara, tenta, sai, peso, mes, cai, contraVoce, estoura, vira, nomeFeito, tropas, folga, perdeu, rua };
})();

// As cartas dos caminhos: o mesmo molde das propostas (computador.js).
Object.assign(PROPOSTAS, (() => {
  const G = Regime, R = Regras, cor = e => G.reg(e), ap = v => ({ apoio: v }), lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1], O = id => { const p = R.pais(id); return (p.art ? p.art + ' ' : '') + p.nome; };
  function lutam(e, q, ordem, frente = 0) { const l = (e.reg.membros || [q.A, q.B]).filter(id => id && !e.ocup.includes(id) && !Guerra.com(e, id)), feito = []; e.reg.membros = null; for (const id of l) { const r = Guerra.comeca(e, id, 'eles'); r.g.ordem = ordem; r.g.frente += frente; feito.push(...r.feito); } return feito; }
  return {
    'r-conspira': { t: 'Cochichos no corredor', x: e => ({ ditadura: 'Três generais jantaram na mesma casa, com as cortinas fechadas. O motorista de um deles contou para o seu motorista.', monarquia: 'Um grupo de deputados tem um rascunho pronto: “Artigo 1º: a coroa vai para o museu.” Já são muitas assinaturas.', imperio: 'Dois governadores e um general trocam cartas em código. O código era fácil. O assunto é você.', eleito: 'O assunto morreu antes de começar.' })[cor(e)], op: e => [
      { t: cor(e) === 'monarquia' ? 'Convidar todos para o palácio' : 'Prender os envolvidos', nota: 'Pode acabar com o plano ou piorar tudo.', x: '', ef: { prest: -2 }, faz: e => R.dado(e) < .62 ? { x: cor(e) === 'monarquia' ? 'Eles vieram com fome e com raiva, e voltaram só sem fome. Metade retirou a assinatura.' : 'Antes do amanhecer, tudo estava resolvido. O café foi servido na hora de sempre.', feito: R.aplica(e, ap(15), 'Conspiração') } : { x: 'Um deles escapou e contou a história do jeito dele. Agora são muitos.', feito: R.aplica(e, { apoio: -8, aprov: -3 }, 'Conspiração') } },
      { t: 'Dividir um pouco do poder', x: 'Cargos novos, salas maiores e placas douradas na porta. O silêncio voltou.', ef: { caixa: -.28, apoio: 12 } },
      { t: 'Fingir que não sabe', x: 'Você cumprimenta cada um pelo nome. Eles também sorriem.', ef: { apoio: -5 } }] },
    'r-revolta': { t: 'Revolta no país anexado', x: 'As ruas {do:A} amanheceram com a bandeira antiga em todas as janelas. O governador que você nomeou pede tropas, ou um navio para voltar.', op: [
      { t: 'Mandar tropas', nota: 'Costuma funcionar, mas pode dar errado.', x: '', ef: { forca: -2, aprov: -1 }, faz: (e, q) => { const a = e.anex[q.A]; if (!a) return { x: 'Quando as tropas chegaram, não havia mais o que decidir.' }; if (R.dado(e) < Math.min(.9, .55 + e.forca / 260)) { a.c = Math.min(100, a.c + 16); return { x: 'As tropas ocuparam as pontes e as rádios. As bandeiras sumiram das janelas, dobradas em gavetas.', feito: R.aplica(e, { prest: -2, apoio: 2 }, 'Revolta', q) }; } G.solta(e, q.A); R.marco(e, 'O povo {do:A} se revoltou e recuperou a independência.', q, 5); return { x: 'Os soldados olharam para a multidão e baixaram as armas. {o:A} voltou a ser um país.', feito: R.aplica(e, { apoio: -10, prest: -4 }, 'Revolta', q) }; } },
      { t: 'Dar escolas, luz e um governador de lá', x: 'O primeiro discurso foi na língua deles. As pessoas ficaram até o fim.', ef: { caixa: -.25 }, faz: (e, q) => { const a = e.anex[q.A]; if (a) a.c = Math.min(100, a.c + 28); } },
      { t: 'Devolver a independência', nota: 'O país sai do seu território.', x: 'A sua bandeira desceu devagar. Alguém guardou, para o caso de um dia virar história.', ef: { prest: 6, tensao: -4, apoio: -6 }, faz: (e, q) => { G.solta(e, q.A); R.marco(e, 'O governo {do:M} devolveu a independência ao território {do:A}.', q, 4); } }] },
    'r-coalizao': { t: 'A coalizão', x: e => `Numa sala com muitas bandeiras, eles juraram parar você. Fazem parte da coalizão: ${lista((e.reg.membros || []).map(O)) || 'governos que ainda não deram o nome'}. As tropas já estão a caminho.`, op: [
      { t: 'Esperar nas trincheiras', nota: 'Suas tropas começam na defesa.', x: 'Cavaram a noite inteira. Quando os tanques deles chegaram, já havia onde se esconder.', ef: {}, faz: (e, q) => ({ feito: lutam(e, q, 'segurar') }) },
      { t: 'Atacar antes deles', nota: 'Suas tropas começam na frente, e o mundo fica mais nervoso.', x: 'Seus aviões decolaram antes do discurso deles terminar.', ef: { tensao: 5, prest: -3, apoio: 4 }, faz: (e, q) => ({ feito: lutam(e, q, 'atacar', 16) }) },
      { t: 'Comprar um deles', nota: 'O mais forte pode desistir.', x: '', ef: { caixa: -.45 }, faz: (e, q) => { const m = e.reg.membros || []; if (m.length && R.dado(e) < .6) { const id = m.shift(); Mundo.mexe(e, id, 12); return { x: 'O governo {do:A} descobriu um problema urgente em casa e saiu da coalizão. Os outros vieram mesmo assim.', feito: lutam(e, q, 'segurar') }; } return { x: 'A mala voltou fechada, com um bilhete educado dentro. Todos vieram.', feito: lutam(e, q, 'segurar') }; } }] },
    'r-eleicao': { t: 'Quem conta os votos', x: e => `É dia de eleição. O povo fez fila, e as urnas estão cheias. Na sua mesa, há uma folha em branco para o resultado. As pesquisas secretas dizem que você teria ${G.real(e)}%.`, op: e => [
      { t: 'Contar os votos de verdade', nota: 'Se vencer, o povo e o mundo respeitam. Se perder, vai ter que decidir o que fazer.', x: '', ef: {}, faz: e => { const v = Math.round(G.real(e) + (R.dado(e) - .5) * 10); if (v >= 50) { R.marco(e, `O governo {do:M} venceu uma eleição de verdade, com ${v}% dos votos.`, {}, 6); return { x: `Contaram duas vezes: ${v}%. Você venceu, e desta vez era verdade.`, feito: R.aplica(e, { apoio: 10, aprov: 7, prest: 10 }, 'Eleição') }; } e.fila.unshift({ id: 'r-perdeu', n: v }); return { x: `Contaram duas vezes: ${v}%. O povo escolheu outra pessoa, e a sala inteira olhou para você.` }; } },
      ...G.FRAUDES.map((v, i) => { const c = G.riscoFraude(e, v); return { t: `Anunciar que você teve ${v}%`, nota: `${Math.round(c * 100)}% de chance de descobrirem. ${['Os generais acham pouco.', 'Os generais gostam.', 'Os generais adoram.'][i]}`, x: '', ef: { apoio: (i + 1) * 5 }, semEf: 1, faz: e => G.frauda(e, v, c) }; })] },
    'r-perdeu': { t: 'O povo disse não', x: (e, q) => `O resultado é ${q.n || 45}%, e só esta sala sabe. Lá fora, as pessoas esperam com rádios na mão.`, op: e => { const c = G.riscoFraude(e, 55, .15); return [
      { t: 'Aceitar e sair', nota: 'A partida termina, em paz.', x: 'Você leu o resultado em voz alta, sem mudar nenhum número.', ef: {}, faz: e => { R.marco(e, 'O governo {do:M} perdeu a eleição e aceitou o resultado.', {}, 7); e.fim = 'renuncia'; e.fila = []; } },
      { t: 'Cancelar a eleição', x: 'Disseram que choveu demais para votar. O sol brilhou o dia inteiro.', ef: { aprov: -9, prest: -10, apoio: -9, tensao: 2 } },
      { t: 'Trocar o número para 55%', nota: `${Math.round(c * 100)}% de chance de descobrirem.`, x: '', ef: {}, faz: e => G.frauda(e, 55, c) }]; } },
    'r-balanco': { t: 'Mais quatro anos', x: e => ({ ditadura: 'Não há urnas, mas há um calendário. O regime completa mais quatro anos, e os generais perguntam como vai ser a festa.', monarquia: 'É ano de jubileu. O povo quer saber se a coroa ainda lembra onde ficam as ruas de terra.', imperio: 'Os governadores de todas as províncias vieram à capital. Alguns trouxeram presentes. Outros, listas.', eleito: 'O país olha para trás e faz as contas.' })[cor(e)], op: [
      { t: 'Um desfile enorme', x: 'Durante quatro horas, passou de tudo: tanques, cavalos e uma banda desafinada.', ef: { caixa: -.3, apoio: 9, aprov: 3, tensao: 2 } },
      { t: 'Ouvir as queixas do povo', x: 'Você ficou até tarde numa escola, anotando. No dia seguinte, a rua ganhou luz.', ef: { aprov: 8, prest: 3, apoio: -4 } },
      { t: 'Um dia comum de trabalho', x: 'Nada de festa. A padaria abriu, os trens saíram na hora.', ef: { caixa: .1, eco: .1 } }] },
    'r-sucessao': { t: 'O trono e o tempo', x: e => `Você desmaiou no meio de um discurso. Os médicos falam baixo, e todos olham para quem vai herdar. ${['Ninguém preparou essa pessoa.', 'Essa pessoa sabe pouco, mas aprende.', 'Essa pessoa está quase pronta.', 'Essa pessoa está pronta.'][e.reg.herd]}`, op: e => { const c = Math.min(.95, .28 + e.reg.herd * .19 + e.reg.apoio / 400); return [
      { t: 'Passar a coroa agora', nota: `${Math.round(c * 100)}% de chance de dar certo. A partida segue com a nova geração.`, x: '', ef: {}, faz: e => { const r = e.reg; r.suc = 0; if (R.dado(e) < c) { r.ger++; r.herd = 0; r.desde = e.mes; R.marco(e, `A coroa {do:M} passou para a ${r.ger}ª geração, em paz.`, {}, 6); return { x: 'A coroa ficou um pouco grande, e todo mundo gostou disso. Agora é a nova geração que decide, com você ao lado.', feito: R.aplica(e, { apoio: 8, aprov: 6, prest: 3 }, 'Sucessão') }; } if (r.apoio < 38) { R.marco(e, 'A sucessão {do:M} virou uma briga, e o trono ficou vazio.', {}, 8); e.fim = 'sucessao'; e.fila = []; return { x: 'Dois primos, um general e uma tia disseram ter direito ao trono. No fim da semana, não havia mais trono.' }; } r.herd = 0; r.desde = e.mes; r.ger++; return { x: 'Dois primos e um general também queriam a coroa. A família venceu, mas o país passou um mês sem dormir.', feito: R.aplica(e, { apoio: -22, aprov: -9, eco: -.6 }, 'Sucessão') }; } },
      { t: 'Continuar no trono', nota: 'Você ganha uns anos, e as dúvidas crescem.', x: 'Você voltou à varanda com uma bengala bonita. De longe, ninguém percebeu o esforço.', ef: { apoio: -9, aprov: -2 }, faz: e => { e.reg.suc = 0; e.reg.desde = Math.max(e.reg.desde, e.mes - 48); } },
      { t: 'Dividir as tarefas com um conselho', nota: 'Calmo e caro.', x: 'Sete pessoas passaram a assinar com você. As reuniões ficaram longas.', ef: { caixa: -.4, prest: 2, apoio: -2 }, faz: e => { e.reg.suc = 0; e.reg.desde = Math.max(e.reg.desde, e.mes - 36); } }]; } },
    'r-dinastia': { t: 'Um trono em paz', x: 'O país está calmo, a coroa tem respeito, e quem vai herdar está pronto. Poucos reis e rainhas puderam escolher a hora de parar.', op: [
      { t: 'Passar a coroa e descansar', nota: 'A partida termina com a sua dinastia fundada.', x: 'Você tirou a coroa com as duas mãos e pôs na cabeça certa. Depois, foi cuidar do jardim.', ef: {}, faz: e => { R.marco(e, 'A coroa {do:M} passou em paz, e nasceu uma dinastia.', {}, 9); e.fim = 'dinastia'; e.fila = []; } },
      { t: 'Reinar mais um pouco', nota: 'A pergunta pode voltar daqui a um ano.', x: 'Ainda há coisas para fazer. A família entende.', ef: { apoio: 3 } }] }
  };
})());

// Crises que só aparecem em cada caminho.
CRISES.push(
  { id: 'd-jornal', se: e => Regime.reg(e) === 'ditadura', t: 'O jornal de uma folha só', x: 'Um jornal escondido passa de mão em mão. Tem uma página, erros de letra e piadas ótimas sobre você.', op: [
    { t: 'Fechar a gráfica', x: 'Acharam a gráfica numa padaria. O pão era bom.', ef: { aprov: -4, apoio: 5, prest: -3 } },
    { t: 'Rir em público', x: 'Você leu a melhor piada no rádio. O país não sabia se podia rir, e riu.', ef: { aprov: 6, apoio: -5, prest: 2 } },
    { t: 'Deixar para lá', x: 'Na semana seguinte, saiu com duas páginas.', ef: { aprov: -1, apoio: -2 } }] },
  { id: 'd-estatua', se: e => Regime.reg(e) === 'ditadura', t: 'Uma estátua sua', x: 'Os generais querem pôr uma estátua sua na praça, com doze metros. O escultor pergunta se é para sorrir.', op: [
    { t: 'Doze metros, sorrindo', x: 'Os turistas adoraram. Os pombos também.', ef: { caixa: -.2, apoio: 7, aprov: -2 } },
    { t: 'Fazer uma escola com esse dinheiro', x: 'A escola ganhou o nome de uma professora. Os generais foram à inauguração sem aplaudir.', ef: { caixa: -.2, aprov: 7, apoio: -4 } },
    { t: 'Nem estátua, nem escola', x: 'O bloco de pedra ficou na praça. Virou banco.', ef: { apoio: -3 } }] },
  { id: 'd-carta', se: e => Regime.reg(e) === 'ditadura', t: 'A carta dos avós', x: 'Mil avós assinaram uma carta pedindo a volta das eleições. Vieram entregar em mãos, com bolo.', op: [
    { t: 'Receber a carta e o bolo', x: 'Você ouviu todos. Não prometeu nada, e eles perceberam.', ef: { aprov: 3, prest: 3, apoio: -4 } },
    { t: 'Prometer eleições “um dia”', x: 'A palavra “um dia” saiu em todos os jornais, entre aspas.', ef: { aprov: 6, prest: 2 }, depois: { em: [4, 8], x: 'As avós voltaram para perguntar que dia seria. Desta vez, sem bolo.', ef: { aprov: -8 } } },
    { t: 'Não abrir o portão', x: 'Eles sentaram na calçada e cortaram o bolo ali mesmo. Todo mundo fotografou.', ef: { aprov: -6, prest: -4, apoio: 3 } }] },
  { id: 'k-casamento', se: e => Regime.reg(e) === 'monarquia', t: 'Casamento no palácio', x: 'Alguém da sua família vai se casar com um padeiro. O amor é verdadeiro, e a corte está em choque.', op: [
    { t: 'Abençoar o casamento', x: 'O bolo foi feito pelo noivo. O país inteiro quis a receita.', ef: { aprov: 8, apoio: -4, caixa: -.1 } },
    { t: 'Fazer uma festa para o mundo todo', x: 'Vieram quarenta delegações. Duas dançaram até de manhã.', ef: { caixa: -.35, prest: 6, apoio: 6, tensao: -2 } },
    { t: 'Pedir para esperar', x: 'Eles esperam. O país também, de cara feia.', ef: { aprov: -4, apoio: 3 } }] },
  { id: 'k-cortinas', se: e => Regime.reg(e) === 'monarquia', t: 'Quanto custa um palácio', x: 'Uma lista vazou: cortinas, lustres e onze jardineiros. Uma professora leu tudo no ar, sem comentar.', op: [
    { t: 'Abrir as contas e cortar gastos', x: 'Sobraram quatro jardineiros e um jardim mais bonito.', ef: { caixa: .15, aprov: 5, apoio: 3 } },
    { t: 'Abrir o palácio para visitas', x: 'O ingresso paga as cortinas. As crianças correm nos corredores.', ef: { caixa: .05, aprov: 3, apoio: 2 } },
    { t: 'Dizer que tradição não tem preço', x: 'No dia seguinte, a etiqueta do lustre estava em todas as camisetas.', ef: { aprov: -8, apoio: -4 } }] },
  { id: 'i-lingua', se: e => Regime.anexadas(e).length > 0 && Regime.conquista(e), quem: e => ({ A: Regime.anexadas(e)[Math.floor(Regras.dado(e) * Regime.anexadas(e).length)], B: e.pais }), t: 'Em que língua?', x: 'As escolas do território {do:A} perguntam em que língua devem ensinar. Os livros vão para a gráfica amanhã.', op: [
    { t: 'Nas duas', x: 'As crianças aprenderam depressa a brigar em dois idiomas.', ef: { caixa: -.15, prest: 2 }, faz: (e, q) => { if (e.anex[q.A]) e.anex[q.A].c = Math.min(100, e.anex[q.A].c + 14); } },
    { t: 'Só na sua', x: 'Na escola, uma língua. Em casa, de janela fechada, a outra.', ef: { apoio: 4 }, faz: (e, q) => { if (e.anex[q.A]) e.anex[q.A].c = Math.max(0, e.anex[q.A].c - 9); } },
    { t: 'Cada escola escolhe', x: 'Ninguém reclamou. Ninguém entendeu as provas finais.', ef: { apoio: -2 }, faz: (e, q) => { if (e.anex[q.A]) e.anex[q.A].c = Math.min(100, e.anex[q.A].c + 6); } }] },
  { id: 'i-tributo', se: e => Regime.anexadas(e).length > 2 && Regime.conquista(e), t: 'Os navios do tributo', x: 'O porto está cheio de navios vindos dos países anexados: trigo, aço e uma girafa. O povo da capital quer saber quem fica com o quê.', op: [
    { t: 'Dividir com a capital', x: 'Teve fila, música e trigo de graça. A girafa ganhou nome.', ef: { aprov: 7, caixa: .1 } },
    { t: 'Mandar tudo para o cofre', x: 'As moedas fizeram barulho a noite toda.', ef: { caixa: .6, aprov: -3 } },
    { t: 'Mandar a metade de volta', x: 'Os navios voltaram cheios. Em muitos portos, foi a primeira vez que a sua bandeira ganhou palmas.', ef: { prest: 4 }, faz: e => { for (const id of Regime.anexadas(e)) e.anex[id].c = Math.min(100, e.anex[id].c + 7); } }] }
);
