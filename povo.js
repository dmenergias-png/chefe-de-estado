// As telas das obras para o povo e da corrupção. As regras ficam em obras.js e corrupcao.js.
const Povo = (() => {
  const T = Tela, { previa, efeitos, titulo, em, data, vezes } = T, O = Obras, C = Corrupcao, e = () => T.jogo, por100 = c => Math.round(c * 100);
  const resumo = j => { const b = j.obras; return b.ped && !O.fazendo(j, b.ped.o) ? `Pedido: ${O.TIPOS[b.ped.o].nome.toLowerCase()}` : b.a.length ? `${b.a.length} em construção` : b.total ? vezes(b.total, 'pronta', 'prontas') : 'Nenhuma ainda'; };
  const livres = j => j.acoes ? `Você ainda pode fazer ${['', 'uma', 'duas', 'três', 'quatro'][j.acoes]} neste mês.` : 'As ações deste mês já foram.';
  let pego = null;

  // ---------- as obras ----------
  function tarefa(j) {
    const p = j.obras.ped; if (!p) return ''; const t = O.TIPOS[p.o], f = O.fazendo(j, p.o), d = p.ate - j.mes;
    return `<section class="tarefa">${Icone(p.o)}<div><small>Pedido do povo</small><b>${t.nome}</b><p>Entregar até ${data(p.ate).toLowerCase()}. ${f ? (f.falta <= d ? 'A obra está no prazo.' : 'A obra vai atrasar.') : d < t.meses ? 'Não dá mais tempo de terminar no prazo.' : `Comece em até ${vezes(d - t.meses + 1, 'mês', 'meses')}.`}</p></div></section>`;
  }
  function obras() {
    const j = e(), y = T.painel.classList.contains('lista-obras') ? T.painel.scrollTop : 0, b = j.obras, ef = O.efeito(j); T.fecha();
    T.mostra(`${titulo('Obras para o povo', 'casa', 'ponte')}<div class="corpo"><p class="apoio">Cada obra leva alguns meses e é paga aos poucos. Depois de pronta, ajuda para sempre. Dá para tocar 3 ao mesmo tempo.</p><p class="apoio livres"><span class="pips">${Caminho.pips(j)}</span>${livres(j)}</p>${tarefa(j)}
      ${b.a.length ? `<h3>Em construção</h3>${b.a.map(x => { const t = O.TIPOS[x.o]; return `<div class="meta ok canteiro">${Icone(x.o)}<div><p><span>${t.nome}</span><b>${x.falta === 1 ? 'falta 1 mês' : `faltam ${x.falta} meses`}</b></p><i><u style="width:${Math.max(4, (1 - x.falta / t.meses) * 100)}%"></u></i></div></div>`; }).join('')}<p class="nota">Estas obras custam US$ ${T.trocado(O.custo(j))} por mês até ficarem prontas.</p>` : ''}
      ${[...new Set(Object.values(O.TIPOS).map(t => t.grupo))].map(g => `<h3>${g}</h3><div class="acoes">${Object.entries(O.TIPOS).filter(([, t]) => t.grupo === g).map(([o, t]) => { const no = O.cabe(j, o), n = O.tem(j, o), anda = O.fazendo(j, o); return `<button type="button" data-g="fazobra:${o}" data-som="nenhum" class="${anda ? 'feita' : ''}" ${O.pode(j, o) ? 'disabled' : ''}>${Icone(o)}<span><b>${t.nome}${n ? `<em>${n} ${n === 1 ? 'pronta' : 'prontas'}</em>` : ''}</b>${no ? `<small>${no}</small>` : `<small>${t.sobre}</small><small>${t.meses} meses, US$ ${T.trocado(O.porMes(o))} por mês. Quando ficar pronta:</small>${previa(O.inaugura(j, o))}${n ? '<small class="fraca">Ajuda menos que a primeira.</small>' : ''}`}</span></button>`; }).join('')}</div>`).join('')}
      ${b.total ? `<h3>O que as obras prontas já rendem</h3><p class="apoio">${[ef.eco >= .05 ? `A economia cresce ${T.num(ef.eco, 1)}% a mais por ano` : '', ef.aprov >= .5 ? `a aprovação se firma ${T.num(ef.aprov, 1)} pontos mais alta` : ''].filter(Boolean).join(', e ').replace(/^a/, 'A') || 'Ainda é pouco, mas o povo já usa'}.</p>` : ''}</div>`, { classe: 'cheio lista-obras', rola: y, foco: !y });
  }
  function fazobra(o) { const r = O.faz(e(), o); if (r.e === e()) return obras(); T.poe(r.e); Sons.toca('moeda'); if (r.e.fim) return T.acoes.casa(); obras(); T.avisa(`Obra começada: ${O.TIPOS[o].nome.toLowerCase()}.`); }

  // ---------- as tarefas ----------
  const resumoT = j => { const l = Tarefas.lista(j); return l.length ? (l[0].falta < 4 ? 'Prazo acabando' : `${l.length} em aberto`) : j.obras.ped ? '1 pedido' : Tarefas.vagas(j) ? 'Tudo em dia' : 'Do 3º mandato'; };
  const valorT = (t, v) => t.un === 'caixa' ? T.dinheiro(v) : t.un ? T.num(v, 1) + t.un : T.num(t.menor ? Math.ceil(v) : Math.floor(v + .0001));
  function tarefas() {
    const j = e(), l = Tarefas.lista(j), n = Tarefas.vagas(j), k = Tarefas.grau(j), b = j.tar; T.fecha();
    T.mostra(`${titulo('Tarefas', 'casa', 'tarefas')}<div class="corpo">${n ? `<div class="cofres"><div>${Icone('tarefas')}<small>Ao mesmo tempo</small><b>Até ${n}</b></div><div>${Icone('eco')}<small>Dificuldade</small><b>Grau ${k}</b></div><div>${Icone('certo2')}<small>No mandato</small><b>${b.ok} de ${b.ok + b.nao}</b></div></div><p class="nota">A cada mandato, cabe mais uma tarefa. A cada 2 anos, elas ficam mais difíceis. O próximo grau chega em ${data(Tarefas.proximo(j)).toLowerCase()}.</p>` : `<p class="apoio">As tarefas do governo começam no 3º mandato, com duas ao mesmo tempo. Cada mandato traz mais uma, e a cada 2 anos elas ficam mais difíceis.</p>`}
      ${tarefa(j)}${l.map(t => `<section class="missao">${Icone(t.icone)}<div class="meta ${t.feito ? 'ok' : ''}"><h3>${t.nome}</h3><small>${t.sobre}</small><p><span>${t.feito ? 'Pronta! Conta no fim do mês.' : `${t.menor ? 'Baixar para' : 'Meta:'} ${valorT(t, t.meta)}`}</span><b>${valorT(t, t.v)}</b></p><i><u style="width:${Math.max(3, t.parte * 100)}%"></u></i><div class="pe"><small class="${t.falta < 4 && !t.feito ? 'ruim' : ''}">${t.falta === 1 ? 'Último mês' : `Faltam ${t.falta} meses`}</small><button type="button" class="elo" data-g="${t.tela}">Ir fazer</button></div></div></section>`).join('')}
      ${n && !l.length ? '<p class="aviso neutro">Nenhuma tarefa em aberto. A próxima chega logo.</p>' : ''}${n ? `<h3>Cumprir uma tarefa</h3>${previa(Tarefas.premio(j))}<h3>Perder o prazo</h3>${previa(Tarefas.multa(j))}${Regime.eleito(j) ? '<p class="nota">As tarefas também contam na votação.</p>' : ''}` : ''}</div>`, { classe: 'cheio lista-tarefas' });
  }
  em('tarefas', tarefas);

  // ---------- a corrupção ----------
  const rastros = v => v < .3 ? 'Quase nenhum' : v < .9 ? 'Alguns' : v < 1.8 ? 'Muitos' : 'Por toda parte';
  let feitos = {}, doMes = -1;
  function mesa() {
    const j = e(), y = T.painel.classList.contains('lista-mesa') ? T.painel.scrollTop : 0, l = C.lista(j), c = j.corr; if (doMes !== j.mes) { feitos = {}; doMes = j.mes; } T.fecha();
    T.mostra(`<div class="quadro baixo">${T.cena('c-mala')}<button type="button" class="fecha" data-g="acoes" data-som="fecha" aria-label="Voltar">${Icone('fecha')}</button></div><div class="corpo"><h2 tabindex="-1">Por baixo da mesa</h2><p class="apoio">Dinheiro fácil, com um risco em cada passo. Se descobrirem, vem escândalo${Regime.eleito(j) ? ', e podem tirar você do cargo' : ', e quem sustenta o seu governo se afasta'}.</p>
      <div class="cofres"><div>${Icone('mala')}<small>Cofre secreto</small><b>${T.dinheiro(c.cofre)}</b></div><div>${Icone('lupinha')}<small>Rastros</small><b>${rastros(c.rastro)}</b></div>${c.esc ? `<div>${Icone('jornal')}<small>Escândalos</small><b>${c.esc}</b></div>` : ''}</div><p class="nota">Cada passo deixa rastros e aumenta o risco dos próximos. Com o tempo, eles somem.</p>
      <p class="apoio livres"><span class="pips">${Caminho.pips(j)}</span>${livres(j)}</p>
      ${[...new Set(l.map(x => x.grupo))].map(g => `<h3>${g}</h3><div class="acoes">${l.filter(x => x.grupo === g).map(x => `<button type="button" data-g="suborna:${x.id}" data-som="carimbo" class="${x.feita ? 'feita' : ''}" ${x.pode ? '' : 'disabled'}>${Icone(x.icone)}<span><b>${x.nome}</b>${x.feita ? `<small>Feito neste mês</small>${feitos[x.id] ? efeitos(feitos[x.id]) : ''}` : `<small>${x.sobre}</small>${previa(x.ef)}${x.falta ? '<small class="fraca">Falta dinheiro no cofre secreto.</small>' : `<small class="risco ${x.chance >= .2 ? 'alto' : ''}">${x.chance ? `${por100(x.chance)}% de chance de descobrirem` : 'Sem risco'}</small>`}`}</span></button>`).join('')}</div>`).join('')}</div>`, { classe: 'cheio lista-mesa', rola: y, foco: !y });
  }
  function suborna(id) {
    const r = C.faz(e(), id); if (r.pego === undefined) return mesa(); feitos[id] = r.feito; T.poe(r.e); if (r.e.fim) return T.acoes.casa(); if (!r.pego) { Sons.toca('moeda'); mesa(); T.avisa('Ninguém viu nada. Desta vez.'); return; }
    Sons.toca('ruim'); T.acoes.casa(); T.abre(`<div class="quadro">${T.cena('c-escandalo')}<b class="carimbo">Descoberto</b></div><div class="corpo"><h2 tabindex="-1">Alguém contou</h2><p class="historia">Um recibo, uma foto e um motorista com boa memória. Amanhã, isso estará em todos os jornais.</p>${efeitos(r.feito)}<div class="rodape"><button type="button" class="principal" data-g="crise">Enfrentar o escândalo</button></div></div>`, 'resultado');
  }
  em('obras', obras); em('fazobra', fazobra); em('mesa', mesa); em('suborna', suborna);
  return { resumo, tarefa, resumoT };
})();
