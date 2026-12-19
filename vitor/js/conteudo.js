/*
  CONTEUDO DO SITE DO VITO
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Vítor Ost",
  apelido: "Vito",

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-19T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "8d147101a744cc8f77f06e3a33e4410d3f1dc52ef00c72b9842e0e6249ce21e9",
  maquina: {
    recusas: ["Ainda não, {a}. Respeita o horário do remédio.", "Faltam {d} dias. Não adianta dobrar a dose.", "Nem com jaleco eu libero antes.", "Paciente precisa ter paciência.", "A bula é clara. Só na data."],
    hoje: ["pode tomar", "HOJE", "toca na cápsula"],
    liberado: "Remédio liberado.",
    carregando: "dissolvendo"
  },

  // prontuario: sinal clinico e o que aparece quando examina
  sinais: [
    ["Dedicação", "Alta e constante. Sem previsão de melhora, ainda bem."],
    ["Estudo", "Quadro crônico. Responde bem a mais estudo."],
    ["Vontade de fazer medicina", "Fora da escala. O aparelho quebrou tentando medir."],
    ["MPB", "Uso contínuo, sem contraindicação."],
    ["Livros", "Dose recomendada: só mais um capítulo. Toda noite."],
    ["Neurociência", "O cérebro do paciente vive pensando em cérebro."],
    ["Impiedoso", "Apelido de antigamente. O motivo está sob sigilo médico."],
    ["Tribal", "Forte e maluco. Os dois sintomas ao mesmo tempo."],
    ["Paninho insalubre", "Amostra recolhida. O laboratório pediu adicional de insalubridade."]
  ],
  diagnostico: "Diagnóstico: Vito. Não tem cura.",

  // estetoscopio: ponto no corpo (x e y na imagem de 189 x 610), nome e achado
  ausculta: [
    { id: "cabeca", x: 92, y: 20, nome: "Cabeça", texto: "Barulho de página virando. Tá estudando, não interrompe." },
    { id: "ouvido", x: 59, y: 72, nome: "Ouvido", texto: "Tem MPB tocando lá dentro. Baixinho e sem parar." },
    { id: "nariz", x: 94, y: 70, nome: "Nariz", texto: "Congestionado. Alguém afasta o paninho, por favor." },
    { id: "coracao", x: 124, y: 186, nome: "Coração", texto: "Forte e regular. Acelera quando alguém fala em medicina." },
    { id: "braco", x: 20, y: 196, nome: "Braço", texto: "Tambor. É o modo tribal: forte e maluco." }
  ],
  auscultaCompleta: "Exame completo. O paciente está ótimo, só é tribal.",

  // cerebro: regiao, o que ela faz de verdade e o que tem a ver com ele
  cerebro: [
    { id: "frontal", nome: "Córtex pré-frontal", faz: "Planeja, decide e segura a distração.", ele: "É onde mora o plano de fazer medicina." },
    { id: "temporal", nome: "Lobo temporal", faz: "Processa o que você ouve.", ele: "Toda MPB que você põe pra tocar passa por aqui." },
    { id: "occipital", nome: "Lobo occipital", faz: "Recebe o que os olhos veem. Fica na parte de trás da cabeça.", ele: "Cada página de livro chega primeiro aqui." },
    { id: "hipocampo", nome: "Hipocampo", faz: "Transforma o que acabou de acontecer em memória.", ele: "A nossa turma tá guardada aqui." },
    { id: "amigdala", nome: "Amígdala", faz: "Dispara o alarme quando sente perigo.", ele: "A nossa dispara quando o paninho aparece." },
    { id: "cerebelo", nome: "Cerebelo", faz: "Cuida do equilíbrio e da coordenação.", ele: "Foi ele que segurou aquela bananeira da foto." }
  ],
  cerebroCompleto: "Tudo aceso. E aquela história de usar só 10% do cérebro é mito, você sabe disso.",

  // lamina do paninho
  lamina: { vazio: "Aproxima a lente. Se tiver coragem.", meio: "Isso aí tem vida própria. Toca nos bichos.", fim: "Amostra limpa. O paninho de verdade continua um perigo.", },

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["felicidade-do-vitu-uhul.jpg", "felicidade do vitu uhul", 1169, 1299],
    ["gelinho-yummy.jpg", "Gelinho yummy", 1169, 1260],
    ["catepela.jpg", "catepela", 1170, 676],
    ["catepela-versao-noite.jpg", "catepela versão noite", 1169, 1461],
    ["nao-sei.jpg", "não sei", 1038, 1438],
    ["chifrudo-vitu.jpg", "chifrudo vitu", 1170, 1573],
    ["HUHUHUHU.jpg", "HUHUHUHU", 1169, 1371],
    ["ifis.jpg", "ifis", 1170, 788],
    ["M29.jpg", "M29", 1169, 1186],
    ["formatura-v21.jpg", "formatura v21", 1169, 1338]
  ],

  unidades: [
    [86400, "dias de acompanhamento"], [0.8333, "batimentos do coração, a 72 por minuto"], [43200, "plantões de 12 horas"],
    [199, "vezes ouvindo Trap da didática inteira"], [604800, "semanas"], [3600, "horas"], [60, "minutos"]
  ],

  musica: { arquivo: "audio/musica.mp3", titulo: "Trap da didática", artista: "Pedro Assaad" },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Vito, esse site é pra você lembrar desses anos. Valeu por tudo.",
  carta: {
    trancada: "Resultado retido. Vence o jogo pra liberar.", recusa: "Lacrado. Só abre com o jogo vencido.",
    liberada: "Resultado liberado. Toca no envelope.", irJogo: "ir pro jogo", abrir: "abrir o envelope",
    venceu: "Você já venceu. O envelope da carta tá liberado.", demora: 2300
  },

  // jogo (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo pra liberar o envelope da carta." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "vitor",

  receita: ["Uso contínuo:", "1. Amizade, todo dia.", "2. Um áudio quando der saudade.", "3. Paninho, suspender na hora."],
  despedida: "Alta do ensino médio. Da amizade, nunca.",
  assinatura: "Caio"
};
