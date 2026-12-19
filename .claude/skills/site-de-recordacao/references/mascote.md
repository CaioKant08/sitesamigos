# Mascote Caio

O Caio (pixel art do próprio Caio, inspirado no mascote do Claude Code) aparece em
todas as páginas de todos os sites. É o mesmo código para os 9 amigos: fica em
`mascote/` na raiz do repositório e cada site só carrega e configura.

## Arquivos (raiz do repo, compartilhados)

```
mascote/
  caio.js            o mascote inteiro (carrega o CSS e o PNG sozinho)
  caio.css
  caio.png           versão leve (180x360, ~64 KB) — a que o site usa
  caio-original.png  original em alta, guardado; não referenciar no site
  demonstracao.html  página de teste
```

Não copie esses arquivos para a pasta do amigo. Mudou o mascote, mudou em todos.

## Como instalar num site

1. Uma linha só, depois dos outros scripts do `index.html`:
   `<script defer src="../mascote/caio.js"></script>`
2. `<body ... data-caio-pausa>` desde o início, e o `app.js` remove o atributo
   quando a abertura sai (`document.body.removeAttribute("data-caio-pausa")`).
   Assim o Caio não aparece por baixo da tela de abertura.
3. Uma fala por seção, no próprio `<section>`: `data-caio="Toca na fita pra pôr na TV."`.
   As seções precisam estar dentro de `<main>` e ter `id`.

## Parâmetros

| Onde | Atributo | O que faz |
|---|---|---|
| `<body>` | `data-caio-canto="direita"` | canto de casa. Padrão: esquerda |
| `<body>` | `data-caio="..."` | fala padrão quando a seção não tem a sua |
| `<section id>` | `data-caio="..."` | fala daquela seção (tem prioridade) |
| `<body>` | `data-caio-pausa` | esconde o Caio enquanto existir |

Escolha o canto oposto ao botão de música do site (no Bolota o som fica à
direita, então o Caio fica à esquerda). Ele nunca pode cobrir controle do site.

Ele também some sozinho quando: `<html>` tem a classe `jogo-aberto` (a ponte do
jogo já põe), ou algum `<video>` está tocando.

## Falas

- Curtas (até ~8 palavras), em 2ª pessoa informal, dizendo **o que tocar/fazer**
  naquela seção. Ex.: "Arrasta o álbum pro lado e toca nas figurinhas."
- Não invente fato sobre o amigo na fala; é instrução, não memória.
- Ele fala sozinho sempre que a pessoa chega numa seção e quando tocam nele.

## Comportamento (decisão do Caio, dez/2026)

**Sempre em bolinha.** O Caio aparece só como a bolinha amarela com o rosto, no
canto de casa (inferior esquerdo por padrão). O corpo inteiro não aparece mais:
o Caio achou desnecessário. A bolinha fala com balão.

- Ele fala **toda vez** que a pessoa chega numa seção, descendo ou subindo
  (antes só falava na primeira vez, e quem voltava pra cima ficava sem ajuda).
  Rolagem rápida não vira falatório: só fala a seção onde a pessoa parou.
- Toque na bolinha: pula e repete a fala da seção atual.
- Arrastar a bolinha: ao soltar, ela volta deslizando pro canto.
- Os voos (paraquedas, asa-delta, enjoo) só existem no corpo inteiro, que não é
  mais usado. Se um dia voltar, o paraquedas e a asa-delta têm `max-width:none`
  em `caio.css`, porque um `svg{max-width:100%}` do site espremia e entortava os dois.
- Movimento reduzido ligado no celular: sem animação, ele só volta pro canto.

Tamanho da bolinha: 38 px. Não aumentar sem o Caio pedir.

## Testar

No celular (360–430 px): aparece só depois da abertura, fala certo em cada
seção (descendo e subindo), não cobre o botão de música, some no jogo e volta
depois, e sempre termina no canto. `scrollWidth == innerWidth`.
