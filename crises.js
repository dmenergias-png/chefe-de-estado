// As crises. Nos textos, {do:A} vira "do México", "da França"...; A e B são outros países e M é o do jogador.
// ef: efeito na hora. depois: o que volta meses mais tarde (em: de quantos a quantos meses; ch: chance, de 0 a 1).
// Medidores: caixa (% da economia), eco, aprov, forca, prest, tensao. Recursos: r0 energia, r1 comida, r2 indústria, r3 tecnologia. relA e relB: relação com A e B.
// se: só aparece quando a condição vale (comum: vale quase sempre). quem: quais países entram na história. faz: algo a mais, além dos medidores.
const CRISES = [
  { id: 'navio', t: 'Navio apreendido', x: 'A guarda costeira {do:A} prendeu um navio {do:M} e diz que ele pescava em águas proibidas. As famílias dos marinheiros pedem uma resposta.', op: [
    { t: 'Negociar em silêncio', x: 'O navio volta em poucos dias, sem alarde.', ef: { caixa: -.03, aprov: 1, relA: 3 }, depois: { em: [3, 7], ch: .7, x: 'A imprensa descobriu o acordo secreto sobre o navio apreendido.', ef: { aprov: -5, prest: -2 } } },
    { t: 'Levar à ONU', x: 'O processo começa devagar, mas o mundo elogia a calma.', ef: { aprov: -2, prest: 3, relA: -4 }, depois: { em: [4, 8], x: 'A ONU deu razão ao seu país no caso do navio.', ef: { aprov: 4, prest: 2 } } },
    { t: 'Mandar a marinha', x: 'Seus navios cercam a área e o barco é solto. O povo aplaude e os vizinhos se preocupam.', ef: { aprov: 6, forca: 1, prest: -3, tensao: 5, relA: -14 } }] },
  { id: 'enchente', t: 'Enchente', x: 'Choveu em três dias o que era esperado para dois meses. Cidades inteiras estão debaixo d’água.', op: [
    { t: 'Pagar tudo pelo governo', x: 'Abrigos, comida e obras chegam rápido.', ef: { caixa: -.5, aprov: 6 } },
    { t: 'Pedir ajuda de fora', x: 'Aviões com equipes e remédios pousam de vários países.', ef: { caixa: -.15, aprov: 2, prest: -2, tensao: -2 } },
    { t: 'Deixar com as cidades', x: 'As prefeituras não dão conta, e as imagens correm o país.', ef: { aprov: -8, eco: -.3 }, depois: { em: [2, 5], x: 'As cidades da enchente continuam destruídas, e os moradores protestam.', ef: { aprov: -4 } } }] },
  { id: 'greve', t: 'Greve nos transportes', x: 'Motoristas e ferroviários pararam. Eles pedem aumento, e os mercados começam a ficar vazios.', op: [
    { t: 'Dar o aumento', x: 'Tudo volta a andar no mesmo dia.', ef: { caixa: -.3, aprov: 2 }, depois: { em: [2, 5], ch: .6, x: 'Outras categorias viram o aumento dos transportes e pediram o mesmo.', ef: { caixa: -.25 } } },
    { t: 'Negociar um meio-termo', x: 'São duas semanas de prateleiras vazias até o acordo sair.', ef: { caixa: -.12, eco: -.4, aprov: -1 } },
    { t: 'Proibir a greve', x: 'As estradas reabrem à força. A raiva fica.', ef: { aprov: -6, prest: -3 }, depois: { em: [3, 6], x: 'Os sindicatos lembraram a greve proibida com uma marcha enorme.', ef: { aprov: -4, eco: -.2 } } }] },
  { id: 'apagao', t: 'Apagão', x: 'Uma falha derrubou a energia de metade do país. Os técnicos avisam: sem mudanças, vai acontecer de novo.', op: [
    { t: 'Reformar a rede', x: 'É caro, mas a rede fica mais forte.', ef: { caixa: -.4, r0: 8, aprov: 1 } },
    { t: 'Racionar por dois meses', x: 'Ruas escuras e fábricas em meio turno.', ef: { eco: -.7, aprov: -5 } },
    { t: 'Remendar e seguir', x: 'A luz volta no mesmo dia.', ef: { caixa: -.05, aprov: 1 }, depois: { em: [3, 8], ch: .75, x: 'A rede remendada caiu de novo, agora por quatro dias.', ef: { eco: -.8, aprov: -7 } } }] },
  { id: 'gripe', t: 'Uma gripe diferente', x: 'Hospitais relatam uma gripe nova, que se espalha depressa. Ainda não se sabe se é grave.', op: [
    { t: 'Comprar vacinas já', x: 'O país se prepara antes dos outros.', ef: { caixa: -.35, aprov: 1 }, depois: { em: [2, 4], x: 'A gripe passou quase sem casos graves, graças às vacinas.', ef: { aprov: 5, prest: 3 } } },
    { t: 'Fechar escolas e estádios', x: 'Os casos caem, e a paciência também.', ef: { eco: -.8, aprov: -3 } },
    { t: 'Pedir calma e esperar', x: 'A vida segue normal, por enquanto.', ef: {}, depois: { em: [1, 3], ch: .6, x: 'A gripe encheu os hospitais, e o governo foi acusado de demorar.', ef: { aprov: -10, eco: -.6, caixa: -.2 } } }] },
  { id: 'ministro', t: 'Escândalo no governo', x: 'Um jornal publicou que alguém do seu ministério recebeu dinheiro de uma empreiteira.', op: [
    { t: 'Demitir hoje', x: 'A resposta rápida agrada, mas o ministério para por semanas.', ef: { aprov: 3, eco: -.4 } },
    { t: 'Abrir uma investigação', x: 'Você promete ir até o fim, doa a quem doer.', ef: { aprov: -3, prest: 2 }, depois: { em: [3, 6], x: 'A investigação da empreiteira terminou com culpados presos e dinheiro devolvido.', ef: { aprov: 5, caixa: .1 } } },
    { t: 'Defender em público', x: 'Seu grupo político fica unido em volta de você.', ef: { aprov: -1, eco: .1 }, depois: { em: [2, 5], ch: .65, x: 'Apareceu um vídeo que prova o caso da empreiteira que você defendeu.', ef: { aprov: -11, prest: -4 } } }] },
  { id: 'hackers', t: 'Ataque digital', x: 'Bancos e hospitais ficaram fora do ar. Os criminosos pedem resgate, e há pistas de que agem a partir {do:A}.', op: [
    { t: 'Pagar o resgate', x: 'Os sistemas voltam em horas.', ef: { caixa: -.1, aprov: -2 }, depois: { em: [4, 9], ch: .6, x: 'Os mesmos criminosos digitais voltaram, porque já sabem que o seu país paga.', ef: { caixa: -.2, aprov: -5 } } },
    { t: 'Reconstruir com defesa nova', x: 'É uma semana difícil, e uma lição aprendida.', ef: { caixa: -.25, eco: -.2, r3: 6 } },
    { t: 'Acusar o governo {do:A}', x: 'A acusação sai em todos os jornais, sem prova definitiva.', ef: { aprov: 4, tensao: 4, prest: -2, relA: -13 } }] },
  { id: 'comida', t: 'Comida cara', x: 'O preço do pão e do arroz subiu um terço em dois meses. As filas nos bancos de alimentos crescem.', op: [
    { t: 'Pagar parte da conta', x: 'O preço cai para quem compra e pesa no caixa.', ef: { caixa: -.4, aprov: 5 } },
    { t: 'Congelar os preços', x: 'O povo comemora na primeira semana.', ef: { aprov: 5 }, depois: { em: [2, 4], x: 'Com o preço congelado, os produtores pararam de vender e a comida sumiu das lojas.', ef: { aprov: -8, eco: -.5, r1: -5 } } },
    { t: 'Ajudar quem planta', x: 'Leva tempo, mas a próxima colheita promete.', ef: { caixa: -.2, aprov: -3, r1: 8 } }] },
  { id: 'banco', t: 'Banco por um fio', x: 'O terceiro maior banco do país pode quebrar até sexta-feira. Milhões de pessoas têm conta nele.', op: [
    { t: 'Salvar o banco', x: 'O dinheiro das famílias está seguro. O dos acionistas também, e isso revolta.', ef: { caixa: -.7, aprov: -3 } },
    { t: 'Garantir só as contas pequenas', x: 'O banco fecha, e as famílias recebem tudo de volta.', ef: { caixa: -.35, eco: -.5, aprov: 2 } },
    { t: 'Deixar quebrar', x: 'As filas nas agências dão a volta no quarteirão.', ef: { eco: -1.6, aprov: -8 } }] },
  { id: 'abrigo', t: 'Pedido de abrigo', x: 'Um terremoto {no:A} deixou milhares de pessoas sem casa. Muitas pedem para ficar no seu país por um tempo.', op: [
    { t: 'Receber todos', x: 'Escolas viram abrigos, e o mundo agradece.', ef: { caixa: -.25, aprov: -3, prest: 6, relA: 12 }, depois: { em: [6, 10], x: 'Muitos dos abrigados do terremoto abriram negócios e contratam gente.', ef: { eco: .4, aprov: 2 } } },
    { t: 'Mandar ajuda para lá', x: 'Barracas, médicos e comida seguem no mesmo dia.', ef: { caixa: -.12, prest: 2, relA: 7 } },
    { t: 'Fechar a fronteira', x: 'Parte do povo aplaude. As fotos da fronteira rodam o mundo.', ef: { aprov: 3, prest: -7, relA: -9 } }] },
  { id: 'jazida', t: 'Tesouro no subsolo', x: 'Foi achada uma jazida enorme de minério para baterias, bem debaixo de uma reserva natural.', op: [
    { t: 'Explorar já', x: 'As máquinas chegam na semana seguinte.', ef: { caixa: .5, eco: .5, aprov: -5, prest: -4 }, depois: { em: [5, 9], ch: .5, x: 'Um rio perto da nova mina ficou contaminado.', ef: { aprov: -6, caixa: -.2 } } },
    { t: 'Explorar com regras duras', x: 'Demora mais e rende menos, mas quase todos aceitam.', ef: { caixa: -.1, aprov: -1 }, depois: { em: [6, 10], x: 'A mina de minério para baterias começou a produzir sem estragar a reserva.', ef: { caixa: .35, eco: .3, r2: 5 } } },
    { t: 'Proteger a reserva', x: 'A decisão vira notícia no mundo inteiro.', ef: { aprov: 3, prest: 5 } }] },
  { id: 'fabrica', t: 'Fábrica de mudança', x: 'A maior fábrica de carros do país ameaça se mudar para o território {do:A}. São 20 mil empregos.', op: [
    { t: 'Dar desconto nos impostos', x: 'A fábrica fica, e outras empresas anotam a ideia.', ef: { caixa: -.25, aprov: 2, relA: -3 }, depois: { em: [3, 7], ch: .6, x: 'Mais empresas ameaçaram ir embora para ganhar desconto nos impostos.', ef: { caixa: -.25 } } },
    { t: 'Treinar os trabalhadores', x: 'A fábrica vai, e os funcionários aprendem outra profissão.', ef: { caixa: -.15, aprov: -3, r2: -4, r3: 7, relA: 3 } },
    { t: 'Deixar ir', x: 'A cidade da fábrica fica em silêncio.', ef: { aprov: -6, eco: -.4, r2: -6, relA: 5 } }] },
  { id: 'estudantes', t: 'Estudantes nas ruas', x: 'Universidades ocupadas em todo o país. Os estudantes pedem mais vagas e professores.', op: [
    { t: 'Receber os líderes', x: 'Sai da conversa um plano de novas vagas.', ef: { caixa: -.25, aprov: 4, r3: 4 } },
    { t: 'Prometer para depois', x: 'As ocupações acabam com a sua palavra.', ef: { aprov: 2 }, depois: { em: [4, 7], x: 'Os estudantes cobraram a promessa das vagas, que não saiu do papel.', ef: { aprov: -7 } } },
    { t: 'Mandar desocupar', x: 'As imagens da polícia nos campi correm o mundo.', ef: { aprov: -6, prest: -4 } }] },
  { id: 'espiao', t: 'Agente secreto', x: 'A polícia prendeu uma pessoa que passava segredos militares para o governo {do:A}. Quase ninguém sabe ainda.', op: [
    { t: 'Trocar em segredo', x: 'A troca acontece numa ponte, de madrugada.', ef: { forca: 1, relA: 5 }, depois: { em: [4, 8], ch: .5, x: 'Um livro revelou a troca secreta de agentes.', ef: { aprov: -5 } } },
    { t: 'Contar tudo na televisão', x: 'O país se une contra a espionagem.', ef: { aprov: 5, tensao: 4, relA: -14 } },
    { t: 'Usar para passar mentiras', x: 'Os segredos falsos seguem viagem.', ef: { forca: 3 }, depois: { em: [3, 6], ch: .5, x: 'O truque dos segredos falsos foi descoberto, e as reclamações chegaram à ONU.', ef: { prest: -5, tensao: 3, relA: -12 } } }] },
  { id: 'onu', t: 'Voto na ONU', x: 'Os governos {do:A} e {do:B} brigam por direitos de pesca. A votação está empatada e falta o seu voto.', op: [
    { t: 'Votar com {o:A}', x: 'Um lado agradece, e o outro anota.', ef: { prest: 1, relA: 11, relB: -12 } },
    { t: 'Votar com {o:B}', x: 'Um lado agradece, e o outro anota.', ef: { prest: 1, relA: -12, relB: 11 } },
    { t: 'Propor dividir a área', x: 'Dá trabalho, e ninguém sai feliz. Mas a briga esfria.', ef: { caixa: -.05, aprov: -1, prest: 3, tensao: -4, relA: 2, relB: 2 } },
    { t: 'Não votar', x: 'A votação é adiada, e os dois lados reclamam de você.', ef: { prest: -3, relA: -3, relB: -3 } }] },
  { id: 'oleo', t: 'Óleo na praia', x: 'Um petroleiro rachou perto da costa. A mancha chega às praias em dois dias.', op: [
    { t: 'Limpar e cobrar depois', x: 'Milhares de pessoas limpam a areia dia e noite.', ef: { caixa: -.25, aprov: 4 }, depois: { em: [5, 9], ch: .7, x: 'A justiça mandou a dona do petroleiro pagar pela limpeza.', ef: { caixa: .25, aprov: 2 } } },
    { t: 'Exigir que a empresa limpe', x: 'A empresa promete, e a mancha anda mais rápido que a promessa.', ef: { aprov: -4, eco: -.2 } },
    { t: 'Proibir petroleiros velhos', x: 'O mar agradece, e a energia fica mais cara.', ef: { aprov: 2, prest: 3, r0: -5 } }] },
  { id: 'robos', t: 'Robôs no trabalho', x: 'Empresas trocam atendentes e motoristas por máquinas inteligentes. Quem perdeu o emprego pede uma lei.', op: [
    { t: 'Cobrar imposto das máquinas', x: 'O dinheiro vai para quem perdeu o emprego.', ef: { caixa: .2, aprov: 3, r3: -7, eco: -.3 } },
    { t: 'Pagar cursos', x: 'As salas de aula lotam à noite.', ef: { caixa: -.2, aprov: 1, r3: 5 } },
    { t: 'Não se meter', x: 'As empresas crescem, e as filas de emprego também.', ef: { eco: .5, aprov: -6 } }] },
  { id: 'jogos', t: 'Os jogos podem ser aqui', x: 'Seu país pode receber o maior campeonato esportivo do mundo. A resposta é para hoje.', op: [
    { t: 'Aceitar', x: 'O povo vai às ruas comemorar.', ef: { caixa: -.5, aprov: 6, prest: 5 }, depois: { em: [6, 11], x: 'As obras do campeonato custaram mais do que o previsto, mas os turistas já chegam.', ef: { caixa: -.3, eco: .5 } } },
    { t: 'Dividir com {o:A}', x: 'Cada país fica com uma parte da festa e da conta.', ef: { caixa: -.25, aprov: 1, prest: 3, relA: 10 } },
    { t: 'Recusar', x: 'Você diz que há coisas mais urgentes. Muitos torcedores discordam.', ef: { aprov: -4 } }] },
  { id: 'ponte', t: 'A ponte caiu', x: 'Uma ponte antiga desabou de madrugada. Outras cinquenta têm a mesma idade.', op: [
    { t: 'Consertar todas', x: 'O país vira um canteiro de obras.', ef: { caixa: -.5, aprov: 3, eco: .4 } },
    { t: 'Fechar as mais perigosas', x: 'O trânsito piora, mas ninguém corre risco.', ef: { eco: -.4, aprov: -3 } },
    { t: 'Refazer só esta', x: 'A ponte nova fica pronta em tempo recorde.', ef: { caixa: -.08, aprov: 1 }, depois: { em: [4, 10], ch: .5, x: 'Outra ponte antiga desabou, e o país lembrou dos avisos.', ef: { aprov: -11, eco: -.3 } } }] },
  { id: 'lua', t: 'Convite para a Lua', x: 'O governo {do:A} convida o seu país para construir uma base na Lua. O convite inclui a conta.', op: [
    { t: 'Entrar na missão', x: 'Uma pessoa do seu país vai pisar na Lua.', ef: { caixa: -.4, prest: 6, r3: 8, relA: 9 } },
    { t: 'Oferecer só cientistas', x: 'Seus especialistas ganham um lugar na equipe.', ef: { caixa: -.1, prest: 1, r3: 3, relA: 3 } },
    { t: 'Dizer não', x: 'O dinheiro fica em casa. Os cientistas lamentam.', ef: { aprov: 1, prest: -3, relA: -4 } }] },
  { id: 'incendio', t: 'Fumaça no horizonte', x: 'O fogo avança pela floresta há nove dias. A fumaça já escureceu a capital.', op: [
    { t: 'Mandar o exército apagar', x: 'Soldados trocam fuzis por mangueiras.', ef: { caixa: -.25, aprov: 4, forca: -1 } },
    { t: 'Aceitar aviões {do:A}', x: 'Os aviões chegam antes do jantar.', ef: { caixa: -.05, relA: 8, prest: -2 } },
    { t: 'Punir quem desmata', x: 'As multas chegam a gente importante.', ef: { caixa: .05, prest: 6, aprov: -2, r1: -5 } }] },
  { id: 'policia', t: 'Noites perigosas', x: 'Os assaltos na capital dobraram em seis meses. As lojas fecham às cinco da tarde.', op: [
    { t: 'Contratar mais polícia', x: 'Há uma viatura em cada esquina movimentada.', ef: { caixa: -.3, aprov: 4 } },
    { t: 'Cuidar dos bairros esquecidos', x: 'Luz nas ruas, quadras e cursos à noite. O resultado demora.', ef: { caixa: -.25, aprov: -2 }, depois: { em: [5, 9], x: 'Os bairros que receberam luz, quadras e cursos ficaram mais seguros.', ef: { aprov: 8, eco: .2 } } },
    { t: 'Pôr o exército nas ruas', x: 'Os assaltos param. As brincadeiras na calçada também.', ef: { aprov: 5, prest: -5 }, depois: { em: [2, 5], ch: .5, x: 'Um erro do exército nas ruas feriu inocentes.', ef: { aprov: -10, prest: -4 } } }] },
  { id: 'aposentadoria', t: 'A conta dos avós', x: 'O povo vive mais, o que é ótimo. A conta das aposentadorias cresceu junto, o que é um problema.', op: [
    { t: 'Aumentar a idade', x: 'O país para por dois dias em protesto. A lei passa.', ef: { aprov: -8 }, depois: { em: [5, 9], x: 'A mudança na aposentadoria aliviou as contas do governo.', ef: { caixa: .8, eco: .2 } } },
    { t: 'Cobrar mais de quem ganha mais', x: 'Os ricos reclamam em voz alta, e alguns fazem as malas.', ef: { caixa: .35, eco: -.5, aprov: 1 } },
    { t: 'Deixar para o próximo governo', x: 'Todos sorriem para a foto.', ef: { aprov: 2 }, depois: { em: [4, 8], x: 'A conta das aposentadorias chegou antes do próximo governo.', ef: { caixa: -.6 } } }] },
  { id: 'remedio', t: 'O remédio de três milhões', x: 'Um remédio novo cura uma doença rara em crianças. Cada dose custa três milhões de dólares, e a fábrica fica {no:A}.', op: [
    { t: 'Pagar as doses', x: 'Duzentas famílias telefonam para agradecer.', ef: { caixa: -.25, aprov: 4 } },
    { t: 'Copiar a fórmula', x: 'Em três meses, a dose custa o preço de um almoço.', ef: { aprov: 6, r3: 2, prest: -3, relA: -14 } },
    { t: 'Comprar junto com outros países', x: 'Vinte países negociam como um só. As famílias esperam.', ef: { caixa: -.08, prest: 3, aprov: -3 }, depois: { em: [3, 5], x: 'A compra em grupo derrubou o preço do remédio raro.', ef: { aprov: 5 } } }] },
  { id: 'moradia', t: 'Prédios vazios', x: 'Há 200 mil apartamentos fechados e 100 mil famílias sem casa.', op: [
    { t: 'Construir casas populares', x: 'Bairros inteiros nascem na borda das cidades.', ef: { caixa: -.5, aprov: 5, eco: .4 } },
    { t: 'Cobrar imposto de imóvel vazio', x: 'Muitas janelas se acendem. Muitos donos também.', ef: { caixa: .15, aprov: 2, eco: -.5 } },
    { t: 'Pagar parte do aluguel', x: 'As famílias se mudam na mesma semana.', ef: { caixa: -.2, aprov: 4 }, depois: { em: [3, 6], ch: .6, x: 'Com a ajuda do governo, os donos aumentaram os aluguéis.', ef: { aprov: -5, caixa: -.1 } } }] },
  { id: 'estatua', t: 'A estátua de volta', x: 'O governo {do:A} pede a devolução de uma estátua levada há 150 anos. Ela é a peça mais famosa do seu maior museu.', op: [
    { t: 'Devolver com festa', x: 'Uma multidão espera a estátua no aeroporto de lá.', ef: { relA: 16, prest: 4, aprov: -4 } },
    { t: 'Emprestar por dez anos', x: 'Os advogados discutem até o tamanho da caixa.', ef: { caixa: -.03, relA: 6, aprov: -1 } },
    { t: 'Ficar com a estátua', x: 'O museu bate recorde de visitas.', ef: { aprov: 3, prest: -2, relA: -11 } }] },
  { id: 'final', t: 'Final contra o rival', x: 'Seu país enfrenta a seleção {do:A} na final do campeonato. As duas torcidas já brigaram no aeroporto.', op: [
    { t: 'Ver o jogo ao lado do outro líder', x: 'Vocês dividem a pipoca e o nervosismo.', ef: { relA: 9, tensao: -2, aprov: -2 } },
    { t: 'Provocar antes do jogo', x: 'A provocação vira música de arquibancada.', ef: { aprov: 5, relA: -11, tensao: 2 } },
    { t: 'Decretar feriado', x: 'O país para. As fábricas também.', ef: { aprov: 4, eco: -.4 } }] },
  { id: 'ilha', t: 'Uma ilha nova', x: 'Um vulcão no fundo do mar criou uma ilha bem no limite entre as suas águas e as {do:A}. Ela ainda está quente.', op: [
    { t: 'Fincar a bandeira hoje', x: 'A bandeira derrete um pouco, mas fica.', ef: { aprov: 6, relA: -15, tensao: 4 } },
    { t: 'Dividir ao meio', x: 'É o primeiro lugar do mundo a nascer com fronteira.', ef: { relA: 10, prest: 2, aprov: -3 } },
    { t: 'Deixar para os cientistas', x: 'Os primeiros moradores são um biólogo e um caranguejo.', ef: { caixa: -.08, prest: 4, r3: 4, aprov: -1 } }] },
  { id: 'satelite', t: 'Vai cair', x: 'Um satélite velho do seu país vai cair em dois dias, provavelmente no território {do:A}.', op: [
    { t: 'Avisar e pagar os estragos', x: 'Caiu num campo de beterrabas. A conta foi salgada.', ef: { caixa: -.15, relA: 6, prest: 2 } },
    { t: 'Avisar e desejar sorte', x: 'O aviso cabe em uma folha só.', ef: { relA: -7 } },
    { t: 'Não contar a ninguém', x: 'São dois dias de silêncio na sala de controle.', ef: {}, depois: { em: [1, 2], ch: .6, x: 'Os restos do satélite que você escondeu caíram ao lado de uma escola vazia {no:A}.', ef: { relA: -22, prest: -8, tensao: 4 } } }] },
  { id: 'cachorro', t: 'O cachorro do palácio', x: 'O cachorro do palácio mordeu o embaixador {do:A} diante das câmeras. O cachorro tem mais fãs do que você.', op: [
    { t: 'Mandar flores e desculpas', x: 'O embaixador aceita, de longe.', ef: { relA: 4, aprov: -1 } },
    { t: 'Fazer piada', x: 'A piada é boa. O embaixador não acha.', ef: { aprov: 4, relA: -9 } },
    { t: 'Mandar o cachorro para o campo', x: 'O embaixador fica satisfeito. As crianças do país, nem um pouco.', ef: { relA: 10, aprov: -6 } }] },
  { id: 'canal', t: 'O canal entupido', x: 'Um navio do tamanho de quatro campos de futebol encalhou num canal por onde passa metade das suas compras.', op: [
    { t: 'Mandar rebocadores', x: 'O navio sai no quinto dia, e a sua equipe vira notícia no mundo.', ef: { caixa: -.15, prest: 4 } },
    { t: 'Comprar por outros caminhos', x: 'Chega tudo, mais caro.', ef: { caixa: -.3, aprov: 3 } },
    { t: 'Esperar', x: 'Os dias passam, e as prateleiras esvaziam.', ef: { eco: -.6, aprov: -3 } }] },
  { id: 'passaporte', t: 'Passaporte à venda', x: 'Uma bilionária procurada pela polícia {do:A} oferece uma fortuna para virar cidadã do seu país.', op: [
    { t: 'Vender o passaporte', x: 'O depósito cai na mesma tarde.', ef: { caixa: .4, relA: -14, prest: -5 } },
    { t: 'Entregar à polícia {do:A}', x: 'O avião decola com ela e dois agentes.', ef: { relA: 13 } },
    { t: 'Fingir que não viu', x: 'Uma mansão na praia ganha moradora nova.', ef: { caixa: .15 }, depois: { em: [2, 6], ch: .6, x: 'A bilionária procurada foi fotografada numa praia do seu país.', ef: { aprov: -6, relA: -10 } } }] },
  { id: 'arquivos', t: 'Caixas lacradas', x: 'Acharam papéis de 60 anos atrás: o exército testou remédios em soldados sem avisar ninguém.', op: [
    { t: 'Abrir tudo e pedir perdão', x: 'Os velhos soldados ouvem o pedido de pé.', ef: { caixa: -.2, prest: 5, forca: -2, aprov: 1 } },
    { t: 'Abrir daqui a dez anos', x: 'Os historiadores reclamam, com razão.', ef: { aprov: -1 }, depois: { em: [3, 7], ch: .6, x: 'Os papéis sobre os testes em soldados vazaram.', ef: { aprov: -8, prest: -3 } } },
    { t: 'Queimar as caixas', x: 'A fumaça sobe de madrugada.', ef: { forca: 1 }, depois: { em: [2, 8], ch: .5, x: 'Uma funcionária contou que o governo queimou os papéis dos testes em soldados.', ef: { aprov: -14, prest: -8 } } }] },
  { id: 'gafanhotos', t: 'Nuvem de gafanhotos', x: 'Uma nuvem de gafanhotos do tamanho de uma cidade vem {do:A}. Em um dia, ela come o que 35 mil pessoas comem.', op: [
    { t: 'Combater junto com o governo {do:A}', x: 'Os aviões dos dois países se revezam.', ef: { caixa: -.15, relA: 9, r1: -2 } },
    { t: 'Colher tudo antes', x: 'Metade ainda estava verde.', ef: { r1: -6, aprov: 1 } },
    { t: 'Espalhar veneno', x: 'Os gafanhotos caem. As abelhas também.', ef: { caixa: -.05, aprov: 2, prest: -3 }, depois: { em: [4, 8], x: 'Sem abelhas, as frutas sumiram dos pomares.', ef: { r1: -7, aprov: -4 } } }] },
  { id: 'aviao', t: 'Avião perdido', x: 'Um avião militar {do:A} entrou no seu céu sem permissão. O piloto diz que errou o caminho.', op: [
    { t: 'Mostrar a saída', x: 'Dois caças acompanham o avião até a fronteira.', ef: { relA: 5, tensao: -1, aprov: -2 } },
    { t: 'Obrigar a pousar', x: 'O piloto desce, e o avião é examinado parafuso por parafuso.', ef: { forca: 2, r3: 2, aprov: 3, relA: -13, tensao: 4 } },
    { t: 'Pedir explicações na ONU', x: 'A explicação tem 40 páginas e nenhuma resposta.', ef: { prest: 3, relA: -5 } }] },
  { id: 'sol', t: 'Um mar de painéis', x: 'Uma empresa {do:A} quer cobrir uma região seca do seu país com painéis solares. Metade da energia seria sua.', op: [
    { t: 'Aceitar', x: 'Do espaço, a região brilha.', ef: { r0: 7, relA: 6, aprov: -3 } },
    { t: 'Fazer sem eles', x: 'Custa mais, e a energia é toda sua.', ef: { caixa: -.5, r0: 13, relA: -3 } },
    { t: 'Proteger a região', x: 'Os lagartos agradecem.', ef: { prest: 3, aprov: 1, relA: -4 } }] },
  { id: 'filme', t: 'O filme', x: 'Um filme feito {no:A} mostra o seu país como um lugar ridículo. É o mais visto do ano, inclusive nas suas cidades.', op: [
    { t: 'Proibir o filme', x: 'Agora todo mundo quer ver.', ef: { aprov: -2, prest: -4, relA: -6 } },
    { t: 'Convidar o diretor para jantar', x: 'A continuação do filme fala bem da comida.', ef: { prest: 3, relA: 5, aprov: -2 } },
    { t: 'Pagar um filme melhor', x: 'O seu tem mais cavalos e menos público.', ef: { caixa: -.12, aprov: 3 } }] },
  { id: 'quatro', t: 'Semana de quatro dias', x: 'Um abaixo-assinado com nove milhões de nomes pede folga toda sexta-feira, sem cortar salário.', op: [
    { t: 'Aprovar para todos', x: 'Na primeira sexta-feira, os parques lotam.', ef: { aprov: 8, eco: -1 } },
    { t: 'Testar em uma cidade', x: 'A cidade escolhida vira a mais invejada do país.', ef: { caixa: -.06, aprov: -2 }, depois: { em: [6, 10], x: 'O teste da semana de quatro dias deu certo: menos faltas e a mesma produção.', ef: { aprov: 5, eco: .3 } } },
    { t: 'Recusar', x: 'Na sexta-feira seguinte, muita gente fica doente ao mesmo tempo.', ef: { aprov: -5, eco: .1 } }] },
  { id: 'celular', t: 'Celular na escola', x: 'Os professores pedem para proibir celulares na sala de aula. Os alunos já organizaram um protesto, pelo celular.', op: [
    { t: 'Proibir', x: 'No recreio, as crianças redescobrem a bola.', ef: { aprov: -3 }, depois: { em: [5, 8], x: 'Sem celular na sala, as notas dos alunos subiram.', ef: { r3: 5, aprov: 3 } } },
    { t: 'Dar um computador a cada aluno', x: 'As aulas ficam mais animadas, e a conta também.', ef: { caixa: -.3, aprov: 3, r3: 5 } },
    { t: 'Deixar cada escola decidir', x: 'Cada escola decide de um jeito, e ninguém reclama com você.', ef: {} }] },
  { id: 'lixo', t: 'Navio de lixo', x: 'Um navio vindo {do:A} trouxe mil toneladas de lixo no lugar das máquinas que uma empresa daqui comprou.', op: [
    { t: 'Mandar de volta', x: 'O navio vai. O cheiro fica mais uma semana.', ef: { relA: -7, aprov: 3 } },
    { t: 'Queimar para gerar energia', x: 'A usina trabalha dia e noite, e os moradores fecham as janelas.', ef: { r0: 5, aprov: -5 } },
    { t: 'Cobrar uma multa em silêncio', x: 'Eles pagam para ninguém saber.', ef: { caixa: .15, relA: 2 }, depois: { em: [2, 6], ch: .5, x: 'A história do navio de lixo apareceu na televisão.', ef: { aprov: -7 } } }] },
  { id: 'cabo', t: 'Internet lenta', x: 'O cabo que liga o país à internet foi cortado no fundo do mar. Um navio {do:A} passou por ali na mesma noite.', op: [
    { t: 'Investigar sem barulho', x: 'Os mergulhadores levam três semanas.', ef: { eco: -.3, aprov: -1 }, depois: { em: [1, 3], x: 'A investigação mostrou que foi uma âncora solta que cortou o cabo da internet.', ef: { prest: 3, relA: 7 } } },
    { t: 'Acusar o governo {do:A}', x: 'A acusação chega antes de a internet voltar.', ef: { aprov: 4, eco: -.2, relA: -14, tensao: 4 } },
    { t: 'Instalar três cabos novos', x: 'Um corte só não derruba mais o país.', ef: { caixa: -.35, r3: 6 } }] },
  { id: 'bateria', t: 'Descoberta na garagem', x: 'Duas estudantes inventaram uma bateria que dura um mês. Uma empresa {do:A} ofereceu uma fortuna por ela.', op: [
    { t: 'Cobrir a oferta', x: 'A fábrica nasce na cidade das duas.', ef: { caixa: -.4, r3: 9, r2: 3, aprov: 1 } },
    { t: 'Deixar vender', x: 'As duas ficam ricas e mudam de país.', ef: { caixa: .1, relA: 6, aprov: -3 } },
    { t: 'Proibir a venda', x: 'A bateria fica. A vontade de inventar, nem tanto.', ef: { r3: 4, aprov: -4, relA: -7 } }] },
  { id: 'capacetes', t: 'Capacetes azuis', x: 'A ONU pede soldados para proteger civis em um país distante, depois de uma guerra longa.', op: [
    { t: 'Mandar um batalhão', x: 'Os soldados partem com a bandeira no ombro.', ef: { forca: -2, caixa: -.15, prest: 6, tensao: -4 } },
    { t: 'Mandar médicos', x: 'O hospital de lona atende mil pessoas por dia.', ef: { caixa: -.1, prest: 3, tensao: -1 } },
    { t: 'Dizer que não dá', x: 'A lista de voluntários fica mais curta.', ef: { prest: -4, aprov: 1 } }] },
  { id: 'turistas', t: 'Turistas demais', x: 'A cidade mais bonita do país recebe dez visitantes para cada morador. Os moradores estão indo embora.', op: [
    { t: 'Cobrar entrada', x: 'A cidade vira o museu mais caro do mundo.', ef: { caixa: .15, prest: -2, aprov: -1 } },
    { t: 'Limitar o número', x: 'Dá para ouvir os sinos de novo.', ef: { eco: -.4, aprov: 4 } },
    { t: 'Construir mais hotéis', x: 'Os hotéis tapam a vista que todos vieram ver.', ef: { eco: .5, aprov: -4 } }] },
  { id: 'carta', t: 'Uma carta a lápis', x: 'Uma menina de oito anos escreveu: a escola dela não tem teto, e quando chove a aula acaba.', op: [
    { t: 'Consertar a escola dela', x: 'O teto fica pronto em dez dias. Ela manda um desenho.', ef: { caixa: -.01, aprov: 2 }, depois: { em: [3, 6], ch: .65, x: 'Outras mil crianças escreveram sobre escolas sem teto.', ef: { aprov: -6 } } },
    { t: 'Consertar todas', x: 'São sete mil telhados até o fim do ano.', ef: { caixa: -.4, aprov: 5, r3: 3 } },
    { t: 'Responder com uma carta', x: 'Sua letra não convence uma menina de oito anos.', ef: { aprov: -3 } }] },
  { id: 'medicos', t: 'Cidades sem médico', x: 'Quinhentas cidades não têm nenhum médico. O governo {do:A} oferece cinco mil dos seus.', op: [
    { t: 'Aceitar os médicos de fora', x: 'Na primeira semana, há fila só para conhecer o doutor.', ef: { caixa: -.2, aprov: 3, relA: 9, prest: -1 } },
    { t: 'Pagar mais aos médicos daqui', x: 'Alguns aceitam trocar a praia pela poeira.', ef: { caixa: -.4, aprov: 5 } },
    { t: 'Atender por vídeo', x: 'Funciona onde a internet chega.', ef: { caixa: -.1, r3: 3, aprov: -3 } }] },
  { id: 'represa', comum: 1, se: e => Regras.pais(e.pais).viz.some(v => !e.ocup.includes(v)), quem: e => ({ A: Regras.sorteia(e, Regras.pais(e.pais).viz.filter(v => !e.ocup.includes(v))) }), t: 'A represa rio acima', x: 'O governo {do:A} começou uma represa num rio que corre para o seu país. A água vai diminuir.', op: [
    { t: 'Propor dividir a energia', x: 'A represa ganha dois donos.', ef: { caixa: -.25, r0: 5, relA: 9 } },
    { t: 'Levar ao tribunal internacional', x: 'As obras param enquanto os juízes leem.', ef: { relA: -8, prest: 2 }, depois: { em: [5, 9], ch: .6, x: 'O tribunal mandou o governo {do:A} garantir a sua parte da água.', ef: { aprov: 4, prest: 2, r1: 3 } } },
    { t: 'Deixar construir', x: 'O rio fica mais fino a cada mês.', ef: { relA: 5, r1: -7, aprov: -3 } }] },
  { id: 'rebanho', t: 'Febre nas fazendas', x: 'Uma doença ataca o gado de uma região. Não pega em gente, mas acaba com as vendas para fora.', op: [
    { t: 'Sacrificar o rebanho e pagar', x: 'Os criadores choram, e recebem.', ef: { caixa: -.35, r1: -3, prest: 3 } },
    { t: 'Cercar a região', x: 'Ninguém entra e ninguém sai, nem a cavalo.', ef: { r1: -2, aprov: -3 }, depois: { em: [2, 4], ch: .4, x: 'A febre do gado passou pela cerca e chegou a outras regiões.', ef: { r1: -8, eco: -.3 } } },
    { t: 'Não contar a ninguém', x: 'Os navios de carne partem como sempre.', ef: {}, depois: { em: [1, 4], ch: .7, x: 'O governo {do:A} descobriu a doença do gado que você escondeu.', ef: { prest: -9, relA: -12, r1: -6 } } }] },

  // ---------- nascem da situação do seu governo ----------
  { id: 'credores', se: e => e.caixa < -5, t: 'Os credores batem à porta', x: 'Quem emprestou dinheiro ao seu governo quer garantias até o fim do mês.', op: [
    { t: 'Cortar gastos já', x: 'Postos fecham, obras param, e os credores sorriem.', ef: { caixa: .7, aprov: -7, eco: -.3 } },
    { t: 'Pedir mais prazo', x: 'Eles aceitam, com juros maiores.', ef: { caixa: .25, prest: -4 }, depois: { em: [5, 9], x: 'Venceu o prazo extra da dívida, com os juros combinados.', ef: { caixa: -.55 } } },
    { t: 'Fabricar mais dinheiro', x: 'As máquinas rodam a noite toda. O problema some, por enquanto.', ef: { caixa: 1 }, depois: { em: [2, 4], x: 'Com dinheiro demais na rua, os preços dispararam.', ef: { aprov: -9, eco: -.8 } } }] },
  { id: 'vaias', se: e => e.aprov < 32, t: 'Vaias no estádio', x: 'Seu rosto apareceu no telão, e 60 mil pessoas vaiaram por dois minutos.', op: [
    { t: 'Acenar e sorrir', x: 'O sorriso amarelo vira figurinha no país inteiro.', ef: { aprov: -1 } },
    { t: 'Descer e falar com a torcida', x: 'Você ouve de tudo por uma hora. No fim, alguém oferece um sanduíche.', ef: { aprov: 5 }, depois: { em: [1, 2], ch: .45, x: 'Um vídeo mostrou a sua segurança empurrando torcedores no estádio.', ef: { aprov: -6 } } },
    { t: 'Proibir telões nos estádios', x: 'A proibição vira a piada do ano.', ef: { aprov: -4, prest: -2 } }] },
  { id: 'jantar', se: e => e.aprov < 25, t: 'Jantar suspeito', x: 'Três ministros jantaram em segredo com a oposição. O garçom ouviu a palavra “substituição”.', op: [
    { t: 'Demitir os três', x: 'De manhã, três gabinetes estão vazios. O governo anda devagar por semanas.', ef: { aprov: 3, eco: -.5 } },
    { t: 'Oferecer cargos à oposição', x: 'A oposição ganha dois ministérios e baixa o tom.', ef: { caixa: -.3, aprov: 5, prest: -2 } },
    { t: 'Aparecer no jantar seguinte', x: 'Você entra na hora da sobremesa. Ninguém termina o prato.', ef: { prest: 2, aprov: 1 }, depois: { em: [2, 5], ch: .5, x: 'Os ministros do jantar suspeito deixaram o governo falando mal de você.', ef: { aprov: -7 } } }] },
  { id: 'camisetas', se: e => e.aprov > 68 && Regime.eleito(e), t: 'Seu rosto nas camisetas', x: 'Com o povo do seu lado, o seu partido sugere mudar a lei para você governar por mais tempo.', op: [
    { t: 'Recusar na televisão', x: 'O discurso dura três minutos e vai parar nos livros de escola. Metade do partido para de falar com você.', ef: { prest: 5, aprov: -2 } },
    { t: 'Deixar o assunto crescer', x: 'Faixas aparecem nas ruas. Ninguém sabe quem pagou.', ef: { aprov: 3, prest: -4 }, depois: { em: [2, 4], ch: .7, x: 'Milhares de pessoas marcharam contra a ideia de esticar o seu mandato.', ef: { aprov: -11 } } },
    { t: 'Usar o apoio numa reforma difícil', x: 'Entre aplausos, a reforma passa em uma semana.', ef: { aprov: -7 }, faz: e => { e.reforma = Math.max(e.reforma, Math.min(2.5, e.reforma + .7)); } }] },
  { id: 'cofre', se: e => e.caixa > 5, t: 'Cofre cheio', x: 'Sobrou dinheiro, e todo mundo tem uma ideia para ele.', op: [
    { t: 'Devolver ao povo', x: 'Cada família recebe um depósito de surpresa.', ef: { caixa: -.9, aprov: 7, eco: .3 } },
    { t: 'Guardar para o futuro', x: 'O dinheiro fica num fundo, rendendo devagar.', ef: { caixa: -.8, prest: 3, aprov: -1 }, depois: { em: [9, 14], x: 'O fundo para o futuro rendeu mais do que o esperado.', ef: { caixa: 1.2, prest: 2 } } },
    { t: 'Deixar onde está', x: 'O cofre continua cheio, e as reclamações também.', ef: { aprov: -4 } }] },
  { id: 'radar', se: e => e.tensao > 62, t: 'Quatro minutos', x: 'O radar mostra algo vindo do território {do:A}. Pode ser um míssil ou um bando de gansos. Você tem quatro minutos.', op: [
    { t: 'Esperar a confirmação', x: 'Eram gansos. A sala inteira volta a respirar.', ef: { prest: 2, tensao: -1, forca: -1 } },
    { t: 'Telefonar para o governo {do:A}', x: 'Do outro lado, a voz está tão assustada quanto a sua. Eram gansos.', ef: { relA: 7, tensao: -5, aprov: -2 } },
    { t: 'Pôr as tropas em alerta máximo', x: 'As sirenes tocam no país inteiro. Eram gansos.', ef: { forca: 2, aprov: 2, tensao: 8, relA: -8 } }] },
  { id: 'fogocruzado', se: e => e.outras.length > 0, quem: e => ({ A: e.outras[0].A, B: e.outras[0].B }), t: 'A guerra dos outros', x: 'A guerra entre os governos {do:A} e {do:B} fechou rotas de navios. Os dois lados perguntam com quem você está.', op: [
    { t: 'Com nenhum: abrir um corredor de ajuda', x: 'Caminhões brancos atravessam a fronteira com remédios.', ef: { caixa: -.2, prest: 5, relA: 4, relB: 4, tensao: -2 } },
    { t: 'Vender armas aos dois', x: 'As fábricas fazem hora extra. A sua consciência também.', ef: { caixa: .5, prest: -8, tensao: 5 } },
    { t: 'Com o governo {do:A}', x: 'Um lado agradece em público. O outro jura não esquecer.', ef: { relA: 16, relB: -20, tensao: 3 } },
    { t: 'Com o governo {do:B}', x: 'Um lado agradece em público. O outro jura não esquecer.', ef: { relA: -20, relB: 16, tensao: 3 } }] },
  { id: 'base', se: e => e.trat.some(t => t.t === 'alianca'), quem: e => ({ A: Regras.sorteia(e, e.trat.filter(t => t.t === 'alianca')).com }), t: 'Um favor entre aliados', x: 'O governo {do:A} quer instalar uma base militar no seu território, por causa da aliança.', op: [
    { t: 'Autorizar a base', x: 'Em um mês há pista, radar e uma lanchonete.', ef: { forca: 5, relA: 12, aprov: -5, tensao: 4 } },
    { t: 'Autorizar por um ano', x: 'Eles aceitam, contando os dias.', ef: { forca: 2, relA: 4, aprov: -2 } },
    { t: 'Dizer não', x: 'O embaixador sai sem tomar o café.', ef: { aprov: 3, relA: -13 } }] },
  { id: 'cerco', se: e => Object.keys(e.sancE).length > 0, quem: e => ({ A: Object.keys(e.sancE)[0] }), t: 'Portos fechados', x: 'As sanções do governo {do:A} deixaram fábricas sem peças e farmácias sem remédios.', op: [
    { t: 'Comprar por caminhos tortos', x: 'Os navios trocam de bandeira no meio do mar.', ef: { caixa: -.2, eco: .4 }, depois: { em: [3, 7], ch: .5, x: 'A rota secreta para driblar as sanções foi descoberta.', ef: { prest: -6, relA: -8, tensao: 3 } } },
    { t: 'Produzir em casa', x: 'Sai caro e torto no começo. Depois, menos.', ef: { caixa: -.35, r2: 6, r3: 2, aprov: -1 } },
    { t: 'Pedir uma conversa', x: 'O primeiro encontro dura onze minutos. Já é alguma coisa.', ef: { relA: 11, aprov: -3 } }] },
  { id: 'cartas', se: e => e.guerras.length > 0, quem: e => ({ A: e.guerras[0].com }), t: 'A lista', x: 'As famílias querem saber quantos soldados morreram na guerra contra o governo {do:A}. O exército prefere não dizer.', op: [
    { t: 'Publicar os nomes', x: 'O país inteiro lê a lista em silêncio.', ef: { aprov: -3, prest: 4 } },
    { t: 'Esconder', x: 'As famílias começam a contar por conta própria.', ef: { aprov: 1 }, depois: { em: [2, 4], ch: .8, x: 'Os números escondidos da guerra vazaram.', ef: { aprov: -10, prest: -3 } } },
    { t: 'Ir até a frente de batalha', x: 'Você passa a noite com as tropas, sem câmeras. Alguém fotografa mesmo assim.', ef: { aprov: 2, eco: -.1 }, faz: e => { for (const g of e.guerras) g.moral = Math.min(100, g.moral + 12); } }] },
  { id: 'passeata', se: e => e.guerras.some(g => e.mes - g.desde > 3), quem: e => ({ A: e.guerras[0].com }), t: 'Um milhão de branco', x: 'Um milhão de pessoas de branco caminham em silêncio pela capital. Pedem o fim da guerra contra o governo {do:A}.', op: [
    { t: 'Receber os organizadores', x: 'Eles saem com um aperto de mão, e as tropas ficam em dúvida.', ef: { aprov: 5, forca: -1 }, faz: e => { for (const g of e.guerras) g.moral = Math.max(0, g.moral - 6); } },
    { t: 'Explicar por que o país luta', x: 'Metade do povo ouve até o fim.', ef: { aprov: -2 }, faz: e => { for (const g of e.guerras) g.moral = Math.min(100, g.moral + 6); } },
    { t: 'Proibir passeatas', x: 'As roupas brancas continuam nas janelas.', ef: { aprov: -7, prest: -5, forca: 1 } }] },
  { id: 'fila', se: e => e.eco < e.base.eco - .9, t: 'Quarenta mil na fila', x: 'Uma loja abriu 300 vagas, e 40 mil pessoas passaram a noite na calçada.', op: [
    { t: 'Abrir frentes de trabalho', x: 'Praças, estradas e escolas ganham gente nova de uniforme.', ef: { caixa: -.4, aprov: 5, eco: .4 } },
    { t: 'Aliviar o imposto de quem contrata', x: 'As vagas aparecem aos poucos.', ef: { caixa: -.25, eco: .6 } },
    { t: 'Pedir paciência', x: 'A fila continua lá no dia seguinte.', ef: { aprov: -6 } }] },
  { id: 'quente', se: e => e.eco > e.base.eco + 1.4, t: 'Economia quente demais', x: 'Sobra emprego, faltam braços, e os preços começaram a correr.', op: [
    { t: 'Esfriar com juros altos', x: 'Os empréstimos somem, e os preços param.', ef: { eco: -.8, aprov: -2, caixa: .1 } },
    { t: 'Chamar trabalhadores de fora', x: 'Os aviões chegam cheios de gente {do:A} e {do:B}.', ef: { eco: .2, relA: 5, relB: 5, aprov: -5 } },
    { t: 'Deixar ferver', x: 'As lojas vendem como nunca.', ef: { aprov: 4 }, depois: { em: [3, 6], ch: .7, x: 'Os preços subiram tanto que os salários não acompanharam.', ef: { aprov: -9, eco: -.6 } } }] },
  { id: 'urnas', se: e => Regime.eleito(e) && e.ate - e.mes < 13 && e.ate - e.mes > 3 && Regras.sistema(e.pais) !== 'partido', t: 'O boato da votação', x: 'Corre na internet que a próxima votação já tem resultado pronto. É mentira, mas a mentira corre bem.', op: [
    { t: 'Convidar observadores de fora', x: 'Gente de vinte países vai conferir tudo. Nem todos aqui gostam disso.', ef: { caixa: -.08, prest: 4, aprov: -2 } },
    { t: 'Processar quem espalha', x: 'Os processos viram mais assunto que o boato.', ef: { aprov: -3, prest: -3 }, depois: { em: [2, 3], x: 'A justiça provou que o boato da votação era pago por uma empresa.', ef: { aprov: 4 } } },
    { t: 'Não comentar', x: 'O silêncio passa despercebido, por enquanto.', ef: {}, depois: { em: [1, 3], ch: .55, x: 'O boato da votação cresceu, e metade do país acreditou.', ef: { aprov: -8 } } }] },
  { id: 'trigo', se: e => e.res[1] <= -15, t: 'O navio que não chegou', x: 'Seu país compra comida de fora, e três navios de trigo estão presos numa tempestade.', op: [
    { t: 'Abrir os estoques do governo', x: 'O pão continua quente e no mesmo preço.', ef: { aprov: 1 }, depois: { em: [2, 5], ch: .5, x: 'Com os estoques vazios, uma colheita ruim pegou o país desprevenido.', ef: { aprov: -7, caixa: -.2 } } },
    { t: 'Comprar de avião, pelo dobro', x: 'É o pão mais viajado da história.', ef: { caixa: -.35, aprov: 3 } },
    { t: 'Plantar mais em casa', x: 'Este ano aperta. Os próximos, menos.', ef: { caixa: -.2, r1: 9, aprov: -4 } }] },
  { id: 'gas', se: e => e.res[0] <= -15, t: 'A conta da energia', x: 'O governo {do:A} avisou que vai cobrar mais caro pela energia que vende ao seu país.', op: [
    { t: 'Pagar o novo preço', x: 'As luzes continuam acesas.', ef: { caixa: -.35, relA: 4 } },
    { t: 'Comprar {do:B}', x: 'O novo vendedor sorri de orelha a orelha.', ef: { caixa: -.2, relA: -8, relB: 9 } },
    { t: 'Construir usinas', x: 'As contas sobem até a primeira turbina girar.', ef: { caixa: -.35, r0: 9, aprov: -3 } }] }
];
