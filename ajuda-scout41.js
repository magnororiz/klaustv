/* Conteúdo do balão de ajuda · Scout 4.1 do site Klaus TV (14/12/2026)
   adm:true = só o perfil Dono vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.KT_AJUDA={
  titulo:'Scout 4.1',
  pagina:'Scout 4.1',
  assuntos:[
  {t:'🎬 Antes do jogo',p:[
    {q:'Como abro o jogo que vou marcar?',k:'abrir escolher jogo montado lista',r:'<p>O jogo precisa estar montado antes, na página <b>Montar Jogo</b>.</p><ol><li>No alto do Scout 4.1, abra a lista <b>🏀 Jogo montado</b>.</li><li>Escolha o jogo pela data, pela categoria e pelos times.</li></ol><p>As camisas dos dois times aparecem dos lados da quadra.</p>'},
    {q:'O que é a janela ENTRAR NO SCOUT?',k:'entrar scout usuario senha ao vivo desligado aparelho',r:'<p>Ela liga o envio de cada lance para o Ao vivo. Só aparece <b>na 1ª vez neste aparelho</b>.</p><ol><li>Digite o <b>usuário do scout</b> e a <b>senha</b>.</li><li>Clique em <b>Entrar</b>.</li></ol><p>Depois o aparelho fica lembrado. Se aparecer <b>AO VIVO: desligado</b>, toque nele para abrir a janela de novo.</p>'},
    {q:'Como marco quem começa em quadra?',k:'quinteto inicial titulares bolinha estatisticas',r:'<ol><li>Toque em <b>ESTATÍSTICAS</b>.</li><li>Toque na <b>bolinha</b> de cada titular (5 de cada time).</li></ol><p>Com os dois quintetos completos, toque no <b>▶</b> do relógio para começar o jogo.</p>'},
    {q:'Para que serve o botão ⭐ Ligar estatística?',k:'ligar estatistica estrela oficial ao vivo',r:'<p>Com ele ligado, a página <b>Estatísticas ao vivo</b> (e o app) passa a mostrar o que o Scout 4.1 marca neste jogo.</p><ol><li>Abra o jogo.</li><li>Clique em <b>⭐ Ligar estatística</b>. O botão acende.</li></ol><p>Se já tiver número marcado, a estatística só desliga com <b>Finalizar jogo</b>.</p>'},
    {q:'Para que serve a 🧪 Teste?',k:'teste testar zerar modo teste',r:'<p>Serve para testar antes do jogo.</p><ol><li>Clique em <b>🧪 Teste</b> e marque o que quiser para conferir.</li><li>Clique de novo na 🧪 para desligar: o jogo volta <b>zerado</b> e volta a valer o Scout 4.0.</li></ol><p>Depois do horário do jogo, desligar o teste <b>não apaga nada</b>: só tira a marca de teste.</p>'},
    {q:'Abri um jogo feito no Scout 4.0. E agora?',k:'jogo feito 4.0 abrir outro scout',r:'<p>O site pergunta se você quer abrir o jogo no <b>Scout 4.0</b> para editar. Responda <b>OK</b>: cada jogo é corrigido no Scout em que foi marcado.</p>'}
  ]},
  {t:'🏀 Arremessos e lance livre',p:[
    {q:'Como marco um arremesso (cesta ou erro)?',k:'arremesso cesta erro quadra local camisa dois tres',r:'<ol><li>Toque na <b>camisa</b> do jogador.</li><li>Toque no <b>local do arremesso</b> na quadra. O site sabe se é de 2 ou de 3.</li><li>Toque em <b>✓</b> (cesta) ou <b>✗</b> (erro).</li></ol><p>Tocou na camisa errada? Toque nela de novo para desmarcar.</p>'},
    {q:'Errou, pegou o rebote e arremessou de novo. Como marco?',k:'varios erros rebote ofensivo mesmo jogador reb',r:'<p>Tudo na mesma janela do arremesso:</p><ol><li>A cada erro, toque em <b>✗</b>.</li><li>A cada rebote do mesmo jogador, toque em <b>REB</b> (conta como rebote ofensivo).</li><li>Se fez a cesta no fim, toque em <b>✓</b>. Se não, toque no <b>✕</b> para fechar e registrar.</li></ol><p>As setas ↶ ↷ da janela desfazem o último ✗ ou REB.</p>'},
    {q:'Como marco a assistência depois da cesta?',k:'assistencia sim nao passe cesta',r:'<p>Depois de toda cesta o site pergunta <b>Teve assistência?</b></p><ul><li><b>SIM:</b> toque na camisa de quem deu o passe (do mesmo time).</li><li><b>NÃO:</b> termina ali.</li></ul>'},
    {q:'Como marco um lance livre?',k:'lance livre ll quantos certo errado',r:'<ol><li>Toque em <b>LANCE LIVRE</b>.</li><li>Toque na camisa de quem vai bater.</li><li>Escolha quantos: <b>1</b> (cesta + falta), <b>2</b> ou <b>3</b>.</li><li>Em cada lance, toque em <b>✓</b> ou <b>✗</b>.</li></ol><p>O relógio para e só volta quando você tocar no <b>▶</b>.</p>'}
  ]},
  {t:'🟠 Rebote, roubo, toco, erro e falta',p:[
    {q:'Como marco rebote, roubo, toco, assistência ou erro?',k:'botao laranja rebote defensivo roubo toco turnover assistencia',r:'<ol><li>Toque no botão laranja: <b>REBOTE</b>, <b>ROUBO DE BOLA</b>, <b>TOCO</b>, <b>ASSIST.</b> ou <b>TURNOVER</b> (erro).</li><li>Toque na camisa do jogador.</li></ol><p>O REBOTE daqui é o <b>defensivo</b>. O rebote ofensivo se marca no REB da janela do arremesso.</p>'},
    {q:'Como marco um roubo de bola?',k:'roubo bola turnover outro time',r:'<ol><li>Toque em <b>ROUBO DE BOLA</b> e na camisa de quem roubou.</li><li>O site pede o <b>turnover</b> do outro time: toque na camisa de quem perdeu a bola.</li></ol>'},
    {q:'Como marco uma falta?',k:'falta quem fez sofreu confirmar',r:'<ol><li>Toque em <b>FALTA</b>.</li><li>Toque na camisa de <b>quem fez</b>.</li><li>Se quiser, toque em <b>quem sofreu</b> (é opcional).</li><li>Toque em <b>CONFIRMAR FALTA</b>.</li></ol><p>O relógio volta sozinho em 8 segundos. Com 5 faltas, o jogador sai e o site pede a substituição.</p>'},
    {q:'Como marco falta técnica, antidesportiva ou desqualificante?',k:'falta especial tecnica disruptiva flagrante desqualificante tecnico banco',r:'<ol><li>Toque em <b>FALTA ESPECIAL</b> e escolha o tipo.</li><li>Toque na camisa de quem fez (na falta do técnico ou do banco, escolha o time).</li><li>Quando der, marque quem sofreu.</li><li>Toque no botão para confirmar.</li></ol>'},
    {q:'Marquei errado. Como tiro?',k:'errado desfazer refazer seta voltar',r:'<p>Use as setas no fim da tela:</p><ul><li><b>↶</b> desfaz a última ação.</li><li><b>↷</b> refaz o que você desfez.</li></ul><p>Para erro mais antigo, corrija a linha do jogador em <b>ESTATÍSTICAS</b>.</p>'},
    {q:'Como troco o jeito da tela (layout 1, 2 e 3)?',k:'layout tela trocar jeito',r:'<p>Toque em <b>1</b>, <b>2</b> ou <b>3</b>, ao lado das setas ↶ ↷, e escolha o jeito mais confortável. Os números não mudam.</p>'}
  ]},
  {t:'🔄 Substituição e pedido de tempo',p:[
    {q:'Como faço uma substituição?',k:'substituicao subst entra sai banco',r:'<ol><li>Toque em <b>SUBST.</b></li><li>Toque em quem <b>sai</b> (entre os 5 em quadra).</li><li>Toque em quem <b>entra</b> (no banco de reservas).</li><li>Toque em <b>SUBST.</b> de novo para confirmar.</li></ol><p>Quantos saem, tantos entram. O relógio volta sozinho em 4 segundos.</p>'},
    {q:'Como marco um pedido de tempo?',k:'pedido tempo escudo time',r:'<ol><li>Em <b>PEDIDO DE TEMPO</b>, toque no <b>escudo</b> do time que pediu.</li><li>No fim do tempo, toque de novo no mesmo escudo.</li></ol><p>O contador <b>TEMPO</b> de cada time mostra quantos já foram usados.</p>'}
  ]},
  {t:'⏱️ Relógio e quartos',p:[
    {q:'Como faço o relógio correr e parar?',k:'relogio correr parar play pausa',r:'<p>Toque no <b>▶</b> (ou no próprio relógio) para correr. Toque de novo para parar.</p><p>Depois de lance livre ou de pausa, aparece a faixa <b>LIBERE O RELÓGIO</b>: toque no ▶ quando o jogo recomeçar.</p>'},
    {q:'O relógio ficou diferente do placar do ginásio. Como acerto?',k:'acertar relogio tempo ginasio lapis',r:'<ol><li>Toque no <b>✎</b> ao lado do relógio.</li><li>Digite o tempo do placar do ginásio (minutos e segundos, ex.: <b>0745</b> para 07:45).</li><li>Aperte Enter.</li></ol>'},
    {q:'Como encerro um quarto?',k:'encerrar quarto fim q prorrogacao tempo extra',r:'<ol><li>Toque no botão <b>Q</b>, ao lado do relógio, <b>duas vezes seguidas</b>.</li><li>Para começar o próximo quarto, toque no ▶.</li></ol><p>No fim do 4º quarto o site pergunta <b>Vai ter tempo extra?</b> SIM abre a prorrogação; NÃO encerra a partida e trava o jogo.</p>'},
    {q:'Como corrijo o placar de um quarto?',k:'corrigir placar quarto',r:'<ol><li>Toque em <b>ESTATÍSTICAS</b>.</li><li>Em <b>PLACAR POR QUARTO ✏️</b>, clique na caixinha, digite o número e aperte Enter.</li></ol><p>A diferença vai para o quarto em andamento (borda laranja).</p>'}
  ]},
  {t:'✏️ Estatísticas e fim de jogo',p:[
    {q:'Como corrijo os números de um jogador?',k:'corrigir linha jogador estatisticas lapis',r:'<ol><li>Toque em <b>ESTATÍSTICAS</b>.</li><li>Toque no <b>✏️</b> da linha do jogador.</li><li>Digite os números certos.</li><li>Toque no ✏️ de novo para gravar e travar.</li></ol><p>Pontos, rebotes, eficiência e placar se refazem sozinhos.</p>'},
    {q:'Como finalizo o jogo?',k:'finalizar jogo encerrar fim',r:'<p>Clique em <b>Finalizar jogo</b>, no alto, e confirme.</p><p>O Ao vivo mostra JOGO FINALIZADO e a estatística é desligada.</p>'},
    {q:'Como funcionam os prêmios e os destaques?',k:'premios mvp cestinha destaques rebote defensor',r:'<p>Em <b>ESTATÍSTICAS</b>, os prêmios (MVP, Cestinha, Líder de rebote, Defensor e Duplo-duplo) saem <b>sozinhos</b>.</p><p>Só os <b>Destaques</b>, um de cada time, são escolhidos por vocês. Sem escolha, vai o de maior eficiência do time.</p>'},
    {q:'Como baixo o PDF ou a imagem do jogo?',k:'pdf imagem whatsapp baixar sumula',r:'<p>Em <b>ESTATÍSTICAS</b>, toque em <b>📄 PDF do jogo</b> ou em <b>🖼️ Imagem WhatsApp</b>.</p>'},
    {q:'Finalizei e preciso corrigir. E agora?',k:'corrigir jogo encerrado travado editar',r:'<p>No fim de partida o jogo fica travado.</p><ol><li>Na faixa <b>🔒 JOGO ENCERRADO</b>, lá em cima, clique em <b>✏️ Editar</b>.</li><li>Corrija em <b>ESTATÍSTICAS</b> (✏️ da linha ou placar por quarto).</li></ol>'},
    {q:'Como corrijo um jogo anterior?',k:'jogo anterior corrigir editar historico categoria',r:'<ol><li>Em <b>📚 Jogos anteriores</b>, escolha a categoria e o jogo. Ele abre aqui no Scout 4.1.</li><li>Clique em <b>✏️ Editar</b> e confirme.</li><li>Corrija em <b>ESTATÍSTICAS</b>.</li></ol>'}
  ]},
  {t:'💻 Dois aparelhos e internet',p:[
    {q:'Como uso dois aparelhos no mesmo jogo?',k:'dois aparelhos computadores segunda tela marcando',r:'<p>O botão <b>✏️ Marcando / 👁️ Segunda tela</b> troca o modo:</p><ul><li><b>✏️ Marcando:</b> este aparelho marca o jogo.</li><li><b>👁️ Segunda tela:</b> só acompanha.</li></ul><p>Para a segunda tela assumir, toque no botão nela. O relógio fica parado até você tocar no ▶.</p>'},
    {q:'A internet caiu. Perco o que marquei?',k:'internet caiu sem conexao offline perdi recuperado',r:'<p>Não. Os números ficam guardados <b>neste aparelho</b> e vão para a planilha quando a internet voltar.</p><p>Se a página recarregar, o jogo é recuperado com o relógio parado: toque no ▶ para continuar.</p>'}
  ]}
  ]
};
