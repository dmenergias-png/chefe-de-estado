// A guerra mundial: começa quando a tensão chega a 100. O mundo se divide em dois blocos, as frentes andam todo mês e a história vem em capítulos.
// A partida não acaba aqui: a guerra termina em vitória, derrota ou armistício, e o seu governo continua.
const Mundial = (() => {
  const R = () => Regras, P = id => Regras.pais(id), F = (e, id) => Exercito.forca(e, id), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const REGIOES = { eur: ['Europa', 'na Europa'], asi: ['Ásia e Pacífico', 'na Ásia e no Pacífico'], afr: ['África e Oriente Médio', 'na África e no Oriente Médio'], ame: ['Américas', 'nas Américas'] };
  const regiao = p => p.id === 'IRN' ? 'afr' : /Europa|Mediterr|Cáucaso/.test(p.reg) ? 'eur' : /Ásia|Asiático|Oceania/.test(p.reg) ? 'asi' : /América|Caribe/.test(p.reg) ? 'ame' : 'afr';
  const O = p => (p.art ? p.art + ' ' : '') + p.nome, lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1], nomes = ids => lista(ids.map(id => O(P(id))));
  const POSTURAS = { avancar: { nome: 'Avançar', sobre: 'Suas tropas pesam mais. Custa mais dinheiro, forças e aprovação.', custo: .34, forca: -1, aprov: -.7, peso: 1.5 }, segurar: { nome: 'Segurar', sobre: 'Pesa menos na frente e cansa menos o país.', custo: .17, forca: -.35, aprov: -.3, peso: 1 } };

  // ---------- quem está com quem ----------
  const lado = (e, id) => { const m = e && e.mundial; return !m ? null : id === m.E || m.eles.includes(id) ? 'eles' : m.nos.includes(id) || (id === e.pais && !m.neutro) ? 'nos' : null; };
  const time = (e, l) => { const m = e.mundial; return l === 'eles' ? [m.E, ...m.eles] : [...(m.neutro ? [] : [e.pais]), ...m.nos]; };
  const neutros = e => Mundo.ativos(e).filter(c => !lado(e, c.id) && !e.mundial.caidos.some(x => x.id === c.id)).map(c => c.id);
  const soma = (e, ids) => ids.reduce((t, id) => t + F(e, id), 0);
  const inclina = (e, id) => Mundo.relacao(e, id) - Mundo.entre(e, id, e.mundial.E) + (Mundo.tem(e, id, 'alianca') ? 80 : 0); // positivo: mais perto do seu bloco
  const chefe = (e, l) => l === 'eles' ? e.mundial.E : time(e, 'nos').slice().sort((a, b) => F(e, b) - F(e, a))[0];

  function comeca(e) {
    if (e.mundial || e.fim) return; const l = Mundo.ativos(e), em = e.guerras.map(g => g.com); if (l.length < 6) { e.tensao = 90; return; }
    const nota = p => -Mundo.relacao(e, p.id) + F(e, p.id) * .7 + (p.id === e.rival ? 25 : 0) - (Mundo.tem(e, p.id, 'alianca') ? 200 : 0) + (em.includes(p.id) ? 60 : 0), E = l.slice().sort((a, b) => nota(b) - nota(a))[0].id;
    const m = e.mundial = { E, nos: [], eles: [], desde: e.mes, neutro: 0, fr: {}, foco: null, postura: 'segurar', caidos: [], cron: [], feitos: [], ult: e.mes, n: (e.mundiais || []).length + 1, visto: 0, eq: 1, porque: e.estopim || (em.length ? 'guerra' : 'crise') }; e.estopim = null;
    const d = Object.fromEntries(l.map(c => [c.id, em.includes(c.id) ? -200 : inclina(e, c.id)])), ordem = l.map(c => c.id).filter(id => id !== E).sort((a, b) => Math.abs(d[b]) - Math.abs(d[a]));
    for (const id of ordem) { if (d[id] > 28 && m.nos.length < 8) m.nos.push(id); else if (d[id] < -28 && m.eles.length < 7) m.eles.push(id); }
    // ninguém entra numa guerra dessas sozinho: os que hesitavam completam o bloco mais fraco
    for (let i = 0; i < 6; i++) { const a = e.forca + soma(e, m.nos), b = F(e, E) + soma(e, m.eles), fora = neutros(e); if (!fora.length) break; if (m.nos.length < 2 || a < b * .75) m.nos.push(fora.sort((x, y) => d[y] - d[x])[0]); else if (m.eles.length < 2 || b < a * .75) m.eles.push(fora.filter(x => !Mundo.tem(e, x, 'alianca')).sort((x, y) => d[x] - d[y])[0] || fora[0]); else break; }
    const r = (e.forca + soma(e, m.nos)) / (F(e, E) + soma(e, m.eles)); m.eq = r / lim(r, .82, 1.22);
    const peso = {}; for (const id of [e.pais, E, ...m.nos, ...m.eles]) { const k = regiao(P(id)); peso[k] = (peso[k] || 0) + F(e, id); } for (const k of Object.keys(REGIOES)) peso[k] = peso[k] || 1;
    for (const k of Object.keys(peso).sort((a, b) => peso[b] - peso[a]).slice(0, 3)) m.fr[k] = Math.round((R().dado(e) - .5) * 20); const casa = regiao(P(e.pais)); m.foco = casa in m.fr ? casa : Object.keys(m.fr)[0];
    for (const id of time(e, 'eles')) { e.trat = e.trat.filter(t => t.com !== id); Mundo.mexe(e, id, -25); } for (const id of m.nos) { delete e.sanc[id]; delete e.sancE[id]; Mundo.mexe(e, id, 8); }
    e.outras = []; e.pend = e.pend.filter(q => !q.guerra); e.fila = e.fila.filter(q => q.id === 'p-campanha');
    const B = m.nos.slice().sort((a, b) => F(e, b) - F(e, a))[0] || E, q = { A: E, B };
    conta(e, 'O estopim', estopim(e), q, 'm-comeco'); R().marco(e, 'Começou a guerra mundial. O bloco {do:A} ficou de um lado, e os governos {do:M} e {do:B}, do outro.', q, 7);
    e.noticias.unshift({ x: 'Começou a guerra mundial. Os tratados puxaram um país depois do outro.', A: E, B, seu: 1, c: 'm-comeco', feito: [] }); e.fila.unshift({ id: 'm-comeco', A: E, B });
  }
  const estopim = e => ({
    guerra: 'A guerra entre o seu país e o governo {do:A} já não cabia na fronteira. Um navio {do:B}, que só passava, foi atingido de madrugada. Antes do almoço, três governos tinham cancelado as férias dos soldados. Antes do jantar, eram dez.',
    bomba: 'Depois do clarão, nenhum governo conseguiu ficar parado. O governo {do:A} chamou os aliados em menos de uma hora. O governo {do:B} fez o mesmo. As linhas de telefone do mundo inteiro ficaram ocupadas a noite toda.',
    crise: 'Um avião de carga {do:B} sumiu do radar, e as caixas-pretas nunca apareceram. O governo {do:A} negou tudo, depois negou menos. Durante quatro dias, os embaixadores fizeram as malas. No quinto, as sirenes tocaram em três continentes.'
  })[e.mundial.porque];

  // ---------- a crônica: tudo o que aconteceu, para ler depois ----------
  function conta(e, t, x, q = {}, c = '', extra = {}) { const m = e.mundial; if (!m) return; m.cron.push({ mes: e.mes, t, x, A: q.A, B: q.B, c, ...extra }); if (m.cron.length > 46) { const i = m.cron.findIndex(k => !k.c); m.cron.splice(i < 0 ? 1 : i, 1); } }
  // chamado por Regras.decide quando a pessoa responde a um capítulo
  function anota(e, c, o, texto) { const m = e.mundial || (e.mundiais || [])[e.mundiais.length - 1]; if (!m) return; m.cron.push({ mes: e.mes, t: c.t, x: c.x, A: c.q.A, B: c.q.B, c: c.id, cap: 1, op: o.t, r: texto }); }

  // ---------- as frentes ----------
  function pesos(e, foco = e.mundial.foco, postura = e.mundial.postura) {
    const m = e.mundial, ks = Object.keys(m.fr), a = {}, b = {}; for (const k of ks) a[k] = b[k] = 0;
    const poe = (o, id, f) => { const r = regiao(P(id)), casa = r in m.fr ? (f > 50 ? .5 : .75) : 0; for (const k of ks) o[k] += f * ((k === r ? casa : 0) + (1 - casa) / ks.length); };
    for (const id of m.nos) poe(a, id, F(e, id)); for (const id of [m.E, ...m.eles]) poe(b, id, F(e, id) * m.eq);
    if (!m.neutro) { const f = e.forca * POSTURAS[postura].peso * (1 + e.inv.avioes * .015 + e.inv.navios * .015); for (const k of ks) a[k] += f * (k === foco ? .8 : .2 / Math.max(1, ks.length - 1)); }
    return Object.fromEntries(ks.map(k => [k, { a: a[k], b: b[k], parte: a[k] / Math.max(1, a[k] + b[k]) }]));
  }
  const placar = m => { const v = Object.values(m.fr); return v.reduce((t, x) => t + x, 0) / Math.max(1, v.length); };
  const anda = (e, k, v) => { const m = e.mundial, a = Math.round(m.fr[k]); m.fr[k] = lim(m.fr[k] + v, -100, 100); return Math.round(m.fr[k]) - a; };
  const todas = (e, v) => Math.round(Object.keys(e.mundial.fr).reduce((t, k) => t + anda(e, k, v), 0) / Object.keys(e.mundial.fr).length);
  const empurra = (e, id, v) => { const r = regiao(P(id)); return anda(e, r in e.mundial.fr ? r : pior(e, 1), v); };
  const pior = (e, melhor) => Object.keys(e.mundial.fr).sort((a, b) => (e.mundial.fr[a] - e.mundial.fr[b]) * (melhor ? -1 : 1))[0];

  // ---------- os despachos: o que chega da frente todo mês ----------
  const DESPACHOS = {
    avanco: ['Tropas {do:A} atravessaram um rio antes do amanhecer, e a frente andou {onde}.', 'Uma cidade cercada havia semanas abriu as portas para as tropas {do:A}.', 'Aviões {do:A} fecharam o céu {onde}. No chão, a infantaria enfim saiu do lugar.', 'Um batalhão {do:B} se rendeu inteiro. Os soldados pediram água e notícias de casa.', 'Tanques {do:A} chegaram ao entroncamento de trens que todo mundo queria.'],
    recuo: ['As tropas {do:A} recuaram durante a noite, com os faróis apagados.', 'Uma chuva de foguetes {do:B} abriu um buraco na linha {onde}.', 'O último trem saiu da cidade levando crianças e quadros de museu. As tropas {do:B} entraram ao meio-dia.', 'Navios {do:B} cortaram os suprimentos das tropas {do:A}.', 'Uma ponte foi derrubada pelos próprios soldados {do:A}, para ganhar dois dias.'],
    parado: ['Lama, trincheira e silêncio: {onde}, a linha não andou um metro.', 'Soldados {do:A} e {do:B} trocaram pão por cigarros entre as trincheiras. Os generais não acharam graça.', 'O nevoeiro parou aviões, tanques e cartas {onde}.', 'Os dois lados disseram que venceram a mesma batalha.'],
    civis: ['Uma professora {do:A} dá aula numa estação de metrô, entre uma sirene e outra.', 'Pescadores {do:A} salvaram marinheiros {do:B}. Ninguém perguntou de que lado eram.', 'As padarias {do:A} passaram a fazer um pão só, igual para todos.', 'Um rádio amador {do:A} lê todas as noites os nomes de quem está vivo.', 'Um hospital {no:A} apagou as luzes e continuou operando à luz de velas.']
  };
  function despacho(e, tipo, k) {
    const m = e.mundial, a = time(e, 'nos'), b = time(e, 'eles'); if (!a.length || !b.length) return; let l = DESPACHOS[tipo].filter(x => !(m.ditos || []).includes(x)); if (!l.length) { m.ditos = []; l = DESPACHOS[tipo]; } const x = R().sorteia(e, l); m.ditos = [...(m.ditos || []), x].slice(-14);
    const perto = (ids, r) => { const p = ids.filter(id => regiao(P(id)) === r); return R().sorteia(e, p.length ? p : ids); }, q = { A: perto(a, k), B: perto(b, k) }, t = x.replace('{onde}', REGIOES[k][1]); conta(e, REGIOES[k][0], t, q); e.noticias.push({ x: t, A: q.A, B: q.B, feito: [], c: tipo === 'civis' ? 'abrigo' : 'fogocruzado' });
  }

  // ---------- um mês de guerra mundial ----------
  function mes(e) {
    const m = e.mundial; if (!m) return; const p = pesos(e), t = e.mes - m.desde, d = {};
    m.nos = m.nos.filter(id => !e.ocup.includes(id)); m.eles = m.eles.filter(id => !e.ocup.includes(id)); if (e.ocup.includes(m.E)) { m.E = m.eles.sort((a, b) => F(e, b) - F(e, a)).shift() || m.E; }
    if (!m.neutro && !m.eles.length && e.ocup.includes(m.E)) { e.noticias.push({ x: 'O outro bloco ficou sem nenhum exército de pé. A guerra mundial acabou.', seu: 1, c: 'm-vitoria', feito: termina(e, 'vitoria') }); return; }
    for (const k in m.fr) { let v = (p[k].parte - .5) * 58 + (R().dado(e) - .5) * 17; if (Math.abs(m.fr[k]) > 50 && v * m.fr[k] > 0) v *= .6; d[k] = anda(e, k, v); }
    if (!m.neutro) { const o = POSTURAS[m.postura]; R().muda(e, 'forca', o.forca * (1 + e.forca / 90), 'Guerra mundial'); R().muda(e, 'aprov', o.aprov - Math.min(1, t * .05), 'Guerra mundial'); Exercito.perde(e, m.postura === 'avancar' ? .985 : .994); const casa = regiao(P(e.pais)); if (m.fr[casa] < -55) R().muda(e, 'aprov', -2, 'Bombas perto de casa'); }
    for (const id of [...time(e, 'eles'), ...m.nos]) Exercito.fere(e, id, .988); if (e.tensao < 88) R().muda(e, 'tensao', 88 - e.tensao, 'Guerra mundial');
    const ks = Object.keys(d).sort((a, b) => Math.abs(d[b]) - Math.abs(d[a])), k = ks[0]; despacho(e, d[k] > 3 ? 'avanco' : d[k] < -3 ? 'recuo' : 'parado', k); if (R().dado(e) < .45) despacho(e, 'civis', R().sorteia(e, ks));
    if (!m.neutro) e.noticias.push({ x: `As linhas de frente do seu bloco ${placar(m) > 12 ? 'avançam' : placar(m) < -12 ? 'recuam' : 'estão equilibradas'}.`, A: m.E, seu: 1, c: 'guerra', feito: [['frente', Math.round(Object.values(d).reduce((a, b) => a + b, 0) / ks.length)]].filter(f => f[1]) });
    // países menores que não aguentam, e países de fora que escolhem um lado
    for (const r of ks) { const v = m.fr[r]; if (Math.abs(v) < 48 || R().dado(e) > .3) continue; const l = (v > 0 ? m.eles : m.nos).filter(id => regiao(P(id)) === r && F(e, id) < 46); if (!l.length) continue; const id = R().sorteia(e, l), n = v > 0 ? m.E : chefe(e, 'nos') || m.E, x = 'O governo {do:A} pediu um cessar-fogo e saiu da guerra. As bandeiras brancas apareceram primeiro nas janelas.'; m[v > 0 ? 'eles' : 'nos'] = m[v > 0 ? 'eles' : 'nos'].filter(i => i !== id); m.caidos.push({ id, l: v > 0 ? 'eles' : 'nos', mes: e.mes }); Exercito.fere(e, id, .8); conta(e, 'Um país sai da guerra', x, { A: id, B: n }, 'p-paz'); e.noticias.push({ x, A: id, feito: [], c: 'p-paz' }); break; }
    if (R().dado(e) < .16) { const l = neutros(e).filter(id => Math.abs(inclina(e, id)) > 14); if (l.length) { const id = R().sorteia(e, l), nosso = inclina(e, id) > 0; entra(e, id, nosso ? 'nos' : 'eles'); } }
    capitulo(e, t);
  }
  function entra(e, id, l, x) { const m = e.mundial; m[l].push(id); if (l === 'eles') e.trat = e.trat.filter(t => t.com !== id); const q = { A: id, B: l === 'nos' ? chefe(e, 'nos') : m.E }, t = x || (q.A === q.B ? 'O governo {do:A} entrou na guerra.' : q.B === e.pais ? 'O governo {do:A} entrou na guerra ao lado do seu país.' : 'O governo {do:A} entrou na guerra ao lado do governo {do:B}.'); conta(e, 'Mais um país em guerra', t, q, 'p-alianca'); e.noticias.push({ x: t, A: id, B: q.B, feito: [], c: 'p-alianca', seu: l === 'nos' && !m.neutro ? 1 : 0 }); }

  // ---------- os capítulos ----------
  function capitulo(e, t) {
    const m = e.mundial, v = placar(m), ja = id => m.feitos.includes(id), poe = (id, A, B = A) => { m.feitos.push(id); m.ult = e.mes; e.fila.unshift({ id, A, B }); }; if (m.final) return;
    const forte = l => l.slice().sort((a, b) => F(e, b) - F(e, a))[0];
    if (m.neutro) {
      if (Math.abs(v) >= 55 || t >= 17) { m.final = 1; return poe('m-fora', v >= 0 ? m.E : chefe(e, 'nos') || m.E, v >= 0 ? chefe(e, 'nos') || m.E : m.E); }
      const B = chefe(e, 'nos') || m.E; if (t >= 1 && !ja('m-portos')) return poe('m-portos', m.E, B); if (t >= 4 && !ja('m-refugiados')) return poe('m-refugiados', forte(m.nos) || m.E, m.E); if (t >= 7 && !ja('m-chamado') && m.nos.length) return poe('m-chamado', B, m.E); if (t >= 10 && !ja('m-mesa')) return poe('m-mesa', m.E, B); return;
    }
    if (v >= 55) { m.final = 1; return poe('m-vitoria', m.E, forte(m.nos)); } if (v <= -55) { m.final = 1; return poe('m-derrota', m.E, forte(m.nos)); } if (t >= 19) { m.final = 1; return poe('m-armisticio', m.E, forte(m.nos)); }
    const n = neutros(e).sort((a, b) => F(e, b) - F(e, a))[0], nuc = [m.E, ...m.eles].find(id => Exercito.nuclear(e, id));
    if (t >= 1 && !ja('m-mobiliza')) return poe('m-mobiliza', m.E, forte(m.nos)); if (t >= 2 && !ja('m-neutro') && n) return poe('m-neutro', n, m.E); if (t >= 4 && !ja('m-aliado') && m.nos.length) return poe('m-aliado', R().sorteia(e, m.nos), m.E); if (t >= 5 && !ja('m-segredo')) return poe('m-segredo', m.E, forte(m.nos));
    if (t >= 7 && !ja('m-virada')) return poe('m-virada', m.E, forte(m.nos)); if (t >= 9 && !ja('m-bomba') && nuc) return poe('m-bomba', nuc, forte(m.nos)); if (t >= 11 && !ja('m-cansaco')) return poe('m-cansaco', m.E, forte(m.nos)); if (t >= 13 && !ja('m-tregua') && Math.abs(v) < 40) return poe('m-tregua', m.E, n || forte(m.nos));
  }
  const numero = e => e.mundial ? 1 + e.mundial.cron.filter(c => c.cap).length : 0;

  // ---------- o fim da guerra ----------
  function termina(e, como, tensao = 46) {
    const m = e.mundial; if (!m) return []; const antes = e.tensao; for (const id of time(e, 'eles')) Mundo.mexe(e, id, 18); if (!m.neutro) for (const id of m.nos) Mundo.mexe(e, id, 10);
    e.guerras = e.guerras.filter(g => { if (lado(e, g.com) !== 'eles') return true; e.dano[g.com] = lim(g.forcaE / P(g.com).forca, .15, 1); return false; });
    e.fila = e.fila.filter(q => !/^m-/.test(q.id) && !(['p-paz', 'p-vitoria', 'p-mediador'].includes(q.id) && !Guerra.com(e, q.A)));
    e.mundiais.push({ E: m.E, nos: m.nos, eles: m.eles, desde: m.desde, ate: e.mes, como, neutro: m.neutro, caidos: m.caidos, cron: m.cron, placar: Math.round(placar(m)), n: m.n, visto: 0 }); if (e.mundiais.length > 3) e.mundiais.shift();
    R().marco(e, { vitoria: 'A guerra mundial acabou com a vitória do bloco {do:M}.', derrota: 'A guerra mundial acabou com a derrota do bloco {do:M}.', armisticio: 'Um armistício encerrou a guerra mundial.', fora: 'A guerra mundial acabou, e o governo {do:M} ficou fora dela até o fim.' }[como], { A: m.E }, 7);
    e.mundial = null; e.folego = e.mes + 6; e.rival = null; e.proxRival = e.mes + 6; e.semAmeaca = 0; return [['tensao', R().muda(e, 'tensao', tensao - antes, 'Fim da guerra mundial')]];
  }
  const manda = (e0, k, v) => { const e = R().copia(e0), m = e.mundial; if (m && !m.neutro) { if (k === 'foco' && v in m.fr) m.foco = v; if (k === 'postura' && POSTURAS[v]) m.postura = v; } return e; };
  // chamar um país que ainda não escolheu
  const chance = (e, id) => lim(.36 + inclina(e, id) / 160 + (e.prest - 50) / 170, .06, .9), podeChamar = (e, id) => !e.mundial || e.mundial.neutro ? 'Seu país está fora da guerra.' : lado(e, id) ? 'Já escolheu um lado.' : e.acoes < 1 ? 'Acabaram as ações do mês.' : e.feitas.includes('chama:' + id) ? 'Já respondeu neste mês.' : '';
  function chama(e0, id) {
    if (podeChamar(e0, id)) return { e: e0, feito: [] }; const e = R().copia(e0), c = chance(e, id), d = R().dado(e); e.acoes--; e.feitas.push('chama:' + id);
    if (d < c) { entra(e, id, 'nos'); return { e, lado: 'nos', x: 'O governo {do:A} aceitou lutar ao seu lado. Os primeiros navios saem amanhã.', feito: R().aplica(e, { relA: 14, prest: 2 }, 'Novo aliado', { A: id }) }; }
    if (inclina(e, id) < -20 && R().dado(e) < .3) { entra(e, id, 'eles'); return { e, lado: 'eles', x: 'O governo {do:A} ouviu o convite e, no dia seguinte, assinou com o outro bloco.', feito: [] }; }
    return { e, x: 'O governo {do:A} pediu mais tempo. As luzes da embaixada ficaram acesas a noite toda.', feito: R().aplica(e, { relA: -3 }, 'Convite recusado', { A: id }) };
  }
  // pares para desenhar batalhas no mapa
  function batalhas(e) { const m = e.mundial; if (!m) return []; const usa = new Set(), l = []; for (const k in m.fr) { const f = ids => ids.filter(id => regiao(P(id)) === k && !usa.has(id)).sort((a, b) => F(e, b) - F(e, a))[0], a = f(time(e, 'nos')) || time(e, 'nos')[0], b = f(time(e, 'eles')) || m.E; if (a && b && !l.some(w => w.A === a && w.B === b)) { usa.add(a); usa.add(b); l.push({ A: a, B: b, desde: m.desde }); } } return l; }
  return { REGIOES, POSTURAS, regiao, lado, time, neutros, inclina, chefe, comeca, conta, anota, pesos, placar, anda, todas, empurra, pior, mes, entra, numero, termina, manda, chance, podeChamar, chama, batalhas, soma, nomes, estopim };
})();

// Os capítulos usam o mesmo molde das propostas (computador.js). A é quase sempre o líder do outro bloco; B, um aliado.
Object.assign(PROPOSTAS, (() => {
  const M = Mundial, R = Regras, onde = (e, k) => M.REGIOES[k][1], frente = v => [['frente', v]];
  const fim = (como, tensao, ef, nome) => (e, q) => ({ feito: [...R.aplica(e, ef, nome, q), ...M.termina(e, como, tensao)] });
  return {
    'm-comeco': { t: 'O mundo em guerra', x: (e, q) => `Os mapas da sala de reunião ganharam alfinetes de duas cores. Do lado do governo {do:A}: ${M.nomes(M.time(e, 'eles').slice(1)) || 'ninguém ainda'}. Do seu lado: ${M.nomes(e.mundial.nos) || 'ninguém ainda'}. Todos olham para você.`, op: [
      { t: 'Liderar o seu bloco', nota: 'Suas tropas entram com tudo. Os aliados contam com você.', x: 'Você assina a ordem de pé. Do outro lado da linha, os aliados respiram: agora alguém está no comando.', ef: { prest: 7, aprov: 5, forca: 3 }, faz: e => { e.mundial.postura = 'avancar'; for (const id of e.mundial.nos) Mundo.mexe(e, id, 10); return { feito: frente(M.todas(e, 5)) }; } },
      { t: 'Entrar com cuidado', nota: 'Seu país luta, mas começa na defesa.', x: 'As tropas embarcam em silêncio. Nas estações, as famílias acenam até o trem virar um ponto.', ef: { aprov: 2, prest: 2 } },
      { t: 'Ficar fora da guerra', nota: 'As alianças de defesa acabam. A guerra continua sem você.', x: 'Você fala à nação por três minutos. “Esta guerra não é nossa.” Metade do país suspira. A outra metade não responde.', ef: { aprov: 3, prest: -8 }, faz: e => { e.mundial.neutro = 1; for (const id of e.mundial.nos) Mundo.mexe(e, id, -18); e.trat = e.trat.filter(t => t.t !== 'alianca'); } }] },
    'm-mobiliza': { t: 'Fábricas de guerra', x: 'A fábrica que fazia geladeiras pergunta se deve fazer capacetes. O outro bloco, do governo {do:A}, já trocou o turno do dia pelo da noite.', op: [
      { t: 'Virar todas as fábricas', nota: 'Muito mais armas, menos economia.', x: 'Em seis semanas, saem da linha os primeiros tanques. O cheiro de tinta fresca toma o bairro.', ef: { eco: -.9, caixa: -.3 }, faz: e => { const f = [['forca', R.muda(e, 'forca', 9, 'Fábricas de guerra')]]; e.base.forca = Math.min(100, e.base.forca + 5); for (const t of ['tanques', 'avioes']) e.arm[t] = Math.round(e.arm[t] * 1.15) + 5; return { feito: f }; } },
      { t: 'Chamar voluntários', x: 'As filas dão a volta no quarteirão. Um avô de setenta anos insiste em se alistar.', ef: { aprov: 3, forca: 4 }, faz: e => { e.arm.soldados = Math.round((e.arm.soldados || 0) * 1.1); } },
      { t: 'Proteger a vida normal', x: 'As geladeiras continuam saindo. Alguns aliados anotam isso num caderno.', ef: { eco: .3, aprov: 1, prest: -4 } }] },
    'm-neutro': { t: 'Quem ainda não escolheu', x: 'O governo {do:A} continua fora da guerra, e os dois blocos batem à porta. O embaixador {do:B} chegou ontem, com presentes.', op: (e, q) => { const c = Math.max(.12, Math.min(.92, .42 + M.inclina(e, q.A) / 160 + (e.prest - 50) / 170)), vem = extra => (e, q) => R.dado(e) < Math.min(.95, c + extra) ? (M.entra(e, q.A, 'nos'), { x: 'O governo {do:A} assinou de madrugada. Agora são mais navios, mais trigo e mais uma bandeira na sua mesa.', feito: R.aplica(e, { relA: 15, prest: 3 }, 'Um novo aliado', q) }) : R.dado(e) < .4 ? (M.entra(e, q.A, 'eles'), { x: 'O governo {do:A} ouviu tudo com atenção. Na manhã seguinte, anunciou que está com o outro lado.' }) : { x: 'O governo {do:A} agradeceu a visita e continuou em cima do muro.' }; return [
      { t: 'Oferecer dinheiro e comércio', nota: `${Math.round(Math.min(.95, c + .22) * 100)}% de chance de virem para o seu lado.`, x: '', ef: { caixa: -.35 }, faz: vem(.22) }, { t: 'Falar do futuro', nota: `${Math.round(c * 100)}% de chance de virem para o seu lado.`, x: '', ef: {}, faz: vem(0) }, { t: 'Respeitar a escolha deles', x: 'Você manda um cartão educado. Eles respondem com outro.', ef: { relA: 8, prest: 1 } }]; } },
    'm-aliado': { t: 'Um aliado por um fio', x: 'O governo {do:A} liga às três da manhã. A linha está cedendo, e atrás dela só há cidades. “Se vocês não vierem, acabou”, diz a voz.', op: [
      { t: 'Mandar as suas melhores tropas', x: 'Elas chegam no último dia, na última hora. Uma rua inteira grita o nome do seu país.', ef: { forca: -5, aprov: -2, relA: 25, prest: 5 }, faz: (e, q) => ({ feito: frente(M.empurra(e, q.A, 18)) }) },
      { t: 'Mandar comida e munição', x: 'Os caminhões passam com os pneus furados, mas passam.', ef: { caixa: -.3, relA: 12, prest: 2 }, faz: (e, q) => ({ feito: frente(M.empurra(e, q.A, 8)) }) },
      { t: 'Dizer que não dá', nota: 'O aliado pode sair da guerra.', x: '', ef: { relA: -25, prest: -5 }, faz: (e, q) => { const m = e.mundial, v = M.empurra(e, q.A, -10); if (R.dado(e) < .6) { m.nos = m.nos.filter(i => i !== q.A); m.caidos.push({ id: q.A, l: 'nos', mes: e.mes }); return { x: 'Do outro lado, um silêncio comprido. Dois dias depois, o governo {do:A} pediu a paz sozinho.', feito: frente(v) }; } return { x: 'Do outro lado, um silêncio comprido. Eles resistem por conta própria, e não vão esquecer.', feito: frente(v) }; } }] },
    'm-segredo': { t: 'A mensagem decifrada', x: e => `Uma matemática de 24 anos quebrou o código do governo {do:A}. Agora você sabe: daqui a nove dias, eles atacam ${onde(e, M.pior(e))}. Se você reagir rápido demais, eles vão saber que você sabe.`, op: [
      { t: 'Preparar a armadilha', nota: 'Força na frente, mas eles trocam o código.', x: 'Eles chegam à hora marcada e encontram tudo pronto. Na semana seguinte, o rádio deles fica mudo.', ef: { aprov: 2 }, faz: e => ({ feito: frente(M.anda(e, M.pior(e), 20)) }) },
      { t: 'Guardar o segredo para algo maior', nota: 'Ajuda muito na próxima grande operação.', x: 'Você deixa o ataque acontecer e não conta a ninguém por quê. É a decisão mais pesada da sua vida.', ef: { aprov: -3 }, faz: e => { e.mundial.codigo = 1; return { feito: frente(M.anda(e, M.pior(e), -8)) }; } },
      { t: 'Contar aos aliados', x: 'O governo {do:B} agradece com um aperto de mão demorado. Todos avançam um pouco.', ef: { relB: 15, prest: 5 }, faz: e => ({ feito: frente(M.todas(e, 7)) }) }] },
    'm-virada': { t: 'A grande operação', x: e => `Quatro mil barcos, um nevoeiro e uma única noite de maré boa. Os generais querem um desembarque surpresa ${onde(e, M.pior(e))}. Ninguém promete nada.${e.mundial.codigo ? ' Mas você ainda lê as mensagens deles, e eles não sabem.' : ''}`, op: e => { const c = Math.min(.9, .42 + (e.mundial.codigo ? .28 : 0) + Math.min(.15, (e.inv.navios + e.inv.avioes) * .02)); return [
      { t: 'Dar a ordem', nota: `${Math.round(c * 100)}% de chance de mudar a guerra. Se falhar, custa caro.`, x: '', ef: { forca: -4 }, faz: e => { const k = M.pior(e); if (R.dado(e) < c) return { x: 'Ao amanhecer, um soldado escreve na areia o nome da sua cidade. A praia é de vocês.', feito: [...frente(M.anda(e, k, 38)), ...R.aplica(e, { aprov: 8, prest: 6 }, 'A grande operação')] }; return { x: 'O nevoeiro abriu cedo demais. Os barcos que voltaram, voltaram em silêncio.', feito: [...frente(M.anda(e, k, -16)), ...R.aplica(e, { aprov: -7, forca: -4 }, 'A grande operação')] }; } },
      { t: 'Avançar devagar em todas as frentes', x: 'Sem manchetes, sem heróis. Só alguns quilômetros por dia.', ef: { forca: -2 }, faz: e => ({ feito: frente(M.todas(e, 7)) }) },
      { t: 'Esperar a próxima maré', x: 'Os barcos voltam para o porto. Os soldados jogam cartas até de manhã.', ef: { forca: 3, aprov: -2 } }]; } },
    'm-bomba': { t: 'A noite mais longa', x: 'Os satélites mostram portas de aço se abrindo em silos {do:A}. O telefone vermelho está na sua frente. São 2h17, e o mundo inteiro dorme sem saber.', op: e => [
      { t: 'Ligar para eles', nota: 'Falar pode salvar a noite.', x: '', ef: {}, faz: (e, q) => R.dado(e) < .5 + e.prest / 260 ? { x: 'Quarenta minutos de conversa sobre filhos, medo e o fim do mundo. Às 3h02, as portas se fecham.', feito: R.aplica(e, { prest: 6, relA: 14, aprov: 4 }, 'A noite mais longa', q) } : aviso(e, q) },
      ...(e.arm.ogivas ? [{ t: 'Abrir os seus silos também', nota: 'Se eles acreditarem, recuam.', x: '', ef: { prest: -4 }, faz: (e, q) => R.dado(e) < .68 ? { x: 'Durante vinte minutos, os dois lados se olham pelos satélites. Eles piscam primeiro.', feito: [...frente(M.todas(e, 8)), ...R.aplica(e, { aprov: 3 }, 'A noite mais longa', q)] } : aviso(e, q) }] : []),
      { t: 'Recuar da melhor frente', nota: 'Você troca terreno por uma noite de sono.', x: 'As tropas saem de onde custou tanto chegar. Às cinco da manhã, as portas de aço se fecham.', ef: { aprov: -5, relA: 8 }, faz: e => ({ feito: frente(M.anda(e, M.pior(e, 1), -22)) }) }] },
    'm-cansaco': { t: 'O inverno mais comprido', x: 'Já são quase doze meses. As cartas da frente falam menos de vitória e mais de casa. No mercado, a fila do pão começa às quatro da manhã.', op: [
      { t: 'Dividir tudo por igual', x: 'Cada família recebe o mesmo cartão, inclusive a sua. Uma foto sua na fila do pão corre o mundo.', ef: { aprov: 5, eco: -.3, caixa: -.15 } },
      { t: 'Trazer metade dos soldados para casa', x: 'Os trens voltam cheios. Nas plataformas, ninguém consegue falar.', ef: { aprov: 9, forca: -6 }, faz: e => ({ feito: frente(M.todas(e, -9)) }) },
      { t: 'Pedir um último esforço', x: '“Falta pouco”, você diz. Todos querem acreditar.', ef: { aprov: -6, forca: 5 }, faz: e => ({ feito: frente(M.todas(e, 7)) }) }] },
    'm-tregua': { t: 'Uma mesa em terreno neutro', x: 'O governo {do:A} aceita conversar. A mesa é redonda, para ninguém sentar na ponta. Sobre ela, um tratado de paz sem vencedores.', op: [
      { t: 'Assinar o armistício', nota: 'A guerra mundial acaba hoje.', x: 'Às onze horas, os canhões param. Alguém ouve um pássaro, e a trincheira inteira fica quieta para escutar.', ef: {}, faz: fim('armisticio', 42, { aprov: 9, prest: 8 }, 'O armistício') },
      { t: 'Exigir que eles paguem', nota: 'Pode dar certo ou acabar com a conversa.', x: '', ef: {}, faz: (e, q) => R.dado(e) < .3 + M.placar(e.mundial) / 90 + e.prest / 500 ? { x: 'Eles leem a conta duas vezes, e assinam.', feito: fim('armisticio', 46, { aprov: 11, prest: 3, caixa: .7, relA: -10 }, 'O armistício')(e, q).feito } : { x: 'Eles se levantam. A cadeira vazia fica na foto, e a guerra continua.', feito: R.aplica(e, { aprov: -3, relA: -6 }, 'Conversa fracassada', q) } },
      { t: 'Continuar lutando', nota: 'Até a vitória, ou até onde der.', x: 'Você dobra o papel e guarda no bolso. Lá fora, a artilharia recomeça.', ef: { aprov: -4, forca: 2 } }] },
    'm-armisticio': { t: 'Ninguém aguenta mais', x: 'As duas trincheiras estão tão cansadas que os soldados cantam a mesma música. O governo {do:A} propõe parar tudo, hoje.', op: [
      { t: 'Assinar o armistício', nota: 'A guerra mundial acaba hoje.', x: 'Às onze horas, os canhões param. Ninguém comemora no começo. Depois, todo mundo ao mesmo tempo.', ef: {}, faz: fim('armisticio', 44, { aprov: 7, prest: 5 }, 'O armistício') },
      { t: 'Assinar e abrir as fronteiras', nota: 'Também acaba hoje. Custa mais e deixa amigos.', x: 'Na primeira semana, os trens levam comida para os dois lados.', ef: { caixa: -.4 }, faz: fim('armisticio', 36, { aprov: 5, prest: 12, relA: 25 }, 'O armistício') }] },
    'm-vitoria': { t: 'O dia da vitória', x: 'O governo {do:A} pediu a paz. Nas ruas, desconhecidos se abraçam. Na sua mesa, um tratado em branco: o mundo de amanhã vai ser escrito com a sua letra.', op: [
      { t: 'Reconstruir com eles', nota: 'Custa dinheiro. O mundo não esquece um gesto assim.', x: 'O primeiro navio leva cimento, sementes e livros. Uma criança do outro lado aprende a dizer obrigado na sua língua.', ef: {}, faz: fim('vitoria', 34, { caixa: -.5, prest: 16, aprov: 7, relA: 35 }, 'A paz que reconstrói') },
      { t: 'Cobrar a conta', nota: 'Dinheiro e aplausos. Eles guardam rancor.', x: 'Eles vão pagar durante trinta anos. Na escola, os filhos deles vão estudar esse número.', ef: {}, faz: fim('vitoria', 50, { caixa: 1.8, aprov: 11, prest: -4, relA: -25 }, 'A conta da guerra') },
      { t: 'Ficar com as bases deles', nota: 'Suas Forças crescem, e os vizinhos se preocupam.', x: 'Sua bandeira sobe em portos distantes. Os aliados aplaudem, mas trocam olhares.', ef: {}, faz: (e, q) => { e.base.forca = Math.min(100, e.base.forca + 8); for (const c of Mundo.ativos(e)) Mundo.mexe(e, c.id, -7); return fim('vitoria', 54, { forca: 8, caixa: .6, prest: -9, aprov: 6 }, 'Bases tomadas')(e, q); } }] },
    'm-derrota': { t: 'O último trem', x: 'Os generais tiram os alfinetes do mapa, um por um. O governo {do:A} mandou os termos da paz. Seu país perdeu a guerra, mas continua aqui. E você também.', op: [
      { t: 'Assinar e recomeçar', nota: 'O país paga. Seu governo continua.', x: 'Você assina com a caneta de um soldado. No dia seguinte, o padeiro abre a porta no horário de sempre.', ef: {}, faz: fim('derrota', 48, { caixa: -1.3, aprov: -9, prest: -9, forca: -9 }, 'A derrota') },
      { t: 'Entregar as armas, não o dinheiro', nota: 'Você perde metade das Forças.', x: 'Os tanques saem em fila. Nas mesmas fábricas, voltam a fazer geladeiras.', ef: {}, faz: (e, q) => { Exercito.perde(e, .55); e.base.forca = Math.max(4, e.base.forca * .7); return fim('derrota', 42, { forca: -e.forca * .5, aprov: -6, prest: -4, caixa: -.2 }, 'A derrota')(e, q); } },
      { t: 'Discutir cada linha', nota: 'Quem tem prestígio perde menos.', x: '', ef: {}, faz: (e, q) => R.dado(e) < .2 + e.prest / 130 ? { x: 'Nove noites de conversa. No fim, você perde a guerra e salva a dignidade.', feito: fim('derrota', 46, { caixa: -.5, aprov: -3, prest: 2, forca: -7 }, 'A derrota')(e, q).feito } : { x: 'Eles acrescentam uma linha para cada uma que você riscou.', feito: fim('derrota', 52, { caixa: -2, aprov: -12, prest: -8, forca: -10 }, 'A derrota')(e, q).feito } }] },
    'm-portos': { t: 'Portos abertos', x: 'Navios {do:A} e {do:B} pedem para usar o mesmo porto, no mesmo dia. Seu país é neutro, e os dois pagam em dobro.', op: [
      { t: 'Vender para os dois', x: 'Os marinheiros dos dois lados tomam café no mesmo balcão, de costas um para o outro.', ef: { caixa: .6, prest: -5, relA: 3, relB: -4 } }, { t: 'Só comida e remédios', x: 'Nenhuma bala passa por aqui. Os fiscais abrem caixa por caixa.', ef: { caixa: .15, prest: 6 } }, { t: 'Fechar os portos', x: 'O mar fica quieto. As lojas também.', ef: { eco: -.4, aprov: -2, relA: -3, relB: -3 } }] },
    'm-refugiados': { t: 'Cem mil malas', x: 'Uma fila de famílias {do:A} chega à sua fronteira com o que coube nas mãos. À frente, uma menina carrega um relógio de parede.', op: [
      { t: 'Abrir as portas', x: 'As escolas viram casas. O relógio ganha uma parede nova.', ef: { caixa: -.35, prest: 10, relA: 22, aprov: -1 } }, { t: 'Receber as crianças primeiro', x: 'Os ônibus vão e voltam a noite inteira.', ef: { caixa: -.15, prest: 5, relA: 10, aprov: 2 } }, { t: 'Fechar a fronteira', x: 'A fila dá meia-volta. A foto fica.', ef: { prest: -9, relA: -20, aprov: 1 } }] },
    'm-chamado': { t: 'O chamado', x: 'O governo {do:A} pergunta pela última vez. “Vocês podem ficar fora da guerra”, diz a carta, “mas não vão ficar fora do que vier depois.”', op: [
      { t: 'Entrar na guerra ao lado deles', nota: 'Seu país passa a lutar.', x: 'Você acende todas as luzes do palácio. Ao amanhecer, os navios zarpam.', ef: { relA: 30, prest: 5, aprov: -4 }, faz: e => { e.mundial.neutro = 0; e.mundial.feitos.push('m-mobiliza'); return { feito: frente(M.todas(e, 6)) }; } }, { t: 'Mandar dinheiro, sem tropas', x: 'O cofre atravessa o mar numa noite sem lua.', ef: { caixa: -.4, relA: 14, relB: -14 }, faz: e => { M.todas(e, 5); } }, { t: 'Continuar neutro', x: 'Você responde com uma linha. Reescreve a linha onze vezes.', ef: { relA: -10, aprov: 2 } }] },
    'm-mesa': { t: 'A mesa redonda', x: 'Os governos {do:A} e {do:B} confiam em um único país para conversar: o seu. É a vantagem de quem não atirou.', op: [
      { t: 'Receber os dois lados', nota: 'Pode acabar com a guerra mundial.', x: '', ef: { caixa: -.1 }, faz: (e, q) => R.dado(e) < .3 + e.prest / 140 ? { x: 'Na quarta noite, alguém ri de uma piada. Na quinta, eles assinam. O mundo inteiro aprende o nome da sua capital.', feito: fim('armisticio', 38, { prest: 18, aprov: 10, relA: 15, relB: 15 }, 'A mesa redonda')(e, q).feito } : { x: 'Os dois lados vêm, comem bem e vão embora sem assinar.', feito: R.aplica(e, { prest: 3 }, 'A mesa redonda') } }, { t: 'Ainda não é a hora', x: 'A sala continua pronta, com as luzes apagadas.', ef: { prest: -3 } }] },
    'm-fora': { t: 'A paz dos outros', x: 'A guerra mundial acabou. O governo {do:B} chegou ao fim em pé; o governo {do:A}, de joelhos. Seu país, de portas fechadas, ouviu a notícia pelo rádio.', op: [
      { t: 'Ajudar a reconstruir', x: 'Seus engenheiros são os primeiros a chegar. Ninguém pergunta mais onde vocês estavam.', ef: {}, faz: fim('fora', 40, { caixa: -.4, prest: 12, relA: 20, relB: 10 }, 'Depois da guerra') }, { t: 'Vender o que falta a todos', x: 'Cimento, trigo, vidro. As contas do país nunca estiveram tão bem.', ef: {}, faz: fim('fora', 46, { caixa: .9, eco: .5, prest: -5 }, 'Depois da guerra') }] },
    'p-capital': { t: 'Depois da queda', x: 'As tropas {do:A} foram embora com o tratado assinado. Sobrou uma cidade sem vidros nas janelas e um povo que ainda chama você de governo.', op: [
      { t: 'Reconstruir a capital', x: 'Cada família recebe tijolos e uma pá. O primeiro prédio pronto é uma escola.', ef: { caixa: -.4, aprov: 9, eco: .4 } }, { t: 'Pedir ajuda ao mundo', x: 'Chegam cobertores com etiquetas em doze línguas.', ef: { caixa: .5, prest: -4, aprov: 3 } }, { t: 'Refazer o exército', x: 'Os recrutas treinam entre os escombros.', ef: { caixa: -.3, forca: 7, aprov: -2 }, faz: e => { e.base.forca = Math.min(100, e.base.forca + 4); } }] }
  };
  function aviso(e, q) { return { x: 'A explosão acontece no mar, longe de tudo. Foi um aviso. Durante um minuto, ninguém respira na sala. Depois, os telefones tocam todos juntos.', feito: R.aplica(e, { aprov: -7, eco: -.6, prest: -2 }, 'A noite mais longa', q) }; }
})());
