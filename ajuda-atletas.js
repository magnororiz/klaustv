/* Conteúdo do balão de ajuda · Atletas do site Klaus TV (14/12/2026)
   adm:true = só o perfil Dono vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.KT_AJUDA={
  titulo:'Atletas',
  pagina:'Atletas',
  assuntos:[
  {t:'🔎 Achar o atleta',p:[
    {q:'Como vejo os números de um atleta?',k:'escolher categoria time atleta numeros temporada',r:'<ol><li>Escolha a <b>Categoria</b>.</li><li>Escolha o <b>Time</b>.</li><li>Escolha o <b>Atleta</b>.</li></ol><p>Os números da temporada aparecem logo embaixo.</p>'},
    {q:'Por que aparece sem jogo narrado?',k:'sem jogo narrado zero numeros vazio sumula',r:'<p>Só entram os jogos <b>narrados pelo Klaus TV</b> em que o atleta estava <b>na súmula</b>.</p><p>Se o time dele ainda não teve jogo narrado nesta categoria, a página mostra o atleta, mas sem números.</p>'},
    {q:'Um atleta não aparece na lista. E agora?',k:'atleta nao aparece falta lista elenco novo inscrito',r:'<p>A lista vem do <b>elenco da FBERJ</b>, copiado uma vez por dia.</p><ul><li>Se o atleta acabou de ser inscrito, espere a cópia do dia seguinte.</li><li>Confira se escolheu a <b>categoria</b> e o <b>time</b> certos.</li></ul><p>Se continuar faltando, use <b>Minha dúvida não está aqui</b>.</p>'},
    {q:'Como mando o atleta para alguém?',k:'compartilhar link endereco enviar whatsapp',r:'<ol><li>Abra o atleta.</li><li>Copie o endereço da página, lá em cima no navegador.</li><li>Cole no WhatsApp.</li></ol><p>Quem abrir o link já cai no mesmo atleta.</p>'}
  ]},
  {t:'📊 As três abas',p:[
    {q:'O que mostra a aba Perfil na temporada?',k:'perfil temporada media premios ficha tecnica',r:'<p>A <b>média por jogo</b> do atleta em cada fundamento (pontos, rebotes, assistências, roubos de bola e outros), os <b>prêmios</b> que ele ganhou (MVP, Cestinha, Defensor e Destaque do jogo) e a <b>ficha técnica</b>.</p>'},
    {q:'O que mostra a aba Jogos narrados?',k:'jogos narrados lista tabela ordenar coluna',r:'<p>A lista de cada jogo narrado do atleta, com os números de cada um.</p><ul><li>Clique no <b>título de uma coluna</b> para ordenar por ela.</li><li>Clique de novo para inverter a ordem.</li></ul>'},
    {q:'Como comparo dois atletas?',k:'comparar atletas dois comparacao confronto',r:'<ol><li>Abra o primeiro atleta e clique na aba <b>Comparar atletas</b>.</li><li>Clique em <b>Escolher atleta</b>.</li><li>Escolha o time do segundo atleta. Embaixo de cada escudo aparece quantos confrontos narrados existem (em vermelho: nenhum).</li><li>Clique na foto do segundo atleta.</li></ol><p>Para trocar, use <b>Trocar atleta</b>. O <b>✔</b> mostra quem foi melhor em cada número.</p>'},
    {q:'Por que a comparação usa poucos jogos?',k:'comparacao justa poucos jogos confronto mesmo time',r:'<p>Para ser justa, a comparação usa <b>só os confrontos narrados entre os dois times</b>.</p><p>Se os dois atletas são do <b>mesmo time</b>, entram só os jogos em que <b>os dois estavam na súmula</b>.</p>'}
  ]},
  {t:'📋 De onde vêm os dados',p:[
    {q:'De onde vêm os números?',k:'dados fonte fberj elenco matricula estatistica',r:'<ul><li><b>Nome, time e matrícula:</b> elenco da FBERJ, copiado uma vez por dia.</li><li><b>Números:</b> a estatística de cada jogo narrado pelo Klaus TV.</li></ul><p>Os números <b>não</b> são da temporada completa da FBERJ, só dos jogos narrados.</p>'},
    {q:'Apareceu Não foi possível carregar. O que faço?',k:'erro nao foi possivel carregar internet servidor',r:'<ol><li>Confira a internet.</li><li>Espere alguns segundos e recarregue a página.</li></ol><p>Se continuar, use <b>Minha dúvida não está aqui</b>.</p>'}
  ]}
  ]
};
