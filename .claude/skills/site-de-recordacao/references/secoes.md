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
- **iPhone (Safari com barra translúcida embaixo):** a camada fixa termina antes da
  barra e o resto da página aparece por baixo. Sempre: `body.trancado main,
  html.jogo-aberto main { visibility: hidden; }` e fundo do `body` escuro enquanto
  trancado.
- Som gerado (Web Audio) no iPhone: `navigator.audioSession.type = "playback"` e
  ligar/retomar o AudioContext em `click`/`touchend` (em `pointerdown` o iPhone ignora).

## Música (vale para o site todo)

- Botão só com ícone (barrinhas de equalizador), pequeno (44 px), num canto, sem
  tampar conteúdo. No beta, o botão com o nome da música atrapalhava.
- O nome da música aparece num aviso curto que some sozinho (ao entrar e ao tocar
  no botão).
- `window.SOM = { tocar, pausar, tocando }`: a ponte do jogo e os vídeos usam isso.
- Pausa quando o jogo abre ou um vídeo toca. Volta ao sair do jogo, se estava tocando.
- Diferenciais com som (ex.: violão) abaixam o volume da música enquanto tocam.

## 2. Os três anos e o álbum de fotos

**Regra nova (decisão do Caio, dez/2026):** as fotos **não** são ligadas a ano.
Ele não vai saber a data de muitas delas. Ano só aparece nas frases da pergunta 9.
O Bolota foi feito antes dessa regra e ainda agrupa por ano; não use isso como modelo.

- **Frases dos anos** (pergunta 9 da ficha): um bloco curto e próprio, antes do
  álbum, com 1º, 2º e 3º ano e a frase de cada um, com algum gesto (ex.: cartão que
  vira, fita que passa). Não tem foto nesse bloco. Ano sem frase: não invente,
  deixe o ano de fora ou use algo neutro e avise. Sem nenhuma frase: pule o bloco.
- **Álbum de fotos:** um só, sem divisão por ano. Nome do arquivo:
  `[NN_]o-que-mostra[N][_destaque].jpg`.
  - Ordem: pelo número do início (`01_`, `02_`...), se houver; senão, alfabética.
  - Legenda: tira a extensão, o número do início com o `_`, o `_destaque` e o
    número final, e troca hífen por espaço.
  - Arquivo antigo com `1ano_`, `2ano_`, `3ano_` ou `extra_`: só tire o prefixo da
    legenda. **Não use** para agrupar nem para escrever o ano em lugar nenhum.
- **Nada de rolar todas as fotos em fila.** Isso cansou no beta. Padrão aprovado:
  as fotos ficam num trilho que desliza para o lado (`scroll-snap`), com um
  marcador "5/14". Com muitas fotos (mais de ~12), pode dividir em 2 ou 3 trilhos
  com títulos temáticos do próprio site (ex.: "lado A / lado B"), nunca por ano.
- Interação: a foto "cola" quando aparece na tela (IntersectionObserver) e vira ao
  ser tocada, mostrando o verso com número, legenda e um botão para ampliar.
  Nada de ano ou data no verso.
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
- **Vídeo publicado já na entrega, embaralhado (decisão do Caio, dez/2026).** Ele
  não vai lembrar de publicar daqui a um ano. Então:
  - o vídeo vai para o site como `videos/maquina-do-tempo.cofre`, gerado por
    `assets/embaralhar-video.ps1` (AES-256). No GitHub ele aparece como arquivo
    que não toca. O `.mp4` limpo fica em `originais/<pasta>/` (fora do git);
  - a chave vai no `conteudo.js` (`chaveMaquina`). Se o vídeo já foi embaralhado,
    a chave está em `originais/<pasta>/chave-maquina.txt`. Para embaralhar de novo
    com a mesma chave: `-Chave <hex>`;
  - copie `assets/cofre.js` para `js/cofre.js` e carregue antes do `maquina.js`.
    Use `COFRE.sincronizar()` para a hora (vem do servidor, então mudar a data do
    celular não adianta) e `COFRE.abrir(conteudo.videoMaquina, conteudo.chaveMaquina)`
    para pegar o endereço do vídeo. Não use `Date.now()` nem `?agora=` próprios
    na máquina: o `cofre.js` já trata, e só aceita `?agora=` no computador.
  - É criptografia básica: quem souber programar acha a chave no código. O Caio
    sabe e aceitou.
- Antes da data: só a contagem e a mensagem de que ainda não é a hora. O
  `COFRE.abrir` **só é chamado depois da data**.
- Enquanto `sincronizar()` não responde (meio segundo, normalmente), mostre a
  contagem pelo relógio do aparelho, mas só libere a fita depois da resposta.
- Depois da data: um gesto destrava (Bolota: tocar na fita, que entra no
  videocassete, a TV chia e o vídeo toca). Durante o download (~20 MB) mostre que
  está carregando (chiado, "lendo a fita..."). Se der `erro.semVideo`, mostre
  "a mensagem ainda será publicada" e deixe tentar de novo.
- Antes da data, a interação responde com humor ("faltam X dias", bordões).
- Teste com `?agora=AAAA-MM-DD` no servidor local. O Bolota é anterior ao cofre:
  use-o só para o visual da máquina, não para a parte de data e vídeo.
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
