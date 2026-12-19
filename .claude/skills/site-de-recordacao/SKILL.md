---
name: site-de-recordacao
description: Cria, melhora, integra e publica os sites-presente de recordação do ensino médio do projeto sitesamigos (um site por amigo, aberto no celular por cartão NFC, com álbum de fotos, contador, máquina do tempo, jogo próprio e carta final). Use sempre que o Caio pedir para fazer, refazer, ajustar ou publicar o site de algum amigo, mandar uma pasta com ficha.txt, pedir para fazer, ajustar ou integrar o jogo de um amigo (pasta jogo/), mexer no modelo ou na especificação do jogo, mesmo que ele não diga "skill" nem "site de recordação".
---

# Site de recordação (projeto sitesamigos)

O Caio está fazendo 9 sites-presente, um para cada amigo do ensino médio.
O amigo encosta um cartão NFC no celular e o site abre. O objetivo é que ele sinta
que alguém se dedicou de verdade a ele. Este documento reúne tudo que já foi
decidido e aprovado com o Caio. Siga-o, e quando algo aqui não cobrir o caso,
decida pelo espírito dele: presente pessoal, feito à mão, divertido e emocionante.

O site de referência é `bolota/` (na raiz do repositório). Ele venceu a comparação
com o ChatGPT e é o padrão de qualidade. Use-o para ver **como** as coisas foram
resolvidas (estrutura de arquivos, máquina do tempo, ponte do jogo, carta), mas
**não copie o visual**: cada amigo tem identidade própria.

## Quem faz o quê

- **Claude (você):** a compressão da mídia (`references/midia.md`) e o site
  inteiro. Identidade visual, abertura, frases dos anos e álbum, diferenciais
  interativos, contador, máquina do tempo, seção do jogo, carta, encerramento,
  integração do jogo, publicação no GitHub Pages.
- **O jogo também é seu** (pasta `jogo/`), seguindo
  `modelo-amigo/ESPECIFICACAO-CODEX.txt` e `references/fazer-jogo.md`. O Codex fazia
  essa parte antes; se o Caio mandar um jogo pronto dele, só integre
  (`references/integracao-jogo.md`).
- Não comprima de novo
  mídia que já chegou comprimida; só confira os tamanhos (fotos até ~350 KB,
  vídeos até ~25 MB). Se já existe `originais/<pasta>/`, a compressão foi feita.

## Com quem você fala

Caio, 18 anos, iniciante em programação. Português, informal sem exagero, direto,
sem emoji. Explique termo técnico na primeira vez que aparecer, com analogia simples.
Se a ideia dele tiver problema, diga. Antes de construir, alinhe o plano; com o
plano combinado, execute e conte o resultado resumido.

## Fluxo de trabalho

1. **Ler a pasta do amigo.** `ficha.txt` (perguntas numeradas, respostas depois de
   "→"), `fotos/`, `videos/`, `audio/`, `jogo/`. Liste o que tem.
2. **Conferir a mídia** com `ffprobe` (vem no PATH): tamanho, orientação real do
   vídeo (veja a rotação e rode `cropdetect`: um vídeo "1920x1080" pode ser vertical),
   duração da música. Mídia crua (vídeo de centenas de MB, `.mov`, música sem ser
   `musica.mp3`): comprima seguindo `references/midia.md` e embaralhe a máquina
   do tempo. Já comprimida: só confira os limites.
3. **Apontar o que falta** numa lista curta (campo obrigatório vazio, foto com
   nome que não vira legenda boa, como `IMG_2041.jpg`, vídeo ausente). Para o que faltar, use um padrão sensato e diga qual.
4. **Propor o conceito em poucas linhas e esperar o ok do Caio:**
   - a metáfora visual do site (no Bolota: placar de estádio + álbum de figurinhas
     + fita VHS, tirados de futebol/Flamengo e do humor dele);
   - paleta e tipografia;
   - a abertura;
   - os 2 diferenciais interativos e de qual gosto/bordão cada um sai.
5. **Construir** seguindo `references/secoes.md`.
6. **Testar** com o checklist de `references/publicar.md`, no navegador em 360–430 px.
7. **Publicar** (mesmo arquivo de referência) e entregar o resumo.

## Regras de conteúdo (as mais importantes)

- **Não invente fatos.** Só o que está na ficha e nas fotos. Não ligue uma memória
  a um ano que a ficha não diz (foi o erro do site do ChatGPT). Texto que faltar:
  neutro, e avise no resumo qual texto foi seu.
- Respeite a pergunta "O que NÃO pode aparecer". Isso vale para foto, legenda,
  bordão e qualquer brincadeira.
- Use o tratamento da ficha (ele/ela) em todos os textos.
- A pergunta "Descreva a pessoa" é a melhor fonte de tom e de ideias: leia com
  atenção antes de propor o conceito.
- Brincar com os gostos é bem-vindo e foi elogiado (camisa listrada do Flamengo no
  pixel art, aura-ômetro com meta 67). Brincar não é inventar fato.

## Identidade visual

- Cada site tem uma metáfora própria saída dos gostos da ficha. Nada de cara de
  template ou de "site de IA": sem gradiente roxo, sem cartões arredondados
  idênticos, sem fonte genérica de portfólio.
- Sem fontes nem bibliotecas externas. Fontes do sistema bem escolhidas
  (`Arial Black`/`Roboto` pesados, `Georgia` para o tom calmo, `Courier New` para
  detalhes técnicos) e truques de CSS dão personalidade (ex.: texto LED feito com
  `mask-image` de pontinhos, no Bolota).
- **Contraste de tom:** a parte divertida pode gritar (maiúscula pesada), mas a
  carta e o encerramento pedem tipografia calma (serifa, itálico, minúscula).
  No beta, tudo em maiúscula pesada cansou.
- Informação importante nunca em letra miúda.
- Mobile-first, vertical, 360–430 px. Respeite `env(safe-area-inset-*)` e
  `prefers-reduced-motion`.
- **Sem zoom pré-definido (regra nova, vinda do teste no celular):** em celulares
  de tela maior o site abriu já ampliado e o amigo tinha que dar pinça para
  poder usar. Em todo site novo: `<meta name="viewport" content="width=device-width,
  initial-scale=1, viewport-fit=cover">`; `html{-webkit-text-size-adjust:100%;
  text-size-adjust:100%}`; `html,body{max-width:100%;overflow-x:hidden}`; nada
  com largura fixa em px maior que a tela (use `%`, `vw`, `clamp()`,
  `min(100%, …)`); imagens e vídeos com `max-width:100%`; nenhum elemento
  decorativo (leque, brilho, rotação) pode alargar a página. Não bloqueie a pinça
  (sem `user-scalable=no`), só garanta que ela não seja necessária. Teste em
  larguras de 360, 390, 430 e 480 px e confira `scrollWidth == innerWidth`.

## Interatividade (o que fez o site ganhar)

O Caio gostou principalmente das interações: a fita que entra na TV, as letras
que acendem, o aura-ômetro. Pediu "um pouco mais". Então:

- Toda seção tem pelo menos um gesto que responde ao toque, mas rolar a página
  continua fácil e nada trava o usuário.
- **2 diferenciais por amigo**, tirados dos gostos/bordões. Exemplos aprovados:
  aura-ômetro (bordão "farmar aura" + meme 67) e violão tocável com som gerado no
  navegador (gosto "tocar violão"). Ideias do mesmo nível: garagem para quem gosta
  de carro, "continuar assistindo" para quem gosta de série, figurinha do time.
- Som gerado na hora (Web Audio) é preferível a arquivos de áudio.

## Estrutura de arquivos de cada site

```
<apelido>/                 nome da pasta = endereço (sem acento, sem espaço)
  index.html
  css/estilo.css
  js/conteudo.js           TUDO que é pessoal (textos, datas, lista de fotos, música)
  js/app.js                monta as seções a partir do conteudo.js
  js/maquina.js            máquina do tempo
  js/cofre.js              copie de assets/cofre.js (data do servidor + vídeo embaralhado)
  js/ponte-jogo.js         copie de assets/ponte-jogo.js (não mude o contrato)
  js/carta.js              carta trancada/destravada
  js/<diferencial>.js      um arquivo por diferencial
  fotos/ videos/ audio/    mídia já comprimida (máquina do tempo só como .cofre)
  jogo/                    o jogo (veja references/fazer-jogo.md)
  COMO-COLOCAR-NO-AR.txt
```

Trocar de amigo deve exigir só trocar `conteudo.js` e a mídia. Caminhos sempre
relativos. Sem servidor, sem banco de dados, sem rastreador, `noindex`.

## Seções (resumo; detalhes em references/secoes.md)

1. Abertura curta e marcante com o apelido; o toque de entrada libera a música.
2. Frases dos três anos (pergunta 9) e, separado, um álbum de fotos que se folheia
   (no Bolota: álbum que desliza para o lado, figurinha que cola ao aparecer e vira
   ao tocar). **Fotos não têm ano:** só legenda, tirada do nome do arquivo.
3. Quem é a pessoa + memórias com interação + diferenciais.
4. Contador de amizade ao vivo, com unidade escrita, e toque troca a unidade.
5. Máquina do tempo: "faltam X dias" e a data por extenso em destaque.
6. Seção do jogo: capa + botão que abre `jogo/` em tela cheia pela ponte.
7. Carta final trancada até vencer o jogo, com abertura de envelope.
8. Encerramento calmo, com recapitulação (fotos) e assinatura.

## Mascote Caio

Todo site carrega o mascote compartilhado (`mascote/` na raiz): um script, uma
fala `data-caio` por seção, canto oposto ao botão de música, escondido durante a
abertura. Ele sempre volta pro canto depois de qualquer gesto. Tudo em
`references/mascote.md`.

## Jogo

O site abre `jogo/index.html` num iframe em camada fixa, pausa a música, retoma ao
sair e volta ao mesmo ponto da página. A vitória fica guardada no celular e destrava
a carta. Contrato de mensagens e como integrar: `references/integracao-jogo.md`.
Use `assets/ponte-jogo.js` sem alterar o contrato: os jogos já publicados dependem dele.

## Arquivos desta skill

- `references/secoes.md` — requisitos e padrões aprovados de cada seção. Leia
  antes de construir.
- `references/fazer-jogo.md` — como fazer o jogo: padrão, mecânicas já usadas, pixel arts, base.
- `references/integracao-jogo.md` — contrato entre jogo e site e checagens.
- `references/publicar.md` — checklist de teste, publicação, NFC, entrega.
- `references/mascote.md` — como instalar e configurar o mascote Caio.
- `references/midia.md` — como comprimir vídeo, foto e música (comandos ffmpeg).
- `assets/ponte-jogo.js` — ponte do jogo pronta para copiar.
- `assets/casca.js` — base dos jogos (telas, pausa, som, ajuda, mensagens).
- `assets/base.js`, `assets/maquina.js`, `assets/carta.js` — peças do site iguais em
  guilherme, vitor e xandao (som, álbum, contador, máquina do tempo, carta). Só o
  visual e os textos mudam; os ids estão no `index.html` desses sites.
- `assets/cofre.js` — hora do servidor e desembaralhador do vídeo da máquina.
- `assets/embaralhar-video.ps1` — embaralha o vídeo da máquina e gera a chave.

Fora da skill, no repositório:
- `bolota/` — implementação de referência (anterior às regras de fotos sem ano
  e do cofre da máquina do tempo; nesses dois pontos, siga esta skill).
- `originais/<pasta>/` — mídia original e o `.mp4` limpo da máquina do tempo,
  com `chave-maquina.txt`. Fora do git. Nunca publique.
- `modelo-amigo/` — o modelo que o Caio preenche (ficha, pastas com LEIA-ME,
  especificação do jogo). Entregue sempre como pasta normal, nunca como zip, e
  sem `ferramentas/testar-jogo.html` (o Caio não quer). Se mudar alguma regra que
  afete o jogo ou a ficha, atualize a pasta.
