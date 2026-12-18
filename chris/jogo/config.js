// Números dos golpes em ordem de dano, bloqueio e cura. O último campo é o efeito especial.
window.JOGO_CONFIG={
 cores:{blue:'#183ba2',red:'#c92924',yellow:'#ffe458',paper:'#fffdf2',ink:'#163061'},
 letra:"'Segoe Print','Comic Sans MS','Chalkboard SE',cursive",fonte:"Arial, sans-serif",
 folhas:['Achados e perdidos','Hidráulica','O RANKING','A subida','Oficina do Kio'],
 elenco:{
 ruann:['Ruann','Voltagem','Faz um raio voltar pro lugar de onde veio.', ['Curto-circuito','bolt',20,0,0],['Rebote','shield',4,24,0,'reflect']],
 aires:['Aires','Impulso','O impulso aumenta quando a pista tá livre.', ['Kickflip','skate',16,0,0,'pierce'],['Meia-volta','spin',11,12,0]],
 guigay:['Guigay','Ritmo','Um acorde puxa outro e o caderno inteiro canta.', ['Amplificador','sound',17,0,0,'boost'],['Bis','note',9,0,13]],
 heitor:['Heitor','Órbita','A lua nessa folha tem luz própria.', ['Eclipse','moon',12,0,0,'drain'],['Chuva astral','star',23,0,0]],
 moreschi:['Moreschi','Jardim','Até na margem da folha cresce uma flor.', ['Espinhos','leaf',17,5,0],['Primavera','flower',6,0,17]],
 mussum:['Mussum','Tempero','Só ele tempera um desenho com pimenta.', ['Pimenta','fire',14,0,0,'burn'],['Panela de aço','pan',7,18,0]],
 vitor:['Vitor','Correnteza','Uma onda leva embora até tinta de caneta.', ['Ressaca','wave',17,0,0,'wash'],['Bolha','bubble',4,13,7]],
 xandao:['Xandão','Muralha','A folha quase rasgou quando ele pisou.', ['Terremoto','mount',24,0,0],['Fortaleza','tower',9,16,0]],
 caio:['Kio','Oficina','Deixou a última folha reservada pra alguém.', ['Giro máximo','gear',19,0,0,'boost'],['Chave inglesa','wrench',12,8,6]],
 chris:['Chris','Desenhista','Habilidade especial • Estar presente', ['Cantoria','note',0,0,20],['Respect','heart',0,99,0]]
 },
 textos:{
 capa:'Abrir o caderno',novo:'Jogar de novo',voltar:'Voltar ao site',pausa:'Lápis no estojo',continuar:'Continuar',perdeu:'Acabou a tinta!',erro:'O time ficou sem vida. Tente bloquear os golpes fortes ou trocar de parceiro antes de levar o dano.',repetir:'Repetir duelo',ajuda:'Jogar com ajuda',dicaAjuda:'Com ajuda, todo golpe causa dano extra, seu time não cai e basta tocar no caminho da chuva.',
 inicio:'Eu perdi o caderno. De novo.',intro:'Achei embaixo da mesa. Só tem um problema… os meus desenhos começaram a se enfrentar!',escolha:'Quem vem comigo?',escolha2:'Escolha um parceiro. Os outros aparecem nos duelos.',
 hidr:'Eu devia estar copiando…',hidr2:'O professor desenhou um cano. Eu desenhei um time inteiro. Troque de parceiro pela margem de baixo antes de atacar.',
 tada:'Tadá!',tada2:'Quem tava na sala sabe.',rasgo:'PÁGINA ARRANCADA',
 rank:'“Chris, ranking de quê, mano?”',rank2:'Kio, pelo amor de Deus. Me devolve essa folha.',criterio:'VELOCIDADE',ordem:'Toque do mais rápido ao mais lento. O primeiro ganha +6 no ataque de abertura.',errou:'Comece pelo maior número que falta.',
 chuva:'Faltou alguém.',chuva2:'A chuva apertou e o Diegão ainda tava lá embaixo. O Chris voltou pra buscar o amigo. Agora os dois vão subir juntos.',
 respect:'Top 10 momentos Respect',respect2:'Chegaram juntos. Na oficina, Chris pode proteger o time de um golpe por duelo.',
 final:'Mais três duelos.',final2:'Kio guardou as últimas páginas na oficina. O time recuperou toda a vida. Use o Respect quando o golpe vier pesado!',
 falta:'Ainda falta um desenho.',falta2:'“Ô, gringo, passa o lápis aqui. Esse é por nossa conta.”',
 carta:'Chris, você vive perdendo tudo, mano. Mas naquele dia, com a chuva caindo e aquele morro inteiro pra subir, você voltou pra buscar o Diegão. É desse cara que eu vou lembrar.',
 assinatura:'Kio',guia:'Desenhe o símbolo para ganhar +5 de dano ou toque para usar o golpe.',circulo:'Feche o círculo ou toque nele para convidar.',guardar:'Chamar pro time',desc:'Cada dupla de golpes é única. Toque num amigo para ver a ficha e mudar o time.',
 credito:'CHRIS / SKETCHBOOK',traco:'Traço completo vale +5 de dano',somCheio:'Vida cheia. Guarde a música!',ultimo:'O último retrato',assinar:'Assinar a página',pedido:'Ajude a turma a terminar o desenho do Chris.',presente:'Estar presente',trilha:'Marque o caminho do ponto azul até a estrela. Pode continuar de onde parou.',alternativa:'Completar trecho por toque',pista:'Siga o traço ou dê um toque curto no símbolo.',vitoria:'Caderno completo',fichas:'Ver desenhos',folha:'Virar a folha'
 }}


