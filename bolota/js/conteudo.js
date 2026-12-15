/*
  CONTEUDO DO SITE DO BOLOTA
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Pintovaldo Filho Sodré",
  apelido: "Bolota",

  // data em que voces se conheceram (ano, mes, dia)
  conhecemos: "2024-02-04T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-15T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.mp4",

  // piadas internas (aparecem no letreiro e no jogo)
  bordoes: ["farmar aura", "seis sete", "resenha"],

  // o que ele ama
  gostos: ["Flamengo", "jogar bola", "violão", "carros", "Netflix", "GTA VI"],

  // melhores momentos
  lances: [
    "quando ele dançou phonk na frente da professora",
    "quando ele quebrou o granito do banheiro",
    "quando ele ficou nu dentro da escola"
  ],

  // frase de cada ano
  fases: {
    1: "o início",
    2: "o caos",
    3: "o fim"
  },

  // fotos: o prefixo (1ano_, 2ano_, 3ano_, extra_) monta a linha do tempo,
  // o resto do nome vira a legenda
  fotos: [
    "1ano_festa-junina.jpg",
    "1ano_festa-junina2.jpg",
    "2ano_festa-do-analfabetismo1.jpg",
    "2ano_festa-do-analfabetismo2.jpg",
    "2ano_festa-do-analfabetismo3.jpg",
    "3ano_colacao.jpg",
    "3ano_formatura.jpg",
    "3ano_formatura2.jpg"
  ],

  musica: {
    arquivo: "audio/musica.mp3",
    titulo: "Capim Guiné (aos vivos)",
    artista: "Balbino Joshcord"
  },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao existir
  cartaTexto: "Bolota, esse site é pra você lembrar dos três anos que a gente passou junto. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = ainda nao tem jogo, carta fica aberta
  jogo: {
    pasta: "jogo/index.html",
    premio: "Vence o jogo pra destravar a carta final."
  },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "bolota",

  despedida: "Fim de jogo. Mas a resenha continua.",
  assinatura: "" // vazio: o site nao assina
};
