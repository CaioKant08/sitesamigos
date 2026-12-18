/*
  CONTEUDO DO SITE DO MUSSUM
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Davi Alves",
  apelido: "Mussum",
  // o letreiro da capa, em duas linhas (so tem desenho para as letras M, U e S)
  capa: ["MUS", "SUM"],

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-17T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "f99f9d835336d1149089eb2849c6370caff74e31e6d0ecabf9ed0f5adff54886",

  // encarte (ficha tecnica do disco)
  instrumentos: [
    { nome: "violão", som: "violao" },
    { nome: "contrabaixo", som: "baixo" },
    { nome: "trompete", som: "trompete", nota: "começou agora" }
  ],
  encarte: [
    ["time", "Flamengo"],
    ["em campo", "muito bom nos esportes"],
    ["hobby", "mentir"],
    ["quer fazer", "Direito"],
    ["quer ser", "policial"]
  ],
  // trechos do encarte, tirados da descricao da ficha
  notas: [
    "Frequenta bastante a igreja, e toca lá.",
    "Meu parceiro de ônibus na volta pra casa.",
    "A gente gosta de comparar com o Puff Diddy, pelas ações.",
    "É um cara que se preocupa com os outros."
  ],

  // memorias = faixas do disco
  faixas: [
    { texto: "Quando eu quase te deixei sem piupiu :c", ano: "2025" },
    { texto: "Quando você fez aquele movimento pornográfico no futsal e saiu gol.", ano: "2026" },
    { texto: "Quando você defecou e saiu suas hemorroidas.", ano: "2067" }
  ],

  // portal do submundo: a primeira desculpa e dele (ficha); as outras sao inventadas
  convites: ["futsal", "cinema", "churrasco"],
  desculpas: [
    "não vai dar pra eu ir porque meu tio que saiu de um portal do submundo tá aqui em casa",
    "meu tio do submundo trouxe mala. Acho que vai ficar até domingo",
    "meu tio foi embora, mas esqueceu a chave do portal aqui. Tenho que esperar ele voltar",
    "o portal abriu de novo e agora veio minha tia",
    "eu já tava saindo, mas o portal abriu bem na frente da porta",
    "meu tio pegou meu tênis e levou pro submundo"
  ],
  rendicao: "tá bom, eu vou. Confia.",

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["mussum-smurf.jpg", "MUSSUM SMURF", 1170, 1444],
    ["catepela2026.jpg", "catepela", 1170, 696],
    ["champions-e-um-pote-de-comida.jpg", "champions e um pote de comida", 1080, 1600],
    ["indios-indios.jpg", "índios índios", 1170, 1428],
    ["marcao-turismo.jpg", "MARCÃO TURISMO", 1170, 1305],
    ["moda-casual-de-luxo.jpg", "moda casual de luxo", 834, 1046],
    ["momentos-antes-de-voce-ficar-triste.jpg", "momentos antes de você ficar triste", 1170, 1585],
    ["mussum-bebum.jpg", "MUSSUM BEBUM", 1062, 1600],
    ["nac-gay.jpg", "NAC GAY", 1170, 888],
    ["nao-lembro-pq-a-gente-tava-assim.jpg", "não lembro pq a gente tava assim KJKKK", 1170, 1267],
    ["niverssum.jpg", "niverssum", 1170, 1154],
    ["parceiros-de-buffet.jpg", "parceiros de buffet", 1170, 1404],
    ["poema-do-mingau-lendario.jpg", "poema do mingau lendário", 1170, 1286],
    ["rebeldessum.jpg", "rebeldessum", 1170, 1388],
    ["tesourinha.jpg", "tesourinha", 1160, 1277],
    ["vote-em-jack.jpg", "vote em jack", 958, 1600]
  ],

  musica: {
    arquivo: "audio/musica.mp3",
    titulo: "Tá Escrito",
    artista: "Grupo Revelação",
    segundos: 233
  },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Mussum, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo pra destravar a faixa bônus." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "mussum",

  despedida: "Valeu por tudo, Mussum. A gente se vê na volta pra casa.",
  assinatura: "Indiomerson Pataxocanti"
};
