/*
  CONTEUDO DO SITE DO XANDAO
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Alexandre Sodré",
  apelido: "Xandão",

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-19T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "3746aa14125901ed95e359c3fbbda566c5e7d974ad3a75039183b2b6515a2bad",
  maquina: {
    recusas: ["Tá ocupado, {a}.", "Ainda faltam {d} dias. Segura aí.", "Skibidi calma. Só ano que vem.", "Bater na porta tira aura.", "Alguém lá dentro gritou six seven."],
    hoje: ["pode entrar", "HOJE", "toca na porta"],
    liberado: "Desocupou. É a sua vez.",
    carregando: "dando descarga"
  },

  // mesa de som: canal, camada do beat (em mesa.js) e texto da ficha
  canais: [
    ["Fluzão", "bumbo", "O surdo da torcida. Quem é tricolor já sabe onde entra."],
    ["Farm de aura", "baixo", "Toda hora você fala de farmar aura. Ficou no grave, que é onde ela mora."],
    ["Engraçado", "palma", "Muito engraçado. Fazia a gente rir nos momentos mais aleatórios."],
    ["Phonk", "sino", "Se toca phonk, você dança. Nem precisa de motivo."],
    ["Skibidi", "agua", "Começou no Skibidi Toilet e virou palavra do seu vocabulário."],
    ["Brainrots", "bipe", "Você sabe o nome de todos os que existem. Todos."],
    ["Six seven", "voz", "SIX SEVENNNNNN. Esse canal nunca fica baixo."]
  ],
  mesaCompleta: "Faixa completa. Muito absurdo, do jeito que você é.",

  // farm de aura: a partir de quantos pontos vem cada nivel
  aura: {
    niveis: [[0, "npc"], [67, "six seven"], [250, "presença"], [500, "sigma"], [800, "lendário"], [1000, "aura infinita"]],
    distrai: ["não mexe", "tá tocando phonk", "não dança agora", "gol do Fluzão", "alguém disse six seven", "segura", "nem pisca"],
    mexeu: ["Mexeu. Perdeu {n} de aura.", "Dançou antes da hora. Lá se foram {n}.", "Quase. {n} de aura no ralo."],
    ganhou: "Mil de aura parado. Ninguém farma igual."
  },

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["sigma-bois.jpg", "sigma bois", 1032, 1197],
    ["FALA-PIIIH.jpg", "FALA PIIIH", 764, 1600],
    ["xande-gasparine.jpg", "xande gasparine", 1170, 1262],
    ["TENIS.jpg", "TENIS", 607, 861],
    ["guardiao.jpg", "guardião", 1162, 1600],
    ["imagem-do-meu-caderno.jpg", "imagem do meu caderno que vc nao sabia daonde era", 1169, 1292],
    ["O-DAVI-TA-ME-MOLE.jpg", "O DAVI TA ME MOLE....", 832, 1600],
    ["gogobois.jpg", "gogobois", 1169, 1349],
    ["tem-uma-cadeia-que-me-faz-lembrar.jpg", "tem uma cadeia que me faz lembrar...", 1169, 1127],
    ["xande-dictador.jpg", "xande dictador", 1012, 1600],
    ["XAU-BIANKA.jpg", "XAU BIANKA", 1169, 1448]
  ],

  unidades: [
    [86400, "dias farmando aura"], [67, "vezes 67 segundos"], [114, "vezes ouvindo Gozalo inteira"],
    [5400, "partidas de 90 minutos"], [3600, "horas"], [604800, "semanas"], [1, "segundos"]
  ],

  musica: { arquivo: "audio/musica.mp3", titulo: "Gozalo", artista: "Ariis" },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Xandão, esse site é pra você lembrar desses anos. Valeu por cada risada fora de hora.",
  carta: {
    trancada: "O bandeirão só sobe quando você vencer o jogo.", recusa: "Puxar não adianta. Vence o jogo primeiro.",
    liberada: "Liberou. Toca no bandeirão.", irJogo: "ir pro jogo", abrir: "subir o bandeirão",
    venceu: "Você já venceu. O bandeirão da carta tá liberado.", demora: 2600
  },

  // jogo (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence os quatro duelos pra liberar a carta." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "xandao",

  despedida: "O ensino médio passa. A sua aura fica.",
  assinatura: "Caio"
};
