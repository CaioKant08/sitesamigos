# Integração do Caio

Claude, instale este mascote em todas as páginas do site. Preserve o PNG original, os gestos e o estilo. Copie caio.js, caio.css e caio.png juntos para uma pasta de recursos públicos. Inclua uma única vez no layout comum, ajustando o caminho à implantação:

```html
<script defer src="/mascote/caio.js"></script>
```

O script clássico carrega o CSS e o PNG a partir do próprio endereço. Não use type=module nem duplique o script em páginas que já o carregam. No projeto atual ele já está em site/index.html com os arquivos na mesma pasta. Para testar localmente, extraia o ZIP e abra demonstracao.html.

## Falas e visibilidade

Use uma frase curta e direta por página, por exemplo `<body data-caio="Escolha um jogo pra começar.">`. Para páginas longas, use `<main><section id="regras" data-caio="Cada rodada dura um minuto.">…</section></main>` com IDs únicos. A seção tem prioridade. Sem frases próprias, os IDs capa, anos, amizade, maquina, jogo e carta usam as dicas do anuário. Os links aparecem só para alvos existentes. Em navegação sem recarga, adapte a leitura das seções à troca de rota.

Durante uma partida adicione data-caio-pausa ao body. Remova ao voltar ao menu. Vídeos HTML e o jogo atual já têm detecção automática. Não inclua o Caio dentro do canvas. Teste no celular e no computador, sem cobrir controles do site.

## Interações

O Caio sempre volta pro canto de casa (esquerdo; `data-caio-canto="direita"` no body muda). Solte devagar e ele anda ou desce de paraquedas até o canto. Lance pra cima: paraquedas. Lance rápido pro lado: asa-delta. Balance três vezes em 1,25 s: enjoo, depois volta voando. Cinco cliques rápidos fazem decolar. O botão de menos recolhe o mascote. Respeita a preferência de movimento reduzido.

Regras completas do projeto: `.claude/skills/site-de-recordacao/references/mascote.md`.
