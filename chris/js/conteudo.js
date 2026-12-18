/*
  CONTEUDO DO SITE DO CHRIS
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Christopher",
  apelido: "Chris",

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-18T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "828249c918fe3cb7c2a956d234fedf1bce834471a343d374ddf9c3d1cc7dd9c9",

  // carteira de treinador: linhas impressas no documento
  carteira: [
    ["nome", "Christopher"],
    ["apelido", "Chris"],
    ["origem", "EUA"],
    ["profissão", "futuro fabricante de motos"],
    ["restrição", "perde tudo a todo momento"]
  ],
  // insignias: cada uma e um pedaco da ficha
  insignias: [
    { icone: "lapis", titulo: "Insígnia do Traço", texto: "Você gosta MUITO de desenhar. E desenha muito bem." },
    { icone: "folha", titulo: "Insígnia do Mato Alto", texto: "Se o assunto é Pokémon, você sabe de tudo. Tudo mesmo." },
    { icone: "nota", titulo: "Insígnia da Cantoria", texto: "João e Maria ou Fly Me to the Moon, volta e meia, do absoluto nada." },
    { icone: "engrenagem", titulo: "Insígnia da Oficina", texto: "Engenharia mecânica, pra fabricar moto. Essa estrada é por causa disso." },
    { icone: "estrela", titulo: "Insígnia do Gringo", texto: "Veio lá dos EUA, fala inglês fluente e veio parar aqui com a gente." },
    { icone: "coracao", titulo: "Insígnia da Resenha", texto: "Gosta muito dos amigos, se emociona fácil e sempre aparece nas resenhas." }
  ],
  insigniasCompletas: "6 de 6. Já pode desafiar a Liga.",

  memorias: {
    tada: "A PORRA do Tadã, pqp.",
    ranking: "O RANKING...",
    chuva: "Quando você salvou o Diegão da chuva.",
    carimbo: "Top 10 momentos respect"
  },

  // coisas que o Chris "perdeu" pelo site (o encerramento mostra quantas ele achou)
  perdidos: [
    ["chave", "a chave"], ["lapis", "o lápis"], ["fone", "o fone"], ["estojo", "o estojo"],
    ["carteira", "a carteira"], ["capacete", "o capacete"], ["garrafa", "a garrafinha"]
  ],

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["18yoyoyoyo.jpg", "18yoyoyoyo", 1170, 1424],
    ["crisdigo-pobrinho.jpg", "crisdigo pobrinho", 741, 490],
    ["GANHAMOOO.jpg", "GANHAMOOO", 1170, 966],
    ["ix-ix-ix-eita.jpg", "ix ix ix eita", 1170, 1200],
    ["MAINHA.jpg", "MAINHA", 1078, 1600],
    ["primeiro-enem-uhul.jpg", "primeiro enem uhul", 1170, 1389],
    ["sigmas.jpg", "sigmas", 1118, 1209],
    ["tu-pintaste-isto.jpg", "tu pintaste isto", 1170, 1389]
  ],

  musica: {
    arquivo: "audio/musica.mp3",
    titulo: "Fly Me to the Moon",
    artista: "Frank Sinatra",
    segundos: 147.5
  },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Chris, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo que a bandeirinha do correio sobe." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "chris",

  despedida: "Você vai perder muita coisa pelo caminho, Chris. A gente não.",
  assinatura: "Kio"
};
