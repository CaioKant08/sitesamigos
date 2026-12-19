/*
  CONTEUDO DO SITE DO GUILHERME
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Guilherme Estrelow",
  apelido: "Guigermes",

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-19T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "74239921ed12b913ab191c9414feeb7c8774d791d73138015d56351c92e5b618",
  maquina: {
    recusas: ["Ainda não, {a}. Esse lançamento tem data.", "Faltam {d} dias. Dessa vez não adia.", "Nem a Rockstar me faz soltar antes.", "R.I.P. paciência.", "Vai jogar GTA VI enquanto isso."],
    hoje: ["o trailer sai", "HOJE", "toca no outdoor"],
    liberado: "Lançou. Sem adiamento.",
    carregando: "instalando"
  },

  // barras do menu: nome, valor (de 0 a 100) e texto da ficha
  stats: [
    ["Geografia", 99, "Sabe muito de geografia. Se o GPS cair, é só perguntar pra você."],
    ["História", 99, "Sabe muito de história também. Dá pra testar no rádio aqui embaixo."],
    ["Memória aleatória", 100, "Guarda um monte de informação na cabeça, de maneira totalmente aleatória."],
    ["Piada com coisa séria", 100, "Se o assunto é sério, a piada já tá pronta."],
    ["Futebol", 90, "Flamengo, futebol, e na foto ali em cima ainda é o nosso goleiro."],
    ["Hype do GTA VI", 100, "Você tava MUITO animado pro lançamento. Onde foi a sua primeira parada no jogo fica fora deste site."],
    ["Gente boa", 100, "Muito gente boa. Essa barra não tem máximo."]
  ],
  statsCompleto: "Personagem 100%. Nem precisou de código.",

  // radio: posicao no mostrador (0 a 1), nome da estacao e curiosidade
  estacoes: [
    [0.07, "87,9", "Mapa FM", "A maior fronteira terrestre da França não fica na Europa. É com o Brasil, pela Guiana Francesa."],
    [0.22, "91,3", "Rádio Trincheira", "A guerra mais curta da história durou menos de uma hora: Reino Unido contra Zanzibar, em 1896."],
    [0.38, "95,5", "Fuso 11", "A Rússia tem 11 fusos horários. Dá pra ser segunda numa ponta e terça na outra."],
    [0.53, "98,7", "Nação FM", "O Flamengo nasceu no remo, em 1895. O futebol só entrou no clube anos depois."],
    [0.68, "101,1", "Faraó 101", "Cleópatra viveu mais perto da chegada do homem à Lua do que da construção da Grande Pirâmide."],
    [0.82, "104,9", "Outback", "Em 1932 a Austrália mandou soldados com metralhadora contra os emus. Os emus ganharam."],
    [0.95, "107,3", "Capital FM", "Curitiba já foi capital do Brasil. Por três dias, em março de 1969."]
  ],

  // R.I.P.: o que ja vem pronto pra enterrar
  rips: ["bateria 1%", "o wi-fi", "meu sono", "a última fatia", "segunda-feira", "o despertador"],
  ripFrases: ["Foi cedo demais.", "Descanse em paz, {x}.", "Que Deus o tenha.", "Um minuto de silêncio.", "Era tão jovem."],

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["BOMBAAA.jpg", "BOMBAAA", 1169, 1002],
    ["culto-guilhermiano.jpg", "culto guilhermiano", 1169, 975],
    ["festa-nujina.jpg", "festa nujina", 1170, 765],
    ["momentos-antes-do-vitor-te.jpg", "momentos antes do vitor te...", 1170, 1499],
    ["NOSSO-GOLEIRO.jpg", "NOSSO GOLEIRO", 1169, 1434],
    ["sigmabois.jpg", "sigmabois", 1014, 1178],
    ["skin-ano-1.jpg", "skin ano1", 909, 914],
    ["sweet-carbon-o-mine.jpg", "sweet carbon o'mine", 1154, 1287],
    ["VIAGEMM.jpg", "VIAGEMM", 1170, 1437]
  ],

  unidades: [
    [86400, "dias de jogo salvo"], [5400, "partidas de 90 minutos, sem intervalo"], [3600, "horas"],
    [191, "vezes ouvindo Starting From Zero inteira"], [604800, "semanas"], [60, "minutos"], [1, "segundos"]
  ],

  musica: { arquivo: "audio/musica.mp3", titulo: "Starting From Zero", artista: "Justice" },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Guigermes, esse site é pra você lembrar desses anos. Valeu por tudo.",
  carta: {
    trancada: "A maleta tá trancada. O segredo é vencer o jogo.", recusa: "Não abre na força. Vence o jogo primeiro.",
    liberada: "Destrancou. Toca na maleta.", irJogo: "ir pro jogo", abrir: "abrir a maleta",
    venceu: "Você já venceu. A maleta da carta tá aberta.", demora: 2300
  },

  // jogo (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo pra destrancar a maleta da carta." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "guilherme",

  despedida: "R.I.P. ensino médio. A amizade fica salva.",
  assinatura: "Caio"
};
