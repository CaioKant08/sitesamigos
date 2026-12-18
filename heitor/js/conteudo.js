/*
  CONTEUDO DO SITE DO HEITOR
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Heitor Pratti",
  apelido: "Heitor",

  // data em que voces se conheceram
  conhecemos: "2019-02-08T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-16T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "460b797006428e6ca3c1e824e5ec62d36922107581282879b66d72e14c8a39ea",

  // frases que passam na faixa da abertura
  bordoes: ["minha geladeira mano", "cupom 7 fera", "BOMBA", "brazino 777", "absurdo máximo", "hehe", "sem pensar nas consequências"],

  // o que ele ama
  gostos: ["RPG de Ordem Paranormal", "Pokémon", "rock"],

  // como a amizade comecou (aparece na ficha do agente)
  primeiroContato: "me denunciou pra pedagoga por uma coisa que eu nem fiz, só pra me ferrar",

  // memorias: texto, ano e se comeca com tarja dupla (censura)
  incidentes: [
    { texto: "Quando ele apertou os bagos do professor Gustavo.", ano: "2024" },
    // segredo: depois das duas tarjas o texto continua riscado, de proposito
    { texto: "O incidente da praça. ████████ ██████ ████. Você sabe o que fez.", ano: "2025", censura: true, segredo: true },
    { texto: "Quando ele bateu o carro na pilastra e quase matou eu e ele.", ano: "2024" }
  ],

  // frase de cada ano
  fases: {
    1: "você tava puto comigo 🙁",
    2: "voltamos a conversar e você tava absurdo máximo",
    3: "continuamos friends 🥳"
  },

  // fotos (ordem alfabetica). O nome do arquivo vira a legenda.
  // _destaque = foto da ficha do agente
  fotos: [
    "apertando-os-bago-do-nazitavo.jpg",
    "bensuando-u-binicio-.jpg",
    "BOMBA.jpg",
    "brazino-777-tia-suele-sem-reacao.jpg",
    "cadimia.jpg",
    "CUPOM-7-FERA.jpg",
    "FDP-AZUL.jpg",
    "hehe.jpg",
    "mano_destaque.jpg",
    "MINHA-GELADEIRA-MANO.jpg",
    "nao-lembro-pq-mas-foi-engracado.jpg",
    "passo-na-prova-do-marcio.jpg",
    "quase-foi-preso.jpg",
    "show-do-GUNSSS.jpg"
  ],

  // pokedex
  pokedex: {
    numero: "067",
    foto: "MINHA-GELADEIRA-MANO.jpg",
    especie: "o Pokémon Inconsequente",
    tipos: ["rock", "deficiente"],
    altura: "1,6767 m",
    peso: "67 kg",
    habilidade: ["Inconsequência", "não liga pra nada do que faz"],
    oculta: ["Coração", "tem, só não mostra"],
    fraqueza: "amigos dando em cima dele",
    entradas: [
      "Faz a coisa primeiro e pensa depois. Quando pensa.",
      "Zoa todo mundo, mas se zoar ele de volta fica bolado. Aí que fica engraçado.",
      "Preguiçoso de nascença. Só acorda de verdade quando tem RPG ou rock no talo.",
      "Primeira vez que foi visto: me dedurando pra pedagoga por uma coisa que eu nem fiz. Virou meu amigo mesmo assim, vai entender."
    ]
  },

  // teste de consequencia (dado d20): acoes que ele "tenta"
  testes: [
    "pensar antes de agir",
    "dirigir sem achar uma pilastra",
    "ficar quieto na aula",
    "não zoar ninguém hoje",
    "ligar pras consequências"
  ],

  musica: {
    arquivo: "audio/musica.mp3",
    titulo: "É a União Flasco",
    artista: "Luckhaos"
  },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao existir
  cartaTexto: "Heitor, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = ainda nao tem jogo, carta fica aberta.
  // Quando o jogo chegar: { pasta: "jogo/index.html", premio: "Conclui a missão pra destravar a carta final." }
  jogo: {
    pasta: "jogo/index.html?v=2",
    premio: "Zera o jogo que a carta abre."
  },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "heitor",

  despedida: "Valeu por tudo, mano. Mesmo você sendo absurdo.",
  assinatura: "Caio"
};
