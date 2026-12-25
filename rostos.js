// Os retratos do jogo: governantes inventados, o conselheiro e o seu personagem. Tudo desenhado com formas simples.
// Rostos.svg(d, humor) devolve um retrato pronto; Rostos.eu() devolve só o desenho de dentro (caixa de 100 x 100), para usar nas cenas.
const Rostos = (() => {
  const T = '#1b2b3f', n = v => Math.round(v * 10) / 10;
  const P = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`, S = (d, c, w = 2, m = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const C = (x, y, r, f, m = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${m}/>`, E = (x, y, a, b, f, m = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${m}/>`;
  const rep = (l, f) => l.map(f).join('');
  // cada tom tem a cor, a sombra e a cor dos lábios
  const PELE = [['#f6d5b8', '#e3b08c', '#cf7f74'], ['#eebd95', '#d3976c', '#c06f60'], ['#d9a076', '#b97c52', '#a95d4c'], ['#b57c53', '#935d3a', '#8c4a3c'], ['#8a5839', '#6b4029', '#743a34'], ['#603c2a', '#46291d', '#6e3c3a']];
  const CABELO = [['#231a1a', '#3d3030'], ['#432a1e', '#61412f'], ['#74482a', '#94633f'], ['#a9652f', '#c8854a'], ['#cf9f52', '#e6c07b'], ['#ead3a0', '#f6e6c3'], ['#8d959c', '#b2b9bf'], ['#dfe3e6', '#f7f8f9'], ['#a33a2a', '#c55a42']];

  const FACE = {
    oval: 'M31 40 C31 21 69 21 69 40 C69 55 61.5 66 50 66 C38.5 66 31 55 31 40Z',
    reto: 'M31 38 C31 21 69 21 69 38 L68.4 51 C67 61 59 67 50 67 C41 67 33 61 31.6 51Z',
    redondo: 'M29.5 42 C29.5 22 70.5 22 70.5 42 C70.5 57.5 62 66 50 66 C38 66 29.5 57.5 29.5 42Z',
    longo: 'M32 38 C32 20 68 20 68 38 C68 57 60.5 69.5 50 69.5 C39.5 69.5 32 57 32 38Z'
  };
  // sombra do lado direito, na mesma forma do rosto
  const LADO = {
    oval: 'M58 25.4 C65 28 69 32.6 69 40 C69 55 61.5 66 50 66 C60 60 64 48 58 25.4Z', reto: 'M58 25 C65 27.4 69 31 69 38 L68.4 51 C67 61 59 67 50 67 C61 61 64 48 58 25Z',
    redondo: 'M58 26 C66 28.4 70.5 34 70.5 42 C70.5 57.5 62 66 50 66 C61 60 65 48 58 26Z', longo: 'M58 24 C64.6 26.6 68 31 68 38 C68 57 60.5 69.5 50 69.5 C60 62 63.4 48 58 24Z'
  };

  // cabelos: [atrás da cabeça, na frente]. c é a cor, b é a mecha clara
  const CAB = {
    careca: () => ['', ''],
    raso: c => ['', P('M30 42 C26 13 74 13 70 42 C69 36 66.4 32 62 30.4 C55 28.2 45 28.2 38 30.4 C33.6 32 31 36 30 42Z', c)],
    curto: (c, b) => ['', P('M29.6 43 C24 13 45 10 55 12 C70 13 76 26 70.4 43 C69.8 37 68 33 65 30 C56 33.4 44 32.4 37 28.6 C33 32 30.4 37 29.6 43Z', c) + S('M38 20 C46 15 58 15 64 21', b, 2.2, 'opacity=".7"')],
    lado: (c, b) => ['', P('M29.6 43 C23 18 40 9 54 11 C70 11.6 77 25 70.4 43 C69.6 36.6 68 33 65.4 30.6 C56 33 46.4 31.6 41.4 28.4 C38.4 31 31.6 34 29.6 43Z', c) + S('M44 17.4 C52 14.4 62 17 66 24 M42 21 C50 26 58 27 65 26.6', b, 1.8, 'opacity=".65"')],
    topete: (c, b) => ['', P('M29.8 43 C26 28 30 20 36 17 C38 8 58 5 68 13 C74 18 73.4 32 70.2 43 C69.6 37.6 68 34 65.4 32.4 C58 30 44 31.4 36.6 31.8 C33 34 30.8 38 29.8 43Z', c) + S('M41 17 C48 11 60 11 66 18 M43 21.6 C50 17 60 17 65 22', b, 1.8, 'opacity=".65"')],
    tras: (c, b) => ['', P('M29.6 45 C22 6 78 6 70.4 45 C69.8 37.6 68 32.4 63.6 30 C56 27.2 44 27.2 36.4 30 C32 32.4 30.2 37.6 29.6 45Z', c) + S('M38 27 C38.6 21.6 41.6 18.8 45 18 M48 25.4 C48.6 21 51 18.6 55 18.4 M58 26.4 C59 22.6 60.8 21 63.4 21.6', b, 1.6, 'opacity=".7"')],
    entradas: (c, b) => ['', P('M29.6 46 C23 9 77 9 70.4 46 C70 39 68.8 34.4 66.4 31.6 C65 29.6 63.6 28.8 62.6 28.8 C59 28 56 31.6 50 31.6 C44 31.6 41 28 37.4 28.8 C36.4 28.8 35 29.6 33.6 31.6 C31.2 34.4 30 39 29.6 46Z', c) + S('M40 22 C45 18.8 55 18.8 60 22 M46 26 C49 24.6 52 24.6 55 26', b, 1.6, 'opacity=".6"')],
    laterais: c => ['', P('M30 48 C26.4 38 27 29 33 25.4 C34.4 30 33.6 34 32.6 37 C31.4 40 30.6 44 30 48Z M70 48 C73.6 38 73 29 67 25.4 C65.6 30 66.4 34 67.4 37 C68.6 40 69.4 44 70 48Z', c)],
    crespo: (c, b) => ['', P('M30 43 C25 13 75 13 70 43 C68.4 36 62 32.6 50 32.6 C38 32.6 31.6 36 30 43Z', c) + rep([[33, 31], [35, 24], [41, 18.6], [50, 16.6], [59, 18.6], [65, 24], [67, 31], [45, 23], [55, 23], [39, 26], [61, 26]], ([x, y]) => C(x, y, 6.2, c)) + rep([[40, 18], [50, 15], [59, 18]], ([x, y]) => S(`M${x} ${y} q2 -2 4 0`, b, 1.3, 'opacity=".6"'))],
    franja: (c, b) => ['', P('M28.8 47 C22 12 46 9 52 10.6 C70 10 78 24 71.2 47 C70.4 42 69.4 38.6 68 36.4 C62.4 37.6 56 36.4 52 31 C49 36.8 38.6 39 32.6 36.6 C30.8 39 29.6 42.6 28.8 47Z', c) + S('M40 18 C46 14.6 54 14.6 60 17.4 M46 23 C48 27 50.4 29.4 52 31', b, 1.7, 'opacity=".65"')],
    bagunca: (c, b) => ['', P('M29.6 45 C22 30 25 18 35 17 C36 9 48 7 53 11 C62 6 72 13 71 21 C77 28 74 37 70.4 45 C69.8 39 68.4 35.6 66 33 C62 35 60 31 58 30 C54 34 48 32 46 29 C42 34 38 32 35 31 C31.6 35.4 30.4 40 29.6 45Z', c) + S('M39 19 C42 15 47 14 50 16 M56 16 C61 13.6 65 16 66 20', b, 1.8, 'opacity=".65"')],
    longo: (c, b) => [P('M27.4 44 C22 9 78 9 72.6 44 C72.6 60 78 72 76 88 C68 93 58 92 50 92 C42 92 32 93 24 88 C22 72 27.4 60 27.4 44Z', c) + S('M29 58 C28 70 26 78 28 86 M71 58 C72 70 74 78 72 86', b, 1.8, 'opacity=".5"'), P('M29.6 46 C24 13 76 13 70.4 46 C69.6 37.6 66 32.6 60 30 C55 28 51 25.6 48.6 22.6 C45.6 29 33 33 29.6 46Z', c) + S('M35 24 C40 18 46 17.4 49 19 M55 18.4 C62 19.4 66.6 24.6 68 31', b, 1.7, 'opacity=".6"')],
    ondas: (c, b) => [P('M27 42 C20 9 80 9 73 42 C79 50 72 58 78 66 C73 72 81 80 74 90 C66 95 58 92 50 92 C42 92 34 95 26 90 C19 80 27 72 22 66 C28 58 21 50 27 42Z', c) + S('M27 56 C31 62 24 68 29 74 C32 79 27 84 30 88 M73 56 C69 62 76 68 71 74 C68 79 73 84 70 88', b, 2, 'opacity=".5"'), P('M29.4 47 C22 12 78 12 70.6 47 C70 40 67.4 36.4 63.4 34.6 C57 35 47 32.6 43.6 26 C41 33 32.6 35.6 29.4 47Z', c) + S('M36 23 C41 17.6 50 16 56 18 M46.6 24 C52 29.6 60 31 66 31.4', b, 1.8, 'opacity=".6"')],
    chanel: (c, b) => [P('M26.4 44 C20 8 80 8 73.6 44 C74.6 53 76.6 60 74.6 67.6 C70 71 64 70 62 68 L38 68 C36 70 30 71 25.4 67.6 C23.4 60 25.4 53 26.4 44Z', c), P('M29 48 C23 12 77 12 71 48 C70.4 41.6 68.8 37.4 66 34.4 C56 36.4 44 35 39.6 28.6 C37 34 31 37 29 48Z', c) + S('M38 21 C45 16 57 16 63 21 M42 27 C48 31.6 57 32 64.6 31', b, 1.8, 'opacity=".6"')],
    franjinha: (c, b) => [P('M26.4 44 C20 8 80 8 73.6 44 C75 54 76 62 74 69 C68 72 62 70 60 68 L40 68 C38 70 32 72 26 69 C24 62 25 54 26.4 44Z', c), P('M29 47 C23 12 77 12 71 47 C70.4 42 69.6 39 68.4 36.8 C58 34.6 42 34.6 31.6 36.8 C30.4 39 29.6 42 29 47Z', c) + S('M37 21 C45 16 56 16 63 21 M41 29 v5 M50 28 v5.4 M59 29 v5', b, 1.7, 'opacity=".5"')],
    coque: (c, b) => [C(50, 9, 10, c) + S('M44 7 C47 3 54 3 56.4 7', b, 1.7, 'opacity=".6"'), P('M29.6 46 C22 8 78 8 70.4 46 C69.6 38.4 67 33.4 62.4 31 C55 28.2 45 28.2 37.6 31 C33 33.4 30.4 38.4 29.6 46Z', c) + S('M37 25 C43 20.4 57 20.4 63 25', b, 1.6, 'opacity=".55"')],
    rabo: (c, b) => [P('M66 26 C84 24 86 44 80 58 C78 66 82 72 76 78 C70 70 72 60 70 50Z', c) + S('M74 32 C80 40 78 52 75 62', b, 1.8, 'opacity=".5"'), P('M29.4 46 C21 7 79 7 70.6 46 C69.8 38 67 33.6 62.6 31.4 C54 32.4 45 31.4 41 28.6 C37.6 31.4 31 35.6 29.4 46Z', c) + S('M39 23 C47 17.6 58 18.6 65 25', b, 1.8, 'opacity=".6"')],
    cachos: (c, b) => [rep([[27, 38], [24, 48], [26, 58], [29, 67], [73, 38], [76, 48], [74, 58], [71, 67], [31, 27], [69, 27], [40, 17], [60, 17], [50, 14], [33, 74], [67, 74]], ([x, y]) => C(x, y, 9.4, c)), P('M30 45 C27 30 34 22 50 22 C66 22 73 30 70 45 C69.6 39 67 35.6 63 34.4 C60 36.6 56 33.4 54 31.6 C50 35.4 45 34.6 43 32 C40 36 36 35 34.6 35.4 C31.6 38 30.6 41 30 45Z', c) + rep([[33, 27], [43, 19], [55, 18.6], [65, 26], [27, 45], [74, 45], [28, 60], [73, 60]], ([x, y]) => S(`M${x} ${y} q3 -4 6 0`, b, 1.6, 'opacity=".6"'))],
    afro: (c, b) => [C(50, 34, 29, c) + rep([[27, 26], [35, 14], [50, 8.6], [65, 14], [73, 26], [24, 38], [76, 38]], ([x, y]) => C(x, y, 7.4, c)), P('M30.4 44 C28 27 37 23 50 23 C63 23 72 27 69.6 44 C68.6 36.6 65 32.4 59 31 C53 29.6 47 29.6 41 31 C35 32.4 31.4 36.6 30.4 44Z', c) + rep([[33, 18], [46, 12], [60, 15], [68, 25]], ([x, y]) => S(`M${x} ${y} q2.6 -3 5 0`, b, 1.5, 'opacity=".5"'))],
    pixie: (c, b) => ['', P('M29.4 48 C22 14 44 9 55 11 C72 11 78 26 70.6 48 C70.4 43 69.4 39.4 68 36.6 C62 35.6 52 34 44 26.4 C42 32 36 36 32 37 C30.4 40 29.6 43.6 29.4 48Z', c) + S('M42 17 C50 13 62 15.4 67 24 M46 21 C52 27 60 30 67 31', b, 1.8, 'opacity=".65"')],
    trancas: (c, b) => [rep([24, 29, 71, 76], x => rep([48, 56, 64, 72, 80], y => E(x, y, 3.2, 4.8, c))), P('M29.4 46 C21 7 79 7 70.6 46 C69.6 38.4 67 33.4 62.4 31 C55 28.2 45 28.2 37.6 31 C33 33.4 30.4 38.4 29.4 46Z', c) + S('M50 18 V28 M42.4 19 L40.8 29 M57.6 19 L59.2 29 M35.6 23.4 L33.6 33 M64.4 23.4 L66.4 33', b, 1.3, 'opacity=".7"')]
  };

  // roupas: r é a cor principal, g a gravata ou o detalhe
  const terno = (r, g, camisa = '#fff') => P('M8 101 C10 84 22 78 38 74 L50 86 L62 74 C78 78 90 84 92 101Z', r) + P('M38 73 L50 88 L62 73 L58 69 L42 69Z', camisa) + (g ? P('M46.6 82 L53.4 82 L55 101 L45 101Z', g) + P('M46 77 L54 77 L53 83 L47 83Z', g) : P('M47 80 L50 88 L53 80 L50 78Z', 'rgba(27,43,63,.16)')) + P('M37 74 L30 80 L42 101 L46 101Z M63 74 L70 80 L58 101 L54 101Z', T, 'opacity=".22"') + P('M66 76 C80 80 90 86 92 101 L62 101Z', T, 'opacity=".1"');
  const ROUPA = {
    terno, gravata: terno,
    blazer: (r, g) => P('M8 101 C10 84 22 78 37 74 L50 92 L63 74 C78 78 90 84 92 101Z', r) + P('M37 74 L50 94 L63 74 L58 70 L42 70Z', g || '#fff') + P('M37 73 L29 81 L45 101 L48 101 L50 93Z M63 73 L71 81 L55 101 L52 101 L50 93Z', T, 'opacity=".2"'),
    gola: r => P('M8 101 C10 84 22 78 38 73 L62 73 C78 78 90 84 92 101Z', r) + P('M40 69 C44 74 56 74 60 69 L62 76 C56 80 44 80 38 76Z', r) + P('M40 69 C44 74 56 74 60 69 L62 76 C56 80 44 80 38 76Z', T, 'opacity=".2"') + S('M50 79 V101', T, 1.3, 'opacity=".35"') + rep([85, 92, 99], y => C(50, y, 1.3, '#e8c270')),
    farda: (r, g) => P('M8 101 C10 84 22 78 38 73 L62 73 C78 78 90 84 92 101Z', r) + P('M41 70 L50 82 L59 70 L62 76 L52 88 L48 88 L38 76Z', '#f3efe4') + P('M48 82 L52 82 L53 101 L47 101Z', T) + P('M14 86 L31 78 L34 83 L17 92Z M86 86 L69 78 L66 83 L83 92Z', g || '#dda92a') + rep([0, 1, 2, 3, 4, 5], i => P(`M${62 + i % 3 * 5} ${88 + Math.floor(i / 3) * 5} h4 v3.6 h-4Z`, ['#c4204f', '#dda92a', '#1f6f93', '#6d9a3c', '#f3efe4', '#8465b3'][i])),
    camisa: r => P('M8 101 C10 84 22 78 38 74 L50 84 L62 74 C78 78 90 84 92 101Z', r) + P('M38 74 L50 85 L43 92 L33 79Z M62 74 L50 85 L57 92 L67 79Z', '#fff', 'opacity=".3"') + S('M50 86 V101', T, 1.2, 'opacity=".3"'),
    colete: (r, g) => P('M8 101 C10 84 22 78 38 74 L50 84 L62 74 C78 78 90 84 92 101Z', '#f3efe4') + P('M20 101 L28 80 L37 76 L50 96 L63 76 L72 80 L80 101Z', r) + S('M50 97 V101', g || T, 1.4),
    vestido: (r, g) => P('M10 101 C12 85 24 80 36 76 C40 88 60 88 64 76 C76 80 88 85 90 101Z', r) + S('M36 77 C40 89 60 89 64 77', g || '#fff', 1.6, 'opacity=".55"'),
    sari: (r, g) => P('M10 101 C12 85 24 80 37 75 C42 84 58 84 63 75 C76 80 88 85 90 101Z', g) + P('M30 78 L42 74 C52 86 70 92 84 101 L36 101 C28 94 27 84 30 78Z', r) + S('M31 79 C40 90 60 97 72 101 M41 75 C52 87 70 93 83 100', '#e8c270', 1.6),
    batique: (r, g) => P('M8 101 C10 84 22 78 38 74 L50 82 L62 74 C78 78 90 84 92 101Z', r) + rep([[22, 90], [34, 86], [30, 97], [42, 95], [58, 95], [66, 86], [70, 97], [78, 90]], ([x, y]) => P(`M${x} ${y - 4} l3 4 l-3 4 l-3 -4Z`, g) + C(x, y, 1, r)) + P('M38 74 L50 83 L44 89 L34 79Z M62 74 L50 83 L56 89 L66 79Z', T, 'opacity=".18"'),
    tunica: (r, g) => P('M8 101 C10 84 22 78 38 73 L62 73 C78 78 90 84 92 101Z', r) + P('M44 72 L50 78 L56 72 L55 101 L45 101Z', g) + S('M50 80 V101', '#fff', 1, 'opacity=".6"')
  };
  const OCULOS = {
    redondo: '#22303f', dourado: '#b98a2c', quadrado: '#22303f', vermelho: '#a8203a'
  };
  const oculos = (t, y) => { const c = OCULOS[t], q = t === 'quadrado' || t === 'vermelho'; return rep([41.6, 58.4], x => q ? `<rect x="${x - 6.4}" y="${y - 4.6}" width="12.8" height="9.4" rx="2.6" fill="rgba(255,255,255,.2)" stroke="${c}" stroke-width="1.9"/>` : `<circle cx="${x}" cy="${y}" r="6" fill="rgba(255,255,255,.2)" stroke="${c}" stroke-width="1.7"/>`) + S(`M47.8 ${y - .6} Q50 ${y - 2.2} 52.2 ${y - .6} M35.4 ${y - 1} L31 ${y - 2} M64.6 ${y - 1} L69 ${y - 2}`, c, 1.6); };
  const BARBA = {
    rala: (c, q) => P(q === 'longo' ? 'M32.6 50 C36 55 41 54 44 53.6 C48 52.2 52 52.2 56 53.6 C59 54 64 55 67.4 50 C66 63 59 69.5 50 69.5 C41 69.5 34 63 32.6 50Z' : 'M31.8 49 C35 54 41 54 44 53.6 C48 52.2 52 52.2 56 53.6 C59 54 65 54 68.2 49 C67.4 60 60 66.6 50 66.6 C40 66.6 32.6 60 31.8 49Z', c, 'opacity=".34"'),
    cheia: (c, q) => P(q === 'longo' ? 'M31.4 44 C33 53 40 54.6 44 53.4 C48 51.8 52 51.8 56 53.4 C60 54.6 67 53 68.6 44 C70 62 62 75 50 75 C38 75 30 62 31.4 44Z' : 'M30.4 44 C32 53 40 54.6 44 53.4 C48 51.8 52 51.8 56 53.4 C60 54.6 68 53 69.6 44 C71 60 63 72 50 72 C37 72 29 60 30.4 44Z', c),
    cavanhaque: c => P('M43 61.6 C46 63 54 63 57 61.6 C58 66 55 70.6 50 70.6 C45 70.6 42 66 43 61.6Z', c) + P('M40.6 56 C43 52.4 48 52.6 50 53.8 C52 52.6 57 52.4 59.4 56 C56 56 52 55.6 50 55.6 C48 55.6 44 56 40.6 56Z', c),
    bigode: c => P('M38.6 57.6 C40 52 47.6 51.8 50 53.8 C52.4 51.8 60 52 61.4 57.6 C57 57.4 53 56.6 50 56 C47 56.6 43 57.4 38.6 57.6Z', c)
  };
  const CHAPEU = {
    gele: (r, g) => P('M25 38 C12 22 22 0 44 4 C60 -8 92 6 76 38 C64 28 38 28 25 38Z', r) + P('M44 4 C60 -8 92 6 76 38 C72 34 68 32 64 31 C74 18 62 6 44 4Z', T, 'opacity=".14"') + P('M27 36 C34 18 52 10 74 16 C78 22 78 30 76 38 C62 24 44 24 27 36Z', g) + S('M33 28 C44 17 58 14 73 18 M30 33 C42 22 60 19 76 27 M30 14 C36 8 42 8 48 10 M54 5 C62 3 70 6 75 12', T, 1.2, 'opacity=".28"'),
    gutra: (r, g) => P('M24 92 C20 66 24 48 26 36 C24 8 76 8 74 36 C76 48 80 66 76 92 C70 86 70 60 70.4 44 C66 28 34 28 29.6 44 C30 60 30 86 24 92Z', r) + S('M28 28 C38 20 62 20 72 28', g, 4.4) + S('M28 34 C38 26 62 26 72 34', g, 3) + S('M26 58 C27 70 25 80 25 88 M74 58 C73 70 75 80 75 88', T, 1.3, 'opacity=".16"')
  };
  const olho = (x, y, h, cor, cilios) => E(x, y, 4.1, h <= -2 ? 2.4 : 3, '#fff') + C(x, y + .2, 2.15, cor) + C(x, y + .2, 1.05, T) + C(x + .8, y - .7, .65, '#fff') + S(`M${n(x - 4.4)} ${n(y - .6)} Q${x} ${n(y - (h <= -2 ? 3 : 4.4))} ${n(x + 4.4)} ${n(y - .6)}`, T, 1.35) + (cilios ? S(x < 50 ? `M${n(x - 4.4)} ${n(y - .8)} l-1.8 -1.3` : `M${n(x + 4.4)} ${n(y - .8)} l1.8 -1.3`, T, 1.3) : '');

  // humor: de -2 (furioso) a 2 (contente)
  function dentro(d, h = 0) {
    const [p, ps, lab] = PELE[d.p], cor = CABELO[d.c || 0], [atras, frente] = d.chapeu ? ['', ''] : CAB[d.cab || 'curto'](...cor), q = d.f || 'oval', y = 44, sob = d.c === 7 || d.c === 6 ? CABELO[6][0] : cor[0], fino = d.ela ? 1.8 : 2.5, br = [2.6, 1.5, 0, -.5, -1.2][h + 2], fora = [-1.4, -.6, 0, .2, .6][h + 2];
    const boca = h >= 2 ? P('M42.6 56.6 C45 63 55 63 57.4 56.6 C53 58 47 58 42.6 56.6Z', '#fff') + S('M42.6 56.6 C45 63 55 63 57.4 56.6 C53 58 47 58 42.6 56.6Z', lab, 1.7) : S({ '-2': 'M43.6 60 Q50 55.4 56.4 60', '-1': 'M44 58.8 Q50 56.8 56 58.8', 0: 'M44 58 H56', 1: 'M43.4 57.2 Q50 61.6 56.6 57.2' }[h], lab, d.ela ? 2.6 : 2.1);
    return atras + P('M42 58 L42 74 C44 80 56 80 58 74 L58 58Z', ps) + P('M30 82 L42 70 H58 L70 82 L62 95 H38Z', ps) + ROUPA[d.r[0]](d.r[1], d.r[2]) + (d.colar ? S('M38 75 C42 86 58 86 62 75', d.colar, 1.8, 'stroke-dasharray=".1 3"') : '') +
      E(30.4, 46, 3.4, 5, p) + E(69.6, 46, 3.4, 5, ps) + P(FACE[q], p) + P(LADO[q], ps, 'opacity=".42"') +
      (d.ela || h > 0 ? C(37.6, 52.4, 3.6, lab, 'opacity=".2"') + C(62.4, 52.4, 3.6, lab, 'opacity=".2"') : '') + (d.velho ? S('M36.6 50 Q39.6 52.4 43.6 50.6 M56.4 50.6 Q60.4 52.4 63.4 50 M40.4 54.4 Q39 57 39.8 60 M59.6 54.4 Q61 57 60.2 60 M43 32 H57', ps, 1.1, 'opacity=".8"') : '') + (d.sardas ? rep([[37, 50], [40, 51.6], [43, 50.4], [57, 50.4], [60, 51.6], [63, 50]], ([x, yy]) => C(x, yy, .6, ps)) : '') +
      (d.barba && d.barba !== 'bigode' ? BARBA[d.barba](cor[0], q) : '') + olho(41.6, y, h, d.o || '#4a3020', d.ela) + olho(58.4, y, h, d.o || '#4a3020', d.ela) +
      S(`M${36.2} ${n(38.2 + fora * -1)} Q${40.6} ${n(36 + br * .3)} ${46.2} ${n(37.6 + br)} M${63.8} ${n(38.2 + fora * -1)} Q${59.4} ${n(36 + br * .3)} ${53.8} ${n(37.6 + br)}`, sob, fino) + S('M50.6 44.6 C49.6 48 47.4 50.4 47.6 51.8 C48.6 53.2 51.4 53.2 52.6 52.2', ps, 1.6) + boca + (d.barba === 'bigode' ? BARBA.bigode(cor[0]) : '') +
      (h <= -2 ? S('M48.6 36.6 v2.6 M51.4 36.6 v2.6', ps, 1.1) : '') + (d.oc ? oculos(d.oc, y) : '') + (d.chapeu ? CHAPEU[d.chapeu[0]](d.chapeu[1], d.chapeu[2]) : frente) + (d.brinco ? C(30, 53, 2.1, d.brinco) + C(70, 53, 2.1, d.brinco) : '');
  }

  // ---------- governantes inventados ----------
  const LIDER = {
    BRA: { p: 3, c: 0, cab: 'cachos', ela: 1, r: ['blazer', '#1f7a5c', '#fbf3dc'], brinco: '#e8c270' }, ARG: { p: 1, c: 1, cab: 'laterais', f: 'redondo', barba: 'bigode', velho: 1, r: ['terno', '#33475b', '#5fa9c6'] },
    MEX: { p: 2, c: 0, cab: 'ondas', ela: 1, r: ['blazer', '#a8324a', '#f7e3c0'], brinco: '#2f8f6b' }, USA: { p: 4, c: 6, cab: 'chanel', ela: 1, velho: 1, r: ['blazer', '#2c4a7c', '#fff'], colar: '#fff' },
    CAN: { p: 0, c: 2, cab: 'lado', barba: 'cheia', r: ['terno', '#5a3d2a', '#a8203a'], o: '#3f6f8a' }, PRT: { p: 1, c: 6, cab: 'tras', f: 'longo', barba: 'rala', velho: 1, r: ['terno', '#22303f', '#2f8f6b'] },
    ESP: { p: 1, c: 0, cab: 'longo', ela: 1, r: ['blazer', '#7c1d33', '#22303f'], brinco: '#e8c270' }, FRA: { p: 0, c: 1, cab: 'pixie', ela: 1, f: 'longo', r: ['gola', '#22304f'], o: '#5a7a4a' },
    GBR: { p: 0, c: 8, cab: 'lado', f: 'reto', barba: 'bigode', r: ['terno', '#3d4650', '#6b2f6b'], o: '#3f7f9a' }, DEU: { p: 0, c: 0, cab: 'franjinha', ela: 1, oc: 'vermelho', r: ['blazer', '#4a5b70', '#e9eef0'], o: '#4a6f8a' },
    ITA: { p: 1, c: 0, cab: 'topete', f: 'reto', barba: 'rala', r: ['terno', '#1f2a3a', '#c4204f'] }, RUS: { p: 0, c: 1, cab: 'entradas', f: 'reto', barba: 'cheia', r: ['terno', '#2f3a48', '#7c1d33'], o: '#4a6f6a' },
    CHN: { p: 1, c: 6, cab: 'tras', f: 'longo', oc: 'dourado', velho: 1, r: ['gola', '#3a4452'] }, IND: { p: 3, c: 0, cab: 'coque', ela: 1, r: ['sari', '#de8a3f', '#2f7f6a'], brinco: '#e8c270' },
    JPN: { p: 1, c: 7, cab: 'lado', f: 'longo', velho: 1, r: ['terno', '#4a4458', '#8fa9b8'] }, KOR: { p: 0, c: 0, cab: 'franja', r: ['terno', '#26407a', '#dfe6ea'] },
    ZAF: { p: 5, c: 0, cab: 'crespo', ela: 1, f: 'redondo', r: ['vestido', '#dda92a', '#1f7a5c'], brinco: '#c4204f', colar: '#c4204f' }, POL: { p: 0, c: 4, cab: 'chanel', ela: 1, oc: 'redondo', r: ['blazer', '#a8324a', '#fff'], o: '#4f86a8' },
    UKR: { p: 0, c: 2, cab: 'rabo', ela: 1, r: ['camisa', '#4a6b52'], o: '#5a8a6a' }, TUR: { p: 2, c: 0, cab: 'curto', barba: 'cheia', r: ['terno', '#33475b', '#c4504f'] },
    IRN: { p: 2, c: 6, cab: 'curto', barba: 'cheia', velho: 1, r: ['terno', '#4a4a42', '', '#dfe6ea'] }, ISR: { p: 1, c: 1, cab: 'cachos', ela: 1, oc: 'quadrado', r: ['blazer', '#33688a', '#fff'] },
    SAU: { p: 2, c: 0, chapeu: ['gutra', '#f6f3ea', '#22252b'], barba: 'cavanhaque', r: ['tunica', '#f3efe4', '#d9cfb4'] }, EGY: { p: 2, c: 0, cab: 'raso', f: 'redondo', barba: 'bigode', oc: 'quadrado', r: ['terno', '#6b5638', '#22303f'] },
    NGA: { p: 5, c: 0, chapeu: ['gele', '#8465b3', '#e8c270'], ela: 1, f: 'redondo', r: ['vestido', '#8465b3', '#e8c270'], brinco: '#e8c270' }, PAK: { p: 2, c: 0, cab: 'topete', barba: 'cavanhaque', f: 'longo', r: ['colete', '#2f5f4a'] },
    IDN: { p: 2, c: 0, cab: 'coque', ela: 1, f: 'redondo', r: ['batique', '#8a4a2e', '#e8c270'], brinco: '#fff' }, AUS: { p: 1, c: 4, cab: 'pixie', ela: 1, sardas: 1, r: ['blazer', '#2f8f8a', '#fff'], o: '#4f86a8' },
    PRK: { p: 1, c: 6, cab: 'entradas', f: 'longo', oc: 'quadrado', velho: 1, r: ['farda', '#5f6b42', '#dda92a'] }, VEN: { p: 3, c: 1, cab: 'afro', ela: 1, r: ['blazer', '#dda92a', '#22303f'], brinco: '#1f6f93' }
  };
  const CONSELHEIRA = { p: 2, c: 6, cab: 'coque', ela: 1, oc: 'dourado', velho: 1, r: ['blazer', '#4a3a6b', '#f7e3c0'], brinco: '#e8c270' };

  // ---------- o seu personagem ----------
  const OPCOES = {
    pele: PELE.map((c, i) => [i, c[0]]), cor: CABELO.map((c, i) => [i, c[0]]),
    cabelo: ['curto', 'lado', 'topete', 'franja', 'bagunca', 'raso', 'crespo', 'entradas', 'careca', 'pixie', 'chanel', 'franjinha', 'longo', 'ondas', 'cachos', 'afro', 'rabo', 'coque', 'trancas'],
    rosto: ['oval', 'reto', 'redondo', 'longo'], oculos: ['', 'redondo', 'quadrado', 'dourado', 'vermelho'], barba: ['', 'rala', 'cheia', 'cavanhaque', 'bigode'],
    roupa: [['terno', '#22303f', '#c4204f'], ['terno', '#33688a', '#f2c14e'], ['terno', '#5a4a42', '#2f8f6b'], ['blazer', '#c4204f', '#fff'], ['blazer', '#1f7a5c', '#fbf3dc'], ['blazer', '#8465b3', '#fff'], ['gola', '#2f3a48'], ['camisa', '#58a0bd'], ['vestido', '#dda92a', '#fff'], ['batique', '#7c1d33', '#e8c270']]
  };
  const PADRAO = { pele: 1, cor: 0, cabelo: 'lado', rosto: 'oval', oculos: '', barba: '', roupa: 0, cilios: 0 };
  let meu = { ...PADRAO };
  const doMeu = m => ({ p: m.pele, c: m.cor, cab: m.cabelo, f: m.rosto, oc: m.oculos, barba: m.barba, r: OPCOES.roupa[m.roupa] || OPCOES.roupa[0], ela: m.cilios });
  // só aceita opções que existem: o rosto vem do que foi guardado no aparelho
  const limpa = m => { const o = { ...PADRAO }; if (!m || typeof m !== 'object') return o; for (const k of ['pele', 'cor']) if (OPCOES[k][m[k]]) o[k] = +m[k]; for (const k of ['cabelo', 'rosto', 'oculos', 'barba']) if (OPCOES[k].includes(m[k])) o[k] = m[k]; if (OPCOES.roupa[m.roupa]) o.roupa = +m.roupa; o.cilios = m.cilios ? 1 : 0; return o; };
  function sorteio() {
    const s = l => l[Math.floor(Math.random() * l.length)], ela = Math.random() < .5, velho = Math.random() < .25;
    return { pele: s([0, 1, 2, 3, 4, 5]), cor: velho ? s([6, 7]) : s([0, 0, 1, 1, 2, 3, 4, 8]), cabelo: s(ela ? OPCOES.cabelo.slice(9) : OPCOES.cabelo.slice(0, 9)), rosto: s(OPCOES.rosto), oculos: Math.random() < .3 ? s(OPCOES.oculos.slice(1)) : '', barba: !ela && Math.random() < .45 ? s(OPCOES.barba.slice(1)) : '', roupa: s(ela ? [3, 4, 5, 8, 9] : [0, 1, 2, 6, 7]), cilios: ela ? 1 : 0 };
  }
  const caixa = (t, titulo) => `<svg class="rosto" viewBox="6 -2 88 101" preserveAspectRatio="xMidYMax slice" ${titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true"'}>${t}</svg>`;
  return {
    OPCOES, LIDER, sorteio, limpa, get meu() { return meu; }, set meu(m) { meu = limpa(m); },
    eu: (h = 1) => dentro(doMeu(meu), h), meuSvg: (h = 1, m = meu) => caixa(dentro(doMeu(m), h)),
    svg: (id, h = 0, titulo) => LIDER[id] ? caixa(dentro(LIDER[id], h), titulo) : '', conselheira: (h = 1) => caixa(dentro(CONSELHEIRA, h)),
    humor: r => r > 55 ? 2 : r > 15 ? 1 : r > -20 ? 0 : r > -55 ? -1 : -2
  };
})();
