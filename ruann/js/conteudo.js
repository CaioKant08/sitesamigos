/*
  CONTEUDO DO SITE DO RUANN
  Tudo que e pessoal fica aqui. Para fazer o site de outro amigo,
  troque so este arquivo (e as pastas fotos/, videos/, audio/).
*/
window.CONTEUDO = {
  nome: "Ruann Ton",
  apelido: "Ruann",

  // data em que voces se conheceram
  conhecemos: "2024-02-05T00:00:00-03:00",

  // maquina do tempo: so libera nesta data/hora (horario de Brasilia)
  liberacao: "2027-12-18T00:00:00-03:00",
  videoMaquina: "videos/maquina-do-tempo.cofre",
  chaveMaquina: "db853cb9aef2dff5d6fa363151adcc944efb65b07071773773e8b166d72269c1",

  // escalacao: x e y sao a posicao na quadra, em %. banco: true = reserva
  time: [
    { n: 10, x: 50, y: 17, posicao: "camisa 10", texto: "Nosso camisa 10 do futsal. E craque nos outros esportes também." },
    { n: 7, x: 19, y: 41, posicao: "violeiro", texto: "O cara da viola caipira. Fera nos instrumentos." },
    { n: 11, x: 81, y: 41, posicao: "ator principal", texto: "Faz o papel principal nos teatros. Todas as vezes." },
    { n: 5, x: 50, y: 60, posicao: "advogado", texto: "Tá querendo fazer Direito. Já tem quem defenda o time." },
    { n: 1, x: 50, y: 85, posicao: "churrasqueiro", texto: "Rei do churrasco. Todo dia tem churrasco na marmita que você traz de casa." },
    { n: 3, banco: true, posicao: "cubista", texto: "Monta cubo mágico muito rápido. Mais pra baixo tem um pra você provar." },
    { n: 8, banco: true, posicao: "criativo", texto: "Sempre bastante criativo nos trabalhos. E uma pessoa engraçada." },
    { n: 51, banco: true, posicao: "cachaceiro", texto: "Tá na skin bebum cachaceiro master agora. Entra no segundo tempo." }
  ],
  timeCompleto: "8 de 8. O time inteiro é você.",

  // memorias = jogadas na prancheta (texto da ficha). cena: desenho em js/lances.js
  lances: [
    { cena: "biscoito", texto: "Quando você saboreou aquele biscoito de banana em 2024.", fim: "Sem replay, por favor." },
    { cena: "porta", texto: "Quando VOCÊ e eu quebramos o granito da porta.", fim: "VAR: foi VOCÊ mesmo." },
    { cena: "mocao", texto: "Quando VOCÊ deu a ideia de meter um mocão no granito que o davi tava urinando KKKKKK", fim: "VAR: VOCÊ de novo." }
  ],

  // fotos: arquivo, legenda, largura e altura (para reservar o espaco certo)
  fotos: [
    ["DIDDA-pitbul.jpg", "DIDDA pitbul", 1004, 1600],
    ["NAC-GAY.jpg", "NAC GAY", 1170, 1483],
    ["VAMOOOO.jpg", "VAMOOOO", 1169, 520],
    ["aura-mens.jpg", "aura mens", 1169, 584],
    ["catepela-ruann-bebo.jpg", "catepela ruann bebo", 1170, 1516],
    ["festa-nujina.jpg", "festa nujina", 1170, 1365],
    ["o-painhu-to-c-fome.jpg", "ô painhu to c fome", 1170, 848],
    ["obg-deus-pelo-pao-de-cada-dia.jpg", "obg deus pelo pao de cada dia", 1006, 1333],
    ["oprimindo-o-novinho-abusado.jpg", "oprimindo o novinho abusado", 1170, 1263],
    ["preparacao-pro-baile-de-galOs.jpg", "preparação pro baile de galOs", 1170, 1440],
    ["que-o-binicio-venha-esse-ano.jpg", "que o binicio venha esse ano", 1170, 1209],
    ["quem-cultiva-o-semen-do-amor.jpg", "quem cultiva o sêmen do amor", 1116, 848],
    ["vendo-um-xvideo-no-cell-do-lokinha.jpg", "vendo um xvideo no cell do lokinha", 1102, 1600]
  ],

  musica: { arquivo: "audio/musica.mp3", titulo: "Cachaceiro", artista: "Eduardo Costa" },

  cartaVideo: "videos/carta-final.mp4",
  cartaCapa: "videos/carta-final-capa.jpg",
  // usada so se o video nao carregar
  cartaTexto: "Ruann, esse site é pra você lembrar desses anos. Valeu por tudo.",

  // jogo feito a parte (pasta jogo/). null = sem jogo, e a carta fica aberta.
  jogo: { pasta: "jogo/index.html", premio: "Vence o jogo que o goleiro sai da frente." },

  // nome curto do site, usado para guardar no celular que ele venceu
  chave: "ruann",

  despedida: "Valeu por tudo, Ruann. O jogo acaba, mas a camisa 10 continua sua.",
  assinatura: "Caio Cavalcanti"
};
