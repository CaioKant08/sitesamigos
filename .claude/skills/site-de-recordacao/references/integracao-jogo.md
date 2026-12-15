# Integração do jogo do Codex

O Codex entrega uma pasta `jogo/` independente (`jogo/index.html` + CSS, JS e
recursos). As regras que ele segue estão em `modelo-amigo/ESPECIFICACAO-CODEX.txt`.
Se mudar alguma coisa aqui, mude lá também e gere o zip de novo, porque o Codex
programa contra esse texto.

## Contrato de mensagens (postMessage)

Jogo → site (`window.parent.postMessage({...}, "*")`, só quando está dentro do site):

| tipo      | quando                                   | efeito no site                         |
|-----------|------------------------------------------|----------------------------------------|
| `pronto`  | terminou de carregar                     | nenhum (útil para testar)              |
| `venceu`  | o jogador venceu (toda vez)              | guarda a vitória e destrava a carta    |
| `sair`    | tocou em "voltar ao site" no jogo        | fecha a camada do jogo                 |

Site → jogo (`iframe.contentWindow.postMessage({...}, "*")`):

| tipo      | quando                         | o jogo deve                                 |
|-----------|--------------------------------|---------------------------------------------|
| `pausar`  | o site vai esconder o jogo     | parar o loop e os sons                      |
| `retomar` | o jogador abriu o jogo de novo | mostrar a tela de pausa com "continuar"     |

Todas as mensagens têm `origem: "jogo"` ou `origem: "site"`. A ponte só aceita
mensagens que vêm do próprio iframe.

## Lado do site: `assets/ponte-jogo.js`

Copie para `js/ponte-jogo.js`. Ele precisa de:
- `window.CONTEUDO.jogo = { pasta: "jogo/index.html", premio: "..." }`, ou `null`;
- `window.CONTEUDO.chave` (nome curto do site, ex.: "bolota"), usado na chave do
  localStorage `sitesamigos-<chave>-venceu`;
- `window.SOM` com `tocar()`, `pausar()` e `tocando()`.

Ele expõe `window.PONTE = { existe, abrir, fechar, venceu, aoVencer(fn) }`.
O `fn` recebe `true` na primeira vitória (para animar o lacre).
Ele cria o iframe na primeira vez que o jogo abre (o jogo não pesa no
carregamento) e depois só esconde e mostra a camada, para o jogo não reiniciar.
Ele também trava a rolagem com a classe `jogo-aberto` no `<html>`: o CSS precisa ter
`html.jogo-aberto, html.jogo-aberto body { overflow: hidden; }` e os estilos de
`.camada-jogo` e `.camada-fechar` (veja `bolota/css/estilo.css`).
Testes pelo endereço: `?venceu=1` finge vitória, `?venceu=0` apaga.

A camada é um `<div>` fixo ocupando a tela toda, não a API de tela cheia, porque o
iPhone não suporta essa API. O botão ✕ do site fica num canto que não briga com a
interface do jogo (Bolota: canto inferior esquerdo).

## Ao receber um jogo do Codex: checar antes de integrar

1. A pasta abre sozinha (`jogo/index.html` com duplo clique e em servidor).
2. `modelo-amigo/ferramentas/testar-jogo.html` recebe `pronto`, `venceu` e `sair`,
   e pausar/retomar funcionam. Para usar, copie o jogo para `modelo-amigo/jogo/`
   ou abra a ferramenta a partir de uma cópia ao lado da pasta do jogo.
3. Nada fora de `jogo/`, sem CDN, até ~8 MB no total.
4. Cabe em 360–430 px e respeita as áreas seguras do iPhone.
5. Existe a ajuda depois de 3 derrotas (o jogo precisa ser vencível por qualquer um,
   senão o amigo nunca vê a carta).
6. As cores em `jogo/config.js` combinam com o site; se não, ajuste só ali.

Se alguma checagem falhar, liste para o Caio repassar ao Codex. Não reescreva o jogo.

## Testar a integração no site

- Abrir o jogo pela seção do jogo e pela carta trancada.
- A música pausa ao abrir e volta ao fechar (se estava tocando).
- Fechar pelo ✕ e por "voltar ao site": a página fica no mesmo ponto.
- Simular vitória: deixe a meta baixa pelo console
  (`iframe.contentWindow.JOGO_CONFIG.meta = 2`) e jogue, ou use `?venceu=1`.
- A carta destrava, o lacre pulsa e o envelope abre.
