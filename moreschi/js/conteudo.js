/*
  CONTEUDO DO SITE DA MORESCHI
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Lívia Moreschi",
  apelido: "Moreschi",

  // data em que voces se conheceram
  conhecemos: "2023-02-02T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-18T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "81f0c3aa5b30f97fecca4038c28f6af18266bd0c5897926915f98d3b8d316555",

  // fotos: arquivo, legenda, largura, altura e a legenda quebrada em linhas do cartaz (|)
  fotos: [
    ["antimachismo-uhulll.jpg", "antimachismo uhulll", 932, 1600, "antimachismo|uhulll"],
    ["binicio-venha-c-saude.jpg", "binicio venha c saude", 1034, 1600, "binicio venha|c saude"],
    ["bolo-do-cha-revelacao-do-binicio.jpg", "bolo do cha revelação do binicio", 1170, 1183, "bolo do cha revelação|do binicio"],
    ["bosao.jpg", "bosão", 1170, 1560, "bosão"],
    ["catepela.jpg", "catepela", 1170, 726, "catepela"],
    ["motinha-quebra-quebra.jpg", "motinha quebra quebra", 992, 604, "motinha|quebra quebra"],
    ["nosso-aniversario-em-conjunto.jpg", "nosso aniversário em conjunto", 1170, 1012, "nosso aniversário|em conjunto"],
    ["quando-voce-vinculou-nossa-morte.jpg", "quando você vinculou nossa morte", 1169, 878, "quando você vinculou|nossa morte"],
    ["vsf-so-vi-isso-agora.jpg", "vsf so vi isso agora", 1030, 1600, "vsf so vi|isso agora"]
  ],

  // o drinque: cada ingrediente e um pedaco da ficha
  receita: [
    { nome: "sair de casa", cor: "#1683d8", texto: "A primeira coisa que você me perguntou, lá na Ciranda, foi se eu saía de casa." },
    { nome: "funk", cor: "#ffe81f", texto: "Não pode faltar. Mais pra baixo tem uma MPC esperando a sua mão." },
    { nome: "fofoca", cor: "#ff7a1a", texto: "A gente conta, a gente ri, a gente conta de novo." },
    { nome: "conselho amoroso", cor: "#e0115f", texto: "Um sempre ajudou na vida amorosa do outro. E ouviu sempre que precisou." },
    { nome: "risada engraçada", cor: "#ffb3d3", texto: "A sua. Que conste nos autos." },
    { nome: "Direito", cor: "#ffffff", texto: "É o que você quer fazer. O martelo já tá na sua mão." },
    { nome: "julgamento", cor: "#b4002f", texto: "Você julga todo mundo KKKKK. Por isso a juíza daqui é você." }
  ],
  receitaPronta: "Confiar muito um no outro não entra na receita. Já vem no copo.",

  // os reus. trava: true = nao da pra absolver
  reus: [
    { nome: "Peixe", desenho: "peixe", acusacao: "Acusado de aparecer no seu prato.", culpado: "Culpado. Sem direito a limão.", trava: true, inocente: "Absolvição negada. É PEIXE." },
    { nome: "Funk", desenho: "caixa", acusacao: "Acusado de tocar alto demais.", culpado: "Culpado de ser bom. Aumenta.", inocente: "Inocente. Aumenta o som." },
    { nome: "Ovo", desenho: "ovo", acusacao: "Acusado de ser ovo.", culpado: "Culpado. Frito, cozido e mexido.", trava: true, inocente: "Absolvição negada. É OVO!?" },
    { nome: "Ficar em casa", desenho: "casa", acusacao: "Acusado de estragar o rolê.", culpado: "Culpado. Se arruma e vamos.", inocente: "Inocente? Logo você?" },
    { nome: "Fofoca", desenho: "boca", acusacao: "Acusada de se espalhar sozinha.", culpado: "Culpada. Mas conta o resto antes.", inocente: "Inocente. Agora conta o resto." },
    { nome: "Caio", desenho: "oculos", acusacao: "Acusado de aprender mitomania com a própria juíza.", culpado: "Culpado. Mas a professora foi você.", inocente: "Inocente. Ou mentiu muito bem." },
    { nome: "Benício", desenho: "chupeta", acusacao: "Acusado de querer nascer ainda este ano.", culpado: "Culpado. Ele já entrou com recurso.", inocente: "Absolvido. Parabéns, mamãe." }
  ],

  // memorias (texto da ficha)
  feira: "Quando a gente fez o trabalho da feira de ciências lá na Ciranda.",
  teorias: {
    texto: "Quando a gente tentou formular teorias sobre o passado, o presente e o futuro.",
    partes: [["passado", "O que já foi."], ["presente", "O que tá sendo."], ["futuro", "O que ninguém sabe."]]
  },
  mitomania: {
    texto: "Todas as vezes que você me ensinou como ser mitomaníaco.",
    frases: ["Eu não julgo ninguém.", "Eu adoro ovo.", "Nem gosto de fofoca.", "Tô tranquila com o Benício."]
  },

  // respostas do tribunal cada vez que ela nega o pedido do Benicio
  recursos: [
    "Indeferido. Ele recorreu.",
    "Indeferido de novo. Ele chorou no tribunal.",
    "Ele anexou o bolo do chá revelação como prova.",
    "Os seus amigos testemunharam a favor dele.",
    "Ele pediu pra juíza ser afastada por ser a mãe.",
    "Indeferido. O menino é insistente.",
    "Ele já escolheu o padrinho."
  ],

  musica: { arquivo: "audio/musica.mp3", titulo: "A Amizade É Tudo", artista: "Jeito Moleque" },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Moreschi, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo que a sentença sai." },

  // nome curto do site, usado para guardar no celular que ela venceu
  chave: "moreschi",

  despedida: "Caso encerrado, Moreschi. Por unanimidade, a amizade foi mantida.",
  assinatura: "Caio Cavalcanti"
};
