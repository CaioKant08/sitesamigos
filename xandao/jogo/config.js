/* Tudo que e do Xandao no jogo fica aqui: nomes, textos, cores e dificuldade.
   bicho: {c: cabeca, b: corpo, p: pe}, pela ordem das listas em bichos.js.
   vem: segundos que a nota leva pra descer. ganha/perde: aura por acerto e por erro. */
window.JOGO_CONFIG = {
  chave: "xandao",
  apelido: "Xandão",
  cores: { preto: "#0b0a0c", grena: "#8d1237", verde: "#0b7a46", neon: "#5dff9b", papel: "#f3efe6" },
  duelos: [
    { cima: "duelo 1 de 4", nome: "Privadini Tenissoni", bicho: { c: 0, b: 0, p: 0 }, ceu: "#c9c4ba", bpm: 104, compassos: 17, vem: 1.7, ganha: 2.6, perde: 3.2,
      texto: "O brainrot do banheiro te chamou pra roda. Polegar esquerdo no 6, direito no 7, quando a nota chegar no alvo.", botao: "soltar o phonk" },
    { cima: "duelo 2 de 4", nome: "Capivarello Pneumatico", bicho: { c: 1, b: 1, p: 1 }, ceu: "#e2a63a", bpm: 116, compassos: 21, vem: 1.55, ganha: 2, perde: 3.8,
      texto: "Esse nunca perde a calma. Quando a nota for comprida, segura o dedo. É farm de aura.", botao: "farmar" },
    { cima: "duelo 3 de 4", nome: "Jacarelli Televisore", bicho: { c: 2, b: 2, p: 4 }, ceu: "#4f9fd0", bpm: 126, compassos: 24, vem: 1.4, ganha: 1.6, perde: 4,
      texto: "Mais rápido e fora do tempo óbvio. Quando vierem as duas ligadas, é six e seven juntos.", botao: "encarar" },
    { cima: "a final", nome: "Urubuzzo Rubronegrini", bicho: { c: 3, b: 3, p: 1 }, ceu: "#d8383f", bpm: 136, compassos: 28, vem: 1.3, ganha: 1.3, perde: 4.2,
      texto: "Fla-Flu do phonk. Ele veio de vermelho e preto achando que ganha. Honra o Fluzão.", botao: "é pelo Fluzão" }
  ],
  // quem fica na plateia (assets/cab-<nome>.webp)
  plateia: ["caio", "guigay", "vitor", "chris", "heitor", "ruann", "moreschi", "aires", "mussum"],
  vitoria: "Quatro brainrots aposentados e um combo de {n}. A carta do site está liberada."
};
