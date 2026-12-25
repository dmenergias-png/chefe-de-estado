// Guerras do jogador: cada uma é uma linha de frente de -100 (sua capital cai) a 100 (a deles cai). Perder a capital custa muito, mas a partida continua.
// Envolver um país com armas nucleares faz a tensão mundial disparar. O uso de uma ogiva fica em exercito.js.
const Guerra = (() => {
  const R = () => Regras, com = (e, id) => e.guerras.find(g => g.com === id), P = id => Regras.pais(id);
  const ORDENS = {
    atacar: { nome: 'Atacar', sobre: 'Avança mais rápido. Custa mais dinheiro, moral e aprovação.', custo: .3, forca: -1, moral: -5, aprov: -1.1 },
    segurar: { nome: 'Segurar', sobre: 'Defende bem e quase não avança. Gasta menos.', custo: .16, forca: -.4, moral: -2.2, aprov: -.6 }
  };
  const longe = (a, b) => !a.viz.includes(b.id) && Mundo.dist(a, b) > 5500;

  // quem está mais forte agora, e por quê
  function poder(e, g) {
    const eu = P(e.pais), ele = P(g.com), l = [], ataca = g.ordem === 'atacar', ajuda = ids => ids.reduce((t, id) => t + Exercito.forca(e, id) * .35, 0);
    const meu0 = e.forca * (.35 + g.moral / 154), deles0 = g.forcaE * (.35 + g.moralE / 154); let meu = meu0, deles = deles0;
    l.push(['Suas forças e moral', meu0], ['Forças e moral deles', -deles0]);
    if (g.aliados.length) { const v = ajuda(g.aliados); meu += v; l.push(['Seus aliados', v]); }
    const prov = Regime.tropas(e); if (prov >= .5) { meu += prov; l.push(['Tropas dos países anexados', prov]); }
    if (g.aliadosE.length) { const v = ajuda(g.aliadosE); deles += v; l.push(['Aliados deles', -v]); }
    if (longe(eu, ele)) { if (g.de === 'eu') { const k = Math.max(.05, .2 - (e.inv ? e.inv.navios : 0) * .03); l.push(['Guerra longe de casa', -meu * k]); meu *= 1 - k; } else { l.push(['Eles lutam longe de casa', deles * .2]); deles *= .8; } }
    const v = e.inv || {}, arma = Math.min(.24, (v.avioes || 0) * .02 + (ataca ? v.tanques || 0 : v.soldados || 0) * .03); if (arma) { l.push([ataca ? 'Seus tanques e aviões novos' : 'Seus soldados e aviões novos', meu * arma]); meu *= 1 + arma; }
    const muitas = e.guerras.length - (com(e, g.com) ? 1 : 0) - 1; if (muitas > 0) { const k = Math.min(.45, muitas * .12); l.push(['Tropas divididas em muitas frentes', -meu * k]); meu *= 1 - k; }
    if (!ataca) { l.push(['Defender é mais fácil', meu * .3]); meu *= 1.3; }
    return { meu, deles, parte: meu / (meu + deles), motivos: l };
  }
  const so = e => e.ocup.filter(id => !e.anex[id]); // ocupados, mas não anexados
  const custo = e => e.guerras.reduce((t, g) => t + ORDENS[g.ordem].custo, 0) * Regime.folga(e) / (1 + Regime.anexadas(e).length * .1) + so(e).length * .08 + (e.mundial && !e.mundial.neutro ? Mundial.POSTURAS[e.mundial.postura].custo : 0);

  function comeca(e, id, de) {
    const p = P(id), eu = P(e.pais), q = { A: id }, r = Mundo.relacao(e, id), feito = [], poe = (k, v) => feito.push([k, R().muda(e, k, v, 'Começo da guerra')]), nuc = Exercito.nuclear(e, id) || Exercito.nuclear(e);
    if (de === 'eu') { for (const t of ['alianca', 'pacto', 'comercio']) if (Mundo.tem(e, id, t)) Mundo.rompe(e, id, t); } else e.trat = e.trat.filter(t => t.com !== id);
    delete e.sanc[id];
    const g = { com: id, de, frente: de === 'eu' ? 6 : -6, moral: de === 'eu' ? 85 : 95, moralE: 90, forcaE: Exercito.forca(e, id), desde: e.mes, ordem: de === 'eu' ? 'atacar' : 'segurar', aliados: [], aliadosE: [] };
    poe('tensao', nuc ? 26 : 12);
    const k = Regime.folga(e); if (de === 'eu') { poe('aprov', (r < -50 ? -2 : -8) * k); poe('prest', (r < -50 ? -6 : -15) * k); } else { poe('aprov', 8); poe('prest', 2); }
    Mundo.mexe(e, id, -70);
    for (const t of e.trat.filter(t => t.t === 'alianca')) { const x = Mundo.entre(e, t.com, id); if (de === 'eles' ? x < 55 && R().dado(e) < .85 : x < 0 && R().dado(e) < .4) g.aliados.push(t.com); }
    for (const c of Mundo.ativos(e)) {
      if (c.id === id || g.aliados.includes(c.id)) continue; const x = Mundo.entre(e, c.id, id);
      if (de === 'eu' && x > 58 && g.aliadosE.length < 2 && Mundo.relacao(e, c.id) < 40 && R().dado(e) < .28) { g.aliadosE.push(c.id); Mundo.mexe(e, c.id, -30); }
      else if (de === 'eu') { Mundo.mexe(e, c.id, x > 30 ? -22 : r < -50 ? -4 : -10); if (Mundo.relacao(e, c.id) < -20 && !e.sancE[c.id] && R().dado(e) < .45) e.sancE[c.id] = e.mes; }
      else if (x < -30) Mundo.mexe(e, c.id, 6);
    }
    e.guerras.push(g); if (de === 'eles') e.invadido = 1;
    R().marco(e, de === 'eu' ? 'Começou a guerra contra o governo {do:A}, por decisão {do:M}.' : 'Tropas {do:A} atacaram o território {do:M}.', q, 5); R().confere(e);
    return { feito: feito.filter(f => f[1]), g };
  }
  // ataque de fora, que chega com as notícias do mês
  function ataque(e, id) {
    if (com(e, id) || e.fim || e.mundial || Mundo.relacao(e, id) > -25) return;
    const r = comeca(e, id, 'eles'); e.noticias.unshift({ x: 'Tropas {do:A} atacaram o seu território. O país está em guerra.', A: id, seu: 1, feito: r.feito });
  }

  // um mês de luta
  function mes(e) {
    for (const g of e.guerras.slice()) {
      const o = ORDENS[g.ordem], p = poder(e, g), acaso = (R().dado(e) - .5) * 9; let anda = (p.parte - .5) * 62 + acaso;
      if (g.ordem === 'segurar' && anda > 0) anda *= .25; const antes = g.frente; g.frente = R().lim(g.frente + anda, -100, 100);
      g.moral = R().lim(g.moral + o.moral + (anda > 0 ? 2 : -2), 0, 100); g.moralE = R().lim(g.moralE - 3.6 - (anda > 0 ? anda * .12 : -1), 0, 100); g.forcaE = Math.max(1, g.forcaE * (anda > 4 ? .965 : .985));
      R().muda(e, 'forca', o.forca * (1 + e.forca / 80) * Regime.folga(e, 1), 'Guerra'); R().muda(e, 'aprov', (o.aprov - Math.min(2, (e.mes - g.desde) * .12)) * Regime.folga(e, 1), 'Guerra'); R().muda(e, 'tensao', Exercito.nuclear(e, g.com) || Exercito.nuclear(e) ? 3.2 : 1.4, 'Sua guerra');
      Exercito.perde(e, g.ordem === 'atacar' ? .985 : .993); const d = Math.round(g.frente) - Math.round(antes);
      e.noticias.push({ x: d > 3 ? 'Suas tropas avançaram contra as tropas {do:A}.' : d < -3 ? 'As tropas {do:A} empurraram a linha de frente contra você.' : 'A linha de frente contra o governo {do:A} quase não se mexeu.', A: g.com, seu: 1, feito: [['frente', d]].filter(f => f[1]) });
      if (g.frente <= -100) continue;
      if (g.frente >= 100) { if (!e.fila.some(f => f.id === 'p-vitoria' && f.A === g.com)) e.fila.push({ id: 'p-vitoria', A: g.com }); }
      else if (!e.fila.length && (g.moralE < 22 || (g.moralE < 45 && g.frente > 45)) && R().dado(e) < .5) e.fila.push({ id: 'p-paz', A: g.com });
      else if (!e.fila.length && e.mes - g.desde >= 5 && R().dado(e) < .12) { const m = Mundo.ativos(e).filter(c => c.id !== g.com && e.temp[c.id] === 'm' && !g.aliadosE.includes(c.id)); if (m.length) e.fila.push({ id: 'p-mediador', A: g.com, B: R().sorteia(e, m).id }); }
    }
    for (const id of so(e)) { R().muda(e, 'aprov', -.35, 'Ocupação'); R().muda(e, 'tensao', .45, 'Ocupação'); R().muda(e, 'prest', -.35, 'Ocupação'); }
  }

  // ---------- paz ----------
  const TERMOS = {
    empate: { nome: 'Paz sem vencedor', sobre: 'Cada um volta para a sua fronteira.' },
    recebe: { nome: 'Eles pagam pela guerra', sobre: 'Só aceitam se estiverem perdendo.' },
    paga: { nome: 'Você paga pela guerra', sobre: 'Caro e humilhante, mas acaba logo.' }
  };
  function chance(e, g, t) {
    const l = [[t === 'empate' ? 'Paz sem vencedor' : t === 'recebe' ? 'Pagar é uma derrota' : 'Vão receber dinheiro', t === 'empate' ? -8 : t === 'recebe' ? -42 : 34]];
    l.push(['Linha de frente', g.frente * .5], ['Cansaço das tropas deles', (65 - g.moralE) * .6], ['Tempo de guerra', Math.min(14, (e.mes - g.desde) * 1.6)]);
    const x = Mundo.TEMPERAMENTO[e.temp[g.com] || 'c']; l.push(['Governo ' + x.nome.toLowerCase(), { a: -10, n: 5, c: 4, m: 12 }[e.temp[g.com] || 'c']]);
    return Mundo.soma(l);
  }
  const VALOR = 1.1;
  function acaba(e, g, como) {
    const q = { A: g.com }, nome = 'Fim da guerra', feito = [], poe = (k, v) => feito.push([k, R().muda(e, k, v, nome)]);
    e.guerras = e.guerras.filter(x => x !== g); poe('tensao', -11); Mundo.mexe(e, g.com, 22); e.dano[g.com] = R().lim(g.forcaE / P(g.com).forca, .15, 1); e.folego = Math.max(e.folego, e.mes + 6);
    if (como === 'empate') { poe('aprov', g.frente > 25 ? -1 : 4); poe('prest', 2); }
    if (como === 'recebe') { poe('caixa', VALOR * Math.min(1, P(g.com).pib / P(e.pais).pib * 4)); poe('aprov', 9); poe('prest', -1); Mundo.mexe(e, g.com, -10); }
    if (como === 'paga') { poe('caixa', -VALOR); poe('aprov', -9); poe('prest', -5); }
    if (como === 'acordo') { poe('aprov', 7); poe('prest', 8); poe('tensao', -5); Mundo.mexe(e, g.com, 25); }
    // a capital caiu: o país paga caro, mas o governo continua
    if (como === 'derrota') { poe('caixa', -1.4); poe('aprov', -14); poe('prest', -12); poe('eco', -1.8); poe('forca', -e.forca * .28); e.base.forca = Math.max(3, e.base.forca * .9); Exercito.perde(e, .8); e.fila = e.fila.filter(q => q.A !== g.com); e.fila.unshift({ id: 'p-capital', A: g.com }); e.noticias.unshift({ x: 'A sua capital caiu. O governo assinou a paz com o governo {do:A} numa cidade do interior, e as tropas deles vão embora em semanas.', A: g.com, seu: 1, c: 'fim-capital', feito: feito.filter(f => f[1]) }); }
    if (como === 'derrota') feito.push(...Regime.perdeu(e)); if (como === 'anexa') { feito.push(...Regime.anexa(e, g.com)); R().confere(e); return feito.filter(f => f[1]); }
    if (como === 'ocupa') { e.ocup.push(g.com); poe('aprov', 6); poe('prest', -13); poe('tensao', 13); const p = P(g.com), k = Math.min(.25, p.pib / P(e.pais).pib * .5); p.res.forEach((v, i) => { if (v > 0) e.res[i] = R().lim(e.res[i] + v * k, -100, 100); }); for (const c of Mundo.ativos(e)) if (c.id !== g.com) Mundo.mexe(e, c.id, -9); }
    R().marco(e, { empate: 'A guerra com o governo {do:A} terminou sem vencedor.', recebe: 'O governo {do:A} pagou para encerrar a guerra.', paga: 'O governo {do:M} pagou para encerrar a guerra com o governo {do:A}.', acordo: 'A guerra terminou em um acordo generoso com o governo {do:A}.', derrota: 'A capital {do:M} caiu, e a guerra contra o governo {do:A} foi perdida.', ocupa: 'As tropas {do:M} ocuparam o território {do:A}.' }[como], q, 5);
    R().confere(e); return feito.filter(f => f[1]);
  }
  function negocia(e0, id, termo) {
    const e = R().copia(e0), g = com(e, id); if (!g || e.acoes < 1 || e.feitas.includes('paz:' + id)) return { e: e0, feito: [] };
    const c = chance(e, g, termo); e.acoes--; e.feitas.push('paz:' + id);
    if (R().dado(e) < c.chance) return { e, aceito: true, feito: acaba(e, g, termo), motivos: c };
    return { e, aceito: false, feito: [], motivos: c };
  }
  function ordem(e0, id, o) { const e = R().copia(e0), g = com(e, id); if (g && ORDENS[o]) g.ordem = o; return e; }
  function devolve(e0, id) {
    const e = R().copia(e0); if (!e.ocup.includes(id) || e.acoes < 1) return { e: e0, feito: [] };
    if (e.anex[id]) Regime.solta(e, id); e.ocup = e.ocup.filter(x => x !== id); e.acoes--; Mundo.mexe(e, id, 35); R().marco(e, 'As tropas {do:M} saíram do território {do:A}.', { A: id }, 3);
    return { e, feito: [['prest', R().muda(e, 'prest', 8, 'Fim da ocupação')], ['tensao', R().muda(e, 'tensao', -8, 'Fim da ocupação')], ['aprov', R().muda(e, 'aprov', 1, 'Fim da ocupação')]].filter(f => f[1]) };
  }
  // previsão antes de declarar guerra
  function previsao(e, id) { const a = e.trat.filter(t => t.t === 'alianca' && Mundo.entre(e, t.com, id) < 0).map(t => t.com); const g = { com: id, de: 'eu', moral: 85, moralE: 90, forcaE: Exercito.forca(e, id), ordem: 'atacar', aliados: [], aliadosE: [] }; return { ...poder(e, g), talvez: a, nuc: Exercito.nuclear(e, id) || Exercito.nuclear(e) }; }
  return { ORDENS, TERMOS, com, poder, custo, comeca, ataque, mes, chance, negocia, acaba, ordem, devolve, previsao };
})();
