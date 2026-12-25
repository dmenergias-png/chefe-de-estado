// A corrupção: encher um cofre secreto, gastar esse dinheiro e o risco de ser descoberto. É regra de jogo, sem relação com casos reais.
// e.corr: { cofre: em % da economia, rastro: quanto já há para descobrir, esc: escândalos neste mandato, votos: apoio comprado para a votação, total: tudo o que já foi desviado }
const Corrupcao = (() => {
  const R = () => Regras, lim = (v, a, b) => Math.max(a, Math.min(b, v)), cem = v => Math.round(v * 100) / 100, livre = e => Regime.eleito(e);
  const comeca = e => { e.corr = { cofre: 0, rastro: 0, esc: 0, votos: 0, total: 0 }; };
  // risco: a chance de descobrirem, antes dos rastros; tam: o tamanho do escândalo; cada uma gasta 1 ação
  const JEITOS = {
    comissao: { grupo: 'Encher o cofre secreto', nome: 'Cobrar comissão numa obra', sobre: 'Um pouco de cada tijolo fica com você.', ef: { caixa: -.1, cofre: .12 }, risco: .07, tam: 1, icone: 'obra' },
    amigos: { grupo: 'Encher o cofre secreto', nome: 'Dar contratos para amigos', sobre: 'Eles cobram caro, entregam tarde e dividem com você.', ef: { caixa: -.3, cofre: .3, eco: -.1 }, risco: .13, tam: 2, icone: 'comercio' },
    venda: { grupo: 'Encher o cofre secreto', nome: 'Vender barato uma empresa do país', sobre: 'Quem comprou agradeceu com uma mala.', ef: { caixa: .25, cofre: .7, eco: -.35 }, risco: .23, tam: 3, icone: 'industria' },
    votos: { grupo: 'Gastar o cofre secreto', nome: 'Comprar apoio para a votação', sobre: 'Vale até o fim deste mandato.', ef: { cofre: -.3, votos: 2.5 }, risco: .12, tam: 2, icone: 'voto', se: e => livre(e) && e.corr.votos < 5 },
    generais: { grupo: 'Gastar o cofre secreto', nome: 'Pagar quem sustenta você', sobre: 'Envelopes gordos nas mãos certas.', ef: { cofre: -.3, apoio: 9 }, risco: .07, tam: 1, icone: 'estrela', se: e => !livre(e) },
    elogios: { grupo: 'Gastar o cofre secreto', nome: 'Pagar por elogios na imprensa', sobre: 'De repente, todo mundo escreve bem de você.', ef: { cofre: -.2, aprov: 5 }, risco: .08, tam: 1, icone: 'jornal' },
    limpar: { grupo: 'Gastar o cofre secreto', nome: 'Apagar os rastros', sobre: 'Baixa a chance de descobrirem as próximas.', ef: { cofre: -.12 }, risco: .02, tam: 1, icone: 'agencia', se: e => e.corr.rastro > .3, limpa: 1 },
    devolver: { grupo: 'Gastar o cofre secreto', nome: 'Devolver tudo, sem contar a ninguém', sobre: 'O dinheiro volta para o caixa do país.', ef: {}, risco: 0, tam: 0, icone: 'caixa', se: e => e.corr.cofre > .01, devolve: 1 }
  };
  // a chance que a tela mostra é a mesma do sorteio
  function risco(e, id) {
    const j = JEITOS[id]; if (!j.risco) return 0; return cem(lim(j.risco * (1 + e.corr.rastro) * { facil: .8, medio: 1, dificil: 1.2, impossivel: 1.4 }[e.nivel] * ({ eleito: 1, ditadura: .6 }[Regime.reg(e)] || .8) - .01 * (e.sec || 0), .02, .9));
  }
  const lista = e => Object.entries(JEITOS).filter(([, j]) => !j.se || j.se(e)).map(([id, j]) => {
    const k = R().peso(e, 'c:' + id), ef = j.devolve ? { cofre: -e.corr.cofre, caixa: e.corr.cofre } : Object.fromEntries(Object.entries(j.ef).map(([m, v]) => [m, v > 0 && m !== 'caixa' ? v * k : v])), falta = -(ef.cofre || 0) > e.corr.cofre + .0001;
    return { id, ...j, ef, forte: k, chance: risco(e, id), feita: e.feitas.includes('c:' + id), falta, pode: !e.fim && e.acoes > 0 && !falta && !e.feitas.includes('c:' + id) };
  });
  function faz(e0, id) {
    const j = lista(e0).find(x => x.id === id); if (!j || !j.pode) return { e: e0, feito: [] };
    const e = R().copia(e0), c = e.corr, feito = R().aplica(e, j.ef, j.nome); e.acoes--; e.feitas.push('c:' + id); R().cansa(e, 'c:' + id); if (j.ef.cofre > 0) c.total += j.ef.cofre;
    const pego = R().dado(e) < j.chance; if (j.limpa) c.rastro *= .35; else if (!j.devolve) c.rastro += j.tam * .3; if (pego) feito.push(...descobre(e, j.tam)); R().confere(e); return { e, feito, pego, nome: j.nome };
  }
  function descobre(e, tam) {
    e.corr.esc++; const feito = R().aplica(e, { aprov: -(4 + tam * 3), prest: -(2 + tam * 2), ...(livre(e) ? {} : { apoio: -4 * tam }) }, 'Escândalo de corrupção');
    R().marco(e, 'Um escândalo de corrupção atingiu o governo {do:M}.', {}, 4); e.fila.unshift({ id: 'c-escandalo', n: tam }); return feito;
  }
  // depois do escândalo, quem foi eleito pode ser julgado
  const investiga = (e, n) => { if (livre(e) && (e.corr.esc > 1 || n > 2)) e.fila.push({ id: 'c-cassacao' }); };
  const acreditam = e => cem(lim(.3 + e.aprov / 200 - (e.corr.esc - 1) * .12, .08, .8)), salva = (e, mais = 0) => cem(lim(.34 + (e.aprov - 30) * .012 - (e.corr.esc - 1) * .08 + mais, .05, .92));
  const devolve = e => { const v = e.corr.cofre; return R().aplica(e, { cofre: -v, caixa: v }, 'Dinheiro devolvido'); };
  const mes = e => { e.corr.rastro *= .94; if (e.corr.rastro < .02) e.corr.rastro = 0; }, vira = e => { e.corr.esc = 0; e.corr.votos = 0; };
  return { JEITOS, comeca, risco, lista, faz, investiga, acreditam, salva, devolve, mes, vira };
})();

Object.assign(PROPOSTAS, (() => {
  const G = Corrupcao, R = Regras, pc = v => Math.round(v * 100) + '%';
  const julga = (e, chance, sim) => { if (R.dado(e) < chance) { e.corr.esc = 1; return { x: sim, feito: R.aplica(e, { aprov: 3 }, 'Julgamento') }; } R.marco(e, 'O governo {do:M} foi tirado do cargo por corrupção.', {}, 8); e.fim = 'cassado'; e.fila = []; return { x: 'A contagem foi rápida. Antes do almoço, alguém já media a sua sala.' }; };
  return {
    'c-escandalo': { t: 'O escândalo', x: e => `Uma jornalista publicou tudo: datas, valores e uma foto da mala. ${e.corr.esc > 1 ? 'Não é a primeira vez, e o povo tem boa memória.' : 'Os telefones do palácio não param.'}`, op: (e, q) => { const c = G.acreditam(e); return [
      { t: 'Negar tudo', nota: `${pc(c)} de chance de acreditarem. Se não, piora.`, x: '', ef: {}, faz: e => { if (R.dado(e) < c) return { x: 'Você falou por uma hora, sem piscar. Na semana seguinte, o assunto já era outro.', feito: R.aplica(e, { aprov: 5 }, 'Escândalo de corrupção') }; const feito = R.aplica(e, { aprov: -7, prest: -4 }, 'Escândalo de corrupção'); G.investiga(e, 3); return { x: 'No meio da entrevista, apareceu um vídeo. Era você, e era a mala.', feito }; } },
      { t: 'Demitir um ministro', nota: 'Metade do cofre secreto se perde.', x: 'O ministro saiu pela garagem. Ele levou uma caixa de papéis e uma cara de quem ainda vai falar.', ef: { aprov: 3 }, faz: e => { const feito = R.aplica(e, { cofre: -e.corr.cofre / 2 }, 'Escândalo de corrupção'); G.investiga(e, q.n); return { feito }; } },
      { t: 'Confessar e devolver o dinheiro', nota: 'O cofre secreto volta para o país, e a investigação para.', x: 'Foi o discurso mais curto da sua vida. O silêncio depois dele foi o mais longo.', ef: { aprov: -4, prest: 3 }, faz: e => { const feito = G.devolve(e); e.corr.rastro = 0; return { feito }; } }]; } },
    'c-cassacao': { t: 'O pedido para tirar você do cargo', x: 'Juntaram provas, assinaturas e coragem. Hoje votam se você continua no cargo. As galerias estão cheias.', op: e => { const a = G.salva(e), b = G.salva(e, .25), c = G.salva(e, .15); return [
      { t: 'Fazer a sua defesa', nota: `${pc(a)} de chance de continuar.`, x: '', ef: {}, faz: e => julga(e, a, 'Você falou sem ler. No fim, faltaram votos para derrubar o governo.') },
      ...(e.corr.cofre >= .3 ? [{ t: 'Gastar o cofre secreto para se salvar', nota: `${pc(b)} de chance de continuar. Deixa mais rastros.`, x: '', ef: { cofre: -.3 }, faz: e => { e.corr.rastro += .8; return julga(e, b, 'Muita gente mudou de ideia no mesmo corredor, na mesma noite.'); } }] : []),
      { t: 'Devolver tudo e pedir desculpas', nota: `${pc(c)} de chance de continuar.`, x: '', ef: { aprov: -5, prest: -2 }, faz: e => { const f = G.devolve(e); e.corr.rastro *= .3; const r = julga(e, c, 'Alguns balançaram a cabeça, outros choraram. Por poucos votos, você fica.'); return { ...r, feito: [...f, ...(r.feito || [])] }; } }]; } }
  };
})());
