/* Conteúdo do balão de ajuda · B.Dados do site Klaus TV (14/12/2026)
   adm:true = só o perfil Dono vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.KT_AJUDA={
  titulo:'B.Dados',
  pagina:'B.Dados',
  assuntos:[
  {t:'👥 Jogadores',p:[
    {q:'Como acho os jogadores de um time?',k:'jogadores elenco time categoria achar',r:'<ol><li>Abra a aba <b>👥 Jogadores</b>.</li><li>Escolha a <b>categoria</b> e o <b>time</b>.</li></ol><p>Aparece o elenco inteiro inscrito na FBERJ, com o técnico na primeira linha.</p>'},
    {q:'Como mudo apelido ou camisa?',k:'apelido camisa numero mudar salvar',r:'<ol><li>Clique no campo e digite.</li><li>Clique fora do campo: <b>salva sozinho</b>.</li></ol><ul><li>O <b>apelido</b> vale para todos os jogos.</li><li>A <b>camisa</b> vale para a categoria aberta na tela. Quem joga em duas categorias pode ter um número em cada.</li></ul>'},
    {q:'Como coloco ou troco a foto?',k:'foto trocar colocar jogador tecnico',r:'<ol><li>Clique no <b>📷</b> (ou na foto) da linha.</li><li>Escolha a imagem.</li></ol><p>A foto vale para todos os jogos e já aparece no Ao vivo.</p>'},
    {q:'Como incluo um jogador que não está na lista da FBERJ?',k:'incluir jogador novo matricula fora lista',r:'<ol><li>Clique em <b>🆕 Incluir jogador novo</b>.</li><li>Escolha a categoria e o time.</li><li>Digite a <b>matrícula</b> (só números) e o <b>nome completo</b>.</li><li>Clique em <b>➕ Incluir</b>.</li></ol><p>Ele passa a aparecer no elenco do time e no Montar Jogo.</p>'},
    {q:'Um atleta de categoria abaixo vai jogar nesta. Como incluo?',k:'categoria inferior abaixo subir atleta',r:'<ol><li>Abra a categoria e o time onde ele vai jogar.</li><li>No fim da lista, em <b>➕ Incluir atleta de categoria inferior</b>, escolha o atleta.</li><li>Clique em <b>➕ Incluir</b>.</li></ol><p>Ele entra com a mesma matrícula, e as estatísticas continuam juntas. Se a camisa for outra, digite na linha dele.</p>'},
    {q:'Como tiro um atleta que eu incluí?',k:'tirar excluir atleta elenco novo categoria inferior',r:'<p>Só dá para tirar quem foi incluído aqui: o <b>jogador novo</b> e o atleta de <b>categoria inferior</b> (eles têm uma etiqueta ao lado do nome).</p><p>Clique em <b>🗑️ Excluir</b> na linha dele e confirme. Os jogos já montados não mudam.</p>'}
  ]},
  {t:'🏀 Jogos',p:[
    {q:'Como lanço um jogo que já aconteceu?',k:'lancar jogo realizado antigo digitar estatistica final',r:'<ol><li>Abra a aba <b>🏀 Jogos</b>.</li><li>Escolha a categoria e o <b>jogo da tabela FBERJ (já realizado)</b>.</li><li>Confira a <b>data real</b>, os times e o ginásio.</li><li>Marque quem jogou e digite os acertos e os <b>ERROS</b>. Pontos e eficiência se calculam sozinhos.</li><li>Clique em <b>💾 Salvar jogo encerrado no banco</b>. O jogo entra como <b>FINAL</b>.</li></ol>'},
    {q:'Como corrijo um jogo já lançado?',k:'corrigir jogo lancado editar',r:'<p>A correção é feita no Scout: <b>Scout 4.0 → 📚 Jogos anteriores → ✏️ Editar</b>.</p>'},
    {q:'Como excluo um jogo do banco?',adm:true,k:'excluir apagar jogo banco encerrado',r:'<ol><li>Em <b>📚 Jogos encerrados no banco</b>, clique em <b>🗑️ Excluir</b> no jogo.</li><li>Confirme duas vezes.</li></ol><p><b>Não dá para desfazer.</b></p>'}
  ]},
  {t:'🏛️ Mesa e arbitragem',p:[
    {q:'Para que serve a aba FBERJ?',k:'fberj mesa arbitragem lista nomes',r:'<p>É a lista única de árbitros e oficiais de mesa, em ordem alfabética. Ela abastece os campos de árbitro, fiscal, apontador, cronometrista e relógio do <b>Montar Jogo</b>.</p><p>Use o <b>Buscar</b> para achar um nome.</p>'},
    {q:'Como incluo um nome novo?',k:'incluir nome novo arbitro oficial mesa funcao',r:'<ol><li>Em <b>Incluir nome novo</b>, digite o nome completo.</li><li>Escolha a função: <b>Árbitro(a)</b> ou <b>Oficial de mesa</b>.</li><li>Clique em <b>➕ Incluir</b>.</li></ol><p>Nome novo digitado no Montar Jogo também entra sozinho aqui.</p>'},
    {q:'Como tiro um nome da lista?',k:'tirar excluir nome arbitro lista',r:'<p>Clique em <b>🗑️ Excluir</b> na linha do nome e confirme. Nome da lista oficial da FBERJ pede confirmação duas vezes.</p>'}
  ]}
  ]
};
