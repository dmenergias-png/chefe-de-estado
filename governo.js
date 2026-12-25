// As telas do seu governo: o mês, a crise, as ações, o orçamento, os medidores, o jornal, as metas e a conselheira.
const Governo = (() => {
  const T = Tela, { texto, data, MED, MEDS, valor, bom, sinal, nomeDe, iconeDe, previa, efeitos, motivos, titulo, band, PAIS, em } = T, e = () => T.jogo, cen = () => CENARIOS[e().cen], lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];

  // ---------- a conselheira: a dica mais urgente do momento, com o botão que leva à tela certa ----------
  function conselho() {
    const j = e(), no = j.mes - j.inicio, c = Regras.contas(j), p = cen().perigo, r = j.rival && PAIS[j.rival], rr = r ? Mundo.relacao(j, j.rival) : 0, g = j.guerras.slice().sort((a, b) => a.frente - b.frente)[0], suas = Object.values(cen().acoes || {}).map(a => `“${a.nome}”`), l = [], G = Regime, el = G.eleito(j);
    const poe = (t, tela, bt, h = 0) => l.push({ t, tela, bt, h });
    if (g && g.frente < -45) poe(`As tropas ${T.com('do', PAIS[g.com])} estão chegando perto da capital. Peça paz, mesmo pagando.`, 'guerra:' + g.com, 'Ver a guerra', -2);
    if (j.baixa) poe(`Faltam ${T.vezes((el ? 3 : 5) - j.baixa, 'mês', 'meses')} para o governo cair. Precisamos de aprovação acima de 10, já.`, 'acoes', 'Ver as ações', -2);
    if (Regime.perigo(j)) poe(j.reg.t === 'monarquia' ? 'A coroa está perdendo o respeito. Um baile, uma viagem ou menos impostos ajudam.' : 'Os generais cochicham pelos cantos. Precisamos deles do nosso lado, já.', 'poder', 'Ver o governo', -2);
    if (j.caixa < -15) poe('Quase ninguém mais empresta dinheiro para nós. Suba os impostos ou corte gastos.', 'orcamento', 'Abrir o orçamento', -2);
    if (j.mundial && !j.mundial.neutro && j.mes - j.mundial.desde < 3) poe('Escolha para qual frente vão as suas tropas. Onde elas estão, a linha anda mais.', 'mundial', 'Ver as frentes', -1);
    if (j.folego > j.mes) poe('A guerra passou, e o país tem uns meses de fôlego. É hora de arrumar o caixa e a aprovação.', 'orcamento', 'Abrir o orçamento', 1);
    if (!j.mundial && j.tensao > 75) poe('O mundo está por um fio. Uma cúpula, um pacto ou o corte de armas na ONU baixam a tensão.', 'onu', 'Ir para a ONU', -2);
    if (p && j.perigo > 62) poe(`${p.nome} já passou de ${Math.floor(j.perigo / 10) * 10}.${suas.length ? ` As ações ${lista(suas)} seguram isso.` : ''}`, 'acoes', 'Ver as ações', -1);
    if (j.aprov < 25) poe('O povo está perdendo a paciência. Programa social e mais saúde ajudam.', 'acoes', 'Ver as ações', -1);
    if (j.mandato === 1) {
      if (no === 0) poe('Cada escolha mexe nos medidores do alto da tela. As setinhas mostram para onde: verde é bom, vermelho é ruim.', j.crise ? 'crise' : 'acoes', j.crise ? 'Decidir' : 'Ver as ações', 1);
      if (no === 1) poe('Você tem 3 ações por mês. Pontes, metrô e escolas demoram, mas ajudam para sempre. Comece cedo.', 'obras', 'Ver as obras', 1);
      if (no === 2) poe('O orçamento muda sem gastar ação. Um pouco mais para obras acelera a economia.', 'orcamento', 'Abrir o orçamento', 1);
      if (no === 3) poe('Acordos comerciais fazem a economia crescer todo mês. Procure quem precisa do que a gente tem.', 'mundo', 'Ver os países', 1);
      if (no === 4) poe('Reformas irritam o povo na hora, mas a economia passa a crescer mais, para sempre.', 'acoes', 'Ver as ações', 1);
      if (no === 5) poe('De vez em quando, confira as metas: o objetivo cumprido vale votos, e você pode mudar de objetivo 2 vezes.', 'metas', 'Ver as metas', 1);
    }
    const ped = j.obras.ped; if (ped && !Obras.fazendo(j, ped.o) && ped.ate - j.mes - Obras.TIPOS[ped.o].meses < 5 && !Obras.cabe(j, ped.o)) poe(`Prometemos ${Obras.TIPOS[ped.o].um} ao povo. Se a obra não começar logo, o prazo passa.`, 'obras', 'Ver as obras', -1);
    const tar = Tarefas.lista(j).find(t => !t.feito && t.falta < 5); if (tar) poe(`Faltam ${T.vezes(tar.falta, 'mês', 'meses')} para uma tarefa: ${tar.nome.toLowerCase()}.`, 'tarefas', 'Ver as tarefas', -1);
    if (Tarefas.vagas(j) && no === 1) poe(`São até ${Tarefas.vagas(j)} tarefas ao mesmo tempo neste mandato, e elas contam na votação.`, 'tarefas', 'Ver as tarefas', 1);
    if (el && G.livre(j) && !G.passo(j) && no < 3) poe('Seu governo ficou muito forte. Se quiser, dá para dissolver o parlamento e tomar o poder de vez. É arriscado.', 'poder', 'Ver como', 1);
    if (r && rr < -45 && !g) poe(`O governo ${T.com('do', r)} está cada vez mais contra nós. Visitas e um pacto evitam uma guerra.`, 'pais:' + r.id, 'Ver o país', -1);
    if (g && Guerra.chance(j, g, 'empate').chance > .6) poe(`O outro lado parece aceitar a paz com ${T.O(PAIS[g.com])}. É uma boa hora.`, 'guerra:' + g.com, 'Ver a guerra', 1);
    if (Regime.anexadas(j).length && Regime.calma(j) < 35) poe('Os países anexados estão agitados. Autonomia ou guarnições evitam revoltas.', 'poder', 'Ver os anexados', -1);
    if (Regime.conquista(j) && !Regime.tomadas(j) && !g) poe('Agora você pode anexar outros países. Comece por um mais fraco e perto.', 'mundo:perto', 'Ver os vizinhos', 1);
    if (Regime.reg(j) === 'monarquia' && j.reg.herd < 3 && j.mes - j.reg.desde > 5) poe('Uma coroa precisa de quem herde. Prepare essa pessoa antes de precisar dela.', 'poder', 'Ver o governo', 1);
    if (c.saldo < -.1 && j.caixa < 1) poe(`O caixa perde US$ ${T.trocado(c.saldo)} por mês. Assim a dívida chega.`, 'orcamento', 'Abrir o orçamento', -1);
    if (j.outras.length && !j.feitas.includes('media') && j.prest > 55) poe('Há uma guerra entre outros países, e eles ouvem você. Que tal mediar a paz?', 'guerras', 'Ver as guerras', 1);
    if (j.ate - j.mes === 8 && el) poe('Faltam 8 meses para a votação. Tudo o que subir a aprovação agora vira voto.', 'metas', 'Ver as metas', 1);
    if (j.caixa > 6 && no > 6) poe('O cofre está cheio. Dinheiro parado não ajuda ninguém: dá para investir.', 'acoes', 'Ver as ações', 1);
    return l[0];
  }
  const balao = () => { const d = T.dados.semDicas ? null : conselho(); return d ? `<div class="conselho"><span class="retrato">${Rostos.conselheira(d.h || 1)}</span><p>${d.t} <button type="button" class="elo" data-g="${d.tela}">${d.bt}</button></p></div>` : ''; };

  // ---------- o mês ----------
  function progresso(j, k = j.obj) { const o = Regras.OBJETIVOS[k].ve(j); if (o.feito) return 1; const l = o.itens.map(([, v, m, , menor]) => menor ? (v < m ? 1 : Math.max(0, 1 - (v - m) / (100 - m))) : Math.max(0, Math.min(1, v / m))); return Math.min(.99, l.reduce((t, x) => t + x, 0) / l.length); }
  function casa() {
    const j = e(); if (!j) return T.acoes.capa(); if (j.fim) return T.acoes.fim(); if (j.mundial && !j.mundial.visto) return T.acoes.abertura(); if ((j.mundiais || []).some(m => !m.visto)) return T.acoes.epilogo(); T.relacoes(false); Mapa.seleciona(null); Vivo.foco(null);
    const r = Regras.roteiro(j), c = Regras.contas(j), n = j.acoes, g = j.guerras.length, W = j.mundial, mundo = W ? 'Em guerra' : g ? 'Em guerra' : j.outras.length ? 'Guerra lá fora' : j.rival ? 'Há um rival' : T.vezes(j.trat.length, 'tratado', 'tratados');
    T.mostra(`${r ? `<button type="button" class="cartaz" data-g="crise" data-som="abre"><span class="foto">${T.cena(r.id, r.q)}</span><span class="fala"><small>${r.proposta ? 'Precisa da sua resposta' : 'Precisa da sua decisão'}</small><b>${r.t}</b></span>${Icone('segue')}</button>` : W ? `<button type="button" class="cartaz luta" data-g="mundial" data-som="abre"><span class="foto">${T.cena('m-comeco', { A: W.E, B: W.nos[0] })}</span><span class="fala"><small>${W.neutro ? Batalha.notaN(j, Mundial.placar(W)) : Batalha.nota(Mundial.placar(W))}</small><b>Guerra mundial</b></span>${Icone('segue')}</button>` : g ? `<button type="button" class="cartaz luta" data-g="guerra:${j.guerras[0].com}"><span class="foto">${T.cena('guerra', { A: j.guerras[0].com })}</span><span class="fala"><small>${j.guerras[0].frente > 12 ? 'Suas tropas avançam' : j.guerras[0].frente < -12 ? 'As tropas deles avançam' : 'Ninguém está ganhando'}</small><b>Guerra com ${T.O(PAIS[j.guerras[0].com])}</b></span>${Icone('segue')}</button>` : `<div class="cartaz calmo"><span class="foto">${T.cena('palacio')}</span><span class="fala"><small>Mês ${j.mes - j.inicio + 1} de ${j.ate - j.inicio}</small><b>Mês tranquilo</b></span></div>`}
      ${balao()}<nav class="mesa" aria-label="Seu governo">
        <button type="button" data-g="acoes">${Icone('acoes')}<b>Ações</b><small class="pips" aria-label="${T.vezes(n, 'ação livre', 'ações livres')}">${Caminho.pips(j)}</small></button>
        <button type="button" data-g="orcamento">${Icone('orcamento')}<b>Orçamento</b><small class="${c.saldo >= 0 ? 'bom' : 'ruim'}">${c.saldo >= 0 ? '+' : '−'}${T.trocado(c.saldo)}</small></button>
        <button type="button" data-g="exercito">${Icone('soldados')}<b>Exército</b><small>Forças ${Math.round(j.forca)}</small></button>
        <button type="button" data-g="mundo">${Icone('mundo')}<b>Mundo</b><small class="${g || W ? 'ruim' : ''}">${mundo}</small></button>
        <button type="button" data-g="jornal" data-som="pagina">${Icone('jornal')}<b>Jornal</b><small>${j.noticias.length ? T.vezes(j.noticias.length, 'notícia', 'notícias') : 'Notícias'}</small></button>
        <button type="button" data-g="metas">${Icone('metas')}<b>Metas</b><small>${Regras.OBJETIVOS[j.obj].ve(j).feito ? 'No rumo' : Math.round(progresso(j) * 100) + '%'}</small></button>
        <button type="button" data-g="obras">${Icone('ponte')}<b>Obras</b><small class="${j.obras.ped && !Obras.fazendo(j, j.obras.ped.o) ? 'ruim' : ''}">${Povo.resumo(j)}</small></button>
        <button type="button" data-g="tarefas">${Icone('tarefas')}<b>Tarefas</b><small class="${Tarefas.lista(j).some(t => t.falta < 4 && !t.feito) ? 'ruim' : ''}">${Povo.resumoT(j)}</small></button>
        <button type="button" data-g="poder">${Icone(Regime.tipo(j).icone)}<b>${Regime.eleito(j) ? 'Governo' : Regime.tipo(j).curto}</b><small class="${Regime.perigo(j) ? 'ruim' : ''}">${Caminho.resumo(j)}</small></button></nav>
      ${r ? `<button type="button" class="principal" data-g="crise" data-som="abre">${r.proposta ? 'Responder' : 'Decidir'}: ${r.t}</button>` : `<button type="button" class="principal" data-g="avanca" data-som="pagina">${j.mes + 1 >= j.ate && Regime.eleito(j) ? 'Ir para a votação' : 'Avançar para ' + T.MESES[(j.mes + 1) % 12].toLowerCase()}</button>`}`, { classe: 'casa' });
  }

  // ---------- crises e propostas ----------
  const pessoa = id => { const p = PAIS[id], r = Mundo.relacao(e(), id), nome = Mundo.LIDERES[id]; return `<div class="pessoa"><span class="retrato">${nome ? Rostos.svg(id, Rostos.humor(r)) : band(p)}</span><span><b>${nome || T.O(p)[0].toUpperCase() + T.O(p).slice(1)}</b><small>${band(p)} ${nome ? T.curto(p) + '. ' : ''}Relação ${T.acoes.palavra(r)}</small></span></div>`; };
  function crise() {
    const j = e(), r = Regras.roteiro(j); if (!r) return casa(); T.fecha();
    const donos = ['A', 'B'].filter(k => r.q[k] && (r.x.includes(':' + k + '}') || r.proposta)); if (donos[0]) { Mapa.seleciona(r.q[donos[0]]); Mapa.mostra(r.q[donos[0]]); }
    T.mostra(`<div class="quadro">${T.cena(r.id, r.q, r.t)}<button type="button" class="fecha" data-g="casa" data-som="fecha" aria-label="Voltar ao mês">${Icone('fecha')}</button></div><div class="corpo">${/^m-/.test(r.id) ? `<p class="capitulo">Guerra mundial, capítulo ${Mundial.numero(j)}</p>` : ''}<h2 tabindex="-1">${r.t}</h2><p class="historia">${texto(r.x, r.q)}</p>${r.proposta && r.q.A ? pessoa(r.id === 'p-mediador' ? r.q.B : r.q.A) : ''}
      <div class="escolhas">${r.op.map((o, i) => `<button type="button" data-g="decide:${i}" data-som="carimbo"><b>${texto(o.t, r.q)}</b>${o.nota ? `<span class="nota">${o.nota}</span>` : ''}${previa(o.ef, r.q, o.depois)}</button>`).join('')}</div></div>`, { classe: 'cheio' });
  }
  const saldoDe = f => f.reduce((t, [k, v]) => t + (bom(k, v) ? 1 : -1) * Math.abs(v) * (k === 'caixa' ? 14 : k === 'eco' ? 6 : k.startsWith('rel') ? .25 : 1), 0);
  const reage = f => setTimeout(() => Sons.toca(saldoDe(f) >= 0 ? 'bom' : 'ruim'), 330);
  function decide(i) {
    const r = Regras.roteiro(e()); if (!r) return casa(); const d = Regras.decide(e(), +i), g = e().guerras.length; T.poe(d.e); Mapa.seleciona(null); if (d.e.guerras.length > g) Sons.toca('guerra'); else reage(d.feito);
    T.mostra(`<div class="quadro">${T.cena(r.id, r.q)}<b class="carimbo">Decidido</b></div><div class="corpo"><h2 tabindex="-1">${texto(d.titulo, d.quem)}</h2><p class="historia">${texto(d.texto, d.quem)}</p>${efeitos(d.feito, d.quem)}<div class="rodape"><button type="button" class="principal" data-g="casa">Continuar</button></div></div>`, { classe: 'decidido' });
  }

  // ---------- ações ----------
  let feitas = {}, doMes = -1;
  // os botões de uma lista de ações, usados aqui e na tela do exército
  function botoes(l) {
    const j = e(); if (doMes !== j.mes) { feitas = {}; doMes = j.mes; }
    return `<div class="acoes">${l.map(a => `<button type="button" data-g="age:${a.id}" data-som="nenhum" class="${a.feita ? 'feita' : ''}" ${a.pode ? '' : 'disabled'}>${Icone(a.id === 'alianca' ? 'defesa' : a.id === 'nuclear' ? 'ogivas' : a.id)}<span><b>${a.nome}${a.ganha ? `<em>+${T.num(a.ganha)}</em>` : ''}</b>${a.feita ? (feitas[a.id] ? `<small>Feito neste mês</small>${efeitos(feitas[a.id])}` : '<small>Feito neste mês</small>') : a.cheio ? `<small>${a.cheio} ${a.sobre || ''}</small>` : `${a.sobre ? `<small>${a.sobre}</small>` : ''}${previa({ ...(a.custo && { caixa: -a.custo }), ...a.ef })}${a.forte < .6 ? '<small class="fraca">Efeito fraco: usada há pouco tempo.</small>' : ''}`}</span></button>`).join('')}</div>`;
  }
  function acoes() {
    const j = e(), l = Regras.acoes(j).filter(a => a.grupo !== Regras.GRUPO_ARMAS), grupos = [...new Set(l.map(a => a.grupo))];     const y = T.painel.classList.contains('lista-acoes') ? T.painel.scrollTop : 0;
    T.mostra(`${titulo('Ações do mês', 'casa', 'acoes')}<div class="corpo"><p class="apoio livres"><span class="pips">${Caminho.pips(j)}</span>${j.acoes ? `Você ainda pode fazer ${['', 'uma', 'duas', 'três', 'quatro'][j.acoes]}. Acordos, visitas e pedidos de paz também contam.` : 'As ações deste mês já foram.'}</p>
      <h3>Obras para o povo</h3><button type="button" class="segunda" data-g="obras">${Icone('ponte')}Pontes, metrô, escolas e mais</button>
      ${grupos.map(g => `<h3>${g}</h3>${botoes(l.filter(a => a.grupo === g))}`).join('')}<h3>${Regras.GRUPO_ARMAS}</h3><button type="button" class="segunda" data-g="exercito">${Icone('soldados')}Abrir o seu exército</button><h3>Por baixo da mesa</h3><button type="button" class="segunda" data-g="mesa">${Icone('mala')}Corrupção, com risco</button></div>`, { classe: 'cheio lista-acoes', rola: y, foco: !y });
  }
  function age(id) { const r = Regras.agir(e(), id); if (!r.feito.length) return; feitas[id] = r.feito; T.poe(r.e); Sons.toca(['obra', 'social', 'soldados', 'tanques', 'avioes', 'navios', 'antimissil', 'agencia', 'digital', 'nuclear', 'energia', 'comida', 'industria', 'tecnologia'].includes(id) ? 'moeda' : 'carimbo'); if (r.e.fim || (r.e.mundial && !r.e.mundial.visto)) return casa(); T.acoes[T.painel.classList.contains('lista-exercito') ? 'exercito' : 'acoes'](); T.painel.querySelector(`[data-g="age:${id}"]`)?.focus({ preventScroll: true }); }

  // ---------- orçamento ----------
  const area = { imposto: 'caixa', saude: 'ajuda', obras: 'obra', defesa: 'forca', social: 'social' };
  function orcamento() {
    const j = e(), c = Regras.contas(j), y = T.painel.classList.contains('lista-orc') ? T.painel.scrollTop : 0, sai = -c.gastos - c.juros - c.guerra - c.obras, entra = c.impostos + c.tributo, m = Math.max(entra, sai);
    T.mostra(`${titulo('Orçamento', 'casa', 'orcamento')}<div class="corpo"><div class="balanco"><p class="${c.saldo >= 0 ? 'bom' : 'ruim'}">${c.saldo >= 0 ? 'Sobram' : 'Faltam'} <b>${T.dinheiro(Math.abs(c.saldo))}</b> por mês</p><div><span>Entra</span><i><u class="entra" style="width:${entra / m * 100}%"></u></i><b>${T.trocado(entra)}</b></div><div><span>Sai</span><i><u class="sai" style="width:${sai / m * 100}%"></u></i><b>${T.trocado(sai)}</b></div></div>
      <p class="apoio">Mudar não gasta ação, e o efeito chega aos poucos.${c.juros ? ` Os juros da dívida levam US$ ${T.trocado(c.juros)} por mês.` : ''}${c.guerra ? ` As tropas em guerra custam US$ ${T.trocado(c.guerra)}.` : ''}${c.obras ? ` As obras em construção levam US$ ${T.trocado(c.obras)}.` : ''}${c.tributo ? ` Os países anexados mandam US$ ${T.trocado(c.tributo)} por mês.` : ''}</p>
      ${Object.entries(Regras.ORCAMENTO).map(([k, o]) => { const n = j.orc[k], ef = { ...(o.eco[n] && { eco: o.eco[n] }), ...(o.aprov[n] && { aprov: o.aprov[n] }), ...(k === 'defesa' && n !== 1 && { forca: (n - 1) * 8 }), ...(cen().perigo?.area === k && n !== 1 && { perigo: (1 - n) * 6 }) }; return `<fieldset><legend>${Icone(area[k])}${o.nome}<small>US$ ${T.trocado(o.caixa[n] / 12)} por mês</small></legend><div class="niveis">${o.niveis.map((t, i) => `<button type="button" data-g="nivel:${k}:${i}" aria-pressed="${n === i}">${t}</button>`).join('')}</div>${Object.keys(ef).length ? previa(ef) : `<p class="nota">${o.sobre}${cen().perigo?.area === k ? ` Também segura “${cen().perigo.nome}”.` : ''}</p>`}</fieldset>`; }).join('')}</div>`, { classe: 'cheio lista-orc', rola: y, foco: !y });
  }
  function nivel(k, i) { T.poe(Regras.orcamento(e(), k, +i)); orcamento(); T.painel.querySelector(`[data-g="nivel:${k}:${i}"]`)?.focus({ preventScroll: true }); }

  // ---------- um medidor por dentro ----------
  function medidor(k) {
    const j = e(), agora = j.porque[k] || [], p = k === 'perigo', suas = Object.values(cen().acoes || {}).map(a => `“${a.nome}”`);
    T.mostra(`${titulo(nomeDe(k), 'casa', p ? 'perigo-' + j.cen : k)}<div class="corpo"><p class="grande">${valor(k, j[k])}</p><p class="apoio">${p ? `Cresce todo mês. ${cen().perigo.guerra ? 'Se chegar a 100, caem mísseis em vários países e o mundo entra em guerra. A partida continua.' : 'Se chegar a 100, a partida acaba.'}${suas.length ? ` As ações ${lista(suas)} seguram.` : ''} ${Regras.ORCAMENTO[cen().perigo.area].nome} no orçamento também.` : MED[k][1]}</p>${T.grafico(k, 'Desde a posse')}${agora.length ? `<h3>Neste mês</h3>${motivos(k, agora)}` : ''}${j.mes && (j.ultimo[k] || []).length ? `<h3>No mês passado</h3>${motivos(k, j.ultimo[k])}` : ''}</div>`, { classe: 'cheio' });
  }

  // ---------- o jornal ----------
  const FOTOS = [[/atacaram o seu território/, 'guerra'], [/acordo comercial/, 'p-comercio'], [/começou uma guerra|começou a guerra/i, 'fogocruzado'], [/terminou com um tratado|deixou de tratar/, 'p-paz'], [/começou a disputar/, 'p-reclama'], [/anexad|império/, 'r-imperio'], [/tropas .*(avançaram|empurraram)|linha de frente/i, 'guerra'], [/aplicou sanções|proibiu a entrada/, 'p-sancao'], [/diplomatas|espionagem/, 'espiao'], [/estudantes/, 'celular'], [/descoberta em conjunto/, 'remedio'], [/treinaram juntas/, 'base'], [/dinheiro para a defesa/, 'parlamento'], [/construir um porto/, 'p-comercio'], [/embaixadores|marcaram uma conversa/, 'p-pacto'], [/mediar|sem acordo/, 'p-mediador'], [/prisioneiros/, 'p-paz'], [/quase bateram/, 'navio'], [/onda de calor/, 'quente'], [/safra/, 'gafanhotos'], [/seca /, 'des-seca'], [/oleoduto/, 'oleo'], [/campo de gás/, 'gas'], [/greve/, 'greve'], [/Marte/, 'lua'], [/submarino/, 'nuc-submarino'], [/Hackers pararam/, 'hackers'], [/trocado por outro/, 'nuc-ponte'], [/longo alcance/, 'm-bomba'], [/Inspetores/, 'base'],
    [/venceu os melhores cientistas/, 'ia-ministro'], [/limitar as máquinas/, 'p-alianca'], [/alarme falso/, 'radar'], [/nenhum funcionário/, 'robos'], [/variante|casos caíram/, 'gripe'], [/fórmula de um remédio/, 'pan-vacina'], [/portos fechados/i, 'cerco'], [/multidão de zumbis/, 'zum-portao'], [/ilha livre/, 'zum-ilha'], [/testam uma cura/, 'zum-cura'], [/rádios/, 'p-socorro'], [/nave enorme|mais naves/, 'ali-traidor'], [/derrubaram uma nave/, 'ali-nave'], [/sinal vindo do espaço/, 'ali-mensagem'], [/furacão/, 'des-furacao'], [/vulcão/, 'des-vulcao'], [/resgate|terremoto/, 'des-terremoto']];
  const foto = n => n.c && Cenas.LISTA[n.c] ? n.c : (FOTOS.find(f => f[0].test(n.x)) || [, 'onu'])[1];
  const deles = n => [n.A, n.B].filter((id, i, l) => id && PAIS[id] && l.indexOf(id) === i).map(id => band(PAIS[id])).join('');
  function capaDoJornal(j, virada) {
    const l = j.noticias.slice().sort((a, b) => (b.seu ? 40 + Math.abs(saldoDe(b.feito || [])) : Math.abs(saldoDe(b.feito || []))) - (a.seu ? 40 + Math.abs(saldoDe(a.feito || [])) : Math.abs(saldoDe(a.feito || [])))), [m, ...outras] = l, tam = m ? texto(m.x, m).length : 0;
    return `<header class="gazeta"><h2 tabindex="-1">Gazeta do Mundo</h2><p><span>${data(j.mes)}</span><span>Notícias inventadas pelo jogo</span></p></header>${m ? `<article class="manchete"><h3 class="${tam > 90 ? 'longa' : ''}">${texto(m.x, m)}</h3><div class="foto">${T.cena(foto(m), m.seu ? m : { ...m, M: m.B || m.A })}</div><p class="quem">${m.seu ? '<b>Sobre o seu país</b>' : deles(m)}</p>${efeitos(m.feito || [], m)}</article>` : `<article class="manchete"><h3>Começa um novo governo ${T.com('no', T.meu)}</h3><div class="foto">${T.cena('posse')}</div></article>`}${outras.length ? `<ul class="breves">${outras.map(n => `<li>${n.seu ? band(T.meu) : deles(n)}<div><p>${texto(n.x, n)}</p>${efeitos(n.feito || [], n)}</div></li>`).join('')}</ul>` : ''}`;
  }
  function reais() { return e().cen === 'hoje' ? `<section class="reais"><h3>E no mundo de verdade</h3><p class="nota">Estas aconteceram mesmo. Resumidas pelo jogo em ${NOTICIAS_REAIS.conferidas}. Não mudam a partida.</p><ul>${NOTICIAS_REAIS.itens.map(n => `<li>${n.p.map(id => band(PAIS[id])).join('')}<p>${n.x} <a href="${n.url}" target="_blank" rel="noopener">${n.fonte}</a>, ${n.dia}.</p></li>`).join('')}</ul></section>` : ''; }
  function jornal() { T.mostra(`${capaDoJornal(e())}${reais()}<div class="rodape"><button type="button" class="principal" data-g="casa">Fechar o jornal</button></div>`, { classe: 'cheio jornal' }); }
  function avanca() {
    const antes = e(); if (antes.crise) return crise(); const j = Regras.avanca(antes); T.poe(j); if (j.fim) return T.acoes.fim(); const ks = [...(cen().perigo ? ['perigo'] : []), ...MEDS];
    if (j.guerras.some(g => g.de === 'eles' && g.desde === j.mes) || j.guerras.length > antes.guerras.length) setTimeout(() => Sons.toca('guerra'), 250); else if (j.baixa || j.tensao > 85 || j.perigo > 85) setTimeout(() => Sons.toca('alerta'), 300);
    const arr = (k, v) => k === 'eco' ? Math.round(v * 10) / 10 : Math.round(v);
    T.mostra(`${capaDoJornal(j, 1)}<h3 class="secao">O que mudou no mês</h3><ul class="mudou">${ks.map(k => { const d = k === 'caixa' ? j[k] - antes[k] : arr(k, j[k]) - arr(k, antes[k]), z = Math.abs(d) < (k === 'caixa' ? .003 : .05); return `<li><button type="button" data-g="medidor:${k}">${iconeDe(k)}<span>${nomeDe(k)}</span><b>${T.breve(k, j[k])}</b><small class="${z ? '' : bom(k, d) ? 'bom' : 'ruim'}">${z ? 'igual' : k === 'caixa' ? (d > 0 ? '+' : '−') + T.trocado(d) : sinal(k, d)}</small></button></li>`; }).join('')}</ul><p class="nota">Toque num medidor para ver de onde veio a mudança.</p><div class="rodape"><button type="button" class="principal" data-g="casa">Continuar</button></div>`, { classe: 'cheio jornal vira' });
  }

  // ---------- metas e previsão da votação ----------
  function objetivos() {
    const j = e(); if (!Regras.podeTrocar(j)) return metas(); const quanto = k => { const p = Math.round(progresso(j, k) * 100); return `<span class="andamento"><i><u style="width:${p}%"></u></i>${p >= 100 ? 'Cumprido até aqui' : p + '%'}</span>`; };
    T.mostra(`${titulo('Mudar o objetivo', 'metas', 'metas')}<div class="corpo"><p class="apoio">Você está seguindo “${Regras.OBJETIVOS[j.obj].nome}”. ${Regras.restam(j) > 1 ? 'Você pode mudar 2 vezes' : 'Você ainda pode mudar 1 vez'}, até ${data(j.ate - Regras.TROCA - 1).toLowerCase()}. A barra mostra como você já está em cada um.</p>${T.acoes.listaObjetivos(j.cen, 'trocaobjetivo', j.obj, quanto)}</div>`, { classe: 'cheio' });
  }
  function trocaObjetivo(k, ja) {
    const j = e(), O = Regras.OBJETIVOS[k]; if (!O || k === j.obj) return; if (!Regras.podeTrocar(j)) return metas();
    if (ja !== 'sim') return T.abre(`<div class="topo-caixa">${Icone('metas')}<div><h2 tabindex="-1">Mudar o objetivo?</h2><p>${O.nome}</p></div></div><p class="historia">${O.sobre}</p><p class="nota">${Regras.restam(j) > 1 ? 'Depois desta, sobra 1 mudança neste mandato.' : 'Esta é a última mudança deste mandato.'}</p><button type="button" class="principal" data-g="trocaobjetivo:${k}:sim">Mudar</button><button type="button" class="segunda" data-g="fecha">Voltar</button>`, 'proposta');
    T.fecha(); const n = Regras.trocaObjetivo(j, k); if (n !== j) { T.poe(n); Sons.toca('bom'); T.avisa(`Novo objetivo: ${Regras.OBJETIVOS[k].nome}.`); } metas(); }
  function metas() {
    const j = e(), O = Regras.OBJETIVOS[j.obj], o = O.ve(j), partes = Regras.partesVoto(j), pct = Math.max(8, Math.min(92, 50 + partes.reduce((t, p) => t + p[1], 0))), falta = j.ate - j.mes, quem = { eleicao: 'Quem decide é o povo, nas urnas.', parlamento: 'Quem decide é o parlamento, de olho nas pesquisas.', partido: 'Quem decide é o congresso do partido.' }[Regras.sistema(j.pais)];
    T.mostra(`${titulo('Metas', 'casa', 'metas')}<div class="corpo"><section class="objetivo"><h3>${O.nome}${o.feito ? '<em>Cumprido até aqui</em>' : ''}</h3><p class="apoio">${O.sobre}</p>${o.itens.map(([n, v, m, u, menor]) => { const max = menor ? 100 : Math.max(m * 1.25, v, 1), f = x => T.num(x, u ? 1 : 0) + u; return `<div class="meta ${(menor ? v < m : v >= m) ? 'ok' : ''}"><p><span>${n}</span><b>${f(v)}</b></p><i><u style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></u><s style="left:${Math.min(100, m / max * 100)}%"></s></i><small>${menor ? 'Precisa ficar abaixo de' : 'Meta:'} ${f(m)}</small></div>`; }).join('')}${o.aviso ? `<p class="aviso">${o.aviso}</p>` : ''}<p class="nota">${Regime.eleito(j) ? 'Cumprir o objetivo vale 5 pontos na votação.' : 'Cumprir o objetivo até o fim destes quatro anos deixa mais firme quem sustenta o seu governo.'}</p>${Regras.podeTrocar(j) ? `<button type="button" class="segunda" data-g="mudaobjetivo">${Icone('metas')}Mudar o objetivo</button><p class="nota">${Regras.restam(j) > 1 ? 'Você pode mudar 2 vezes neste mandato.' : 'Você ainda pode mudar 1 vez neste mandato.'}</p>` : j.fim ? '' : `<p class="nota">${Regras.restam(j) < 1 ? 'Você já mudou o objetivo 2 vezes neste mandato.' : 'No último ano dos quatro, o objetivo não muda mais.'}</p>`}</section>
      ${Regime.eleito(j) ? `<section><h3>Se a votação fosse hoje</h3><p class="grande ${pct >= 50 ? 'bom' : 'ruim'}">${T.num(pct)}%</p><div class="urna"><u style="width:${pct}%"></u><s></s></div><p class="apoio">Você precisa de 50%. A votação é em ${data(j.ate).toLowerCase()}, daqui a ${T.vezes(falta, 'mês', 'meses')}. ${quem}</p><ul class="motivos">${partes.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([n, v]) => `<li><span>${n}</span><b class="${v > 0 ? 'bom' : 'ruim'}">${sinal('aprov', v)}</b></li>`).join('')}</ul></section>` : `${Caminho.sustento(j)}${Regime.conquista(j) ? `<section><h3>Conquistar o mundo</h3>${Caminho.mundo(j)}</section>` : ''}<button type="button" class="segunda" data-g="poder">${Icone(Regime.tipo(j).icone)}Jeito de governar</button>`}</div>`, { classe: 'cheio' });
  }

  em('casa', casa); em('crise', crise); em('decide', decide); em('acoes', acoes); em('age', age); em('orcamento', orcamento); em('nivel', nivel); em('medidor', medidor); em('jornal', jornal); em('avanca', avanca); em('metas', metas); em('mudaobjetivo', objetivos); em('trocaobjetivo', trocaObjetivo);
  return { botoes, pessoa, progresso, reage, foto, lista };
})();
