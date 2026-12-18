/*
  CONTEUDO DO SITE DA AIRES
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Lívia Aires",
  apelido: "irmã gêmea",
  // capa: a palavra de cima fica fora da agua, a de baixo e o reflexo
  capa: ["IRMÃ", "GÊMEA"],

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-17T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "78ff6d9c1405af2e031cb1ebcaad0541f9a8897ef99b6c6181601258ccced95c",

  // colar dourado: cada pingente e um pedaco da ficha
  pingentes: [
    { icone: "nota", titulo: "música", texto: "Se tá tocando BTS, Zayn ou Justin Bieber, já sei que é você." },
    { icone: "microfone", titulo: "rap", texto: "E ainda sobra espaço pro rap e pro hip-hop nacional. Mais pra baixo tem um beat pra você montar." },
    { icone: "skate", titulo: "skate", texto: "Esse é pra você não enferrujar. Tem um skate te esperando mais pro fundo." },
    { icone: "baleia", titulo: "bicho do mar", texto: "Esse site virou um mergulho por sua causa. Os bichos tão te esperando lá embaixo." },
    { icone: "sol", titulo: "praia", texto: "Com você tinha que começar pela areia. Por isso as fotos tão num varal de praia." },
    { icone: "onibus", titulo: "Londres", texto: "Você morou tanto tempo em Londres que eu tive que trazer um ônibus de lá. Já já ele passa." }
  ],
  // frase que fecha o colar, tirada da descricao da ficha
  descricao: "Você é uma pessoa bem leve, fácil de lidar, divertida, boa de conversar e engraçada.",

  // memorias = paradas do onibus. passou: true = o onibus passa do ponto
  paradas: [
    { letreiro: "COLINA", texto: "Quando a gente invadiu o Colina." },
    { letreiro: "BUSÃO", texto: "Quando a gente mentiu pra uma idosa no busão que éramos irmãos gêmeos.", idosa: true },
    { letreiro: "ALTOÉ", texto: "Quando fomos parar no bairro Altoé pq você ACHAVA que era o ponto certo.", passou: true }
  ],

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["biscoito-spashdoo.jpg", "BISCOITO SPASHDOO", 1038, 630],
    ["capitela-na-skin-1-ano.jpg", "capitela na skin 1 ano", 904, 1032],
    ["carona-com-tia-velhama.jpg", "carona com tia velhama", 976, 624],
    ["face-card.jpg", "face card", 1170, 1214],
    ["invasao-a-propriedade-privada.jpg", "INVASÃO a propriedade privada", 916, 1128],
    ["motinha.jpg", "motinha", 1004, 522]
  ],

  musica: {
    arquivo: "audio/musica.mp3",
    titulo: "Herói do Futuro",
    artista: "O Grilo",
    segundos: 233
  },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Irmã gêmea, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo que a garrafa abre." },

  // nome curto do site, usado para guardar no celular que ela venceu
  chave: "aires",

  despedida: "Valeu por tudo, irmã gêmea. Se perguntarem no busão, a história continua a mesma.",
  assinatura: "Kio"
};
