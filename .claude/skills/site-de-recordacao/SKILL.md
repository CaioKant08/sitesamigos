---
name: site-de-recordacao
description: Cria, melhora, integra e publica os sites-presente de recordação do ensino médio do projeto sitesamigos (um site por amigo, aberto no celular por cartão NFC, com linha do tempo, contador, máquina do tempo, jogo feito pelo Codex e carta final). Use sempre que o Caio pedir para fazer, refazer, ajustar ou publicar o site de algum amigo, mandar uma pasta com ficha.txt, pedir para integrar um jogo do Codex (pasta jogo/), mexer no modelo do zip ou na especificação do Codex, mesmo que ele não diga "skill" nem "site de recordação".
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

- **Claude (você):** o site inteiro. Identidade visual, abertura, linha do tempo,
  diferenciais interativos, contador, máquina do tempo, seção do jogo, carta,
  encerramento, integração do jogo, publicação no GitHub Pages.
- **Codex:** o jogo (pasta `jogo/`) e a compressão das mídias. As regras dele
  estão em `modelo-amigo/ESPECIFICACAO-CODEX.txt`.
- Não crie, sugira nem programe o jogo de um amigo novo. Não comprima de novo
  mídia que já chegou comprimida; só confira os tamanhos e avise se passar dos
  limites da especificação (fotos até ~350 KB, vídeos até ~25 MB).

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
   duração da música. Se algo estiver fora do limite, avise; não pare por isso.
3. **Apontar o que falta** numa lista curta (campo obrigatório vazio, foto sem
   prefixo, vídeo ausente). Para o que faltar, use um padrão sensato e diga qual.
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
  js/ponte-jogo.js         copie de assets/ponte-jogo.js (não mude o contrato)
  js/carta.js              carta trancada/destravada
  js/<diferencial>.js      um arquivo por diferencial
  fotos/ videos/ audio/    mídia já comprimida
  jogo/                    pasta do Codex (ou vazia)
  COMO-COLOCAR-NO-AR.txt
```

Trocar de amigo deve exigir só trocar `conteudo.js` e a mídia. Caminhos sempre
relativos. Sem servidor, sem banco de dados, sem rastreador, `noindex`.

## Seções (resumo; detalhes em references/secoes.md)

1. Abertura curta e marcante com o apelido; o toque de entrada libera a música.
2. Linha do tempo 1º→3º ano como algo que se folheia (no Bolota: álbum que desliza
   para o lado, figurinha que cola ao aparecer e vira ao tocar).
3. Quem é a pessoa + memórias com interação + diferenciais.
4. Contador de amizade ao vivo, com unidade escrita, e toque troca a unidade.
5. Máquina do tempo: "faltam X dias" e a data por extenso em destaque.
6. Seção do jogo: capa + botão que abre `jogo/` em tela cheia pela ponte.
7. Carta final trancada até vencer o jogo, com abertura de envelope.
8. Encerramento calmo, com recapitulação (fotos) e assinatura.

## Jogo

O site abre `jogo/index.html` num iframe em camada fixa, pausa a música, retoma ao
sair e volta ao mesmo ponto da página. A vitória fica guardada no celular e destrava
a carta. Contrato de mensagens e como integrar: `references/integracao-jogo.md`.
Use `assets/ponte-jogo.js` sem alterar o contrato, porque o Codex programa contra ele.

## Arquivos desta skill

- `references/secoes.md` — requisitos e padrões aprovados de cada seção. Leia
  antes de construir.
- `references/integracao-jogo.md` — contrato com o jogo do Codex e checagens.
- `references/publicar.md` — checklist de teste, publicação, NFC, entrega.
- `assets/ponte-jogo.js` — ponte do jogo pronta para copiar.

Fora da skill, no repositório:
- `bolota/` — implementação de referência.
- `modelo-amigo/` e `modelo-amigo.zip` — o modelo que o Caio preenche (ficha,
  pastas com LEIA-ME, especificação do Codex, `ferramentas/testar-jogo.html`).
  Se mudar alguma regra que afete o Codex ou a ficha, atualize o modelo e gere o
  zip de novo.
