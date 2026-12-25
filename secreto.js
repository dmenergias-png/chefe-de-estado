// Operações secretas: espiões e ataques cibernéticos, seus e dos outros. A agência secreta ajuda a atacar; a defesa digital, a se proteger.
const Secreto = (() => {
  const R = () => Regras, P = id => Regras.pais(id), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const OPS = {
    espiona: { nome: 'Mandar espiões', custo: .04, sobre: 'Descobre se eles pensam em atacar você e ajuda nas próximas operações.', base: .62, pego: .22 },
    rouba: { nome: 'Roubar tecnologia', custo: .06, sobre: 'Seus cientistas ganham meses de vantagem.', base: .46, pego: .34 },
    ciber: { nome: 'Ataque cibernético', custo: .08, sobre: 'Apaga radares e redes do exército deles por algumas semanas.', base: .5, pego: .4 },
    sabota: { nome: 'Sabotar os mísseis', custo: .12, sobre: 'Estraga ogivas antes que elas saiam do lugar.', base: .34, pego: .46 }
  };
  const comeca = e => { e.sec = 0; e.digital = 0; e.esp = {}; };
  const sabe = (e, id) => e.esp && e.esp[id] != null && e.mes - e.esp[id] <= 8;
  function pode(e, id, k) {
    if (e.fim) return 'A partida acabou.'; if (e.anex[id]) return 'Já faz parte do seu país.'; if (e.ocup.includes(id)) return 'O país está ocupado por você.'; if (k === 'sabota' && !Exercito.nuclear(e, id)) return 'Eles não têm ogivas.'; if (k === 'espiona' && sabe(e, id)) return 'Seus espiões já estão lá.';
    if (e.acoes < 1) return 'Acabaram as ações do mês.'; if (e.feitas.includes('s' + k + ':' + id)) return 'Já tentou neste mês.'; return '';
  }
  function chance(e, id, k) {
    const p = P(id), l = [['A operação em si', OPS[k].base * 100 - 50], ['Tecnologia dos dois lados', lim((e.res[3] - p.res[3]) / 8, -14, 14)], ['Sua agência secreta', e.sec * 8], ['Espiões já no país', k !== 'espiona' && sabe(e, id) ? 14 : 0], ['Cuidado com armas nucleares', k !== 'sabota' && Exercito.nuclear(e, id) ? -7 : 0]].filter(x => Math.abs(x[1]) >= 1).map(([t, v]) => [t, Math.round(v)]);
    return { motivos: l, chance: lim(.5 + l.reduce((t, x) => t + x[1], 0) / 100, .08, .93), pego: lim(OPS[k].pego - e.sec * .07, .05, .7) };
  }
  function faz(e0, id, k) {
    if (pode(e0, id, k)) return { e: e0, feito: [] };
    const e = R().copia(e0), o = OPS[k], c = chance(e, id, k), q = { A: id }, feito = R().aplica(e, { caixa: -o.custo }, o.nome, q), ap = ef => feito.push(...R().aplica(e, ef, o.nome, q)), g = Guerra.com(e, id), sim = R().dado(e) < c.chance, pego = R().dado(e) < (sim ? c.pego * .6 : c.pego * 1.4); e.acoes--; e.feitas.push('s' + k + ':' + id); let x = '';
    const frente = v => { if (g) { const a = Math.round(g.frente); g.frente = lim(g.frente + v, -99, 100); feito.push(['frente', Math.round(g.frente) - a]); } else if (Mundial.lado(e, id) === 'eles') feito.push(['frente', Mundial.empurra(e, id, v)]); };
    if (sim) {
      if (k === 'espiona') { e.esp[id] = e.mes; x = 'Uma fotógrafa, um garçom e um professor de piano {no:A} agora trabalham para você. Os relatórios chegam às terças.'; }
      if (k === 'rouba') { ap({ r3: 5, eco: .15 }); x = 'O projeto cabia num cartão menor que uma unha. Ele atravessou a fronteira dentro de um sapato.'; }
      if (k === 'ciber') { Exercito.fere(e, id, .93); if (g) g.forcaE *= .95; frente(9); x = 'Às 4h da manhã, as telas do exército {do:A} ficaram pretas. Voltaram três semanas depois, em outro idioma.'; }
      if (k === 'sabota') { e.gastas[id] = (e.gastas[id] || 0) + Math.max(3, Math.round(Exercito.de(e, id).ogivas * .08)); if (CENARIOS[e.cen].perigo?.guerra) ap({ perigo: -9 }); x = 'Uma peça do tamanho de uma moeda foi trocada em vários mísseis {do:A}. Ninguém percebeu, e eles não vão mais decolar.'; }
      if (!['espiona'].includes(k)) ap({ tensao: k === 'ciber' ? 2 : 1 });
    } else x = { espiona: 'A casa segura estava vazia quando seus agentes chegaram. Alguém avisou antes.', rouba: 'O cofre estava cheio de papéis em branco.', ciber: 'As defesas deles seguraram o ataque em onze segundos.', sabota: 'O portão da base não abriu. Seus agentes voltaram de mãos vazias.' }[k];
    if (pego) { delete e.esp[id]; ap({ relA: -20, prest: -5, tensao: 4 }); x += ' E um dos seus agentes foi pego. O governo {do:A} mostrou a foto na televisão.'; if (Mundo.relacao(e, id) < -30 && P(id).modo && !e.sancE[id] && R().dado(e) < .35) e.sancE[id] = e.mes; R().marco(e, 'Um agente secreto {do:M} foi pego pelo governo {do:A}.', q, 3); }
    R().confere(e); return { e, feito: feito.filter(f => f[1]), sim, pego, x, quem: q, motivos: c };
  }
  // ---------- o que os outros tentam contra você ----------
  const ATAQUES = [
    ['Um ataque cibernético {do:A} apagou a luz de três cidades suas.', { eco: -.35, aprov: -3 }, 'apagao'], ['Os bancos do seu país ficaram fora do ar por dois dias. Os rastros levam ao governo {do:A}.', { caixa: -.18, aprov: -2 }, 'hackers'],
    ['Alguém entrou nos computadores do seu exército. Os peritos apontam para o governo {do:A}.', { forca: -2, prest: -1 }, 'hackers'], ['Um agente {do:A} copiou os planos dos seus novos aviões.', { forca: -1, r3: -3 }, 'espiao'], ['Mensagens suas vazaram, e a origem é um servidor {do:A}.', { prest: -4, aprov: -2 }, 'celular']
  ];
  function mes(e) {
    const c = CENARIOS[e.cen].perigo?.guerra ? .3 : .07; if (R().dado(e) > c * (.6 + R().nivel(e).mundo * .4)) return;
    const l = Mundo.ativos(e).filter(p => Mundo.relacao(e, p.id) < -30 || p.id === e.rival || Mundial.lado(e, p.id) === 'eles'); if (!l.length) return; const p = R().sorteia(e, l);
    if (R().dado(e) < .12 + e.digital * .24) { e.noticias.push({ x: 'Sua defesa digital segurou um ataque cibernético {do:A}. Quase ninguém ficou sabendo.', A: p.id, seu: 1, c: 'hackers', feito: R().aplica(e, { prest: 1 }, 'Defesa digital') }); return; }
    const [x, ef, cena] = R().sorteia(e, ATAQUES); e.noticias.push({ x, A: p.id, seu: 1, c: cena, feito: R().aplica(e, { ...ef, relA: -5, ...(CENARIOS[e.cen].perigo?.guerra && { perigo: 2 }) }, 'Ataque cibernético', { A: p.id }) });
  }
  return { OPS, comeca, sabe, pode, chance, faz, mes };
})();
