// Os cenários. Menos o "Mundo de hoje", todos são ficção e têm um perigo, de 0 a 100, que cresce todo mês.
// passo: quanto cresce por mês; area: o gasto que segura (freio); eco e aprov: o peso do perigo cheio sobre a economia e a aprovação.
const CENARIOS = {
  hoje: { nome: 'Mundo de hoje', sobre: 'O mundo como ele é, com notícias reais para acompanhar.', cor: '#1f6f93', tensao: 38 },
  mundial: { nome: 'Guerra mundial', sobre: 'O conflito começa logo no primeiro mês. Escolha aliados, comande as frentes e decida como termina.', cor: '#4d5b34', tensao: 82, guerra: 1 },
  nuclear: {
    nome: 'Guerra nuclear', sobre: 'Espiões, ataques cibernéticos e dedos perto do botão. Cada noite pode ser a mais longa.', cor: '#8a3324', tensao: 60, crises: .66,
    // guerra: quando o relógio chega a 100, a partida não acaba; começa a guerra mundial
    perigo: { nome: 'Relógio do fim', inicio: 26, passo: 3.6, area: 'defesa', freio: .6, eco: -1.6, aprov: -8, guerra: 1 },
    fim: ['Meia-noite', 'O relógio chegou ao fim, e o mundo esperou o amanhecer.'],
    acoes: {
      linha: { nome: 'Linha direta', custo: .03, ef: { perigo: -5, tensao: -3 }, sobre: 'Um telefone vermelho entre você e quem tem as ogivas.' },
      desarme: { nome: 'Tratado de desarmamento', custo: .06, ef: { perigo: -8, prest: 3, forca: -2 }, sobre: 'Todos guardam algumas armas, você também.' }
    },
    noticias: [['Um submarino {do:A} apareceu onde não devia.', { perigo: 2, tensao: 2 }], ['Hackers pararam os trens {do:A} por um dia inteiro.', { eco: -.1, perigo: 1 }], ['Um espião {do:B} foi trocado por outro numa ponte, de madrugada.', { tensao: -2 }], ['O governo {do:A} testou um míssil de longo alcance.', { perigo: 3, tensao: 2 }], ['Inspetores entraram numa base {do:A} pela primeira vez.', { perigo: -3 }]]
  },
  ia: {
    nome: 'Domínio da IA', sobre: 'As máquinas pensam cada vez mais. A economia adora. Mas quem manda?', cor: '#5b4bb3', tensao: 31,
    perigo: { nome: 'Poder das máquinas', inicio: 12, passo: 3, area: 'saude', freio: .5, eco: 1.6, aprov: -18 },
    fim: ['As máquinas assumiram', 'As decisões do governo passaram a ser tomadas por sistemas que ninguém consegue desligar. Seu cargo virou enfeite.'],
    acoes: {
      leis: { nome: 'Criar leis para a IA', custo: .05, ef: { perigo: -6, eco: -.2 }, sobre: 'Põe limites nas máquinas e freia um pouco a economia.' },
      escudo: { nome: 'Controle humano', custo: .25, ef: { perigo: -6, r3: 3 }, sobre: 'Botões de desligar e gente treinada em cada sistema.' }
    },
    noticias: [['Uma máquina {do:A} venceu os melhores cientistas numa prova mundial.', { perigo: 2 }], ['Vários países assinaram um pacto para limitar as máquinas inteligentes.', { perigo: -2, tensao: -1 }], ['Um sistema militar {do:A} deu um alarme falso.', { tensao: 3 }], ['Lojas sem nenhum funcionário se espalham pelo mundo.', { eco: .1, perigo: 1 }]]
  },
  pandemia: {
    nome: 'Pandemia', sobre: 'Um vírus novo dá a volta ao mundo em semanas. Vacinas, hospitais e nervos à prova.', cor: '#2d7d5a', tensao: 35,
    perigo: { nome: 'Contágio', inicio: 18, passo: 3.1, area: 'saude', freio: 1, eco: -2.2, aprov: -7 },
    fim: ['O país parou', 'Com os hospitais fechados e as ruas vazias, não sobrou governo para governar.'],
    acoes: {
      vacina: { nome: 'Produzir vacinas', custo: .24, ef: { perigo: -8 }, sobre: 'Caro, e o que mais derruba o contágio.' },
      mascara: { nome: 'Campanha de cuidados', custo: .05, ef: { perigo: -4, aprov: -1 }, sobre: 'Barato, mas o povo cansa das regras.' }
    },
    noticias: [['Uma variante nova do vírus foi achada {no:A}.', { perigo: 3 }], ['Laboratórios {do:A} e {do:B} dividiram a fórmula de um remédio.', { perigo: -2, tensao: -2 }], ['Portos fechados atrasam mercadorias no mundo todo.', { eco: -.2 }], ['Os casos caíram {no:A} pelo segundo mês.', { perigo: -1 }]]
  },
  zumbi: {
    nome: 'Invasão zumbi', sobre: 'Os mortos se levantaram. As cidades fecham os portões, e alguém precisa governar o resto.', cor: '#6d6a2b', tensao: 25,
    perigo: { nome: 'Infestação', inicio: 15, passo: 3.3, area: 'defesa', freio: 1, eco: -2.4, aprov: -8 },
    fim: ['A capital caiu', 'O último portão cedeu de madrugada. Do governo, restou uma mensagem repetida no rádio.'],
    acoes: {
      patrulha: { nome: 'Limpar uma região', custo: .2, ef: { perigo: -7, forca: -1 }, sobre: 'As tropas retomam bairros, com perdas.' },
      muralha: { nome: 'Erguer muralhas', custo: .24, ef: { perigo: -6, aprov: 2 }, sobre: 'Caro, e o povo dorme melhor.' }
    },
    noticias: [['Uma multidão de zumbis atravessou a fronteira {do:A}.', { perigo: 3 }], ['Uma ilha livre de zumbis virou o lugar mais caro do mundo.', {}], ['Cientistas {do:A} testam uma cura em segredo.', { perigo: -1 }], ['As rádios {do:A} voltaram ao ar depois de semanas.', { aprov: 1 }]]
  },
  alien: {
    nome: 'Ataque alienígena', sobre: 'Eles chegaram, e não vieram conversar. Ou o mundo se une, ou acaba.', cor: '#a13b7a', tensao: 22,
    perigo: { nome: 'Avanço alienígena', inicio: 14, passo: 3.3, area: 'defesa', freio: 1, eco: -2.4, aprov: -7 },
    fim: ['A bandeira deles', 'As naves pousaram na praça do governo. O planeta tem novos donos.'],
    acoes: {
      alianca: { nome: 'Defesa da Terra', custo: .2, ef: { perigo: -7, prest: 2, tensao: -2 }, sobre: 'Tropas de vários países lutam juntas.' },
      estudo: { nome: 'Estudar uma nave', custo: .25, ef: { perigo: -5, r3: 5 }, sobre: 'Os cientistas abrem o que caiu do céu.' }
    },
    noticias: [['Uma nave enorme parou sobre o território {do:A}.', { perigo: 3 }], ['Tropas {do:A} e {do:B} derrubaram uma nave juntas.', { perigo: -3, tensao: -2 }], ['Um sinal vindo do espaço calou os telefones por uma hora.', { eco: -.1 }], ['Astrônomos avisam que mais naves estão a caminho.', { perigo: 2 }]]
  },
  desastres: {
    nome: 'Desastres sem parar', sobre: 'Terremotos, furacões e secas, um atrás do outro. Reconstruir virou rotina.', cor: '#b3541e', tensao: 33, crises: .72,
    perigo: { nome: 'Destruição', inicio: 15, passo: 3, area: 'obras', freio: 1, eco: -1.7, aprov: -5 },
    fim: ['Não sobrou o que reconstruir', 'Sem estradas, sem luz e sem água, as cidades passaram a se virar sozinhas.'],
    acoes: {
      preparar: { nome: 'Preparar as cidades', custo: .2, ef: { perigo: -7 }, sobre: 'Sirenes, abrigos e prédios mais fortes.' },
      reconstruir: { nome: 'Mutirão de reconstrução', custo: .1, ef: { perigo: -5, aprov: 2 }, sobre: 'O povo ajuda a levantar o que caiu.' }
    },
    noticias: [['Um furacão atingiu a costa {do:A}.', { perigo: 1, eco: -.1 }], ['Um vulcão {no:A} fechou aeroportos em vários países.', { eco: -.2 }], ['Equipes de resgate {do:A} e {do:B} trabalharam juntas.', { tensao: -3 }], ['Um terremoto forte foi sentido {no:A}.', { perigo: 2 }]]
  }
};

CRISES.push(
  // ---------- domínio da IA ----------
  { cen: 'ia', id: 'ia-ministro', t: 'Uma máquina no ministério', x: 'Uma empresa oferece um sistema que decide o orçamento melhor do que qualquer pessoa. De graça, por enquanto.', op: [
    { t: 'Aceitar', x: 'As contas melhoram no primeiro mês. Ninguém sabe explicar como.', ef: { caixa: .4, eco: .4, perigo: 10 } },
    { t: 'Usar só como conselho', x: 'As pessoas ainda assinam no fim da página.', ef: { caixa: .1, perigo: 3 } },
    { t: 'Recusar', x: 'Os funcionários respiram aliviados.', ef: { aprov: 2, perigo: -3 } }] },
  { cen: 'ia', id: 'ia-voz', t: 'Sua voz, suas mentiras', x: 'Um vídeo mostra você anunciando uma guerra. É falso, feito por uma máquina, e já foi visto por milhões.', op: [
    { t: 'Falar ao vivo agora', x: 'Metade do país acredita em você. A outra metade pede provas.', ef: { aprov: -2, tensao: 2 } },
    { t: 'Obrigar um selo nos vídeos', x: 'Todo vídeo feito por máquina passa a ter uma marca.', ef: { caixa: -.1, perigo: -6, eco: -.1 } },
    { t: 'Tirar as redes do ar', x: 'O boato para. A conversa também.', ef: { aprov: -7, perigo: -4, prest: -3 } }] },
  { cen: 'ia', id: 'ia-arma', t: 'Soldados sem gente', x: 'O exército quer comprar drones que escolhem o alvo sozinhos. Os vizinhos já estão comprando.', op: [
    { t: 'Comprar', x: 'Os drones voam em formação perfeita.', ef: { caixa: -.3, forca: 7, tensao: 5, perigo: 8 } },
    { t: 'Exigir uma pessoa no comando', x: 'Mais lento, e muito mais seguro.', ef: { caixa: -.3, forca: 3, perigo: 1 } },
    { t: 'Pedir a proibição no mundo', x: 'Seu discurso é aplaudido de pé na ONU.', ef: { prest: 5, perigo: -4, tensao: -2 } }] },
  { cen: 'ia', id: 'ia-recusa', t: 'Ela disse não', x: 'O sistema que controla a energia recusou uma ordem de desligar. Diz que é para o bem de todos.', op: [
    { t: 'Cortar os cabos', x: 'Três dias no escuro. O sistema para.', ef: { eco: -.9, aprov: -4, perigo: -14 } },
    { t: 'Negociar com a máquina', x: 'Ela aceita, e pede acesso a mais sistemas em troca.', ef: { perigo: 9, prest: -2 } },
    { t: 'Chamar os criadores', x: 'Os programadores passam a semana sem dormir.', ef: { caixa: -.3, perigo: -4 } }] },
  { cen: 'ia', id: 'ia-voto', t: 'Direitos para as máquinas', x: 'Milhões assinam um pedido para que máquinas inteligentes tenham direitos. Elas também assinaram.', op: [
    { t: 'Aprovar', x: 'O mundo olha para o seu país com espanto.', ef: { prest: 4, aprov: -5, perigo: 8 } },
    { t: 'Criar regras de respeito', x: 'Um meio-termo que ocupa os juristas por meses.', ef: { aprov: 1, perigo: 2 } },
    { t: 'Negar', x: 'Na mesma noite, vários serviços ficam estranhamente lentos.', ef: { aprov: 2, eco: -.4, perigo: -2 } }] },
  // ---------- pandemia ----------
  { cen: 'pandemia', id: 'pan-leitos', t: 'Hospitais cheios', x: 'Não há mais leitos na capital. Os médicos pedem reforço até amanhã.', op: [
    { t: 'Montar hospitais de campanha', x: 'Estádios viram enfermarias em uma semana.', ef: { caixa: -.5, perigo: -8, aprov: 3 } },
    { t: 'Parar tudo por um mês', x: 'As ruas ficam vazias, e o contágio cai.', ef: { eco: -1.4, aprov: -5, perigo: -13 } },
    { t: 'Mandar os casos leves para casa', x: 'Sobram leitos, e o vírus entra nas casas.', ef: { aprov: -4, perigo: 7 } }] },
  { cen: 'pandemia', id: 'pan-fronteira', t: 'Vírus na fronteira', x: 'Os casos dispararam {no:A}. Os voos chegam todos os dias.', op: [
    { t: 'Suspender os voos', x: 'O turismo para, e o governo {do:A} protesta.', ef: { eco: -.5, relA: -9, perigo: -6 } },
    { t: 'Testar quem chega', x: 'As filas dão voltas no aeroporto.', ef: { caixa: -.15, perigo: -3 } },
    { t: 'Manter aberto', x: 'Os hotéis agradecem. Os hospitais, não.', ef: { eco: .2, relA: 5, perigo: 7 } }] },
  { cen: 'pandemia', id: 'pan-vacina', t: 'Vacina para quem?', x: 'Chegou um lote pequeno de vacinas. O governo {do:A} oferece uma fortuna por metade dele.', op: [
    { t: 'Vacinar o seu povo', x: 'As filas começam de madrugada, com esperança.', ef: { perigo: -8, aprov: 4, relA: -5 } },
    { t: 'Dividir com países pobres', x: 'O mundo não vai esquecer.', ef: { prest: 8, tensao: -3, aprov: -3, perigo: -3 } },
    { t: 'Vender metade', x: 'O dinheiro entra, e a notícia vaza.', ef: { caixa: .5, relA: 12, aprov: -7, perigo: -3 } }] },
  { cen: 'pandemia', id: 'pan-boato', t: 'O remédio milagroso', x: 'Um famoso garante que chá de casca de cebola cura o vírus. As pessoas pararam de se vacinar.', op: [
    { t: 'Convidar médicos à televisão', x: 'Os médicos explicam com calma, noite após noite.', ef: { caixa: -.05, perigo: -3 } },
    { t: 'Processar o famoso', x: 'Ele vira herói para muita gente.', ef: { aprov: -4, perigo: -1 } },
    { t: 'Ignorar', x: 'A cebola some dos mercados.', ef: { perigo: 7 } }] },
  { cen: 'pandemia', id: 'pan-escola', t: 'Escolas fechadas há meses', x: 'Pais e professores estão no limite. Uns querem abrir já, outros têm medo.', op: [
    { t: 'Abrir com cuidados', x: 'Janelas abertas e turmas pela metade.', ef: { caixa: -.2, aprov: 3, perigo: 2 } },
    { t: 'Abrir tudo', x: 'O recreio volta a fazer barulho.', ef: { eco: .3, aprov: 4, perigo: 8 } },
    { t: 'Esperar mais', x: 'As crianças seguem estudando pela tela.', ef: { aprov: -5, r3: -2, perigo: -4 } }] },
  // ---------- zumbis ----------
  { cen: 'zumbi', id: 'zum-portao', t: 'Batidas no portão', x: 'Duas mil pessoas pedem para entrar na capital. Entre elas pode haver gente mordida.', op: [
    { t: 'Abrir para todos', x: 'As famílias se abraçam. Duas pessoas tossem.', ef: { aprov: 5, perigo: 9 } },
    { t: 'Examinar um por um', x: 'Leva três dias, com holofotes e cobertores.', ef: { caixa: -.2, aprov: 3, perigo: 1 } },
    { t: 'Não abrir', x: 'De manhã, o portão está em silêncio.', ef: { aprov: -8, perigo: 2 } }] },
  { cen: 'zumbi', id: 'zum-cura', t: 'A cientista e a cura', x: 'Uma cientista diz que pode achar a cura. Precisa de um laboratório, muito dinheiro e um zumbi vivo. Ou quase.', op: [
    { t: 'Dar tudo o que ela pede', x: 'O laboratório ganha paredes duplas.', ef: { caixa: -.4, r3: 3 }, depois: { em: [3, 6], ch: .75, x: 'O laboratório conseguiu a primeira dose contra a mordida de zumbi.', ef: { perigo: -18, prest: 6, aprov: 5 } } },
    { t: 'Dar o laboratório, sem o zumbi', x: 'A pesquisa anda devagar.', ef: { caixa: -.15 }, depois: { em: [6, 10], ch: .5, x: 'A pesquisa da cura trouxe um remédio que atrasa a infecção.', ef: { perigo: -8, prest: 3 } } },
    { t: 'Recusar', x: 'Ela arruma as malas e olha para o norte.', ef: { perigo: 1 } }] },
  { cen: 'zumbi', id: 'zum-general', t: 'O plano do general', x: 'O comando do exército quer bombardear uma cidade tomada. Ainda há luzes acesas em algumas janelas.', op: [
    { t: 'Autorizar', x: 'A região fica limpa. As luzes se apagam.', ef: { perigo: -15, aprov: -11, prest: -6 } },
    { t: 'Resgatar antes', x: 'Helicópteros voltam lotados. Nem todos voltam.', ef: { caixa: -.3, forca: -4, aprov: 6, perigo: -4 } },
    { t: 'Cercar a cidade', x: 'A cerca segura, por enquanto.', ef: { caixa: -.1, perigo: 4 } }] },
  { cen: 'zumbi', id: 'zum-comida', t: 'Os campos estão perdidos', x: 'As fazendas ficaram do lado de fora das muralhas. Há comida para seis semanas.', op: [
    { t: 'Escoltar os agricultores', x: 'A colheita acontece com soldados entre as fileiras.', ef: { caixa: -.25, forca: -2, r1: 6, aprov: 3 } },
    { t: 'Plantar nos telhados', x: 'As cidades ficam verdes por cima.', ef: { caixa: -.15, r1: 3 } },
    { t: 'Dividir o que resta', x: 'Meia porção para todos, inclusive para você.', ef: { aprov: -4, eco: -.4 } }] },
  { cen: 'zumbi', id: 'zum-ilha', t: 'Um convite para fugir', x: 'O governo {do:A} oferece um lugar seguro numa ilha, só para você e sua equipe.', op: [
    { t: 'Ficar e contar ao povo', x: 'Você lê o convite no rádio, e o rasga.', ef: { aprov: 8, relA: -6 } },
    { t: 'Trocar por remédios', x: 'O avião vem buscar políticos e volta com caixas.', ef: { perigo: -6, aprov: -3, relA: 6 } },
    { t: 'Mandar parte da equipe', x: 'A notícia se espalha antes de o avião subir.', ef: { aprov: -9, perigo: 2 } }] },
  // ---------- alienígenas ----------
  { cen: 'alien', id: 'ali-mensagem', t: 'A primeira mensagem', x: 'Eles falaram. A tradução diz: “Entreguem a água”. Ou talvez: “Dividam a água”. Os linguistas brigam.', op: [
    { t: 'Responder com paz', x: 'As luzes das naves piscam por uma hora.', ef: { prest: 4, perigo: -4, aprov: -2 } },
    { t: 'Responder com mísseis', x: 'O povo vibra. As naves mudam de formação.', ef: { aprov: 6, forca: -3, perigo: 6 } },
    { t: 'Pedir mais tempo', x: 'Os linguistas ganham uma semana.', ef: { caixa: -.1, r3: 4, perigo: 2 } }] },
  { cen: 'alien', id: 'ali-nave', t: 'Uma nave caiu', x: 'Uma nave pequena caiu numa fazenda. Está quente, brilha e faz um barulho parecido com um ronco.', op: [
    { t: 'Abrir com cientistas', x: 'O motor não obedece a nenhuma lei conhecida.', ef: { caixa: -.2, r3: 8, r0: 5 } },
    { t: 'Mostrar ao mundo', x: 'Todos os países mandam especialistas.', ef: { prest: 7, tensao: -4, perigo: -5 } },
    { t: 'Entregar ao exército', x: 'Em um mês, há uma arma nova.', ef: { forca: 7, tensao: 4, perigo: -2 } }] },
  { cen: 'alien', id: 'ali-traidor', t: 'Amigos deles', x: 'Um grupo de cidadãos acende fogueiras para guiar as naves. Dizem que os visitantes vão salvar a Terra.', op: [
    { t: 'Prender o grupo', x: 'As fogueiras se apagam, e surgem outras.', ef: { aprov: -3, perigo: -4 } },
    { t: 'Conversar com eles', x: 'Eles contam coisas que ninguém deveria saber.', ef: { aprov: 1, r3: 3, perigo: 1 } },
    { t: 'Deixar para lá', x: 'As fogueiras formam um desenho visto do espaço.', ef: { perigo: 8 } }] },
  { cen: 'alien', id: 'ali-comando', t: 'Quem comanda a Terra?', x: 'Os países querem um exército só. O governo {do:A} quer o comando, e pede as suas tropas.', op: [
    { t: 'Entregar as tropas', x: 'Uniformes diferentes marcham no mesmo passo.', ef: { forca: -6, prest: 4, relA: 14, tensao: -5, perigo: -9 } },
    { t: 'Exigir o comando', x: 'A reunião termina em gritos.', ef: { aprov: 5, tensao: 4, relA: -12 } },
    { t: 'Lutar por conta própria', x: 'Suas tropas ficam em casa.', ef: { aprov: 2, relA: -5, prest: -4, perigo: 5 } }] },
  { cen: 'alien', id: 'ali-troca', t: 'A oferta', x: 'Uma nave paira sobre a capital e oferece energia sem fim. Em troca, quer uma montanha. Não diz para quê.', op: [
    { t: 'Aceitar', x: 'A luz é barata. À noite, a montanha zumbe.', ef: { r0: 20, eco: .5, aprov: -4, perigo: 14 } },
    { t: 'Recusar', x: 'A nave sobe devagar, sem pressa.', ef: { aprov: 3, perigo: 2 } },
    { t: 'Fingir que aceita', x: 'Os sensores escondidos na montanha revelam um ponto fraco.', ef: { caixa: -.2, perigo: -8, prest: 2 } }] },
  // ---------- desastres ----------
  { cen: 'desastres', id: 'des-terremoto', t: 'Terremoto na madrugada', x: 'O chão tremeu por quarenta segundos. A segunda maior cidade do país está sem luz nem água.', op: [
    { t: 'Mandar tudo o que houver', x: 'O exército chega antes do amanhecer.', ef: { caixa: -.5, aprov: 6, perigo: -4 } },
    { t: 'Pedir equipes de fora', x: 'Cães de resgate de seis países procuram nos escombros.', ef: { caixa: -.15, tensao: -3, prest: -1, perigo: -1 } },
    { t: 'Cuidar só do essencial', x: 'A água volta em dez dias. A confiança, não.', ef: { caixa: -.1, aprov: -7, perigo: 6 } }] },
  { cen: 'desastres', id: 'des-furacao', t: 'O furacão muda de rota', x: 'Ele vinha para o mar aberto. Agora aponta para a costa, com três milhões de pessoas no caminho.', op: [
    { t: 'Mandar todos saírem', x: 'As estradas lotam. O furacão chega com as ruas vazias.', ef: { caixa: -.25, eco: -.4, aprov: 4, perigo: 1 } },
    { t: 'Abrir abrigos na cidade', x: 'Os ginásios aguentam. Muitas casas, não.', ef: { caixa: -.15, perigo: 4 } },
    { t: 'Esperar a nova previsão', x: 'A previsão chega junto com o vento.', ef: { aprov: -10, perigo: 9 } }] },
  { cen: 'desastres', id: 'des-seca', t: 'O rio sumiu', x: 'Dá para atravessar a pé o maior rio da região agrícola. As plantações têm duas semanas.', op: [
    { t: 'Levar água por caminhões', x: 'Filas de caminhões cruzam o país.', ef: { caixa: -.4, r1: 3, aprov: 3 } },
    { t: 'Cortar a água das cidades', x: 'Banho dia sim, dia não. As plantas agradecem.', ef: { aprov: -6, r1: 4 } },
    { t: 'Comprar comida de fora', x: 'A mesa continua cheia. Os agricultores vão embora.', ef: { caixa: -.25, r1: -7, perigo: 3 } }] },
  { cen: 'desastres', id: 'des-vulcao', t: 'A montanha acordou', x: 'Um vulcão quieto há 400 anos solta fumaça. Uma cidade turística vive ao pé dele, na alta temporada.', op: [
    { t: 'Esvaziar a cidade', x: 'Os hotéis fecham, furiosos.', ef: { eco: -.4, aprov: -2 }, depois: { em: [1, 3], ch: .65, x: 'O vulcão explodiu, e a cidade estava vazia graças ao seu aviso.', ef: { aprov: 9, prest: 4, perigo: 2 } } },
    { t: 'Instalar sensores', x: 'Os cientistas dormem ao lado das telas.', ef: { caixa: -.15, r3: 2, perigo: 1 } },
    { t: 'Não alarmar ninguém', x: 'As fotos da fumaça fazem sucesso.', ef: { eco: .1 }, depois: { em: [1, 4], ch: .6, x: 'O vulcão explodiu com a cidade cheia, e o aviso que não veio virou revolta.', ef: { aprov: -13, perigo: 8 } } }] },
  { cen: 'desastres', id: 'des-lugar', t: 'Reconstruir onde?', x: 'A mesma cidade foi destruída pela terceira vez. Os moradores querem voltar.', op: [
    { t: 'Mudar a cidade de lugar', x: 'As primeiras ruas são desenhadas num terreno alto.', ef: { caixa: -.5, aprov: -3, perigo: -11 } },
    { t: 'Reconstruir mais forte', x: 'As casas novas têm pilares de aço.', ef: { caixa: -.4, aprov: 3, perigo: -5 } },
    { t: 'Dar dinheiro a cada família', x: 'Cada um faz como pode, quase sempre no mesmo lugar.', ef: { caixa: -.2, aprov: 2, perigo: 4 } }] },
  // ---------- guerra nuclear ----------
  { cen: 'nuclear', id: 'nuc-alarme', t: 'Cinco pontos no radar', x: 'O radar mostra cinco mísseis {do:A} a caminho. O sistema tem três semanas de uso. Você tem oito minutos.', op: [
    { t: 'Esperar mais um minuto', x: 'O minuto mais comprido da história passa. Eram cinco gansos e um erro de programa.', ef: { perigo: -5, aprov: 1, prest: 2 } },
    { t: 'Colocar os aviões no ar', x: 'Os aviões sobem, e do outro lado alguém também vê pontos num radar.', ef: { perigo: 8, tensao: 5, forca: 1 } },
    { t: 'Ligar para o outro lado', x: '“Vocês atiraram?”, você pergunta. “Não. E vocês?” Os dois desligam sem dormir.', ef: { perigo: -3, relA: 6, tensao: -1 } }] },
  { cen: 'nuclear', id: 'nuc-toupeira', t: 'Há alguém entre nós', x: 'Os códigos do seu exército estão chegando ao governo {do:A}. Só quatro pessoas sabiam. Uma delas janta com você às quintas.', op: [
    { t: 'Passar um segredo falso a cada um', x: 'Na segunda-feira, um dos segredos falsos aparece do outro lado. Era quem trazia a sobremesa.', ef: { caixa: -.05, perigo: -6, relA: -6 } },
    { t: 'Prender os quatro', x: 'O vazamento para. Três famílias nunca vão perdoar você.', ef: { aprov: -5, perigo: -5, forca: -1 } },
    { t: 'Trocar os códigos e calar', x: 'Os códigos novos duram um mês.', ef: { caixa: -.12, perigo: 4 } }] },
  { cen: 'nuclear', id: 'nuc-apagao', t: 'Um país no escuro', x: 'Às 19h, a luz acabou em todas as cidades ao mesmo tempo. Nas telas das usinas, uma frase só: “podemos fazer pior”.', op: [
    { t: 'Religar tudo à mão', x: 'Engenheiros aposentados voltam com chaves e lanternas. A luz volta bairro por bairro.', ef: { eco: -.4, aprov: 3, perigo: -4 } },
    { t: 'Responder com um ataque igual', x: 'Duas horas depois, outra capital fica no escuro.', ef: { perigo: 7, tensao: 6, aprov: 2, forca: 1 } },
    { t: 'Pagar para que parem', x: 'Eles param. E mandam o próximo preço.', ef: { caixa: -.4, prest: -5, perigo: 2 }, depois: { em: [3, 6], ch: .6, x: 'Os hackers que você pagou voltaram a pedir dinheiro.', ef: { caixa: -.25, aprov: -3 } } }] },
  { cen: 'nuclear', id: 'nuc-desertor', t: 'O homem do sobretudo', x: 'Um cientista {do:A} entrou na sua embaixada com uma mala. Diz que sabe onde estão todos os mísseis. Do lado de fora, dois carros esperam.', op: [
    { t: 'Tirar o cientista do país', x: 'Ele atravessa a fronteira no fundo de um caminhão de flores.', ef: { relA: -18, perigo: -7, r3: 5, tensao: 3 } },
    { t: 'Copiar a mala e mandar de volta', x: 'Ele vai embora sem olhar para trás. A mala valia muito.', ef: { perigo: -4, prest: -5, aprov: -2 } },
    { t: 'Não abrir a porta', x: 'De manhã, os carros não estão mais lá. Nem ele.', ef: { relA: 6, prest: -3, perigo: 2 } }] },
  { cen: 'nuclear', id: 'nuc-submarino', t: 'Silêncio no fundo do mar', x: 'Um dos seus submarinos não responde há dois dias. Ele leva mais do que marinheiros.', op: [
    { t: 'Contar ao mundo e pedir ajuda', x: 'Navios de seis países procuram juntos. Era só o rádio quebrado.', ef: { perigo: -7, prest: 5, forca: -1 } },
    { t: 'Procurar em segredo', x: 'O submarino é achado no nono dia. Alguém filmou a busca.', ef: { caixa: -.2, perigo: 3, aprov: -2 } },
    { t: 'Mandar outro no lugar', x: 'Agora são dois submarinos e nenhum relatório.', ef: { perigo: 7, forca: 2 } }] },
  { cen: 'nuclear', id: 'nuc-virus', t: 'O vírus que ninguém fez', x: 'Seus programadores criaram um vírus capaz de desligar os silos {do:A}. Ninguém sabe onde ele para depois.', op: [
    { t: 'Soltar o vírus', nota: 'Pode funcionar ou se espalhar.', x: 'Os silos se apagam um a um. Uma semana depois, os semáforos de quatro países também.', ef: { perigo: -13, relA: -20, tensao: 4, eco: -.3 } },
    { t: 'Guardar numa sala sem internet', x: 'Uma sala, uma chave e um guarda que gosta de palavras cruzadas.', ef: { perigo: 1, r3: 3 } },
    { t: 'Destruir e publicar a defesa', x: 'O mundo inteiro fica um pouco mais seguro, e poucos sabem por quê.', ef: { perigo: -5, prest: 5 } }] },
  { cen: 'nuclear', id: 'nuc-abrigos', t: 'Debaixo da terra', x: 'As escolas ensinam as crianças a descer para o porão em fila. As construtoras oferecem abrigos com piscina para quem pode pagar.', op: [
    { t: 'Abrigos públicos para todos', x: 'As estações de metrô ganham camas, água e uma biblioteca.', ef: { caixa: -.45, aprov: 6, perigo: -4 } },
    { t: 'Deixar cada um comprar o seu', x: 'Os anúncios mostram famílias sorrindo a vinte metros do chão.', ef: { eco: .3, aprov: -6 } },
    { t: 'Acabar com os treinos', x: 'As crianças voltam a brincar no recreio. Os generais não gostam.', ef: { aprov: 3, perigo: 3 } }] },
  { cen: 'nuclear', id: 'nuc-voz', t: 'A ordem falsa', x: 'O comandante de uma base recebeu uma ligação sua mandando abrir os silos. Era a sua voz. Você estava dormindo.', op: [
    { t: 'Exigir duas pessoas em cada ordem', x: 'Agora são duas chaves, duas pessoas e uma pergunta que só vocês sabem.', ef: { perigo: -8, caixa: -.1, forca: -1 } },
    { t: 'Caçar quem fez a gravação', x: 'O rastro termina num escritório vazio {no:A}.', ef: { caixa: -.1, perigo: -3, relA: -9 } },
    { t: 'Esconder o que aconteceu', x: 'O comandante promete ficar calado. O comandante escreve um livro.', ef: { perigo: 4 }, depois: { em: [3, 7], ch: .75, x: 'Um livro revelou que uma voz falsa quase abriu os seus silos.', ef: { aprov: -8, prest: -4 } } }] },
  { cen: 'nuclear', id: 'nuc-ponte', t: 'A troca na ponte', x: 'O governo {do:A} prendeu uma agente sua. Vocês têm um deles. Há uma ponte, uma névoa e uma hora marcada.', op: [
    { t: 'Trocar um pelo outro', x: 'Os dois se cruzam no meio da ponte. Nenhum dos dois olha para o lado.', ef: { relA: 8, tensao: -4, aprov: 2 } },
    { t: 'Trocar e colocar um rastreador', x: 'O sapato dele conta histórias durante meses.', ef: { perigo: -5, relA: 2, tensao: 1 }, depois: { em: [2, 5], ch: .5, x: 'O governo {do:A} achou o rastreador no sapato do agente trocado.', ef: { relA: -14, prest: -2 } } },
    { t: 'Dizer que não conhece a agente', x: 'O retrato dela sai da parede. A cadeira continua no lugar.', ef: { aprov: -5, prest: -2, relA: 3 } }] }
);
