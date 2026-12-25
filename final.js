// A votação no fim do mandato, os finais, o mandato seguinte, a história do governo e a imagem para compartilhar.
const Final = (() => {
  const T = Tela, { data, valor, sinal, band, PAIS, em, num, MEDS, texto } = T, e = () => T.jogo, espera = ms => new Promise(ok => setTimeout(ok, ms));

  // ---------- a votação ----------
  // os lugares de um plenário em meia-lua, da esquerda para a direita
  function lugares(n) { const filas = [], t = []; let sobra = n; for (let f = 0; f < 6; f++) { const k = f === 5 ? sobra : Math.round(n * (70 + f * 17) / (6 * 112.5)); filas.push(k); sobra -= k; } filas.forEach((k, f) => { for (let i = 0; i < k; i++) { const a = Math.PI * (1 - i / (k - 1)); t.push([160 + Math.cos(a) * (62 + f * 17), 158 - Math.sin(a) * (62 + f * 17), a]); } }); return t.sort((a, b) => b[2] - a[2]); }
  let pula = false;
  async function votacao() {
    const j = e(), v = j.voto, s = v.sistema, rival = Rostos.sorteio(), n = 120; pula = false; Mapa.seleciona(null); T.mostra('');
    const texto1 = { eleicao: ['Dia de eleição', 'O povo foi às urnas. A apuração começou.'], parlamento: ['A votação no parlamento', 'Um por um, os votos aparecem no painel.'], partido: ['O congresso do partido', 'As mãos vão se levantar. Contagem em andamento.'] }[s];
    T.noPalco(`<div class="votacao ${s === 'eleicao' ? '' : 'com-plenario'}"><div class="quadro">${T.cena({ eleicao: 'urnas', parlamento: 'parlamento', partido: 'partido' }[s])}</div><h1 tabindex="-1">${texto1[0]}</h1><p class="historia">${texto1[1]}</p>
      ${s === 'eleicao' ? '' : `<svg class="plenario" viewBox="0 0 320 166" aria-hidden="true">${lugares(n).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.6"/>`).join('')}</svg>`}
      <div class="disputa"><div class="nos"><span class="retrato">${Rostos.meuSvg(1)}</span><b>${T.governo()}</b><strong id="v-eu">0%</strong></div><div><span class="retrato">${Rostos.meuSvg(0, rival)}</span><b>Oposição</b><strong id="v-eles">0%</strong></div></div>
      <div class="urna grande"><u style="width:50%"></u><s></s></div><p id="v-conta" class="apoio">Votos contados: 0%</p><div id="v-fim"><button type="button" class="segunda" data-g="pulavoto">Pular a apuração</button></div></div>`, 'noite');
    const $ = T.$, bolas = [...document.querySelectorAll('.votacao .plenario circle')], total = T.calmo.matches ? 60 : 5200, t0 = performance.now(), tremor = Array.from({ length: 6 }, () => Math.random() * 6), ordem = bolas.map((_, i) => i).sort(() => Math.random() - .5), meus = Math.round(v.pct / 100 * n); let apito = 0;
    await new Promise(ok => requestAnimationFrame(function passo(t) {
      if (!$('#v-eu')) return; const x = pula ? 1 : Math.min(1, (t - t0) / total), ruido = tremor.reduce((s, f, i) => s + Math.sin(x * (7 + i * 5) + f) * (7 / (i + 1)), 0) * (1 - x) ** 1.4 * .55, p = Math.max(4, Math.min(96, v.pct + ruido));
      $('#v-eu').textContent = num(x ? p : 0, 1) + '%'; $('#v-eles').textContent = num(x ? 100 - p : 0, 1) + '%'; $('.urna.grande u').style.width = p + '%'; $('#v-conta').textContent = `Votos contados: ${Math.round(x * 100)}%`; for (let i = 0; i < Math.round(x * bolas.length); i++) bolas[ordem[i]].setAttribute('class', ordem[i] < meus ? 'sim' : 'nao');
      if (t - apito > 170 && x < 1) { apito = t; Sons.toca('tique'); } if (x < 1) requestAnimationFrame(passo); else ok();
    }));
    if (!$('#v-fim')) return; $('.votacao').classList.add(v.ganhou ? 'ganhou' : 'perdeu'); $('.votacao .quadro').insertAdjacentHTML('beforeend', `<b class="carimbo ${v.ganhou ? 'bom' : ''}">${v.ganhou ? 'Vitória' : 'Derrota'}</b>`); Sons.toca(v.ganhou ? 'vitoria' : 'derrota'); if (v.ganhou) Festa();
    $('#v-conta').innerHTML = `Com 100% dos votos contados, seu governo teve <b>${num(v.pct, 1)}%</b>.`; $('#v-fim').innerHTML = '<button type="button" class="principal" data-g="fim:visto">Continuar</button>'; $('#v-fim button').focus({ preventScroll: true });
  }

  // ---------- o final ----------
  const LIMITES = { povo: ['O governo caiu', 'Sem apoio nas ruas nem no parlamento, você deixou o cargo. O helicóptero foi a única saída.'], divida: ['O dinheiro acabou', 'Ninguém mais emprestou ao seu governo. Sem pagar salários, ele parou.'], guerra: ['Guerra mundial', 'A tensão passou do limite. Nesta guerra, todos perdem.'], capital: ['A capital caiu', 'As tropas inimigas entraram no palácio. A sua bandeira foi recolhida.'],
    conquista: ['O mundo é seu', 'O último mapa foi impresso hoje. Tem uma cor só, e as crianças acharam fácil de pintar. Lá fora está tudo quieto. Agora não há mais ninguém para culpar.'], golpe: ['O golpe', 'Os tanques chegaram antes do café. Quem mandava neles até ontem era você. O rádio já toca outra marcha, com outro nome no meio.'],
    revolucao: ['A praça venceu', 'Ninguém contou quanta gente havia. A estátua caiu devagar, e um menino levou o nariz de lembrança.'], republica: ['A coroa no museu', 'O povo escolheu viver sem coroa. Ela ficou bonita na vitrine, entre um relógio e um leque. A entrada é grátis às terças.'],
    sucessao: ['O trono vazio', 'Todos queriam sentar ali, e ninguém conseguiu. A família se dividiu, e o país foi junto.'], dinastia: ['Uma dinastia', 'A coroa passou de uma cabeça para outra, e nenhum vidro quebrou. Seu retrato foi para o corredor, e você, para o jardim.'], renuncia: ['Pela porta da frente', 'Você apagou a luz da sala e deixou a chave com o porteiro. Poucos na sua posição saem andando.'], cassado: ['Fora do cargo', 'Contaram os votos, e contaram o dinheiro. As duas contas deram errado para você. A caixa de papelão era pequena, mas sobrou espaço.'] };
  const FELIZ = ['conquista', 'dinastia'], bomFim = j => FELIZ.includes(j.fim) || (j.fim === 'mandato' && j.voto.ganhou);
  function textoFinal(j) {
    if (j.fim !== 'mandato') return j.fim === 'perigo' ? CENARIOS[j.cen].fim : LIMITES[j.fim]; const p = j.voto.pct, o = Regras.OBJETIVOS[j.obj].ve(j).feito;
    if (j.voto.ganhou) return [p >= 62 ? 'Vitória histórica' : p >= 54 ? 'Mais quatro anos' : 'Por um fio', (p >= 62 ? 'A praça encheu antes de a contagem acabar. Poucos governos terminam assim.' : p >= 54 ? 'Você ganhou mais uma chance. Os fogos já começaram.' : 'Foi preciso contar duas vezes, mas o resultado está aí: você fica.') + (o ? ' E o objetivo do mandato foi cumprido.' : ' O objetivo do mandato ficou para a próxima.')];
    return [p >= 46 ? 'Quase' : 'Hora de se despedir', (p >= 46 ? 'Faltou pouco. Metade do país foi dormir triste.' : { eleicao: 'O povo escolheu mudar.', parlamento: 'O parlamento escolheu outro nome.', partido: 'O partido escolheu outro nome.' }[j.voto.sistema] + ' Você junta as coisas numa caixa, e o cachorro vai junto.') + (o ? ' O objetivo, pelo menos, foi cumprido.' : '')];
  }
  const cenaFinal = j => j.fim === 'mandato' ? (j.voto.ganhou ? 'vitoria' : 'derrota') : 'fim-' + (j.fim === 'perigo' ? j.cen : j.fim);
  function fim(visto) {
    const j = e(); if (!j || !j.fim) return T.acoes.casa(); T.fecha(); T.mostra(''); if (j.fim === 'mandato' && !j.visto) { if (!visto) return votacao(); j.visto = 1; T.poe(j); } else if (!j.visto) { j.visto = 1; T.poe(j); Sons.toca(FELIZ.includes(j.fim) ? 'vitoria' : j.fim === 'renuncia' ? 'posse' : 'derrota'); if (FELIZ.includes(j.fim)) Festa(); }
    const [t, x] = textoFinal(j), venceu = j.fim === 'mandato' && j.voto.ganhou, el = Regime.eleito(j), n = Regime.tomadas(j), O = Regras.OBJETIVOS[j.obj], meses = el ? j.mes - j.inicio : j.mes, ks = [...(CENARIOS[j.cen].perigo ? ['perigo'] : []), ...MEDS], g = j.guerras.find(g => g.frente <= -100);
    T.noPalco(`<div class="final"><div class="quadro">${T.cena(cenaFinal(j), { A: g && g.com })}</div><div class="corpo"><h1 tabindex="-1">${t}</h1><p class="historia">${x}</p>
      <ul class="placas"><li>${Icone('calendario')}<b>${T.vezes(meses, 'mês', 'meses')}</b><span>${el && j.mandato > 1 ? 'no ' + j.mandato + 'º mandato' : 'de governo'}</span></li>${el ? '' : `<li>${Icone(Regime.tipo(j).icone)}<b>${Regime.tipo(j).nome}</b><span>${j.reg.ger > 1 ? j.reg.ger + ' gerações' : 'jeito de governar'}</span></li>`}${n ? `<li>${Icone('ocupa')}<b>${n} de ${Regime.potencias(j).length}</b><span>potências tomadas</span></li>` : ''}${j.voto ? `<li>${Icone('voto')}<b>${num(j.voto.pct, 1)}%</b><span>dos votos</span></li>` : ''}<li>${Icone('metas')}<b>${O.ve(j).feito && (j.fim === 'mandato' || bomFim(j)) ? 'Cumprido' : 'Não cumprido'}</b><span>${O.nome}</span></li><li>${Icone('eco')}<b>${sinal('eco', Regras.cresceu(j) || .001)}%</b><span>de economia</span></li></ul>
      ${j.corr.total >= .05 || j.obras.total ? `<ul class="placas">${j.obras.total ? `<li>${Icone('ponte')}<b>${T.vezes(j.obras.total, 'obra', 'obras')}</b><span>para o povo</span></li>` : ''}${j.corr.total >= .05 ? `<li>${Icone('mala')}<b>${T.dinheiro(j.corr.total)}</b><span>${j.fim === 'cassado' ? 'desviados, e descobertos' : 'desviados por baixo da mesa'}</span></li>` : ''}</ul>` : ''}
      <h2>${j.mandato > 1 ? 'Nos últimos quatro anos' : 'Do começo ao fim'}</h2><ul class="antes-depois">${ks.map(k => { const d = j[k] - j.comeco[k], z = Math.abs(d) < (k === 'caixa' ? .01 : k === 'eco' ? .05 : .5); return `<li>${T.iconeDe(k)}<span>${T.nomeDe(k)}</span><small>${T.breve(k, j.comeco[k])}</small>${Icone('segue')}<b>${T.breve(k, j[k])}</b><em class="${z ? '' : T.bom(k, d) ? 'bom' : 'ruim'}">${z ? 'igual' : T.bom(k, d) ? 'melhor' : 'pior'}</em></li>`; }).join('')}</ul>
      <div class="rodape">${venceu ? '<button type="button" class="principal" data-g="outromandato">Governar mais quatro anos</button>' : `<button type="button" class="principal" data-g="denovo">Tentar de novo com ${T.O(T.meu)}</button>`}<div class="dupla"><button type="button" class="segunda" data-g="historia">${Icone('historia')}Ver a história</button><button type="button" class="segunda" data-g="imagem">${Icone('baixa')}Imagem</button></div><button type="button" class="elo" data-g="nova">Escolher outro país</button></div></div></div>`, 'noite');
  }
  function outroMandato(obj) {
    const j = e(); if (obj) { T.poe(Regras.segue(j, obj)); T.noPalco(''); Sons.toca('posse'); T.acoes.casa(); Mapa.vai(j.pais, { perto: .8, ms: 0 }); T.avisa(`Começa o ${j.mandato + 1}º mandato. O mundo continua do jeito que ficou.`); return; }
    T.noPalco(`<div class="passo"><header><h1 tabindex="-1">O próximo mandato</h1><p>O mundo continua do jeito que ficou, e o povo espera mais de quem já tem experiência. Qual vai ser o objetivo?</p></header>${T.acoes.listaObjetivos(j.cen, 'outromandato')}<div class="rodape"><button type="button" class="segunda" data-g="fim">Voltar</button></div></div>`, 'noite');
  }

  // ---------- a história do governo ----------
  function passos(j) {
    const l = j.marcos.map(m => ({ mes: m.mes, t: texto(m.x, m), p: m.p * 4 + 2, ic: /corrupção/.test(m.x) ? 'mala' : /parlamento/.test(m.x) ? 'cadeado' : /eleição/.test(m.x) ? 'voto' : / fic(ou|aram) pront/.test(m.x) ? 'obra' : /ditadura|generais|Forças Armadas/.test(m.x) ? 'ditadura' : /coroa|monarquia|trono/.test(m.x) ? 'coroa' : /império|anexado|bandeira só/.test(m.x) ? 'imperio' : /nuclear/i.test(m.x) ? 'ogivas' : /secreto/.test(m.x) ? 'agencia' : /guerra|atacaram|tropas/i.test(m.x) ? 'guerra' : /aliança/.test(m.x) ? 'alianca' : /ONU/.test(m.x) ? 'assembleia' : /comercial/.test(m.x) ? 'comercio' : /sanções/.test(m.x) ? 'sancao' : 'pacto' }));
    for (const [mes, id, i, A, B, p] of j.decisoes) { const c = CRISES.find(x => x.id === id), o = c && c.op[i]; if (o) l.push({ mes, t: `<b>${c.t}.</b> ${texto(o.t, { A, B })}.`, p, ic: 'acoes', c: id, q: { A, B } }); }
    const fica = new Set(l.slice().sort((a, b) => b.p - a.p).slice(0, 26)); return l.filter(x => fica.has(x)).sort((a, b) => a.mes - b.mes);
  }
  function historia() {
    const j = e(), l = passos(j), anos = [...new Set(l.map(x => Math.floor(x.mes / 12)))], fotos = new Set(l.filter(x => x.c).sort((a, b) => b.p - a.p).slice(0, 5)); T.fecha();
    T.noPalco(`<div class="historia-toda"><header><button type="button" class="fecha" data-g="${j.fim ? 'fim' : 'saihistoria'}" data-som="fecha" aria-label="Voltar">${Icone('fecha')}</button><h1 tabindex="-1">${T.governo()}</h1><p>${band(T.meu)} ${T.meu.nome}, ${data(0).toLowerCase()} a ${data(Math.max(0, j.fim ? j.mes : j.mes)).toLowerCase()}. ${CENARIOS[j.cen].nome}, ${Regras.NIVEIS[j.nivel].nome.toLowerCase()}.</p></header>
      ${j.hist.length > 1 ? `<div class="graficos">${['aprov', 'eco', 'caixa', 'prest', 'forca', 'tensao', ...(CENARIOS[j.cen].perigo ? ['perigo'] : [])].map(k => T.grafico(k)).join('')}</div><p class="nota centro">Passe o dedo ou o mouse nos gráficos para ver cada mês.</p>` : ''}
      ${(j.mundiais || []).map((m, i) => `<button type="button" class="segunda" data-g="cronica:${i}">${Icone('livro')}Crônica da guerra mundial de ${2027 + Math.floor(m.desde / 12)}</button>`).join('')}
      ${l.length ? anos.map(a => `<section><h2>${2027 + a}</h2><ol class="linha-do-tempo">${l.filter(x => Math.floor(x.mes / 12) === a).map(x => `<li>${Icone(x.ic)}<div><small>${T.MESES[x.mes % 12]}</small><p>${x.t}</p>${fotos.has(x) ? `<div class="foto">${T.cena(x.c, x.q)}</div>` : ''}</div></li>`).join('')}</ol></section>`).join('') : '<p class="apoio centro">A história ainda está no começo. Governe alguns meses e volte aqui.</p>'}
      <div class="rodape"><button type="button" class="principal" data-g="imagem">${Icone('baixa')}Fazer uma imagem</button></div></div>`, 'claro');
  }

  // ---------- a imagem para compartilhar ----------
  const carrega = src => new Promise((ok, nao) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nao; i.src = src; });
  // um desenho solto não busca arquivos: cada bandeira vai junto, recortada da folha
  async function solto(svg, w, h) {
    const folha = await carrega('img/bandeiras.webp'), feito = {}; svg = svg.replace(/viewBox="(\d+) (\d+) 192 144"([^>]*)><image [^>]*\/>/g, (t, x, y, m) => { const k = x + '-' + y; if (!(k in feito)) { try { const c = document.createElement('canvas'); c.width = 192; c.height = 144; c.getContext('2d').drawImage(folha, x, y, 192, 144, 0, 0, 192, 144); feito[k] = c.toDataURL('image/png'); } catch { feito[k] = ''; } } return `viewBox="${x} ${y} 192 144"${m}>` + (feito[k] ? `<image href="${feito[k]}" x="${x}" y="${y}" width="192" height="144"/>` : `<rect x="${x}" y="${y}" width="192" height="144" fill="#c4204f"/>`); });
    return carrega('data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)));
  }
  async function desenha() {
    const j = e(), p = T.meu, c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1350, fim = !!j.fim, [t] = fim ? textoFinal(j) : ['Ainda no poder']; await Promise.all(['700 40px "Cabin Condensed"', '700 60px "Libre Caslon Text"', '500 30px Cabin'].map(f => document.fonts.load(f, 'Ação'))).catch(() => {});
    x.fillStyle = '#14324c'; x.fillRect(0, 0, W, H); x.drawImage(await solto(T.cena(fim ? cenaFinal(j) : 'posse', {}), 1080, 594), 0, 0, 1080, 594);
    const g = x.createLinearGradient(0, 470, 0, 594); g.addColorStop(0, 'rgba(20,50,76,0)'); g.addColorStop(1, '#14324c'); x.fillStyle = g; x.fillRect(0, 470, W, 126);
    x.save(); x.beginPath(); x.arc(170, 640, 116, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(170, 640, 107, 0, 7); x.clip(); x.fillStyle = '#9fd3e6'; x.fillRect(50, 520, 240, 240); x.drawImage(await solto(Rostos.meuSvg(fim && bomFim(j) ? 2 : fim && j.fim !== 'renuncia' ? -1 : 1), 214, 246), 63, 506, 214, 246); x.restore();
    const folha = await carrega('img/bandeiras.webp'); x.fillStyle = '#fff'; x.fillRect(311, 623, 118, 90); x.drawImage(folha, p.band % 16 * 192, Math.floor(p.band / 16) * 144, 192, 144, 314, 626, 112, 84);
    const escreve = (s, X, Y, f, cor = '#fff', max = 1000) => { x.font = f; x.fillStyle = cor; let k = 1; const w = x.measureText(s).width; if (w > max) { k = max / w; } x.save(); x.translate(X, Y); x.scale(k, k); x.fillText(s, 0, 0); x.restore(); };
    escreve(p.nome, 452, 668, '700 50px "Cabin Condensed", sans-serif', '#fff', 580); escreve(`${j.nome ? Regime.tipo(j).lider + ' ' + j.nome : 'Meu ' + { eleito: 'governo', ditadura: 'regime', monarquia: 'reino', imperio: 'império' }[Regime.reg(j)]}, ${2027 + (Regime.eleito(j) ? Math.floor(j.inicio / 12) : 0)} a ${2027 + Math.floor((j.mes) / 12)}`, 452, 714, '500 32px Cabin, sans-serif', '#cfe3ee', 580);
    escreve(t, 60, 850, '700 82px "Libre Caslon Text", Georgia, serif', '#fff', 960);
    const O = Regras.OBJETIVOS[j.obj], l = [[j.voto ? num(j.voto.pct, 1) + '%' : num(j.aprov) + '%', j.voto ? 'dos votos' : 'de aprovação'], [sinal('eco', Regras.cresceu(j) || .001) + '%', 'de economia'], [String(Regime.eleito(j) ? j.mes - j.inicio : j.mes), 'meses de governo'], Regime.tomadas(j) ? [`${Regime.tomadas(j)} de ${Regime.potencias(j).length}`, 'potências tomadas'] : fim ? [O.ve(j).feito ? 'Sim' : 'Não', 'cumpriu: ' + O.nome.toLowerCase()] : [Governo.progresso(j) >= 1 ? 'No rumo' : Math.round(Governo.progresso(j) * 100) + '%', 'objetivo: ' + O.nome.toLowerCase()]];
    l.forEach(([a, b], i) => { const X = 60 + (i % 2) * 490, Y = 910 + Math.floor(i / 2) * 170; x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.roundRect(X, Y, 470, 150, 22); x.fill(); escreve(a, X + 28, Y + 76, '700 66px "Cabin Condensed", sans-serif', '#fff', 410); escreve(b, X + 28, Y + 122, '500 30px Cabin, sans-serif', '#cfe3ee', 414); });
    escreve('Chefe de Estado', 60, 1306, '700 38px "Libre Caslon Text", Georgia, serif'); escreve(`${CENARIOS[j.cen].nome}. ${Regras.NIVEIS[j.nivel].nome}`, 560, 1304, '500 30px Cabin, sans-serif', '#cfe3ee', 460); return c;
  }
  let tela = null;
  async function imagem() {
    T.abre('<div class="topo-caixa">' + Icone('historia') + '<div><h2 tabindex="-1">Sua imagem</h2><p>Desenhando...</p></div></div>', 'imagem'); try { tela = await desenha(); } catch (x) { console.error(x); T.abre('<h2 tabindex="-1">Não deu certo</h2><p class="historia">O desenho não ficou pronto neste aparelho. Uma captura de tela da página de final também serve.</p>'); return; }
    let pode = true; try { tela.getContext('2d').getImageData(0, 0, 1, 1); } catch { pode = false; } if (pode && window.claude?.use && !await Promise.race([claude.use('downloads'), espera(4000)])) pode = false;
    T.abre(`<h2 tabindex="-1">Sua imagem</h2><div id="v-img"></div><div class="rodape">${pode ? `<button type="button" class="principal" data-g="baixa">${Icone('baixa')}Baixar</button>` : '<p class="apoio">Para guardar, faça uma captura de tela.</p>'}</div>`, 'imagem'); T.$('#v-img').append(tela); tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Resumo do seu governo');
  }
  function baixa() {
    const nome = 'chefe-de-estado-' + T.curto(T.meu).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-') + '.png';
    tela.toBlob(async b => { try { if (window.claude?.use) { const d = await claude.use('downloads'); await d.save({ filename: nome, data: b }); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } T.avisa('Imagem pronta.'); } catch { T.avisa('A imagem não foi baixada.'); } }, 'image/png');
  }

  em('fim', fim); em('pulavoto', () => { pula = true; }); em('outromandato', outroMandato); em('historia', historia); em('saihistoria', () => { T.noPalco(''); T.acoes.casa(); }); em('imagem', imagem); em('baixa', baixa);
})();
