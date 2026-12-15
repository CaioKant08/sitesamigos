# Seções do site: requisitos e padrões aprovados

Para cada seção: o que é obrigatório, o que deu certo no Bolota e o que não repetir.
Os arquivos citados ficam em `bolota/`.

## 1. Abertura

- Tela cheia fixa, a primeira coisa ao encostar o cartão. Curta, com o apelido.
- Tem um botão de entrada. O toque nele é o que destrava o som no celular, então
  é nele que a música começa.
- Tema tirado dos gostos. Bolota: letreiro LED de placar acendendo letra por letra,
  nome completo embaixo, faixa vermelha correndo com os bordões, botão
  "entrar em campo". Foi elogiada.
- Ao entrar, a abertura sai com uma transição (no Bolota, sobe como uma cortina) e
  a página destrava a rolagem.
- Cuidado: o apelido grande precisa caber em 360 px (`clamp()` no tamanho da fonte).
- Timers da animação podem disparar depois que a abertura foi removida: confira se
  o elemento existe antes de mexer nele.

## Música (vale para o site todo)

- Botão só com ícone (barrinhas de equalizador), pequeno (44 px), num canto, sem
  tampar conteúdo. No beta, o botão com o nome da música atrapalhava.
- O nome da música aparece num aviso curto que some sozinho (ao entrar e ao tocar
  no botão).
- `window.SOM = { tocar, pausar, tocando }`: a ponte do jogo e os vídeos usam isso.
- Pausa quando o jogo abre ou um vídeo toca. Volta ao sair do jogo, se estava tocando.
- Diferenciais com som (ex.: violão) abaixam o volume da música enquanto tocam.

## 2. Linha do tempo (1º ao 3º ano)

- Fotos com prefixo `1ano_`, `2ano_`, `3ano_` (e `extra_`, sem ano). Ordem e
  agrupamento saem do prefixo. A legenda sai do nome do arquivo: tira o prefixo, a
  extensão, `_destaque` e o número final, e troca hífen por espaço.
- Uma frase por ano (pergunta 9 da ficha). Sem frase: use algo neutro e avise.
- **Nada de rolar todas as fotos em fila.** Isso cansou no beta. Padrão aprovado:
  cada ano tem um cabeçalho fixo (`position: sticky`) com o número do ano e a frase,
  e as fotos ficam num trilho que desliza para o lado (`scroll-snap`), com um
  marcador "2/3".
- Interação: a foto "cola" quando aparece na tela (IntersectionObserver) e vira ao
  ser tocada, mostrando o verso com número, legenda, ano e um botão para ampliar.
- Cartão que se adapta à orientação da foto (retrato fica mais estreito) para não
  cortar rostos em foto de grupo.
- Um contador de progresso ("figurinhas coladas 5/8") que aparece de novo no
  encerramento. É uma pequena recompensa por explorar.
- Fotos com `loading="lazy"`. Galeria em grade comum está proibida.

## 3. Quem é a pessoa, memórias e diferenciais

- Um "cartão" da pessoa com o nome e os gostos, no estilo do site. No Bolota: ficha
  de jogador com o avatar em pixel art (usando a camisa do time).
- **Memórias:** não podem ser só blocos de texto. Padrão aprovado: "replay"
  (botão ▶, barra de progresso e o texto sendo digitado). Outras ideias no mesmo
  espírito: polaroid que revela, fita cassete, mensagem que chega.
- **2 diferenciais** a partir dos gostos e bordões. Cada um precisa ter um objetivo
  ou recompensa pequena, não só um botão solto:
  - aura-ômetro: cada toque soma 1; em 67 dispara "SEIS SETE" (bordões do Bolota);
  - violão: escolhe o acorde (G, C, D, Em, Am), passa o dedo nas cordas, som de
    corda gerado na hora (Karplus-Strong em Web Audio), cordas abafadas marcadas,
    contador de cordas tocadas. Área com `touch-action: none` só no braço do violão.
- Se um gosto não render algo interativo bom, prefira um diferencial a mais bem
  feito a dois fracos.

## 4. Contador de amizade

- Tempo desde a data em que se conheceram (ficha). Dias, horas, minutos e segundos
  ao vivo, cada número com a unidade escrita embaixo.
- Toque no placar troca a unidade. Uma das unidades deve brincar com um gosto
  (Bolota: "partidas de 90 minutos"). Só conta de verdade, sem fato inventado.
- Diga que dá para tocar ("toca no placar pra trocar").

## 5. Máquina do tempo

- **Clareza primeiro** (foi a crítica do Caio no beta): uma placa grande com
  "abre em 15 de dezembro de 2027" escrita por extenso, mais "daqui a 1 ano /
  X meses / X dias". Na tela, "FALTAM", o número de dias enorme e "DIAS". Horas,
  minutos e segundos menores.
- Sem data na ficha: 1 ano depois da data de entrega.
- Antes da data: só a contagem e a mensagem de que ainda não é a hora. O caminho
  do vídeo (`videos/maquina-do-tempo.mp4`, configurado no `conteudo.js`) **só é
  montado depois da data**. No site real, o arquivo só é publicado no dia.
- Depois da data: um gesto destrava (Bolota: tocar na fita, que entra no
  videocassete, a TV chia e o vídeo toca). Se o vídeo não existir, mostre "a mensagem
  ainda será publicada" e deixe tentar de novo. Use `?t=` + horário no endereço do
  vídeo para o celular não lembrar de um "não existe" antigo.
- Antes da data, a interação responde com humor ("faltam X dias", bordões).
- Teste com `?agora=AAAA-MM-DD` no endereço (veja `bolota/js/maquina.js`).
- A barra de progresso do dia em que se conheceram até a abertura funciona bem.

## 6. Seção do jogo

- Capa no estilo do site (pode usar uma imagem do jogo) e um botão grande "jogar".
- Texto do prêmio: "vence o jogo pra destravar a carta" ou, depois de vencer,
  "a carta está destravada".
- O botão chama `PONTE.abrir()`. Sem jogo (`conteudo.jogo = null` ou pasta vazia):
  botão desativado com "em breve", e a carta fica aberta.
- Detalhes: `integracao-jogo.md`.

## 7. Carta final

- O vídeo `videos/carta-final.mp4`, com capa (`carta-final-capa.jpg`).
  Sem vídeo: o texto da ficha (pergunta 14), em tipografia calma.
- **Trancada até vencer o jogo**, quando houver jogo. A carta trancada mostra o que
  falta e um botão que abre o jogo direto.
- **Clímax:** a carta não aparece de uma vez. Padrão aprovado: envelope de correio
  aéreo com lacre; ao tocar, o lacre some, a aba abre e a carta sobe. Só então o
  vídeo aparece. Quando o amigo acabou de vencer, o lacre pulsa.
- Vídeo vertical num quadro 9:16 (`aspect-ratio: 9/16`, `object-fit: cover`,
  `max-height: ~74vh`). Confira a orientação real com `ffprobe`/`cropdetect`:
  no beta, um vídeo vertical num quadro 16:9 ficou com faixas pretas enormes.
- `preload="none"`, `playsinline`, pausa a música ao dar play.

## 8. Encerramento

- Tom calmo. Uma recapitulação visual (Bolota: as fotos se abrem em leque como
  um álbum completo, com "álbum completo · 8/8" ou "X de 8 figurinhas coladas").
- Frase de despedida (ficha) e assinatura (pergunta 13). Sem assinatura, não assine.
- Botão para voltar ao início.

## Não incluir

Mapa da escola, quiz, dicionário de piadas, login, comentários, nada que dependa
de servidor.
