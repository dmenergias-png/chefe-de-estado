// Cinco espaços para guardar campanhas. Ficam neste aparelho e, na página do Claude, também na conta da pessoa (nuvem.js).
// Cada espaço é { quando, jogo, eu }; um espaço apagado fica com jogo nulo, para a conta saber que foi apagado.
const Campanhas = (() => {
  const T = Tela, { band, PAIS, em, esc, dados } = T, CHAVE = 'chefe-de-estado-espacos', N = 5; let l;
  try { l = JSON.parse(localStorage.getItem(CHAVE)); } catch {} if (!Array.isArray(l)) l = [];
  const arruma = s => { if (!s || typeof s !== 'object') return null; const jogo = s.jogo ? T.limpa({ jogo: s.jogo }).jogo || null : null; return { quando: +s.quando || 0, jogo, eu: s.eu || null }; }; l = Array.from({ length: N }, (_, i) => arruma(l[i]));
  const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch { return !!window.claude?.use; } };
  const cheios = () => l.filter(s => s && s.jogo).length, mesma = (a, b) => !!a && !!b && a.raiz === b.raiz && a.pais === b.pais && a.mes === b.mes && a.acoes === b.acoes && a.caixa === b.caixa && !a.crise === !b.crise && a.fim === b.fim, guardada = j => l.some(s => s && mesma(s.jogo, j));
  function chegou(i, s) { const x = arruma(s); if (x && x.quando > (l[i]?.quando || 0)) { l[i] = x; grava(); return true; } }
  const quando = t => { const d = new Date(t); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) + ', ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const nome = j => j.nome ? 'Governo ' + esc(j.nome) : T.curto(PAIS[j.pais]);
  let depois = '';
  function abre(d) {
    if (typeof d === 'string') depois = d; const j = T.jogo || dados.jogo;
    T.abre(`<div class="topo-caixa">${Icone('disquete')}<div><h2 tabindex="-1">Suas campanhas</h2><p>${cheios()} de ${N} espaços usados</p></div></div>${j ? `<p class="apoio">${guardada(j) ? 'A campanha de agora já está guardada.' : 'Escolha um espaço para guardar a campanha de agora ou abra outra.'}</p>` : ''}<ol class="espacos">${l.map((s, i) => { const k = s && s.jogo; return `<li class="${k ? '' : 'livre'}">${k ? `<div class="quem"><span class="retrato">${Rostos.meuSvg(1, Rostos.limpa(s.eu))}</span><div><b>${nome(k)}</b><small>${band(PAIS[k.pais])} ${k.fim ? 'Encerrada' : T.data(k.mes)}</small><small>${CENARIOS[k.cen].nome}. ${Regras.NIVEIS[k.nivel].nome}.${k.mundial ? ' Em guerra mundial.' : ''}</small><small>Guardada em ${quando(s.quando)}</small></div></div><div class="botoes"><button type="button" data-g="abrecampanha:${i}">Abrir</button>${j ? `<button type="button" data-g="guarda:${i}">Guardar aqui</button>` : ''}<button type="button" data-g="apaga:${i}">Apagar</button></div>` : `<div class="quem"><span class="retrato vago">${i + 1}</span><div><b>Espaço livre</b></div></div>${j ? `<div class="botoes"><button type="button" data-g="guarda:${i}">Guardar aqui</button></div>` : ''}`}</li>`; }).join('')}</ol>${depois === 'nova' ? '<div class="rodape"><button type="button" class="principal" data-g="nova:sim">Começar a partida nova</button></div>' : ''}<p class="nota">A campanha que você está jogando continua se guardando sozinha. Os espaços só mudam quando você manda.</p>`, 'campanhas');
  }
  const pergunta = (t, x, sim, g) => T.abre(`<div class="topo-caixa">${Icone('disquete')}<div><h2 tabindex="-1">${t}</h2></div></div><p class="historia">${x}</p><div class="rodape"><button type="button" class="principal" data-g="${g}" data-som="carimbo">${sim}</button><button type="button" class="segunda" data-g="campanhas">Voltar</button></div>`, 'proposta');
  function guarda(i, ja) {
    const j = T.jogo || dados.jogo, s = l[i]; if (!j) return abre(); if (s && s.jogo && ja !== 'sim' && !(s.jogo.raiz === j.raiz && s.jogo.pais === j.pais)) return pergunta('Trocar a campanha deste espaço?', `A campanha guardada aqui (${nome(s.jogo)}, ${T.data(s.jogo.mes).toLowerCase()}) vai ser apagada.`, 'Guardar por cima', `guarda:${i}:sim`);
    const antes = l[i]; l[i] = { quando: Date.now(), jogo: Regras.copia(j), eu: { ...Rostos.meu } }; if (!grava()) { l[i] = antes; abre(); return T.avisa('Não coube na memória do aparelho. Apague um espaço e tente de novo.'); } Nuvem.guardaEspaco(i, l[i]); Sons.toca('bom'); abre(); T.avisa('Campanha guardada no espaço ' + (+i + 1) + '.');
  }
  function abreCampanha(i, ja) {
    const s = l[i], j = T.jogo || dados.jogo; if (!s || !s.jogo) return abre(); if (j && !guardada(j) && ja !== 'sim') return pergunta('Abrir sem guardar a de agora?', `A campanha de agora (${nome(j)}, ${T.data(j.mes).toLowerCase()}) ainda não está em nenhum espaço. Se abrir a outra, você perde esta.`, 'Abrir mesmo assim', `abrecampanha:${i}:sim`);
    dados.jogo = Regras.copia(s.jogo); if (s.eu) { dados.eu = Rostos.limpa(s.eu); Rostos.meu = dados.eu; } T.grava(); T.fecha(); depois = ''; T.acoes.continua(); T.avisa('Campanha aberta.');
  }
  function apaga(i, ja) { const s = l[i]; if (!s || !s.jogo) return abre(); if (ja !== 'sim') return pergunta('Apagar esta campanha?', `${nome(s.jogo)}, ${T.data(s.jogo.mes).toLowerCase()}. Não dá para desfazer.`, 'Apagar', `apaga:${i}:sim`); l[i] = { quando: Date.now(), jogo: null, eu: null }; grava(); Nuvem.guardaEspaco(i, l[i]); abre(); }
  em('campanhas', () => abre('')); em('campanhasantes', () => abre('nova')); em('guarda', guarda); em('abrecampanha', abreCampanha); em('apaga', apaga);
  return { cheios, chegou, guardada, lista: () => l };
})();
