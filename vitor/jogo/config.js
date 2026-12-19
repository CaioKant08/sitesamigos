/* Tudo que e do Vito no jogo fica aqui: nomes, textos, cores e regioes. */
window.JOGO_CONFIG = {
  chave: "vito",
  apelido: "Vito",
  // germe: quantos saltos tem germe no meio; gira: velocidade da volta; nevoa: pontos por segundo
  regioes: [
    { nome: "Tronco cerebral", cima: "região 1 de 4", cor: "#5ff0c0", cor2: "#1fb58f", fundo: ["#04201f", "#06343a"], n: 13, gira: 2, nevoa: 10, germe: 0, movel: 0, fragil: 0,
      texto: "Cuida do que você nem lembra de fazer, tipo respirar e bater o coração. Toca na tela pra saltar de um neurônio pro outro.", botao: "dar o primeiro salto", itens: { 3: "livro", 6: "paninho", 9: "livro" } },
    { nome: "Cerebelo", cima: "região 2 de 4", cor: "#ffd24d", cor2: "#e08a1c", fundo: ["#1c1230", "#3a1c3c"], n: 15, gira: 2.2, nevoa: 13, germe: 0.2, movel: 0.4, fragil: 0,
      texto: "Equilíbrio e coordenação. É pequeno e guarda mais da metade dos neurônios da cabeça. Aqui eles não param quietos, e tem germe no caminho.", botao: "manter o equilíbrio", itens: { 2: "livro", 5: "violao", 8: "paninho", 12: "livro" } },
    { nome: "Hipocampo", cima: "região 3 de 4", cor: "#ff8ac2", cor2: "#c93a86", fundo: ["#22082c", "#1a1147"], n: 17, gira: 2.5, nevoa: 19, germe: 0.25, movel: 0.15, fragil: 0.5,
      texto: "É onde memória nova vira memória que fica. Busca a turma toda. Se ficar parado demais, o neurônio esquece você.", botao: "ir buscar a turma", itens: { 3: "paninho", 7: "livro", 11: "violao", 14: "paninho" } },
    { nome: "Córtex", cima: "última região", cor: "#7cc7ff", cor2: "#3a6fe0", fundo: ["#050b2a", "#25104a"], n: 19, gira: 2.7, nevoa: 22, germe: 0.4, movel: 0.35, fragil: 0.3,
      texto: "Pensar, planejar, estudar pra medicina. É o topo. Pega o modo tribal e não tem germe que segure.", botao: "subir até o topo", itens: { 2: "paninho", 5: "tribal", 9: "livro", 12: "violao", 14: "tribal" } }
  ],
  // quem aparece nos neuronios do hipocampo (assets/cab-<rosto>.webp)
  turma: [["caio", "Caio"], ["guigay", "Guigermes"], ["xandao", "Xandão"], ["chris", "Chris"], ["heitor", "Heitor"], ["ruann", "Ruann"], ["moreschi", "Moreschi"], ["aires", "Aires"]],
  itens: {
    livro: "Livro: o branco recua",
    paninho: "Paninho insalubre: nem germe encosta",
    violao: "MPB: tudo desacelera",
    tribal: "MODO TRIBAL"
  },
  derrota: ["Passou do neurônio.", "O germe venceu essa.", "O branco te alcançou."],
  vitoria: "Do tronco ao córtex, tudo aceso. O laudo com a carta já pode ser aberto no site."
};
