window.JOGO_CONFIG = {
  cores:{vinho:'#640e25',escuro:'#200812',ouro:'#efbe71',luz:'#ffe6a9',papel:'#fff0d3',tinta:'#3d1520',verde:'#156050'},
  fontes:{titulo:'Georgia, "Times New Roman", serif',texto:'"Trebuchet MS", Arial, sans-serif'},
  titulo:'Dra. Moreschi — Protesto!',
  tribunal:'Tribunal da Ciranda',
  nomes:['Dra. Moreschi','Caio','Juiz','Promotoria','Garçom','Caio do futuro'],
  ui:{
    jogar:'Abrir a sessão',sair:'Voltar ao site',ouvir:'Ligar som',calar:'Desligar som',pausar:'Pausar',
    pausa:'Sessão suspensa',voltar:'Continuar',repetir:'Tentar de novo',ajuda:'Jogar com ajuda',
    perdeu:'Audiência anulada',explica:'Três provas recusadas. Você pode refazer só este processo.',
    modo:'Com ajuda, as provas vêm marcadas e você pode errar à vontade.',
    tentar:'Rever a prova',erro:'Prova recusada',acerto:'Protesto aceito!',seguir:'Próxima prova',proximo:'Próximo processo',
    ver:'Ouvir a sentença',encerrar:'Encerrar a sessão',novo:'Jogar de novo',processo:'Processo',prova:'Prova',vidas:'Chances',guiado:'Com ajuda',
    fim:'Sessão encerrada',resultado:'4 processos vencidos',pontos:'pontos',liberou:'Carta liberada',
    lembranca:'A Ciranda  •  02/02/2023',pergunta:'Você sai de casa?',resposta:'Saio, ué.',
    dest:'Tribunal Superior da Amizade',data:'Processo nº 02022023',
    mensagem:'Moreschi, saí de casa uma vez e já arrumei uma advogada pra defender as mentiras que ela mesma me ensinou. KKKKK',
    obrigado:'Valeu pelas fofocas, pelos conselhos e pelas risadas, amiga. Caso encerrado!',
    assinatura:'Caio Cavalcanti',
    cam:'CÂM.',hora:'Horário da gravação',gravar:'Apresentar gravação',antes:'Quadro anterior',depois:'Próximo quadro',
    locais:['Sala de casa','Portão da rua','Escola','Sorveteria','Baile funk','Ponto de ônibus'],
    pessoas:['Caio','Moreschi','Os dois','Ninguém'],
    pratos:['Peixe e limão','Ovo e batata','Peixe e ovo','Frango e batata','Ovo e tomate','Peixe e tomate'],
    mesa:'Mesa',marcar:'Marcar provas',confirmar:'Apresentar',escolha:'Toque nos pratos para inspecionar.',
    fala:'Qual trecho você contesta?',doc:'Que prova derruba esse trecho?',trocar:'Trocar trecho',protestar:'Protesto!',
    tempo:['Passado','Presente','Futuro'],meta:'Destino',ajustar:'Ajustar por mim',fixar:'Fixar no tempo',
    avancar:'Avançar',recuar:'Recuar',dica:'Acerte da esquerda para a direita. Cada roda também move a vizinha da direita.',
    falhas:[
      'Este quadro não comprova o que a defesa pediu. Confira a hora, o lugar e quem aparece.',
      'Confira os ingredientes dos pratos marcados. Toque de novo para desmarcar.',
      'Esse trecho é compatível com os autos. Conteste outra parte do depoimento.',
      'Esse documento não desmente o trecho. Escolha outra prova.',
      'Ainda tem número fora do lugar. Comece pela primeira roda que não está verde.'
    ]
  },
  casos:[
    {nome:'O réu saiu de casa?',voz:3,replicas:[0,0,1,0,0],intro:'Caio nunca saiu de casa. Se alguém viu esse homem na rua, era montagem.',
     defesa:'Meu primeiro cliente e já tenho que provar que ele já pisou numa calçada. Puxa as câmeras!',
     instrucao:'Arraste a gravação e apresente o quadro pedido.',botao:'Ver as câmeras',
     fim:'Absolvido. O réu sai de casa. A frequência continua sob investigação.',
     // Cada registro traz câmera e elenco. A hora avança de dez em dez minutos.
     rodadas:[
       ['Mostre o Caio do lado de fora, no portão da rua.',7,'00 13 10 21 31 23 51 01 03',2,'Um pé na calçada já derruba a tese inteira, excelência.'],
       ['Acharam que ele faltou. Mostre os dois na escola antes das 9h.',8,'13 21 20 33 22 31 22 03 10',4,'Eu vi o Caio na escola. Estudar já é outra acusação.'],
       ['Ele diz que foi direto pra casa. Pegue o Caio sozinho na sorveteria depois das 13h.',12,'20 30 13 21 32 31 32 30 00',7,'Fui obrigado a parar. A casquinha tava em promoção.'],
       ['A Moreschi foi buscar o réu. Ache os dois no ponto antes das 18h.',17,'50 11 51 22 12 52 42 52 41',5,'Consta nos autos que, se depender dele, a gente perde o ônibus.'],
       ['Mostre os dois no baile depois das 21h. Antes disso era só passagem de som.',20,'42 51 40 11 42 43 41 52 42',8,'Excelência, aumenta o volume dessa prova aí.']
     ]},
    {nome:'Crime gastronômico',voz:4,replicas:[0,0,0,1,0],intro:'Peixe? Ovo? Imagina, doutora. Na sua mesa só saiu frango com batata.',
     defesa:'Excelência, hoje eu sou a advogada, a vítima e a pessoa que quer o dinheiro de volta.',
     instrucao:'Inspecione os pratos e marque todos os pedidos.',botao:'Inspecionar a mesa',
     fim:'Restaurante condenado a refazer o pedido. Sem peixe. Sem ovo. Sem inventar moda.',
     rodadas:[
       ['O garçom chamou de “frango do mar”. Marque o peixe com limão.',[0],'Frango com barbatana é novidade pra mim.'],
       ['“É só batata.” Ache o prato que também tem ovo.',[1],'E essa gema amarela aí é o quê? O sol?'],
       ['A cozinha juntou os dois crimes num prato só. Ache peixe com ovo.',[2],'Eu pedi o livro de reclamações. Me trouxeram o cardápio.'],
       ['Puxe as duas provas com tomate. Uma tem peixe, a outra tem ovo.',[4,5],'A estratégia era esconder tudo debaixo da salada.'],
       ['Marque os três pratos com peixe, até o que veio com ovo.',[0,2,5],'Três flagrantes. Pode fechar a cozinha.']
     ]},
    {nome:'Mitomania qualificada',voz:1,replicas:[1,0,1,0,0],intro:'Eu juro dizer a verdade, só a verdade e, se precisar, uma versão melhorzinha.',
     defesa:'Caio, pelo amor de Deus, a gente ensaiou isso. Agora eu vou ter que te desmentir.',
     instrucao:'Conteste uma frase e mostre a prova que a desmente.',botao:'Interrogar Caio',
     fim:'O réu é culpado de exagerar. A professora dele acaba de ser promovida a cúmplice.',
     rodadas:[
       ['O atraso',['Saí às oito.','Fui de ônibus.','Cheguei antes das nove.'],['Bilhete • embarque às 8h12','Portaria • chegada às 9h47','Mensagem • “saindo às 8”'],2,1,'Eu não especifiquei o fuso horário.'],
       ['O conselho amoroso',['Não mandei mensagem.','Pedi conselho pra ela.','Era madrugada.'],['Ligação • Moreschi às 2h','Agenda • pedir conselho','Chat • 14 mensagens enviadas'],0,2,'Eu falei “não manda”. Ele ouviu o “manda”.'],
       ['O sigilo',['Ouvi a fofoca no recreio.','Guardei segredo.','O áudio tinha um minuto.'],['Áudio • enviado ao grupo inteiro','Gravação • duração de 1 min','Sinal • início do recreio'],1,0,'O grupo inteiro também prometeu guardar segredo.'],
       ['A feira de ciências',['Usei cola quente.','A maquete era de papel.','Fiz tudo sozinho.'],['Foto • Moreschi montando a base','Recibo • cartolina e papel','Recibo • cola quente'],2,0,'Sozinho? Até a queimadura de cola foi em dupla.'],
       ['A origem de tudo',['Aprendi a mentir sozinho.','Treinei bastante.','Me formei com louvor.'],['Boletim • nota dez','Diploma • profª Moreschi','Caderno • 87 exercícios'],0,1,'Retiro a pergunta. E, se der, o diploma também.']
     ]},
    {nome:'O tempo está em julgamento',voz:5,replicas:[0,0,1,2,0],intro:'A maquete da feira virou uma máquina do tempo. Vim de amanhã avisar que ontem ainda não acabou.',
     defesa:'A gente só queria explicar o passado, o presente e o futuro. Agora tem três Caios na sala.',
     instrucao:'Gire as rodas até os três números baterem com o destino.',botao:'Ligar a máquina',
     fim:'Linha do tempo restaurada. Antes de encerrar, o tribunal pede a primeira prova dessa amizade.',
     rodadas:[
       ['O sinal tocou de madrugada. Restaure a hora da entrada.',[0,7,0],[9,4,0],'O sinal voltou. O Caio conseguiu chegar atrasado de novo.'],
       ['A maquete explodiu antes de ficar pronta. Recupere o teste nº 125.',[1,2,5],[3,2,1],'O vulcão voltou a ser de papel. O teto agradece.'],
       ['A fofoca chegou antes do acontecimento. Volte à gravação 308.',[3,0,8],[0,9,8],'Peraí. Se eu já sabia, ainda conta como fofoca?'],
       ['O baile começou no século errado. Traga de volta a batida de 150 BPM.',[1,5,0],[3,4,6],'A testemunha do século XIX pediu o nome do DJ.'],
       ['Volte ao dia em que vocês se conheceram na Ciranda.',[2,2,3],[9,4,2],'Achei a primeira conversa. E já começou com um interrogatório.']
     ]}
  ]
}
