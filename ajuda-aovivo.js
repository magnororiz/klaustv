/* Conteúdo do balão de ajuda · Estatísticas ao vivo do site Klaus TV (14/12/2026)
   adm:true = só o perfil Dono vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.KT_AJUDA={
  titulo:'Estatísticas ao vivo',
  pagina:'Estatísticas ao vivo',
  assuntos:[
  {t:'📺 Abrir o jogo',p:[
    {q:'Como abro um jogo?',k:'abrir jogo escolher categoria jogo avulso',r:'<ol><li>Em <b>📺 Jogos</b>, escolha a <b>Categoria</b>. Amistosos e jogos de fora da FBERJ ficam em <b>Jogos avulsos</b>.</li><li>Em <b>Jogo</b>, escolha a partida.</li></ol>'},
    {q:'Os números se atualizam sozinhos?',k:'atualiza sozinho tempo real ao vivo segundos recarregar',r:'<p>Sim. Com o jogo em andamento, a página se atualiza sozinha a <b>cada 5 segundos</b> e mostra <b>🔴 Atualizando ao vivo · Atualizado às…</b> embaixo do jogo.</p><p>Quando acaba, aparece <b>Jogo encerrado</b>. Não precisa recarregar a página.</p>'},
    {q:'O que é o selo 4.0, 4.1 ou 4.2 do jogo?',k:'selo modelo scout 4.0 4.1 4.2',r:'<p>Mostra qual <b>Scout</b> está marcando o jogo. Algumas abas e números só existem nos jogos do <b>Scout 4.1</b> ou <b>4.2</b>.</p>'},
    {q:'Como mando o jogo para alguém?',k:'compartilhar link endereco enviar whatsapp',r:'<ol><li>Abra o jogo.</li><li>Copie o endereço da página, lá em cima no navegador.</li><li>Cole no WhatsApp.</li></ol><p>Quem abrir o link já cai no mesmo jogo.</p>'}
  ]},
  {t:'📑 As abas',p:[
    {q:'O que tem em cada aba?',k:'abas resumo lideres times cestinhas classificacao',r:'<ul><li><b>Resumo:</b> placar por quarto, desempenho dos times e os números de cada atleta.</li><li><b>Líderes da partida:</b> 1º, 2º e 3º de cada time em cada fundamento e nos prêmios.</li><li><b>Times:</b> os dois times na temporada, com troféus e medalhas.</li><li><b>Abas com o nome de cada time:</b> todos os jogos narrados do time na categoria.</li><li><b>Cestinhas:</b> os atletas deste jogo no ranking de cestinhas da FBERJ.</li><li><b>Classificação:</b> a tabela da categoria.</li></ul>'},
    {q:'Por que este jogo não tem Arremessos, Lance a lance e +/-?',k:'arremessos lance a lance mais menos falta aba',r:'<p>Essas abas só aparecem nos jogos marcados no <b>Scout 4.1</b> ou no <b>Scout 4.2</b>. Jogo do Scout 4.0 não tem.</p>'},
    {q:'Por que não aparece rebote ofensivo e defensivo?',k:'rebote ofensivo defensivo reb total',r:'<p>Rebote ofensivo e defensivo só vêm do <b>Scout 4.1</b> ou do <b>Scout 4.2</b>. Em jogo do Scout 4.0 (ou numa soma com jogos do 4.0), aparece só o <b>total de rebotes</b>.</p>'},
    {q:'Como é calculado o +/-?',k:'mais menos plus minus quinteto substituicao',r:'<p>É o saldo de pontos do time enquanto o atleta estava em quadra.</p><p>No Scout 4.2, ele é calculado pelo <b>quinteto inicial</b> e pelas <b>substituições</b> marcadas no Scout. O <b>●</b> mostra quem está em quadra agora.</p>'},
    {q:'Como mudo a ordem dos jogadores?',k:'ordenar ordem jogadores pontos camisa',r:'<p>Em <b>Ordenar por</b>, escolha o número (Camisa, Pontos, Rebotes e outros). Vale para os dois times.</p>'},
    {q:'Na aba Times, como vejo só o último confronto?',k:'times mostrar confronto anterior todos jogos',r:'<p>Em <b>Mostrar</b>, escolha <b>Só o confronto anterior</b>. Para voltar, escolha <b>Todos os jogos narrados</b>.</p>'},
    {q:'No celular, a tabela fica cortada. E agora?',k:'celular tabela cortada arrastar lado',r:'<p>Arraste a tabela <b>para o lado</b> com o dedo para ver todos os números.</p>'}
  ]},
  {t:'🏅 Atletas e prêmios',p:[
    {q:'Como vejo os números de um atleta?',k:'atleta foto cartao janela numeros',r:'<p>Clique na <b>foto do atleta</b>. Abre uma janela com os números dele neste jogo e na temporada.</p>'},
    {q:'O que quer dizer (parcial) no selo de MVP ou Cestinha?',k:'parcial selo mvp cestinha andamento',r:'<p>O jogo <b>ainda está em andamento</b>. O selo pode mudar de atleta até o fim do jogo.</p><p>Clique no selo para ampliar.</p>'},
    {q:'Como são escolhidos os prêmios do jogo?',k:'premios mvp cestinha defensor destaque escolhidos',r:'<ul><li><b>MVP do jogo:</b> maior eficiência.</li><li><b>Cestinha do jogo:</b> mais pontos.</li><li><b>Líder de rebote:</b> mais rebotes.</li><li><b>Defensor do jogo:</b> só concorre quem tem pelo menos 1 rebote, 1 toco e 1 roubo de bola; vence a maior soma dos três.</li><li><b>Destaque de cada time:</b> escolhido no Scout.</li></ul>'},
    {q:'O que é duplo-duplo, triplo-duplo e os outros?',k:'duplo triplo quadruplo quintuplo significado',r:'<p>É quando o atleta faz <b>10 ou mais</b> em fundamentos diferentes, contando pontos, rebotes, assistências, tocos e roubos de bola: <b>2</b> = duplo-duplo, <b>3</b> = triplo-duplo, <b>4</b> = quádruplo-duplo, <b>5</b> = quíntuplo-duplo.</p>'}
  ]},
  {t:'📄 PDF, imagem e app',p:[
    {q:'Como baixo o PDF do jogo?',k:'pdf baixar sumula jogo',r:'<p>Embaixo do jogo, clique em <b>📄 Baixar PDF do jogo</b>.</p><p>O botão aparece quando o jogo já começou ou terminou.</p>'},
    {q:'Como baixo a imagem para o WhatsApp?',k:'imagem whatsapp baixar foto',r:'<p>Embaixo do jogo, clique em <b>🖼️ Baixar imagem para WhatsApp</b>.</p>'},
    {q:'Como instalo o app do Klaus TV?',k:'instalar app celular tela inicio iphone android',r:'<ol><li>Clique em <b>📲 Instalar o app</b>, ao lado da escolha do jogo.</li><li>Siga os passos que aparecem para o seu aparelho (Android, iPhone ou computador).</li></ol><p>O ícone <b>Klaus TV</b> aparece na tela do celular.</p>'}
  ]}
  ]
};
