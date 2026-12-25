// Uma cópia da partida na conta da pessoa, quando o jogo está aberto na página do Claude: dá para começar no celular e continuar no computador.
// Fora dessa página (abrindo o arquivo no computador), nada disto roda, e a partida fica só no aparelho.
const Nuvem = (() => {
  let doc = null, base = null, db0 = null, filaEspacos = {}, pronta = false, proxima = null, ocupada = false, ultima = 0, relogio = 0;
  async function liga(achou) {
    try {
      if (!window.claude?.use) return; const [db, pessoa] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !pessoa) return;
      const id = await pessoa.id(); if (!id) return; db0 = db; base = `data/users/${id}/campanha-`; doc = db.doc(`data/users/${id}/partida`); espacos();
      const s = await Promise.race([doc.get(), new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), 10000))]);
      if (s.exists) { const d = s.data(); if (d && typeof d.dados === 'string') achou({ quando: +d.quando || 0, dados: JSON.parse(d.dados) }); }
      pronta = !(s.metadata && s.metadata.fromCache); if (pronta && proxima) manda();
    } catch {}
  }
  // os cinco espaços de campanhas: cada um é um documento, e vale sempre o mais novo
  async function espacos() {
    await Promise.all(Campanhas.lista().map(async (s, i) => { try { const d = await db0.doc(base + (i + 1)).get(), x = d.exists ? d.data() : null, longe = x && typeof x.dados === 'string' ? JSON.parse(x.dados) : null; if (longe) Campanhas.chegou(i, longe); const meu = Campanhas.lista()[i]; if (meu && meu.quando > (longe ? +longe.quando || 0 : 0) && !filaEspacos[i]) filaEspacos[i] = meu; } catch {} }));
    if (document.querySelector('.capa')) window.dispatchEvent(new Event('campanhas')); mandaEspacos();
  }
  async function mandaEspacos() { if (!db0) return; for (const i of Object.keys(filaEspacos)) { const s = filaEspacos[i]; delete filaEspacos[i]; try { await db0.doc(base + (+i + 1)).set({ quando: s.quando, dados: JSON.stringify(s) }); } catch { filaEspacos[i] = filaEspacos[i] || s; } } }
  // uma gravação de cada vez, e no máximo uma a cada 15 segundos (menos quando a pessoa sai da página)
  async function manda() {
    clearTimeout(relogio); relogio = 0; if (!pronta || ocupada || !proxima) return; const falta = 15000 - (Date.now() - ultima); if (falta > 0) { relogio = setTimeout(manda, falta); return; }
    const d = proxima; proxima = null; ocupada = true; ultima = Date.now(); try { await doc.set({ quando: d.quando, dados: JSON.stringify(d) }); } catch {} ocupada = false; if (proxima) manda();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && proxima) { ultima = 0; manda(); } });
  return { guardaEspaco(i, s) { if (!window.claude?.use) return; filaEspacos[i] = JSON.parse(JSON.stringify(s)); mandaEspacos(); }, liga, guarda(d) { if (!window.claude?.use) return; proxima = JSON.parse(JSON.stringify(d)); manda(); } };
})();
