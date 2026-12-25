// Uma cópia da partida na conta da pessoa, quando o jogo está aberto na página do Claude: dá para começar no celular e continuar no computador.
// Fora dessa página (abrindo o arquivo no computador), nada disto roda, e a partida fica só no aparelho.
const Nuvem = (() => {
  let doc = null, pronta = false, proxima = null, ocupada = false, ultima = 0, relogio = 0;
  async function liga(achou) {
    try {
      if (!window.claude?.use) return; const [db, pessoa] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !pessoa) return;
      const id = await pessoa.id(); if (!id) return; doc = db.doc(`data/users/${id}/partida`);
      const s = await Promise.race([doc.get(), new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), 10000))]);
      if (s.exists) { const d = s.data(); if (d && typeof d.dados === 'string') achou({ quando: +d.quando || 0, dados: JSON.parse(d.dados) }); }
      pronta = !(s.metadata && s.metadata.fromCache); if (pronta && proxima) manda();
    } catch {}
  }
  // uma gravação de cada vez, e no máximo uma a cada 15 segundos (menos quando a pessoa sai da página)
  async function manda() {
    clearTimeout(relogio); relogio = 0; if (!pronta || ocupada || !proxima) return; const falta = 15000 - (Date.now() - ultima); if (falta > 0) { relogio = setTimeout(manda, falta); return; }
    const d = proxima; proxima = null; ocupada = true; ultima = Date.now(); try { await doc.set({ quando: d.quando, dados: JSON.stringify(d) }); } catch {} ocupada = false; if (proxima) manda();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && proxima) { ultima = 0; manda(); } });
  return { liga, guarda(d) { if (!window.claude?.use) return; proxima = JSON.parse(JSON.stringify(d)); manda(); } };
})();
