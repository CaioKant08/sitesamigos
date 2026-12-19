# Testar, publicar e entregar

## Servidor local para testar

`.claude/launch.json` tem a configuração "sitesamigos" (Python http.server na porta
8737, servindo a raiz do repositório). Abra no painel do navegador:
`http://localhost:8737/<pasta>/`. Teste com a janela em 390x844 e em 360 de largura.

O painel do navegador precisa estar visível; senão, animações e timers ficam
congelados e as capturas de tela parecem quebradas. Prefira checar o estado com
JavaScript e use as capturas para conferir o visual.

## Checklist antes de publicar

- [ ] Todos os arquivos citados no `conteudo.js` existem (fotos, vídeo, música, capa).
- [ ] Nenhum erro no console (ignore os de carregamentos antigos).
- [ ] Nada passa da largura da tela: `document.documentElement.scrollWidth === innerWidth`
      e nenhum elemento com `getBoundingClientRect().right > innerWidth`
      (fora trilhos que rolam de propósito).
- [ ] Abertura: o apelido cabe e o botão de entrar toca a música.
- [ ] Frases dos anos e álbum: as fotos colam, viram, deslizam, o contador do álbum
      sobe, e nenhuma foto mostra ano ou data.
- [ ] Diferenciais respondem ao toque.
- [ ] Contador atualiza a cada segundo e troca de unidade.
- [ ] Máquina do tempo nos dois estados: normal e `?agora=<dia depois da liberação>`
      (no servidor local). Depois da data o `.cofre` desembaralha e o vídeo toca.
      Sem o `.cofre`, mostra "a mensagem ainda será publicada".
- [ ] Nenhum `maquina-do-tempo.mp4` na pasta do site (`git status` também).
- [ ] Jogo: abre, pausa a música, fecha no mesmo ponto, a vitória destrava a carta
      (`?venceu=0` para recomeçar o teste).
- [ ] Carta: o envelope abre e o vídeo aparece sem faixas pretas enormes.
- [ ] Encerramento com a recapitulação e sem assinatura inventada.

## Publicar no GitHub Pages

- Repositório: `CaioKant08/sitesamigos`, branch `main`, Pages servindo a raiz.
- Endereço: `https://caiokant08.github.io/sitesamigos/<pasta>/`
- Adicione **só a pasta do amigo** (`git add <pasta>`). Não suba o zip, a pasta
  de mídia original nem arquivos de teste.
- Commit em português, curto. Depois `git push origin main`.
- Espere o build: `gh api repos/CaioKant08/sitesamigos/pages/builds/latest`
  até `status` = `built` com o commit certo. Depois confira com `curl` se
  `<url>` e um arquivo de `js/` respondem 200.
- O repositório é público: qualquer pessoa que achar o repositório vê a mídia.
  O Caio já sabe e aceitou. A localização GPS sai na compressão (`midia.md`).
- O vídeo da máquina do tempo é publicado **já na entrega**, só embaralhado
  (`videos/maquina-do-tempo.cofre`). **Nunca** publique `maquina-do-tempo.mp4`:
  se ele entrar num commit, fica no histórico do git para sempre.

## COMO-COLOCAR-NO-AR.txt (um por site)

Em passos simples:
1. Testar no computador (duplo clique ou `python -m http.server 8737` na raiz).
2. Testar a máquina do tempo com `?agora=` e o jogo com `?venceu=0`/`?venceu=1`.
3. Publicar (git add/commit/push) e o endereço final.
4. Gravar no NFC: app "NFC Tools" > Escrever > Adicionar registro > URL > colar o
   endereço > Escrever > encostar o cartão.
5. A máquina do tempo abre sozinha na data: o vídeo já está publicado,
   embaralhado. Não precisa fazer nada no dia. Dizer onde fica a data
   (`js/conteudo.js`, campo `liberacao`).

## Resumo final para o Caio

Curto: endereço publicado, o que foi feito (destaque para os diferenciais), o que
faltou, quais textos foram seus (não vieram da ficha), o que ele precisa conferir
(em celular de verdade, o NFC).
