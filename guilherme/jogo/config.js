/* Tudo que e do Guilherme no jogo fica aqui: nomes, textos, cores e missoes. */
window.JOGO_CONFIG = {
  chave: "guigermes",
  apelido: "Guigermes",
  cores: {
    noite: "#1b1233", asfalto: "#4b4462", faixa: "#f6d78b", calcada: "#e9cdb9", areia: "#f5dba6", mar: "#18a7a5",
    rosa: "#ff4f8b", coral: "#ff8a5c", sol: "#ffd35c", menta: "#8fe3cd", ceu: "#86cdf0", creme: "#fff3df", lilas: "#c9a6e8"
  },
  // rostos: arquivos em assets/cab-<nome>.webp
  bonde: [
    { rosto: "caio", nome: "Caio", fala: "Bora, {a}. Falta gente ainda." },
    { rosto: "chris", nome: "Chris", fala: "Cabe mais um aí?" },
    { rosto: "xandao", nome: "Xandão", fala: "Skibidi. Pode acelerar." },
    { rosto: "vitor", nome: "Vito", fala: "Fechou o bonde. Toca pra escola." }
  ],
  perguntas: [
    { p: "Capital da Austrália?", c: "Camberra", e: ["Sydney", "Melbourne"] },
    { p: "Capital do Canadá?", c: "Ottawa", e: ["Toronto", "Vancouver"] },
    { p: "Primeira capital do Brasil?", c: "Salvador", e: ["Rio", "Brasília"] },
    { p: "Ano da queda do Muro de Berlim?", c: "1989", e: ["1979", "1991"] },
    { p: "Qual desses não tem mar?", c: "Paraguai", e: ["Uruguai", "Equador"] },
    { p: "Ano da Independência do Brasil?", c: "1822", e: ["1808", "1889"] },
    { p: "Capital da Turquia?", c: "Ancara", e: ["Istambul", "Esmirna"] }
  ],
  quantasPerguntas: 5,
  missoes: [
    { cima: "missão 1 de 3", titulo: "Busca o bonde", texto: "Arrasta o dedo pra guiar o carro. Pega os quatro e leva todo mundo pra escola.", botao: "ligar o carro" },
    { cima: "missão 2 de 3", titulo: "Guigermes responde", texto: "Você é o cara da geografia e da história. Lê a pergunta e dirige até a resposta certa. Se errar, a polícia anima.", botao: "manda a pergunta" },
    { cima: "missão 3 de 3", titulo: "Cinco estrelas", texto: "Com esse sobrenome, Estrelow, não tinha outro jeito. Junta as cinco estrelas e foge até o farol. Cada uma chama mais uma viatura.", botao: "meter o pé" }
  ],
  derrota: ["O carro já era.", "R.I.P. lataria.", "R.I.P. seguro do carro.", "A viatura venceu essa."],
  vitoria: "Bonde entregue, perguntas respondidas e cinco estrelas na ficha. A carta do site está destravada."
};
