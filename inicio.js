// A abertura, a escolha do país, do mundo e do seu personagem, o menu, a busca, as ajudas e o começo de tudo.
{
  const T = Tela, { $, PAIS, TUDO, JOGAVEIS, band, em, esc, dados } = T, plano = { pais: null, cen: 'hoje', nivel: 'facil', obj: 'eco' }; let outra = null, naCapa = false;
  const REGRA = { eco: 'eco', voz: 'mundo', paz: 'defesa', perigo: 'escudo' };
  T.acoes.objetivos = cen => Object.entries(Regras.OBJETIVOS).filter(([k]) => k !== 'perigo' || CENARIOS[cen].perigo).map(([k, o]) => [k, { ...o, ic: k === 'perigo' ? 'perigo-' + cen : REGRA[k] }]);

  // ---------- abertura ----------
  const resumo = j => `${T.curto(PAIS[j.pais])}, ${j.fim ? 'partida encerrada' : T.data(j.mes).toLowerCase()}`;
  function capa() {
    naCapa = true; T.fecha(); T.mostra(''); T.larga(); Mapa.pinos([]); const j = dados.jogo;
    T.noPalco(`<div class="capa"><canvas id="globo" aria-hidden="true"></canvas><div class="abertura"><h1 tabindex="-1">Chefe de Estado</h1><p>Escolha um país de verdade e governe por quatro anos num mundo que responde a cada decisão sua.</p>
      ${outra ? `<button type="button" class="principal continua" data-g="buscaoutra"><span class="retrato">${Rostos.meuSvg(1, Rostos.limpa(outra.eu))}</span><span>Continuar de onde parou<small>${resumo(outra.jogo)}, guardada na sua conta</small></span></button>` : ''}
      ${j ? `<button type="button" class="${outra ? 'segunda' : 'principal'} continua" data-g="continua"><span class="retrato">${Rostos.meuSvg(1)}</span><span>${outra ? 'Continuar a deste aparelho' : j.fim ? 'Ver o final' : 'Continuar'}<small>${resumo(j)}</small></span></button>` : ''}
      <button type="button" class="${j || outra ? 'segunda' : 'principal'}" data-g="nova">Nova partida</button><p class="elos"><button type="button" class="elo" data-g="ajuda">Como se joga</button><button type="button" class="elo" data-g="creditos">Créditos</button><button type="button" class="elo" data-g="som">${Sons.mudo ? 'Ligar o som' : 'Desligar o som'}</button><claude-share hidden><button type="button" class="elo">Compartilhar</button></claude-share></p></div></div>`, 'mar');
    Globo.liga($('#globo'), JOGAVEIS);
  }
  const saiCapa = () => { naCapa = false; Globo.para(); };
  function continua() { saiCapa(); T.noPalco(''); T.retoma(); if (!T.jogo) return capa(); if (T.jogo.fim) return T.acoes.fim(); T.acoes.casa(); Mapa.vai(T.meu.id, { ms: 0, perto: .8 }); }
  function buscaOutra() { Object.assign(dados, outra); Rostos.meu = Rostos.limpa(outra.eu); outra = null; T.grava(); continua(); }
  function achou(d) { const x = T.limpa(d.dados); if (!x.jogo || d.quando <= (dados.quando || 0) + 2000) return; outra = x; if (naCapa) capa(); else T.avisa('Há uma partida mais nova na sua conta. Ela aparece na abertura.'); }

  // ---------- 1: o país ----------
  const FACEIS = ['CHN', 'IND', 'ARG', 'BRA', 'GBR'], DUROS = ['RUS', 'JPN', 'PRT']; // medido com 240 partidas simuladas por país
  const cabeca = (n, t, x, volta) => `<header>${volta ? `<button type="button" class="volta" data-g="${volta}" data-som="fecha">${Icone('volta')}Voltar</button>` : ''}<ol class="trilha" aria-label="Passo ${n} de 4">${[1, 2, 3, 4].map(i => `<li class="${i <= n ? 'foi' : ''}"></li>`).join('')}</ol><h1 tabindex="-1">${t}</h1>${x ? `<p>${x}</p>` : ''}</header>`;
  function nova(ja) {
    if (dados.jogo && !dados.jogo.fim && ja !== 'sim') return T.abre(`<div class="topo-caixa">${Icone('calendario')}<div><h2 tabindex="-1">Começar outra partida?</h2><p>${resumo(dados.jogo)}</p></div></div><p class="historia">A partida atual só é apagada quando você tomar posse na nova.</p><div class="rodape"><button type="button" class="principal" data-g="nova:sim">Escolher um país</button><button type="button" class="segunda" data-g="fecha">Deixar como está</button></div>`, 'proposta');
    saiCapa(); T.fecha(); T.noPalco(''); T.larga(); paises(true);
  }
  function paises(voa) {
    Mapa.seleciona(null); Mapa.pinos(JOGAVEIS); T.mostra(`<div class="passo-pais">${cabeca(1, 'Qual país você vai governar?', 'Toque numa bandeira, aqui ou no mapa.', 'capa')}<div class="bandeiras">${JOGAVEIS.map(i => `<button type="button" data-g="pais:${i}">${band(PAIS[i])}<span>${T.curto(PAIS[i])}</span></button>`).join('')}</div></div>`, { classe: 'escolha-pais' });
    T.painel.dataset.pais = ''; if (voa) Mapa.vista(T.largo() ? -28 : -46, T.largo() ? 14 : -4, 0);
  }
  T.acoes.fichaInicio = id => {
    const p = TUDO[id]; if (!PAIS[id]) { T.mostra(`${T.titulo(p.nome, 'paises')}<div class="corpo"><p class="historia">${p.dono ? `Território ${T.com('do', PAIS[p.dono])}.` : 'Território em disputa.'}</p></div>`, { classe: 'cheio ficha' }); return; }
    const joga = JOGAVEIS.includes(id), n = ['energia', 'comida', 'indústria', 'tecnologia'], sobra = n.filter((_, i) => p.res[i] >= 15), falta = n.filter((_, i) => p.res[i] <= -15), nivel = FACEIS.includes(id) ? ['bom', 'Mais tranquilo para começar'] : DUROS.includes(id) ? ['ruim', 'Mais difícil que os outros'] : null; Mapa.seleciona(id); if (joga) Mapa.vai(id); else Mapa.mostra(id);
    T.mostra(`<div class="titulo">${band(p)}<h2 tabindex="-1">${p.nome}</h2><button type="button" class="fecha" data-g="paises" data-som="fecha" aria-label="Voltar aos países">${Icone('fecha')}</button></div><div class="corpo">${joga ? `${nivel ? `<ul class="chips"><li class="${nivel[0]}">${Icone(nivel[0] === 'bom' ? 'estrela' : 'rival')}<span>${nivel[1]}</span></li></ul>` : ''}<ul class="combina">${sobra.length ? `<li>Tem de sobra: ${Governo.lista(sobra)}.</li>` : ''}${falta.length ? `<li>Falta: ${Governo.lista(falta)}.</li>` : ''}<li>${{ eleicao: 'No fim do mandato, o povo vota.', parlamento: 'No fim do mandato, o parlamento vota.', partido: 'No fim do mandato, o congresso do partido vota.' }[Regras.sistema(id)]}</li></ul>` : `<p class="aviso neutro">Nesta versão, quem governa ${T.O(p)} é o computador.</p>`}${Exterior.numeros(p)}</div>${joga ? `<div class="rodape"><button type="button" class="principal" data-g="governa:${id}">Governar ${T.O(p)}</button></div>` : ''}`, { classe: 'meia ficha com-rodape' });
  };

  // ---------- 2: o mundo ----------
  const CARTAO = { hoje: 'onu', ia: 'ia-ministro', pandemia: 'pan-vacina', zumbi: 'zum-portao', alien: 'ali-troca', desastres: 'des-vulcao' };
  function cenarios() { T.meu = PAIS[plano.pais]; T.noPalco(`<div class="passo">${cabeca(2, 'Em que mundo?', 'O mapa e os países são os mesmos. Os problemas, não.', 'governa:volta')}<div class="mundos">${Object.entries(CENARIOS).map(([k, c]) => `<button type="button" data-g="cenario:${k}" style="--cor:${c.cor}"><span class="foto">${T.cena(CARTAO[k], { A: plano.pais === 'FRA' ? 'BRA' : 'FRA', B: plano.pais === 'JPN' ? 'IND' : 'JPN' })}</span><b>${c.nome}</b><small>${c.sobre}</small></button>`).join('')}</div></div>`, 'claro'); }
  function governa(id) { if (id === 'volta') { T.noPalco(''); return T.acoes.fichaInicio(plano.pais); } plano.pais = id; cenarios(); }
  function cenario(k) { plano.cen = k; plano.obj = CENARIOS[k].perigo ? 'perigo' : plano.obj === 'perigo' ? 'eco' : plano.obj; desafio(); }

  // ---------- 3: o desafio ----------
  function desafio() {
    const y = $('#palco').scrollTop, ja = !!$('.desafio'), caras = { facil: 2, medio: 1, dificil: -1, impossivel: -2 };
    T.noPalco(`<div class="passo desafio">${cabeca(3, 'Qual é o desafio?', '', 'cenarios')}<h2>Dificuldade</h2><div class="dificuldades" role="group" aria-label="Dificuldade">${Object.entries(Regras.NIVEIS).map(([k, n]) => `<button type="button" data-g="dificuldade:${k}" aria-pressed="${plano.nivel === k}"><span class="retrato">${Rostos.meuSvg(caras[k])}</span><b>${n.nome}</b><small>${n.sobre}</small></button>`).join('')}</div><h2>Objetivo do mandato</h2><div class="objetivos" role="group" aria-label="Objetivo">${T.acoes.objetivos(plano.cen).map(([k, o]) => `<button type="button" data-g="objetivo:${k}" aria-pressed="${plano.obj === k}">${Icone(o.ic)}<span><b>${o.nome}</b><small>${o.sobre}</small></span></button>`).join('')}</div><p class="nota">O objetivo cumprido vale votos no fim. Não cumprir não acaba com a partida.</p><div class="rodape"><button type="button" class="principal" data-g="personagem">Continuar</button></div></div>`, 'claro'); if (ja) $('#palco').scrollTop = y;
  }

  // ---------- 4: você ----------
  let aba = 'cabelo', noJogo = false; const ABAS = [['cabelo', 'Cabelo'], ['cor', 'Cor do cabelo'], ['pele', 'Pele'], ['rosto', 'Rosto'], ['oculos', 'Óculos'], ['barba', 'Barba'], ['roupa', 'Roupa']];
  const opcoes = () => Rostos.OPCOES[aba].map((o, i) => { const v = ['cabelo', 'rosto', 'oculos', 'barba'].includes(aba) ? o : i, m = Rostos.meu; return `<button type="button" data-g="veste:${aba}:${v}" aria-pressed="${m[aba] === v}" aria-label="${ABAS.find(a => a[0] === aba)[1]}, opção ${i + 1}">${Rostos.meuSvg(1, { ...m, [aba]: v })}</button>`; }).join('') + (aba === 'rosto' ? `<button type="button" data-g="veste:cilios:${Rostos.meu.cilios ? 0 : 1}" aria-pressed="${!!Rostos.meu.cilios}" aria-label="Cílios">${Rostos.meuSvg(1, { ...Rostos.meu, cilios: Rostos.meu.cilios ? 0 : 1 })}</button>` : '');
  function personagem() {
    const nome = $('#nome') ? $('#nome').value : noJogo && T.jogo ? T.jogo.nome : dados.nome || '', ja = !!$('.voce');
    if (!ja) T.noPalco(`<div class="passo voce">${noJogo ? '<header><h1 tabindex="-1">Sua aparência</h1></header>' : cabeca(4, 'Quem é você?', '', 'desafio')}<div class="espelho"><div class="grande-retrato" id="v-retrato"></div><button type="button" class="segunda" data-g="sorteia">${Icone('dado')}Sortear</button><label for="nome">Seu nome, se quiser</label><input id="nome" type="text" maxlength="22" autocomplete="off" placeholder="Como o jornal vai chamar você?" value="${esc(nome)}"></div><div class="armario"><div class="filtros" id="v-abas" role="group" aria-label="O que mudar"></div><div class="opcoes" id="v-opcoes"></div></div><div class="rodape"><button type="button" class="principal" data-g="${noJogo ? 'saiespelho' : 'posse'}" ${noJogo ? '' : 'data-som="nenhum"'}>${noJogo ? 'Pronto' : 'Tomar posse'}</button></div></div>`, 'claro');
    $('#v-retrato').innerHTML = Rostos.meuSvg(1); $('#v-abas').innerHTML = ABAS.map(([k, t]) => `<button type="button" data-g="aba:${k}" aria-pressed="${aba === k}">${t}</button>`).join(''); $('#v-opcoes').innerHTML = opcoes();
  }
  const foca = g => $(`[data-g="${g}"]`)?.focus({ preventScroll: true });
  function veste(k, v) { Rostos.meu = { ...Rostos.meu, [k]: ['pele', 'cor', 'roupa', 'cilios'].includes(k) ? +v : v }; dados.eu = Rostos.meu; personagem(); foca(`veste:${k}:${v}`); }
  const nomeDigitado = () => ($('#nome')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 22);
  function posse() {
    dados.nome = nomeDigitado(); dados.eu = Rostos.meu; const p = PAIS[plano.pais], c = CENARIOS[plano.cen]; T.poe(Regras.nova(p.id, Math.floor(Math.random() * 2 ** 31), { cen: plano.cen, obj: plano.obj, nivel: plano.nivel, nome: dados.nome }), { nova: 1 }); Mapa.governa(p.id); Mapa.pinos([]); Mapa.seleciona(null); T.mostra('');
    T.noPalco(`<div class="final posse"><div class="quadro">${T.cena('posse')}</div><div class="corpo"><h1 tabindex="-1">Você governa ${T.O(p)}</h1><p class="historia">${c.perigo ? `${c.sobre} Não deixe “${c.perigo.nome}” chegar a 100.` : 'O mundo é o de hoje, com os países de verdade e governantes inventados.'} Seu mandato vai até ${T.data(47).toLowerCase()}.</p><h2>De olho nestes sinais</h2><ul class="sinais">${T.MEDS.map(k => `<li>${Icone(k)}<span><b>${T.MED[k][0]}</b><small>${{ caixa: 'O dinheiro do governo.', eco: 'Quanto o país cresce por ano.', aprov: 'O apoio do povo. Vira voto no fim.', forca: 'O poder militar.', prest: 'Quanto os outros ouvem você.', tensao: 'Em 100, começa a guerra mundial.' }[k]}</small></span></li>`).join('')}</ul><div class="rodape"><button type="button" class="principal" data-g="comeca">Começar a governar</button></div></div></div>`, 'noite'); Sons.toca('posse'); Festa();
  }

  // ---------- menu, ajudas e busca ----------
  function menu() {
    const cheia = document.fullscreenEnabled; T.abre(`<h2 tabindex="-1">Menu</h2><nav class="menu"><button type="button" data-g="som">${Icone(Sons.mudo ? 'mudo' : 'som')}${Sons.mudo ? 'Ligar o som' : 'Desligar o som'}</button><button type="button" data-g="dicas">${Icone('balao')}${dados.semDicas ? 'Ligar as dicas da conselheira' : 'Desligar as dicas da conselheira'}</button><button type="button" data-g="historia">${Icone('livro')}História do governo</button><button type="button" data-g="espelho">${Icone('pessoa')}Mudar a sua aparência</button><button type="button" data-g="ajuda">${Icone('duvida')}Como se joga</button>${cheia ? `<button type="button" data-g="cheia">${Icone('cheia')}${document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'}</button>` : ''}<button type="button" data-g="creditos">${Icone('info')}Fontes e créditos</button><button type="button" data-g="capa">${Icone('volta')}Ir para a abertura</button><claude-share hidden><button type="button">${Icone('envia')}Compartilhar o jogo</button></claude-share></nav><p class="nota">A partida fica guardada sozinha a cada decisão.</p>`, 'menu-caixa');
  }
  const ajuda = () => T.abre(`<h2 tabindex="-1">Como se joga</h2><ol class="ajuda">${[['calendario', 'Cada rodada é um mês', 'Seu mandato tem 48. Quando terminar o que quer fazer, avance para o mês seguinte.'], ['rival', 'Decida', 'Quase todo mês chega uma crise ou uma proposta. As setinhas mostram o que cada escolha mexe. O dinheiro é exato; o resto, só a direção.'], ['acoes', 'Use as 3 ações', 'Obras, discursos, acordos, visitas, votações na ONU. Repetir sempre a mesma enfraquece o efeito.'], ['orcamento', 'Cuide do dinheiro', 'O orçamento muda quando você quiser. Dívida grande demais derruba o governo.'], ['mundo', 'Converse com o mundo', 'Toque num país para propor acordos. Antes de propor, você vê a chance e os motivos. Um rival pode atrapalhar, e uma guerra pode acabar com tudo.'], ['voto', 'Vença a votação', 'No fim, o povo, o parlamento ou o partido decide se você continua. Aprovação alta e objetivo cumprido valem votos.']].map(([i, t, x]) => `<li>${Icone(i)}<div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ol><div class="rodape"><button type="button" class="principal" data-g="fecha">Entendi</button></div>`, 'ajuda-caixa');
  const creditos = () => T.abre($('#creditos').innerHTML, 'creditos');
  const liso = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), LISTA = [...PAISES, ...TERRITORIOS].map(p => ({ p, a: liso(p.nome + ' ' + (p.curto || '')), b: liso(p.cap || '') })).sort((x, y) => x.p.nome.localeCompare(y.p.nome, 'pt-BR'));
  function procura() {
    const q = liso($('#q').value.trim()), pontos = l => l.a.startsWith(q) ? 0 : l.a.includes(' ' + q) ? 1 : l.a.includes(q) ? 2 : l.b.includes(q) ? 3 : 9, r = LISTA.map(l => [q ? pontos(l) : 0, l.p]).filter(l => l[0] < 9).sort((a, b) => a[0] - b[0]);
    $('#achados').innerHTML = r.length ? r.map(([, p]) => `<li><button type="button" data-g="pais:${p.id}">${band(p)}<span>${p.nome}<small>${p.cap || (p.dono ? 'Território ' + T.com('do', PAIS[p.dono]) : 'Território em disputa')}</small></span></button></li>`).join('') : '<li><p>Nenhum país com esse nome. Os muito pequenos, como Singapura e Malta, ainda não entraram.</p></li>';
  }
  function busca() { T.abre('<h2>Procurar país</h2><input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Nome do país ou da capital" aria-label="Nome do país ou da capital"><ul id="achados"></ul>', 'busca'); procura(); $('#q').oninput = procura; $('#q').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('#achados button')?.click(); } }; $('#q').focus(); }

  em('capa', capa); em('continua', continua); em('buscaoutra', buscaOutra); em('nova', nova); em('paises', () => paises()); em('governa', governa); em('cenarios', cenarios); em('cenario', cenario); em('desafio', desafio); em('dificuldade', k => { plano.nivel = k; desafio(); foca('dificuldade:' + k); }); em('objetivo', k => { plano.obj = k; desafio(); foca('objetivo:' + k); });
  em('personagem', () => { noJogo = false; personagem(); }); em('espelho', () => { noJogo = true; T.fecha(); personagem(); }); em('aba', k => { aba = k; personagem(); foca('aba:' + k); }); em('veste', veste); em('sorteia', () => { Rostos.meu = Rostos.sorteio(); dados.eu = Rostos.meu; personagem(); });
  em('saiespelho', () => { const j = T.jogo; j.nome = nomeDigitado(); dados.nome = j.nome; T.poe(j, { nova: 1 }); T.noPalco(''); if (j.fim) T.acoes.fim(); else T.acoes.casa(); });
  em('denovo', () => { const j = T.jogo; Object.assign(plano, { pais: j.pais, cen: j.cen, nivel: j.nivel, obj: j.obj }); T.larga(); Mapa.pinos(JOGAVEIS); desafio(); });
  em('posse', posse); em('comeca', () => { T.noPalco(''); T.acoes.casa(); Mapa.vai(T.meu.id, { perto: .8, ms: 0 }); }); em('menu', menu); em('ajuda', ajuda); em('creditos', creditos); em('busca', busca);
  em('som', () => { const m = Sons.troca(); if (naCapa) $('.elos [data-g=som]').textContent = m ? 'Ligar o som' : 'Desligar o som'; else menu(); }); em('dicas', () => { dados.semDicas = dados.semDicas ? 0 : 1; T.grava(); if (T.painel.classList.contains('casa')) T.acoes.casa(); menu(); });
  em('cheia', () => { T.fecha(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); });

  Mapa.aoTocar = id => { if (!$('#palco').hidden) return; if (id) { Sons.toca('clique'); T.acoes.pais(id); } else if (T.painel.classList.contains('ficha')) { if (T.jogo) T.acoes.casa(); else paises(); } };
  $('#mais').onclick = () => Mapa.aproxima(1.7); $('#menos').onclick = () => Mapa.aproxima(1 / 1.7);
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#caixa').open && T.jogo && $('#palco').hidden && !T.painel.classList.contains('casa')) T.acoes.casa(); });
  capa(); Nuvem.liga(achou);
}
