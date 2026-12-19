# Fazer o jogo do amigo

O Claude faz o jogo também, não só o site. As regras são as de
`modelo-amigo/ESPECIFICACAO-CODEX.txt` (o nome do arquivo ficou da época em que o
Codex fazia essa parte): leia inteiro antes de começar. O contrato de mensagens com o
site está em `integracao-jogo.md` e não muda.

## Padrão de qualidade

- 3 a 5 minutos do começo ao fim, dificuldade que cresce, tela inicial e de vitória,
  animações, efeitos e som gerado na hora (Web Audio).
- Depois de 3 derrotas aparece "jogar com ajuda". Todo mundo tem que conseguir vencer,
  senão o amigo nunca vê a carta.
- Perder recomeça só a fase, não o jogo inteiro.
- O tema sai da ficha, igual aos diferenciais do site. Não invente fato sobre a pessoa.

## Mecânicas já usadas (não repita)

| Site | Mecânica |
|---|---|
| bolota | pegar coisas caindo |
| chris | batalha de cartas e traço na tela |
| moreschi | investigação e provas |
| ruann | corredor de faixas e tempo certo |
| aires | memória, encaixe, rota e furtividade |
| mussum | gestão de plantão |
| heitor | RPG com história, por turnos |
| guilherme | direção livre vista de cima, missões e perseguição |
| vitor | salto orbital de um toque |
| xandao | ritmo, duas pistas com os polegares |

Jogo novo entra nesta tabela.

## Pixel arts que já existem

Use as artes dos personagens que os outros jogos já têm, não desenhe a turma de novo:
- cabeças: `cab-<nome>.webp` em `xandao/jogo/assets/`, `vitor/jogo/assets/`,
  `guilherme/jogo/assets/` e os originais em `ruann/jogo/assets/`;
- corpo inteiro: `chris/jogo/assets/`.

Sprite parado dá pra animar cortando em pernas, tronco e cabeça e girando cada fatia
(função `xandao` em `xandao/jogo/jogo.js`).

## Base pronta: `assets/casca.js`

Copie para `jogo/casca.js`. Ela cuida de telas, pausa, som, derrotas, ajuda e das
mensagens com o site; o `jogo.js` só liga as regras com `CASCA.liga({...})`. Os ids que
o HTML precisa ter estão no `index.html` dos três últimos jogos: comece copiando o de
`xandao/jogo/`. `jogo/config.js` guarda textos, cores e dificuldade.

Deixe um `window.TESTE` com o estado do jogo e use `CASCA.teste.anda(1/60)` para simular
partidas em segundos: um robô com erro de mira e distração de gente mostra se o tempo e a
dificuldade estão bons. Som agendado no relógio do áudio atrapalha esse teste acelerado;
preveja um jeito de desligar (`SEM_AUDIO` no jogo do Xandão).

## Antes de publicar

1. Jogar no iframe do site, do começo ao fim, e ver a carta destravar.
2. Três derrotas seguidas: aparece a ajuda, e com ela dá pra vencer.
3. Pausar, continuar, sair: a música do site volta e a página fica no mesmo ponto.
4. Tela inicial, fase, derrota e vitória em 390x624 e 360x520 (o espaço que sobra dentro
   do site).
5. Escrever `jogo/LEIA-ME-JOGO.txt`.
