/* Conteúdo do balão de ajuda · Montar Jogo do site Klaus TV (14/12/2026)
   adm:true = só o perfil Dono vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.KT_AJUDA={
  titulo:'Montar Jogo',
  pagina:'Montar Jogo',
  assuntos:[
  {t:'🏟️ Jogo da FBERJ',p:[
    {q:'Como monto um jogo da FBERJ?',k:'montar jogo fberj tabela categoria times',r:'<ol><li>Escolha <b>Montar jogo com atletas da FBERJ</b>.</li><li>Escolha a <b>categoria</b> e o <b>jogo da tabela FBERJ</b>. Os times, o dia e a hora vêm sozinhos.</li><li>Confira o ginásio e a mesa (árbitro, fiscal, apontador, cronometrista e relógio).</li><li>Marque os atletas de cada time.</li><li>Clique em <b>💾 Salvar jogo</b>.</li></ol>'},
    {q:'Como escolho os atletas de cada time?',k:'atletas marcar 12 elenco rodizio',r:'<p>Marque até <b>12 atletas por time</b>.</p><ul><li>Ao escolher o time, vem marcado o <b>último elenco salvo</b>, com camisas e apelidos.</li><li>No rodízio, é só desmarcar um e marcar outro.</li><li><b>Marcar todos</b> e <b>Limpar</b> ajudam a começar.</li></ul><p>O número em azul ao lado do nome é o cadastro na FBERJ.</p>'},
    {q:'Como troco a camisa de um atleta só neste jogo?',k:'camisa numero trocar so neste jogo',r:'<ol><li>Clique no <b>✏️</b> da linha do atleta.</li><li>Digite o número da camisa.</li></ol><p>A troca vale só para este jogo. Para mudar a camisa de vez, use a página <b>B.Dados</b>.</p>'},
    {q:'A FBERJ mudou o dia ou a hora do jogo. Como corrijo?',k:'data hora mudou corrigir salvar data',r:'<ol><li>Em <b>📂 Jogos montados</b>, clique em <b>✏️ Abrir / editar</b> no jogo.</li><li>Em <b>📅 Data e hora do jogo</b>, escolha a data certa.</li><li>Clique em <b>💾 Salvar data</b>.</li></ol><p>A data vai para a planilha e para o Ao vivo.</p>'},
    {q:'O nome do árbitro ou da mesa não está na lista. E agora?',k:'arbitro fiscal apontador cronometrista mesa nome novo',r:'<p>Digite o nome completo no campo. Ao salvar o jogo, o nome novo entra sozinho na lista <b>FBERJ — Mesa e Arbitragem</b>, da página B.Dados.</p>'}
  ]},
  {t:'✍️ Jogo avulso',p:[
    {q:'Como monto um jogo avulso (amistoso ou de fora da FBERJ)?',k:'avulso amistoso digitar times fora federacao',r:'<ol><li>Escolha <b>Montar jogo avulso</b>.</li><li>Digite a categoria (ex.: Master, Sub-15, Amistoso), os dois times e o ginásio.</li><li>Escolha a data e a hora.</li><li>Digite os atletas: número, nome e apelido. Até 12 por time.</li><li>Clique em <b>💾 Salvar jogo</b>.</li></ol><p>Ao abrir, vem o último jogo avulso salvo para aproveitar os dados. <b>Confira a data.</b></p>'},
    {q:'Como coloco o escudo de um time novo?',k:'escudo time novo foto imagem',r:'<ol><li>Digite antes o nome do time.</li><li>Clique no escudo e escolha a imagem.</li><li>Clique em <b>💾 Salvar jogo</b> para gravar no jogo.</li></ol>'}
  ]},
  {t:'📂 Jogos montados',p:[
    {q:'Como abro um jogo montado para mudar?',k:'abrir editar jogo montado lista corrigir',r:'<ol><li>Em <b>📂 Jogos montados</b>, escolha <b>🔴 Ao vivo e em breve</b> ou <b>⚪ Jogos encerrados</b>.</li><li>Se quiser, filtre pela data.</li><li>Clique em <b>✏️ Abrir / editar</b>, mude o que precisar e clique em <b>💾 Salvar jogo</b>.</li></ol>'},
    {q:'Para que serve o ➕ Limpar e montar outro?',k:'limpar montar outro novo jogo',r:'<p>Ele limpa a tela para você montar um jogo novo. O jogo que já foi salvo continua na lista de Jogos montados.</p>'},
    {q:'Apareceu Salvo só neste aparelho. O que faço?',k:'salvo so neste aparelho planilha erro internet',r:'<p>O jogo ficou guardado neste computador, mas <b>não chegou na planilha</b> (internet ou servidor).</p><p>Confira a internet e clique em <b>💾 Salvar jogo</b> de novo.</p>'},
    {q:'Como excluo um jogo montado?',adm:true,k:'excluir apagar jogo montado',r:'<ol><li>Em <b>📂 Jogos montados</b>, clique em <b>🗑️ Excluir</b> no jogo.</li><li>Clique de novo em <b>Clique de novo para excluir</b> (tem 4 segundos).</li></ol><p>O jogo sai da planilha e do Ao vivo. <b>Não dá para desfazer.</b></p>'}
  ]}
  ]
};
