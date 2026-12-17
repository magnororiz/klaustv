/**
 * Klaus TV — backend de login (Google Apps Script)
 * Planilha: "Klaus TV - Banco do Site", aba "Usuarios".
 * Colunas: A Usuário | B Nome | C Perfil (Dono/Operador) | D Senha (digite aqui; o sistema protege e apaga)
 *          E Ativo (SIM/NÃO) | F Páginas liberadas | G E-mail | H Senha protegida | I Trocar senha no próximo acesso | J Último acesso
 * Publicar: Implantar > Nova implantação > App da Web > Executar como: Eu > Quem pode acessar: Qualquer pessoa.
 */
const PLANILHA_ID = '17x42osZNhtjsPWIKIA5NHtjr6gs6Iiz7nw4I_YXvNFQ';
const ABA = 'Usuarios';
const SITE = 'https://klaustv.com';
const HORAS_SESSAO = 12;

function doGet(e) {
  const p = (e && e.parameter) || {};
  // Placar do OBS (Magno, 23/11/2026): GET com callback (JSONP) porque o navegador do OBS não consegue usar fetch no Google
  if (p.acao === 'placar') return jsonp(p, placarAtual());
  // Escalação ligada ao Scout (Magno, 24/11/2026): o OBS pergunta qual jogo está aberto no Scout (acao=placar) e busca a escalação dele
  if (p.acao === 'escalacaoJogo') return jsonp(p, escalacaoJogo(p.id));
  if (p.acao === 'atletasKT') return jsonp(p, atletasKT(p.categoria, p.ano));
  return responder({ ok: true, msg: 'Klaus TV backend ativo' });
}

function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents || '{}'); } catch (err) { return responder({ ok: false, erro: 'Pedido inválido.' }); }
  if (p.acao === 'aoVivoLista') return responder(aoVivoLista(p.categoria));
  if (p.acao === 'aoVivoJogo') return responder(aoVivoJogo(p.id, p.leve));
  if (p.acao === 'dadosFed') return responder(comExtras(dadosFed()));
  if (p.acao === 'dadosCestinhas') return responder(dadosCestinhas());
  if (p.acao === 'dadosCestinhas2025') return responder(dadosCestinhas2025());
  if (p.acao === 'dadosSumulas') return responder(dadosSumulas());
  if (p.acao === 'historicoKT') return responder(historicoKT());
  if (p.acao === 'atletasKT') return responder(atletasKT(p.categoria, p.ano));
  if (p.acao === 'dadosClassificacao') return responder(dadosClassificacao());
  if (p.acao === 'dadosCalendario') return responder(dadosCalendario());
  if (p.acao === 'visita') return responder(contarVisita(p.novo));
  if (p.acao === 'lances42') return responder(lances42(p.id, p.desde));
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const tAl = travaAluno_(p); if (tAl) return responder(tAl);   // 🎓 login de aluno: só jogo treino (Magno, 17/12/2026)
    switch (p.acao) {
      case 'login': return responder(login(p.usuario, p.senha));
      case 'trocarSenha': return responder(trocarSenha(p.token, p.senhaAtual, p.senhaNova));
      case 'eu': return responder(eu(p.token));
      case 'listarUsuarios': return responder(listarUsuarios(p.token));
      case 'criarUsuario': return responder(criarUsuario(p.token, p));
      case 'excluirUsuario': return responder(excluirUsuario(p.token, p.usuario));
      case 'salvarJogo': return responder(salvarJogo(p.token, p.jogo));
      case 'listarJogos': return responder(listarJogos(p.token, p.data));
      case 'excluirJogo': return responder(excluirJogo(p.token, p.id));
      case 'placarDefinir': return responder(placarDefinir(p.token, p.id));
      case 'salvarStats': return responder(salvarStats(p.token, p.id, p.stats, p.status, p.dataHora, p.versao));
      case 'salvarStats41': return responder(salvarStats41(p.token, p.id, p.stats, p.status, p.lances));
      case 'scoutOficial': return responder(scoutOficial(p.token, p.id, p.versao, p.ligar));
      case 'modoTeste': return responder(modoTeste(p.token, p.id, p.ligar));
      case 'lances41': return responder(lances41(p.id));
      case 'salvarLances42': return responder(salvarLances42(p.token, p.id, p.lances));
      case 'salvarData': return responder(salvarData(p.token, p.id, p.dataHora));
      case 'salvarFoto': return responder(salvarFoto(p.token, p.chave, p.imagem));
      case 'listarFotos': return responder(listarFotos(p.token));
      case 'salvarApelido': return responder(salvarApelido(p.token, p.reg, p.apelido));
      case 'salvarCamisa': return responder(salvarCamisa(p.token, p.reg, p.camisa));
      case 'aoVivoLista': return responder(aoVivoLista(p.categoria));
      case 'aoVivoJogo': return responder(aoVivoJogo(p.id, p.leve));
      case 'listarArbitragem': return responder(listarArbitragem(p.token));
      case 'incluirArbitragem': return responder(incluirArbitragem(p.token, p.nomes));
      case 'funcaoArbitragem': return responder(funcaoArbitragem(p.token, p.nome, p.funcao));
      case 'excluirArbitragem': return responder(excluirArbitragem(p.token, p.nome));
      case 'incluirExtra': return responder(incluirExtra(p.token, p));
      case 'excluirExtra': return responder(excluirExtra(p.token, p));
      case 'statusBackup': return responder(statusBackup(p.token));
      case 'rodarBackup': return responder(rodarBackupSite(p.token));
      case 'enviarDuvida': return responder(enviarDuvida(p.token, p.texto, p.pagina));
      case 'sair': CacheService.getScriptCache().remove('s_' + p.token); return responder({ ok: true });
      default: return responder({ ok: false, erro: 'Ação desconhecida.' });
    }
  } catch (err) {
    return responder({ ok: false, erro: 'Erro no servidor: ' + err.message });
  } finally { lock.releaseLock(); }
}

function jsonp(p, o) { const cb = String(p.callback || '');
  if (/^[A-Za-z_$][\w$]{0,40}$/.test(cb)) return ContentService.createTextOutput(cb + '(' + JSON.stringify(o) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return responder(o); }
function escalacaoJogo(id) { id = String(id || ''); if (!id) return { ok: false, erro: 'Sem jogo.' };
  const r = aoVivoJogoCompleto(id); if (!r || !r.ok) return r || { ok: false, erro: 'Jogo não encontrado.' };
  return { ok: true, jogo: r.jogo, fotos: r.fotos, apelidos: r.apelidos, camisas: mapaCamisas(), agora: r.agora }; }
function responder(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- planilha ---------- */
function aba() { return SpreadsheetApp.openById(PLANILHA_ID).getSheetByName(ABA); }
function linhas() {
  const sh = aba(); const v = sh.getDataRange().getValues();
  return v.slice(1).map((r, i) => ({
    linha: i + 2, usuario: String(r[0]).trim().toLowerCase(), nome: r[1], perfil: String(r[2]).trim(),
    senha: String(r[3]), ativo: String(r[4]).trim().toUpperCase() !== 'NÃO', paginas: r[5], email: String(r[6]).trim(),
    hash: String(r[7]), trocar: String(r[8]).trim().toUpperCase() === 'SIM'
  })).filter(u => u.usuario);
}
function achar(usuario) { usuario = String(usuario || '').trim().toLowerCase(); return linhas().find(u => u.usuario === usuario); }

/* ---------- senha ---------- */
function gerarSal() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function hashSenha(senha, sal) {
  let d = sal + '|' + senha;
  for (let i = 0; i < 1000; i++) {
    d = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, d, Utilities.Charset.UTF_8));
  }
  return sal + '$' + d;
}
function confere(senha, guardado) { const sal = String(guardado).split('$')[0]; return hashSenha(senha, sal) === guardado; }
function senhaProvisoria() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; let s = '';
  for (let i = 0; i < 8; i++) s += c.charAt(Math.floor(Math.random() * c.length));
  return s;
}
function senhaValida(s) { return typeof s === 'string' && s.length >= 6; }

/* Protege as senhas digitadas na coluna D (pode rodar manualmente também). */
function protegerSenhas() {
  const sh = aba();
  linhas().forEach(u => {
    if (u.senha && u.senha !== '') {
      sh.getRange(u.linha, 8).setValue(hashSenha(u.senha, gerarSal()));
      sh.getRange(u.linha, 4).setValue('');
    }
  });
}

/* ---------- sessão ---------- */
function novaSessao(u) {
  const token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  CacheService.getScriptCache().put('s_' + token, u.usuario, HORAS_SESSAO * 3600);
  return token;
}
function daSessao(token) {
  if (!token) return null;
  const usuario = CacheService.getScriptCache().get('s_' + token);
  if (!usuario) return null;
  const u = achar(usuario); return (u && u.ativo) ? u : null;
}
function publico(u) { return { usuario: u.usuario, nome: u.nome, perfil: u.perfil, email: u.email, trocarSenha: u.trocar, podeGerenciar: u.perfil === 'Dono' }; }

/* ---------- ações ---------- */
function login(usuario, senha) {
  protegerSenhas();
  const u = achar(usuario);
  if (!u || !u.ativo || !u.hash || !confere(String(senha || ''), u.hash)) return { ok: false, erro: 'Usuário ou senha incorretos.' };
  aba().getRange(u.linha, 10).setValue(new Date());
  return { ok: true, token: novaSessao(u), usuario: publico(u) };
}

function eu(token) { const u = daSessao(token); return u ? { ok: true, usuario: publico(u) } : { ok: false, erro: 'Sessão expirada. Entre de novo.' }; }

function trocarSenha(token, atual, nova) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  if (!confere(String(atual || ''), u.hash)) return { ok: false, erro: 'A senha atual está errada.' };
  if (!senhaValida(nova)) return { ok: false, erro: 'A nova senha precisa ter pelo menos 6 caracteres.' };
  if (nova === atual) return { ok: false, erro: 'A nova senha precisa ser diferente da atual.' };
  const sh = aba();
  sh.getRange(u.linha, 8).setValue(hashSenha(nova, gerarSal()));
  sh.getRange(u.linha, 9).setValue('NÃO');
  return { ok: true, usuario: publico(achar(u.usuario)) };
}

function exigeDono(token) {
  const u = daSessao(token);
  if (!u) return { erro: { ok: false, erro: 'Sessão expirada. Entre de novo.' } };
  if (u.perfil !== 'Dono') return { erro: { ok: false, erro: 'Só o Klaus pode gerenciar usuários.' } };
  return { u: u };
}

function listarUsuarios(token) {
  const d = exigeDono(token); if (d.erro) return d.erro;
  return { ok: true, usuarios: linhas().map(u => ({ usuario: u.usuario, nome: u.nome, perfil: u.perfil, email: u.email, ativo: u.ativo, trocarSenha: u.trocar })) };
}

function criarUsuario(token, p) {
  const d = exigeDono(token); if (d.erro) return d.erro;
  const usuario = String(p.usuario || '').trim().toLowerCase();
  const nome = String(p.nome || '').trim() || usuario;
  const senhaDada = String(p.senha || '');
  const email = String(p.email || '').trim();
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) return { ok: false, erro: 'Login inválido: use de 3 a 30 letras minúsculas, números, ponto ou traço.' };
  if (senhaDada && !senhaValida(senhaDada)) return { ok: false, erro: 'A senha provisória precisa ter pelo menos 6 caracteres.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, erro: 'E-mail inválido.' };
  if (achar(usuario)) return { ok: false, erro: 'Já existe um usuário com esse login.' };
  const aluno = String(p.perfil || '') === 'Aluno';   // 🎓 perfil Aluno (Magno, 17/12/2026)
  const prov = senhaDada || senhaProvisoria();
  aba().appendRow([usuario, nome, aluno ? 'Aluno' : 'Operador', '', 'SIM', aluno ? 'Scout 4.0, Scout 4.1, Scout 4.2 (só jogo treino)' : 'Scout, Ao vivo, Estatísticas', email, hashSenha(prov, gerarSal()), 'SIM', '']);
  MailApp.sendEmail({
    to: email,
    subject: 'Klaus TV — seu acesso ao site',
    htmlBody: '<p>Olá, ' + nome + '!</p><p>O Klaus criou seu acesso ao site <b>Klaus TV</b>.</p>' +
      '<p>Endereço: <a href="' + SITE + '">' + SITE + '</a><br>Login: <b>' + usuario + '</b><br>Senha provisória: <b>' + prov + '</b></p>' +
      '<p>No primeiro acesso o site vai pedir para você criar uma senha nova.</p><p>Klaus TV · Basquete do Rio de Janeiro</p>',
    name: 'Klaus TV'
  });
  return { ok: true, msg: 'Usuário criado e e-mail enviado para ' + email + '.' };
}

function excluirUsuario(token, usuario) {
  const d = exigeDono(token); if (d.erro) return d.erro;
  const u = achar(usuario); if (!u) return { ok: false, erro: 'Usuário não encontrado.' };
  if (u.perfil === 'Dono') return { ok: false, erro: 'O usuário do Klaus não pode ser excluído.' };
  aba().deleteRow(u.linha);
  return { ok: true, msg: 'Usuário ' + u.usuario + ' excluído.' };
}

/* ---------- 🎓 LOGIN DE ALUNO e 🏋️ JOGO TREINO (Magno, 17/12/2026) ----------
   Jogo treino: montado com times e atletas da FBERJ, marca meta.treino; funciona no Scout e no Ao vivo,
   mas fica fora de tudo que soma números dos atletas reais (Atletas, MVP, histórico, súmulas, calendário).
   Aluno: só lê e só grava jogo treino; não monta jogo nem mexe em cadastro. Operador e Dono seguem como antes. */
function ehAluno_(u) { return !!u && String(u.perfil || '') === 'Aluno'; }
function ehTreino_(j) { return !!j && !!jsonOu(j.meta, {}).treino; }
const ACOES_ALUNO_JOGO = ['salvarStats', 'salvarStats41', 'scoutOficial', 'modoTeste', 'salvarLances42'];
const ACOES_ALUNO_LIVRES = ['login', 'trocarSenha', 'eu', 'sair', 'listarJogos', 'aoVivoLista', 'aoVivoJogo', 'lances41', 'listarFotos', 'enviarDuvida'];
function travaAluno_(p) {
  const u = daSessao(p.token); if (!ehAluno_(u)) return null;
  if (ACOES_ALUNO_LIVRES.indexOf(p.acao) >= 0) return null;
  if (ACOES_ALUNO_JOGO.indexOf(p.acao) >= 0) {
    const j = lerJogos().find(x => x.id === String(p.id || ''));
    return ehTreino_(j) ? null : { ok: false, erro: '🎓 Login de aluno: só dá para marcar jogo treino.' };
  }
  return { ok: false, erro: '🎓 Login de aluno: esta ação é só para operadores.' };
}

/* Rode uma vez pelo editor para autorizar planilha e e-mail. */
function autorizar() { protegerSenhas(); pastaFotos(); Logger.log(MailApp.getRemainingDailyQuota() + ' e-mails disponíveis hoje'); }


/* ================= JOGOS (Montar Jogo / Scout / Ao vivo) ================= */
const ABA_JOGOS = 'JogosKT';
const COLS = ['id','categoria','dataHora','timeA','timeB','ginasio','jogoFed','meta','stats','status','placarA','placarB','atualizado','criadoPor'];
function abaJogos() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName(ABA_JOGOS);
  if (!sh) { sh = ss.insertSheet(ABA_JOGOS); sh.getRange(1,1,1,COLS.length).setValues([COLS]); sh.setFrozenRows(1); }
  return sh;
}
function lerJogos() {
  const sh = abaJogos(), tz = sh.getParent().getSpreadsheetTimeZone(), v = sh.getDataRange().getValues();
  return v.slice(1).map((r, i) => { const o = { linha: i + 2 }; COLS.forEach((c, j) => o[c] = r[j]); o.dataHora = dhTxt_(o.dataHora, tz); return o; }).filter(o => o.id);
}
/* TRAVA DO HORÁRIO (26/11/2026): o horário do jogo é sempre texto "aaaa-mm-ddThh:mm" no horário de Brasília.
   Defeito antigo: a planilha transformava o texto em data; na leitura virava horário mundial (UTC, +3 h) e,
   a cada salvamento do Montar Jogo ou do Scout, o horário andava 2 ou 3 horas para a frente.
   Agora: na leitura, data da planilha volta ao horário digitado; o horário só muda pelo botão "💾 Salvar data". */
function dhTxt_(v, tz) {
  if (v instanceof Date) return isNaN(v) ? '' : Utilities.formatDate(v, tz || 'America/Sao_Paulo', "yyyy-MM-dd'T'HH:mm");
  return String(v || '').replace(' ', 'T').slice(0, 16);
}
function jsonOu(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function placarDe(stats) {
  const t = (lado) => { let p = 0; const o = (stats && stats[lado]) || {}; Object.keys(o).forEach(k => p += Number(o[k].pts || 0)); return p; };
  return [t('A'), t('B')];
}
function salvarJogo(token, j) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  if (!j || !j.timeA || !j.timeB || !j.categoria) return { ok: false, erro: 'Jogo incompleto.' };
  const sh = abaJogos(); const todos = lerJogos();
  const id = j.id || ('KT-' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMddHHmmss') + '-' + Math.floor(Math.random() * 1000));
  const atual = todos.find(x => x.id === id);
  const meta = { timeA: j.timeA, timeB: j.timeB, oficiais: j.oficiais || {}, ginasio: j.ginasio || '', mandante: j.mandante || '', jogoFed: j.jogoFed || '', dataFed: j.dataFed || '', avulso: !!j.avulso, timesFed: !!j.timesFed, catFed: j.catFed || '', treino: !!j.treino, treinoNum: j.treino ? String(j.treinoNum || '') : '', treinoApont: j.treino ? String(j.treinoApont || '') : '', atualizadoEm: new Date().toISOString() };
  const dh = atual && atual.dataHora ? atual.dataHora : dhTxt_(j.dataHora); // trava: jogo já montado mantém o horário (só o "💾 Salvar data" muda)
  const linha = [id, j.categoria, dh, j.timeA.sigla || '', j.timeB.sigla || '', j.ginasio || '', j.jogoFed || '', JSON.stringify(meta),
    atual ? atual.stats : '', atual ? atual.status : '', atual ? atual.placarA : 0, atual ? atual.placarB : 0, new Date(), u.usuario];
  if (atual) { sh.getRange(atual.linha, 3).setNumberFormat('@'); sh.getRange(atual.linha, 1, 1, COLS.length).setValues([linha]); }
  else { sh.appendRow(linha); const c = sh.getRange(sh.getLastRow(), 3); c.setNumberFormat('@'); c.setValue(dh); }
  if (j.avulso) gravarAvulso(id, j, meta, u.usuario);
  CacheService.getScriptCache().remove('j_' + id); CacheService.getScriptCache().remove('lista');
  return { ok: true, id: id };
}
function listarJogos(token, data) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  if (protegerTodos_()) CacheService.getScriptCache().remove('lista');   // 🛡️ 02/12/2026
  let js = lerJogos();
  if (data) js = js.filter(x => String(x.dataHora).slice(0, 10) === data);
  if (ehAluno_(u)) js = js.filter(x => ehTreino_(x));   // 🎓 aluno só vê jogo treino
  return { ok: true, jogos: js.map(x => ({ id: x.id, categoria: x.categoria, dataHora: x.dataHora, ginasio: x.ginasio, jogoFed: x.jogoFed, meta: jsonOu(x.meta, {}), status: x.status, placarA: x.placarA, placarB: x.placarB })) };
}
function excluirJogo(token, id) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  abaJogos().deleteRow(j.linha); apagarAvulso(id); CacheService.getScriptCache().remove('lista');
  return { ok: true };
}
function salvarStats(token, id, stats, status, dataHora, versao) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const v = versao === '4.2' ? '4.2' : '4.0';   // o Scout 4.2 usa esta mesma gravação, com a marca versao:'4.2' (Magno, 01/12/2026)
  const trv = travaOficial(j, v); if (trv) return trv;
  if (v === '4.2') { const vn = versaoNumeros(jsonOu(j.stats, {})); if (vn && vn !== '4.2') return { ok: false, erro: 'Este jogo já tem números feitos no Scout ' + vn + '. Continue nele no ' + vn + '.' }; stats = stats || {}; stats.versao = '4.2'; }
  const pl = placarDe(stats); const sh = abaJogos();
  sh.getRange(j.linha, 9, 1, 5).setValues([[JSON.stringify(stats || {}), status || j.status || '', pl[0], pl[1], new Date()]]);
  if (status === 'FINAL') gravarOficial(id, '');   // Finalizar jogo desliga a estatística (Magno, 01/12/2026): nada fica ligado por esquecimento
  gravarApontador_(id, u, v);   // 📝 apontador do jogo (Magno, 15/12/2026): só para auditoria
  // trava do horário (26/11/2026): o Scout não grava mais o horário; só o "💾 Salvar data" do Montar Jogo muda
  const c = CacheService.getScriptCache(); c.remove('j_' + id); c.remove('lista');
  return { ok: true, placar: pl };
}
/* ---------- ⭐ SCOUT OFICIAL DO JOGO (Magno, 25/11/2026) ----------
   Cada jogo em andamento tem no máximo UM scout ligado (4.0, 4.1 ou 4.2 · o 4.2 entrou em 01/12/2026). Só o scout ligado grava os números,
   e o Ao Vivo transmite o que ele manda. Para trocar: desliga um e liga o outro.
   Jogo encerrado (finalizado ou 3 h depois do horário) não precisa de scout ligado: as correções seguem livres.
   A marca fica nas Propriedades do script (of_ID), com cópia no cache para o Ao Vivo não gastar cota. */
// de qual scout são os números já gravados no jogo: '' (zerado), '4.0', '4.1' ou '4.2' (Magno, 01/12/2026)
function versaoNumeros(ant) {
  const tem = !!ant && ['A', 'B'].some(t => Object.values(ant[t] || {}).some(x => x && ['pts', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'twoMiss', 'threeMiss', 'ftMiss'].some(k => Number(x[k] || 0))));
  return tem ? (['4.1', '4.2'].indexOf(ant.versao) >= 0 ? ant.versao : '4.0') : '';
}
function tem40(ant) {   // jogo com números feitos no 4.0 (os zeros que o 4.0 grava ao abrir não contam)
  return !!ant && ant.versao !== '4.1' && ['A', 'B'].some(t => Object.values(ant[t] || {}).some(x => x && ['pts', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'twoMiss', 'threeMiss', 'ftMiss'].some(k => Number(x[k] || 0))));
}
function jogoEncerrado(j) {
  if (j.status === 'FINAL') return true;
  const d = j.dataHora instanceof Date ? j.dataHora : new Date(String(j.dataHora || '').replace(' ', 'T'));
  return !isNaN(d) && Date.now() > d.getTime() + 3 * 3600e3;
}
function oficialDe(id) {
  const c = CacheService.getScriptCache(); const k = 'of_' + id; const hit = c.get(k);
  if (hit !== null) return hit === '-' ? '' : hit;
  const v = PropertiesService.getScriptProperties().getProperty(k) || '';
  c.put(k, v || '-', 21600); return v;
}
function gravarOficial(id, v) {
  const pr = PropertiesService.getScriptProperties(); const k = 'of_' + id;
  if (v) pr.setProperty(k, v); else pr.deleteProperty(k);
  const c = CacheService.getScriptCache(); c.put(k, v || '-', 21600); c.remove('j_' + id); c.remove('lista');
}
function travaOficial(j, versao) {   // null = pode gravar
  if (jogoEncerrado(j)) return null;
  const of = oficialDe(j.id); if (of === versao) return null;
  // 4.0 é o PADRÃO (Magno, 29/11/2026): sem nenhum scout ligado, o 4.0 grava (menos no 🧪 Teste sem a ⭐, que fica só no computador)
  if (!of && versao === '4.0' && propJogo('te_', j.id) !== '1') return null;
  return { ok: false, desligado: true, oficial: of, erro: of ? 'O Scout ' + of + ' está ligado neste jogo · este scout não grava.' : 'Ligue o ⭐ Scout ' + versao + ' neste jogo para gravar e transmitir.' };
}
function scoutOficial(token, id, versao, ligar) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  if (['4.0', '4.1', '4.2'].indexOf(versao) < 0) return { ok: false, erro: 'Versão do scout inválida.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const atual = oficialDe(id);
  if (ligar) {
    if (atual === versao) return { ok: true, oficial: atual };
    if (atual) return { ok: false, oficial: atual, erro: 'O Scout ' + atual + ' está ligado neste jogo. Desligue ele primeiro.' };
    if (jogoEncerrado(j)) return { ok: false, oficial: '', erro: 'Jogo encerrado: não precisa ligar o scout (use o Editar).' };
    const vn = versaoNumeros(jsonOu(j.stats, {}));   // o 4.0 continua qualquer jogo; o 4.1 e o 4.2 só o seu ou um jogo zerado (Magno, 01/12/2026)
    if (versao !== '4.0' && vn && vn !== versao) return { ok: false, oficial: '', erro: 'Este jogo já tem números feitos no Scout ' + vn + ' · o ' + versao + ' não continua um jogo do ' + vn + '.' };
    gravarOficial(id, versao);
    CacheService.getScriptCache().put('placar_id', id, 21600); PropertiesService.getScriptProperties().setProperty('placarJogo', id);   // placar do OBS passa a mostrar este jogo
    return { ok: true, oficial: versao };
  }
  if (atual && atual !== versao) return { ok: false, oficial: atual, erro: 'Quem está ligado neste jogo é o Scout ' + atual + '.' };
  gravarOficial(id, '');
  return { ok: true, oficial: '' };
}
/* ---------- 🧪 MODO TESTE DO JOGO (Magno, 25/11/2026) ----------
   Chave ligada: tudo funciona normal (Scout, planilha, Ao Vivo, aplicativo, placar) para conferir.
   Chave desligada: o jogo montado volta ao original · números, status, placar e lance a lance do 4.1 apagados,
   ⭐ desligado. Assim, no dia, dá para escolher o 4.0 ou o 4.1. Só zera jogo que estava em modo teste.
   ze_ID guarda quando foi zerado: os aparelhos jogam fora o rascunho guardado antes disso. */
function propJogo(pref, id) {
  const c = CacheService.getScriptCache(); const k = pref + id; const hit = c.get(k);
  if (hit !== null) return hit === '-' ? '' : hit;
  const v = PropertiesService.getScriptProperties().getProperty(k) || '';
  c.put(k, v || '-', 21600); return v;
}
function gravarPropJogo(pref, id, v) {
  const pr = PropertiesService.getScriptProperties(); const k = pref + id;
  if (v) pr.setProperty(k, String(v)); else pr.deleteProperty(k);
  const c = CacheService.getScriptCache(); c.put(k, v ? String(v) : '-', 21600); c.remove('j_' + id); c.remove('lista');
}
function modoTeste(token, id, ligar) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const em = propJogo('te_', id) === '1';
  if (ligar) {
    if (em) return { ok: true, teste: true };
    if (jogoEncerrado(j)) return { ok: false, teste: false, erro: 'Jogo encerrado: o modo teste é só para jogo que ainda vai acontecer.' };
    if (naJanela_(j)) return { ok: false, teste: false, erro: 'Faltam menos de ' + HORAS_TRAVA_TESTE + ' h para este jogo: ele está travado e pronto para o jogo de verdade. Não pode mais ser testado.' };
    gravarPropJogo('te_', id, '1'); return { ok: true, teste: true };
  }
  if (!em) return { ok: false, teste: false, erro: 'Este jogo não está em modo teste · nada foi zerado.' };
  if (jaComecou_(j)) { liberarTeste_(j, 'desligou o teste depois do horário (não zera)'); return { ok: true, teste: false, zerado: false, liberado: true }; }
  zerarTeste_(j, 'desligou o teste');
  return { ok: true, teste: false, zerado: true };
}
/* ---------- 🛡️ PROTEÇÃO DO JOGO DE VERDADE (Magno, 02/12/2026) ----------
   Regra "à prova de erro":
   • 6 h antes do horário o 🧪 não liga mais (o jogo fica travado para teste).
   • Se o 🧪 ficou ligado, o próprio sistema arruma o jogo quando entra nas 6 h:
     antes do horário → guarda cópia, zera tudo, desliga 🧪 e ⭐ · o jogo fica pronto para o Scout 4.0;
     depois do horário (o jogo de verdade já começou ou acabou) → NUNCA zera: só desliga o 🧪 e guarda cópia.
   • Desligar o 🧪 depois do horário também não zera mais nada.
   • Toda vez que algo seria apagado, antes vai uma cópia para a aba "Backup Jogos" do Banco do Site.
   • RODO (Magno, 02/12/2026 · v42): ao entrar nas 6 h, UMA vez por jogo, antes do horário, o jogo é zerado de qualquer jeito
     (números, placar, status, lance a lance 4.1/4.2, ⭐ e 🧪) e o "zerado" muda: os aparelhos jogam fora cronômetro e rascunhos velhos.
     Segurança: se o jogo foi gravado nos últimos 20 min (alguém marcando agora), o rodo espera. Depois do horário, nunca zera.
     A ⭐ (4.0, 4.1 ou 4.2) continua livre para ligar a qualquer momento; só o 🧪 fica proibido nas 6 h.
     Se o horário do jogo for mudado no "💾 Salvar data", o rodo vale de novo para o horário novo.
   A verificação roda sozinha quando alguém abre o Ao vivo, o Scout ou a lista de jogos. */
const HORAS_TRAVA_TESTE = 6;
const ATUALIZACAO = 45;   // número da atualização do Apps Script · aparece no site (Magno, 02/12/2026): subir 1 a cada implantação nova
const MIN_ATIVO_RODO = 20;
function horaJogo_(j) { const d = j.dataHora instanceof Date ? j.dataHora : new Date(String(j.dataHora || '').replace(' ', 'T')); return isNaN(d) ? null : d.getTime(); }
function naJanela_(j) { const h = horaJogo_(j); return h !== null && Date.now() >= h - HORAS_TRAVA_TESTE * 3600e3; }
function jaComecou_(j) { if (j.status === 'FINAL') return true; const h = horaJogo_(j); return h !== null && Date.now() >= h; }
function abaBackupJogos_() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName('Backup Jogos');
  if (!sh) { sh = ss.insertSheet('Backup Jogos'); sh.getRange(1, 1, 1, 10).setValues([['quando', 'motivo', 'id', 'categoria', 'dataHora', 'status', 'placarA', 'placarB', 'stats', 'lance a lance 4.1']]); sh.setFrozenRows(1); }
  return sh;
}
function backupJogo_(j, motivo) {
  try {
    let l41 = '';
    try { const la = abaLances41(); if (la.getLastRow() > 1) { const v = la.getRange(2, 1, la.getLastRow() - 1, Math.min(la.getLastColumn(), 6)).getValues(); const r = v.find(x => x[0] === j.id); if (r) l41 = r.slice(3).join('').slice(0, 49000); } } catch (e) {}
    abaBackupJogos_().appendRow([new Date(), motivo, j.id, j.categoria, String(j.dataHora), j.status || '', j.placarA || 0, j.placarB || 0, String(j.stats || '').slice(0, 49000), l41]);
    return true;
  } catch (e) { return false; }
}
function zerarTeste_(j, motivo) {
  const id = j.id; if (String(j.stats || '').replace(/[{}\s]/g, '') || j.status) backupJogo_(j, motivo);   // cópia só quando tem algo
  abaJogos().getRange(j.linha, 9, 1, 5).setValues([['', '', 0, 0, new Date()]]);   // números, status e placar voltam ao original
  const la = abaLances41(); if (la.getLastRow() > 1) { const ids = la.getRange(2, 1, la.getLastRow() - 1, 1).getValues().map(r => r[0]); const i = ids.indexOf(id); if (i >= 0) la.deleteRow(i + 2); }
  apagarLances42(id);   // lance a lance do 4.2 (planilha própria) também volta zerado
  gravarOficial(id, ''); gravarPropJogo('te_', id, ''); gravarPropJogo('ze_', id, Date.now());
  CacheService.getScriptCache().remove('l41_' + id);
}
function liberarTeste_(j, motivo) { backupJogo_(j, motivo); gravarPropJogo('te_', j.id, ''); }
function precisaRodo_(j) { return naJanela_(j) && !jaComecou_(j) && propJogo('pr_', j.id) !== '1'; }
function ativoAgora_(j) { const a = j.atualizado instanceof Date ? j.atualizado.getTime() : new Date(j.atualizado).getTime(); return !isNaN(a) && Date.now() - a < MIN_ATIVO_RODO * 60e3; }
// 🛡️ arruma um jogo que entrou nas 6 h: 🧪 esquecido e o rodo · true se mexeu
function protegerJogo_(j) {
  if (!j || !naJanela_(j)) return false;
  if (propJogo('te_', j.id) !== '1' && !precisaRodo_(j)) return false;
  const lk = LockService.getScriptLock(); let meu = false;
  try { meu = !lk.hasLock() && lk.tryLock(15000); } catch (e) {}
  try {
    const te = propJogo('te_', j.id) === '1';
    if (jaComecou_(j)) { if (!te) return false; liberarTeste_(j, 'automático: teste ainda ligado no horário do jogo (não zera)'); return true; }
    if (!te && !precisaRodo_(j)) return false;   // outro acesso já arrumou
    if (!te && ativoAgora_(j)) return false;      // alguém marcando agora: o rodo tenta de novo depois
    zerarTeste_(j, 'automático: rodo ' + HORAS_TRAVA_TESTE + ' h antes do jogo' + (te ? ' (teste estava ligado)' : ''));
    gravarPropJogo('pr_', j.id, '1');
    return true;
  } finally { if (meu) lk.releaseLock(); }
}
function protegerTodos_() { let n = 0; try { lerJogos().forEach(j => { if (protegerJogo_(j)) n++; }); } catch (e) {} return n; }
// para rodar à mão no editor: arruma todos os jogos agora
function protegerJogosAgora() { const n = protegerTodos_(); Logger.log('Jogos arrumados: ' + n); return n; }
/* ---------- Scout PRO 4.1 (Magno, 25/11/2026) ----------
   Função própria do 4.1 (o salvarStats do 4.0 fica intocado).
   Os números vão para a MESMA linha do jogo na aba JogosKT, no formato que o resto do site já lê
   (A/B por registro: pts, twoMade… reb, ast, stl, blk, to, foul, eff), com OREB/DREB a mais e a marca versao:'4.1'.
   Assim Atletas, Banco de dados, Cestinhas, Súmula e Ao Vivo enxergam o jogo do 4.1 igual a um do 4.0.
   O lance a lance (com o local de cada arremesso) vai para a aba Lances41, uma linha por jogo. */
const ABA_LANCES41 = 'Lances41';
const LANCES41_PEDACO = 45000; // uma célula aceita até 50 mil caracteres; o lance a lance é dividido em pedaços
function abaLances41() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName(ABA_LANCES41);
  if (!sh) { sh = ss.insertSheet(ABA_LANCES41); sh.getRange(1, 1, 1, 4).setValues([['id', 'atualizado', 'pedacos', 'lances (continua nas colunas seguintes)']]); sh.setFrozenRows(1); }
  return sh;
}
function salvarStats41(token, id, stats, status, lances) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const ant = jsonOu(j.stats, {});
  const trv = travaOficial(j, '4.1'); if (trv) return trv;
  { const vn = versaoNumeros(ant); if (vn && vn !== '4.1') return { ok: false, erro: 'Este jogo já tem números feitos no Scout ' + vn + '. Continue nele no ' + vn + '.' }; }
  stats = stats || {}; stats.versao = '4.1';
  ['A', 'B'].forEach(t => { const o = stats[t] || {}; Object.keys(o).forEach(reg => { const s = o[reg] || {};
    s.oreb = Number(s.oreb || 0); s.dreb = Number(s.dreb || 0); s.reb = s.oreb + s.dreb; }); });
  const pl = placarDe(stats); const sh = abaJogos();
  sh.getRange(j.linha, 9, 1, 5).setValues([[JSON.stringify(stats), status || j.status || '', pl[0], pl[1], new Date()]]);
  if (status === 'FINAL') gravarOficial(id, '');   // Finalizar jogo desliga a estatística (Magno, 01/12/2026)
  gravarApontador_(id, u, '4.1');   // 📝 apontador do jogo (Magno, 15/12/2026): só para auditoria
  if (lances) {
    const txt = JSON.stringify(lances); const partes = [];
    for (let i = 0; i < txt.length; i += LANCES41_PEDACO) partes.push(txt.slice(i, i + LANCES41_PEDACO));
    const la = abaLances41(); const ids = la.getLastRow() > 1 ? la.getRange(2, 1, la.getLastRow() - 1, 1).getValues().map(r => r[0]) : [];
    let lin = ids.indexOf(id); lin = lin < 0 ? la.getLastRow() + 1 : lin + 2;
    const velho = la.getLastColumn(); if (velho > 3) la.getRange(lin, 4, 1, velho - 3).clearContent();
    la.getRange(lin, 1, 1, 3 + partes.length).setValues([[id, new Date(), partes.length].concat(partes)]);
  }
  const c = CacheService.getScriptCache(); c.remove('j_' + id); c.remove('lista'); c.remove('l41_' + id);
  return { ok: true, placar: pl, versao: '4.1' };
}
function lances41(id) {
  id = String(id || ''); if (!id) return { ok: false, erro: 'Sem jogo.' };
  const c = CacheService.getScriptCache(); const hit = c.get('l41_' + id); if (hit) return JSON.parse(hit);
  const la = abaLances41(); if (la.getLastRow() < 2) return { ok: true, lances: [] };
  const v = la.getRange(2, 1, la.getLastRow() - 1, la.getLastColumn()).getValues().find(r => r[0] === id);
  if (!v) return { ok: true, lances: [] };
  const n = Number(v[2] || 0); const r = { ok: true, lances: jsonOu(v.slice(3, 3 + n).join(''), []) };
  try { c.put('l41_' + id, JSON.stringify(r), 4); } catch (e) {}
  return r;
}
/* ---------- 📝 APONTADOR DO JOGO (Magno, 15/12/2026) ----------
   Quem estava logado no Scout (4.0, 4.1 ou 4.2) fica anotado UMA vez por jogo na aba Apontadores.
   Serve só para a auditoria: nenhuma página do site mostra. */
const ABA_APONTADORES = 'Apontadores';
function gravarApontador_(id, u, versao) {
  try {
    if (!u || !id) return;
    const c = CacheService.getScriptCache(); const k = 'ap_' + id + '_' + u.usuario;
    if (c.get(k)) return;   // já anotado: não consulta a planilha de novo
    const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName(ABA_APONTADORES);
    if (!sh) { sh = ss.insertSheet(ABA_APONTADORES); sh.getRange(1, 1, 1, 5).setValues([['jogo', 'scout', 'usuario', 'nome', 'quando']]).setFontWeight('bold'); sh.setFrozenRows(1); }
    const ja = sh.getLastRow() > 1 && sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().some(r => String(r[0]) === String(id) && String(r[2]) === String(u.usuario));
    if (!ja) sh.appendRow([String(id), "'" + versao, String(u.usuario || ''), String(u.nome || ''), new Date()]);
    c.put(k, '1', 21600);
  } catch (e) {}   // se der algum problema aqui, os números são salvos normalmente
}
/* ---------- Scout PRO 4.2 · LANCE A LANCE (Magno, 29/11/2026) ----------
   Planilha própria "Klaus TV - Lance a lance 4.2" (o servidor cria sozinho na 1ª vez, na mesma pasta da planilha do site),
   aba Lances: UMA LINHA POR LANCE · jogo, chave, hora, quarto, relógio, placar, tipo, time, camisa, jogador, lance e o JSON completo.
   É o arquivo oficial do lance a lance; o ao vivo vem pelo Firebase (/aovivo/[jogo]/l42), mandado direto pelo Scout.
   O Scout manda só os lances novos; a chave (k) de cada lance evita linha repetida se um envio for repetido. */
const LL42_COLS = ['jogo', 'chave', 'hora', 'quarto', 'relogio', 'placar', 'tipo', 'time', 'camisa', 'jogador', 'lance', 'json'];
function abaLances42() {
  const pr = PropertiesService.getScriptProperties(); const id = pr.getProperty('ll42_planilha'); let ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Klaus TV - Lance a lance 4.2'); pr.setProperty('ll42_planilha', ss.getId());
    try { const pai = DriveApp.getFileById(PLANILHA_ID).getParents(); if (pai.hasNext()) DriveApp.getFileById(ss.getId()).moveTo(pai.next()); } catch (e) {}
    const sh = ss.getSheets()[0]; sh.setName('Lances');
    sh.getRange(1, 1, 1, LL42_COLS.length).setValues([LL42_COLS]).setFontWeight('bold'); sh.setFrozenRows(1);
  }
  return ss.getSheetByName('Lances') || ss.getSheets()[0];
}
function linhasLances42(sh, id) {   // números das linhas do jogo (busca só na coluna A)
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findAll().map(r => r.getRow()).sort((a, b) => a - b);
}
function chavesLances42(sh, id) {
  const c = CacheService.getScriptCache(); const hit = c.get('ll42k_' + id); if (hit) return JSON.parse(hit);
  const ks = linhasLances42(sh, id).map(l => String(sh.getRange(l, 2).getValue()));
  try { c.put('ll42k_' + id, JSON.stringify(ks), 21600); } catch (e) {}
  return ks;
}
function salvarLances42(token, id, lances) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  id = String(id || ''); const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const ze = Number(propJogo('ze_', id) || 0);
  const sh = abaLances42(); const tem = chavesLances42(sh, id); const ja = {}; tem.forEach(k => ja[k] = 1);
  const novos = (Array.isArray(lances) ? lances : []).filter(e => e && e.k && !ja[e.k] && !(ze && Number(e.ts || 0) < ze));   // lance de antes do 🧪 zerar não vale
  if (novos.length) {
    const lin = novos.map(e => [id, String(e.k), Utilities.formatDate(new Date(Number(e.ts) || Date.now()), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss'), e.q || '', "'" + (e.rel || ''), "'" + (e.placar || ''), e.tipo || '',
      e.t ? (e.t === 'A' || e.t === 'B' ? e.t : String(e.t)) : '', e.cam ? "'" + e.cam : '', e.nome || '', String(e.txt || ''), JSON.stringify(e).slice(0, 49000)]);
    sh.getRange(sh.getLastRow() + 1, 1, lin.length, LL42_COLS.length).setValues(lin);
    novos.forEach(e => tem.push(String(e.k)));
    const c = CacheService.getScriptCache(); try { c.put('ll42k_' + id, JSON.stringify(tem), 21600); } catch (e) {} c.remove('ll42_' + id);
  }
  return { ok: true, gravados: novos.length, total: tem.length };
}
function lances42(id, desde) {   // leitura pública (Ao vivo, PDF): todos os lances do jogo ou só os depois de "desde" (ts)
  id = String(id || ''); if (!id) return { ok: false, erro: 'Sem jogo.' };
  const c = CacheService.getScriptCache(); let r = null; const hit = c.get('ll42_' + id);
  if (hit) r = JSON.parse(hit);
  else {
    const sh = abaLances42(); const ls = linhasLances42(sh, id);
    const lances = ls.map(l => jsonOu(sh.getRange(l, 12).getValue(), null)).filter(Boolean);
    const ze = Number(propJogo('ze_', id) || 0);
    r = { ok: true, lances: lances.filter(e => !(ze && Number(e.ts || 0) < ze)) };
    try { c.put('ll42_' + id, JSON.stringify(r), 4); } catch (e) {}
  }
  const d = Number(desde || 0); return d ? { ok: true, lances: r.lances.filter(e => Number(e.ts || 0) > d) } : r;
}
function apagarLances42(id) {
  try { const sh = abaLances42(); const ls = linhasLances42(sh, id);
    for (let i = ls.length - 1; i >= 0;) { let f = i; while (f > 0 && ls[f - 1] === ls[f] - 1) f--; sh.deleteRows(ls[f], ls[i] - ls[f] + 1); i = f - 1; }
    const c = CacheService.getScriptCache(); c.remove('ll42k_' + id); c.remove('ll42_' + id); } catch (e) {}
}
function salvarData(token, id, dataHora) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(dataHora || ''))) return { ok: false, erro: 'Data inválida.' };
  const j = lerJogos().find(x => x.id === id); if (!j) return { ok: false, erro: 'Jogo não encontrado.' };
  const c = abaJogos().getRange(j.linha, 3); c.setNumberFormat('@'); c.setValue(String(dataHora).slice(0, 16));
  gravarPropJogo('pr_', id, '');   // 🛡️ horário novo: o rodo vale de novo
  const k = CacheService.getScriptCache(); k.remove('j_' + id); k.remove('lista');
  return { ok: true };
}
function aoVivoLista(categoria) {
  const c = CacheService.getScriptCache(); let lista = jsonOu(c.get('lista'), null);
  if (!lista) {
    lista = lerJogos().map(x => ({ id: x.id, categoria: x.categoria, dataHora: x.dataHora instanceof Date ? x.dataHora.toISOString() : String(x.dataHora),
      timeA: x.timeA, timeB: x.timeB, placarA: Number(x.placarA || 0), placarB: Number(x.placarB || 0), status: x.status, ginasio: x.ginasio, avulso: !!jsonOu(x.meta, {}).avulso, treino: !!jsonOu(x.meta, {}).treino, treinoNum: jsonOu(x.meta, {}).treinoNum || '', treinoApont: jsonOu(x.meta, {}).treinoApont || '' }));
    c.put('lista', JSON.stringify(lista), 20);
    if (!c.get('rodoT')) { c.put('rodoT', '1', 300); if (protegerTodos_()) { c.remove('lista'); return aoVivoLista(categoria); } }   // 🛡️ rodo (02/12/2026)
  }
  if (categoria === '__TR') lista = lista.filter(x => x.treino);   // 🏋️ jogos treino (Magno, 17/12/2026)
  else if (categoria === '__AV') lista = lista.filter(x => x.avulso && !x.treino);
  else if (categoria) lista = lista.filter(x => x.categoria === categoria && !x.avulso && !x.treino);
  return { ok: true, jogos: lista, agora: new Date().toISOString(), atualizacao: ATUALIZACAO };
}
// leve = só os números do jogo, sem a lista de fotos e apelidos (o Ao vivo pede assim nas atualizações de 5 em 5 s, para gastar menos internet)
function aoVivoJogo(id, leve) {
  if (propJogo('te_', id) === '1' || propJogo('pr_', id) !== '1') { try { const r0 = aoVivoJogoCompleto(id); if (r0 && r0.ok && (propJogo('te_', id) === '1' || precisaRodo_(r0.jogo)) && protegerJogo_(lerJogos().find(x => x.id === id))) CacheService.getScriptCache().remove('j_' + id); } catch (e) {} }   // 🛡️ 02/12/2026 (só lê a planilha se o jogo precisa)
  const r = aoVivoJogoCompleto(id);
  if (r && r.ok && r.jogo) { r.jogo.oficial = oficialDe(id); r.jogo.teste = propJogo('te_', id) === '1'; r.jogo.zerado = Number(propJogo('ze_', id) || 0); }   // ⭐ scout ligado · 🧪 modo teste · quando foi zerado
  if (leve && r && r.ok) return { ok: true, leve: true, jogo: r.jogo, agora: r.agora };
  return r;
}
function aoVivoJogoCompleto(id) {
  const c = CacheService.getScriptCache(); const k = 'j_' + id; const hit = c.get(k);
  if (hit) return JSON.parse(hit);
  const x = lerJogos().find(j => j.id === id); if (!x) return { ok: false, erro: 'Jogo não encontrado.' };
  const fotos = mapaFotos();
  const r = { ok: true, fotos: fotos, apelidos: mapaApelidos(), jogo: { id: x.id, timeA: x.timeA, timeB: x.timeB, categoria: x.categoria, dataHora: x.dataHora instanceof Date ? x.dataHora.toISOString() : String(x.dataHora),
    ginasio: x.ginasio, jogoFed: x.jogoFed, meta: jsonOu(x.meta, {}), stats: jsonOu(x.stats, {}), status: x.status }, agora: new Date().toISOString() };
  c.put(k, JSON.stringify(r), 4);
  return r;
}


/* ================= FOTOS (jogadores e técnicos) ================= */
const ABA_FOTOS = 'Fotos';
const PASTA_FOTOS = 'Klaus TV - Fotos dos atletas';
function abaFotos() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName(ABA_FOTOS);
  if (!sh) { sh = ss.insertSheet(ABA_FOTOS); sh.getRange(1,1,1,4).setValues([['chave','url','arquivoId','atualizado']]); sh.setFrozenRows(1); }
  return sh;
}
function pastaFotos() {
  const it = DriveApp.getFoldersByName(PASTA_FOTOS);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_FOTOS);
}
function mapaFotos() {
  const c = CacheService.getScriptCache(); const hit = c.get('fotos'); if (hit) return JSON.parse(hit);
  const v = abaFotos().getDataRange().getValues().slice(1); const m = {};
  v.forEach(r => { if (r[0]) m[String(r[0])] = r[1]; });
  c.put('fotos', JSON.stringify(m), 300);
  return m;
}
function listarFotos(token) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  return { ok: true, fotos: mapaFotos(), apelidos: mapaApelidos(), camisas: mapaCamisas() };
}
function salvarFoto(token, chave, imagem) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  chave = String(chave || '').trim(); if (!/^[A-Za-z0-9_-]{2,40}$/.test(chave)) return { ok: false, erro: 'Chave inválida.' };
  const m = String(imagem || '').match(/^data:(image\/(jpeg|png|webp));base64,(.+)$/); if (!m) return { ok: false, erro: 'Imagem inválida.' };
  const bytes = Utilities.base64Decode(m[3]); if (bytes.length > 600000) return { ok: false, erro: 'Imagem grande demais.' };
  const sh = abaFotos(); const v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && String(r[0]) === chave);
  if (i > 0 && v[i][2]) { try { DriveApp.getFileById(v[i][2]).setTrashed(true); } catch (e) {} }
  const f = pastaFotos().createFile(Utilities.newBlob(bytes, m[1], chave + '.' + (m[2] === 'jpeg' ? 'jpg' : m[2])));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const url = 'https://lh3.googleusercontent.com/d/' + f.getId() + '=w600';
  const linha = [chave, url, f.getId(), new Date()];
  if (i > 0) sh.getRange(i + 1, 1, 1, 4).setValues([linha]); else sh.appendRow(linha);
  const c = CacheService.getScriptCache(); c.remove('fotos'); c.removeAll(['lista']);
  return { ok: true, url: url };
}


/* ================= APELIDOS (valem para todos os jogos) ================= */
function abaApelidos() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName('Apelidos');
  if (!sh) { sh = ss.insertSheet('Apelidos'); sh.getRange(1,1,1,3).setValues([['cadastro','apelido','atualizado']]); sh.setFrozenRows(1); }
  return sh;
}
function mapaApelidos() {
  const c = CacheService.getScriptCache(); const hit = c.get('apelidos'); if (hit) return JSON.parse(hit);
  const m = {}; abaApelidos().getDataRange().getValues().slice(1).forEach(r => { if (r[0] && r[1]) m[String(r[0])] = String(r[1]); });
  c.put('apelidos', JSON.stringify(m), 300); return m;
}
function salvarApelido(token, reg, apelido) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  reg = String(reg || '').trim(); apelido = String(apelido || '').trim().slice(0, 30);
  if (!/^[A-Za-z0-9_-]{2,40}$/.test(reg)) return { ok: false, erro: 'Cadastro inválido.' };
  const sh = abaApelidos(); const v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && String(r[0]) === reg);
  if (i > 0) { sh.getRange(i + 1, 2, 1, 2).setValues([[apelido, new Date()]]); }
  else if (apelido) sh.appendRow([reg, apelido, new Date()]);
  CacheService.getScriptCache().remove('apelidos');
  return { ok: true };
}


/* ================= JOGOS AVULSOS (aba própria, cópia de cada jogo avulso) ================= */
function abaAvulsos() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName('JogosAvulsos');
  if (!sh) { sh = ss.insertSheet('JogosAvulsos'); sh.getRange(1,1,1,8).setValues([['id','categoria','dataHora','timeA','timeB','ginasio','dados','atualizado']]); sh.setFrozenRows(1); }
  return sh;
}
function gravarAvulso(id, j, meta, quem) {
  const sh = abaAvulsos(); const v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && r[0] === id);
  const linha = [id, j.categoria, j.dataHora || '', j.timeA.nome || '', j.timeB.nome || '', j.ginasio || '', JSON.stringify(meta), new Date()];
  if (i > 0) sh.getRange(i + 1, 1, 1, 8).setValues([linha]); else sh.appendRow(linha);
}
function apagarAvulso(id) {
  const sh = abaAvulsos(); const v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && r[0] === id); if (i > 0) sh.deleteRow(i + 1);
}

/* ================= CAMISA PADRÃO (Banco de jogadores) — coluna D da aba Apelidos ================= */
function mapaCamisas() {
  const c = CacheService.getScriptCache(); const hit = c.get('camisas'); if (hit) return JSON.parse(hit);
  const m = {}; abaApelidos().getDataRange().getValues().slice(1).forEach(r => { if (r[0] && r[3] !== '' && r[3] !== null && r[3] !== undefined) m[String(r[0])] = String(r[3]); });
  c.put('camisas', JSON.stringify(m), 300); return m;
}
function salvarCamisa(token, reg, camisa) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  reg = String(reg || '').trim(); camisa = String(camisa || '').replace(/[^0-9]/g, '').slice(0, 3);
  if (!/^[A-Za-z0-9_-]{2,40}$/.test(reg)) return { ok: false, erro: 'Cadastro inválido.' };
  const sh = abaApelidos(); if (sh.getRange(1, 4).getValue() !== 'camisa') sh.getRange(1, 4).setValue('camisa');
  const v = sh.getDataRange().getValues(); const i = v.findIndex((r, k) => k > 0 && String(r[0]) === reg);
  if (i > 0) { const cel = sh.getRange(i + 1, 4); cel.setNumberFormat('@'); cel.setValue(camisa); sh.getRange(i + 1, 3).setValue(new Date()); }
  else { sh.appendRow([reg, '', new Date(), camisa]); sh.getRange(sh.getLastRow(), 4).setNumberFormat('@').setValue(camisa); }
  CacheService.getScriptCache().remove('camisas');
  return { ok: true };
}


/* ---------- backup diário da FBERJ (20h) ----------
 * Elenco: planilha "Cestinhas_CEMB_2026" (xlsx) -> aba FBERJ_Atletas. SÓ ACRESCENTA, nunca apaga.
 * Tabela: planilha "CEMB 2026" -> aba FBERJ_Tabela. Só troca se a leitura nova vier completa.
 * Se a FBERJ sair do ar ou mudar o arquivo, o site continua com o último backup.
 */
const FED_CESTINHAS_ID = '1wekGITrAep1-1pAttzs0hpY9e5-pPY_8';
const FED_TABELA_ID = '1SsTnHglFy0oSvFUT6i9OH_ZBAQmxtlxVIEnFCEYKNiE';
const FED_TABELA_FEM_ID = '1AEGj7wdpXq0lRWRnv3ZMA_RVyI7qvDs2pRX08LhiiNc'; // 3ª Taça Magaly Costa (feminino)
const FED_CLASSIF_ID = '1jNpBvc5bfNuRFjGYjnHqoNnqXAjtgaTj'; // CEMB 2026.xlsx — classificação por categoria (sem o adulto)
const FED_SUMULAS_ID = '1ApNK5Ke04dY31uOZQvLfZoEFFDpmMCfy'; // pasta CEMB 2026 da FBERJ
const FED_MAP = {"ABIG - IGUABA GRANDE": "IG", "ABIG / IGUABA GRANDE": "IG", "ABIG / JIC / SHARK'S": "ABIG", "ACEAR / IRAJÁ A. C. / PJMC": "ACEAR", "ACEAR / IRAJÁ A.C. / PJMC": "ACEAR", "ACEAR / IRAJÁ A.C. / PROJETO MC": "ACEAR", "ASP C. MUNICIPAL": "ASPCM", "ASP CLUB MUNICIPAL": "ASPCM", "BASQUETE S.A": "BSA", "BASQUETE S.A.": "BSA", "BOTAFOGO F. R.": "BFR", "BOTAFOGO F.R.": "BFR", "C. R. FLAMENGO": "CRF", "C.R. FLAMENGO": "CRF", "CARIOCA KING'S": "CK", "CCL": "CCL", "CESC": "CESC", "CFCSN": "CFCSN", "E. E. PASSO ZERO": "EEPZ", "E.E. PASSO ZERO": "EEPZ", "FLUMINENSE F. C.": "FFC", "FLUMINENSE F.C.": "FFC", "FLUMINESE F. C.": "FFC", "IDEC": "IDEC", "ITAIPU BASQUETE": "IB", "ITDA": "ITDA", "JACAREPAGUÁ T. C.": "JTC", "JACAREPAGUÁ T.C.": "JTC", "K ESPORTES": "KE", "MESQUITA BASQUETE": "MB", "NBR CAMPOS": "NBR", "NITERÓI B. C.": "NBC", "NITERÓI B.C.": "NBC", "TEAM KLUN ACADEMY": "TKA", "TIJUCA BASKET": "TTC", "TIJUCA T. C. / RAIZEIRAS": "TTC"};
const FED_GYM = { 'NBA STORE ARENA': 'NBA Store Arena Rio - Uptown' };
const FED_CAT_CEST = { SUB12: 'Sub-12', SUB13: 'Sub-13', SUB14: 'Sub-14', SUB15: 'Sub-15', SUB16: 'Sub-16', SUB17: 'Sub-17', SUB19: 'Sub-19', SUB22: 'Sub-22', ADULTO: 'Adulto' };
const FED_CAT_TAB = { SUB_12: 'Sub-12', SUB_13: 'Sub-13', SUB_14: 'Sub-14', SUB_15: 'Sub-15', SUB_16: 'Sub-16', SUB_17: 'Sub-17', SUB_19: 'Sub-19', SUB_22: 'Sub-22', ADULTO: 'Adulto' };
const FED_DEF = { 'Sub-12': 'Turno', 'Sub-13': 'Turno', 'Sub-14': 'Turno', 'Sub-22': 'Turno', 'Adulto': 'Classificação' };

function fedAba(nome, cab) {
  const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName(nome);
  if (!sh) { sh = ss.insertSheet(nome); sh.getRange(1, 1, 1, cab.length).setValues([cab]); sh.setFrozenRows(1); }
  return sh;
}
function fedNorm(x) { return String(x == null ? '' : x).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
function fedTitulo(x) { x = fedNorm(x); if (x && x === x.toUpperCase()) x = x.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()); return x; }

function fedConverterXlsx(id) {
  // usa o serviço avançado do Drive (já autorizado pela conta); não precisa de UrlFetch
  const c = Drive.Files.copy({ name: 'Klaus TV - backup FBERJ (temporário)', mimeType: 'application/vnd.google-apps.spreadsheet' }, id, { supportsAllDrives: true });
  if (!c || !c.id) throw new Error('Não consegui copiar a planilha da FBERJ ' + id + '.');
  return c.id;
}

function fedLerElenco() {
  const tmp = fedConverterXlsx(FED_CESTINHAS_ID); const atl = {}; const equipes = {}; const pontos = { resumo: [], jogos: [] };
  try {
    SpreadsheetApp.openById(tmp).getSheets().forEach(ws => {
      try { fedLerPontos(ws, pontos); } catch (e) {}
      const t = ws.getName().toUpperCase(); const ck = Object.keys(FED_CAT_CEST).find(k => t.indexOf(k) === 0); if (!ck) return;
      const cat = FED_CAT_CEST[ck]; const rows = ws.getDataRange().getDisplayValues();
      for (let i = 0; i < rows.length; i++) {
        if (fedNorm(rows[i][0]) !== 'Reg') continue;
        let sig = null;
        for (let k = i - 1; k >= Math.max(0, i - 4); k--) { const m = fedNorm(rows[k][0]).match(/^(.*)\(([A-Z]+)\)$/); if (m) { sig = m[2]; if (!equipes[sig]) equipes[sig] = fedNorm(m[1]); break; } }
        if (!sig) continue;
        for (let k = i + 1; k < rows.length; k++) {
          const r0 = fedNorm(rows[k][0]), nome = fedNorm(rows[k][1]);
          if (!r0 || r0.toUpperCase() === 'TOTAL' || !nome) break;
          let reg = r0.replace(/[.,]0+$/, '').split(' ')[0]; if (!/^\d+$/.test(reg)) continue;
          atl[cat + '|' + sig + '|' + reg] = { cat: cat, sig: sig, reg: reg, nome: nome };
        }
      }
    });
  } finally { try { DriveApp.getFileById(tmp).setTrashed(true); } catch (e) {} }
  return { atletas: atl, equipes: equipes, pontos: pontos };
}

/* Pontos dos cestinhas (mesma lógica do parse_fed.py):
 * resumo = total, cestas de 3, jogos e média (aba final de cada categoria)
 * jogos  = pontos de cada atleta em cada jogo: [cat, fase, ocorrencia, sigla, adversario, matricula, pts] */
const FED_FINAL = { 'Sub-12': 'SUB12P', 'Sub-13': 'SUB13P', 'Sub-14': 'SUB14P', 'Sub-15': 'SUB15S', 'Sub-16': 'SUB16S', 'Sub-17': 'SUB17S', 'Sub-19': 'SUB19S', 'Sub-22': 'SUB22P', 'Adulto': 'ADULTO' };
function fedLerPontos(ws, out) {
  const t = ws.getName().toUpperCase().trim(); const ck = Object.keys(FED_CAT_CEST).find(k => t.indexOf(k) === 0); if (!ck) return;
  const cat = FED_CAT_CEST[ck]; const rows = ws.getDataRange().getValues();
  const tit = rows[1] ? fedNorm(rows[1][0]) : ''; const mm = tit.match(/2026\s*-\s*(.*)$/);
  let def = mm ? fedTitulo(mm[1]) : 'Classificação'; if (/^TURNO\/RETURNO/i.test(def) || /^CLASSIFICA/i.test(def)) def = 'Classificação';
  const ehFinal = FED_FINAL[cat] === t;
  for (let i = 2; i < rows.length; i++) {
    if (fedNorm(rows[i][0]) !== 'Reg') continue;
    let sig = null;
    for (let k = i - 1; k >= Math.max(0, i - 4); k--) { const m = fedNorm(rows[k][0]).match(/^(.*)\(([A-Z]+)\)$/); if (m) { sig = m[2]; break; } }
    if (!sig) continue;
    const hdr = rows[i], ph = rows[i - 2], op = rows[i - 1];
    const H = hdr.map(h => typeof h === 'string' ? h.trim().toLowerCase() : '');
    const cols = []; H.forEach((h, c) => { if (h === 'pontos' || (h === 'total' && H[c + 1] === 'total' && c > 0 && H[c - 1] === 'pontos')) cols.push(c); });
    const info = {}; let lastop = null, lastph = null;
    cols.forEach(c => { let p = null; for (let cc = c; cc > 1; cc--) { if (ph[cc] !== '' && ph[cc] != null) { p = fedTitulo(String(ph[cc])); break; } } p = p || def;
      let o = (op[c] !== '' && op[c] != null) ? op[c] : (lastph === p ? lastop : null); o = o ? fedNorm(o) : '?'; info[c] = [p, o]; lastop = o; lastph = p; });
    const jcols = []; hdr.forEach((h, c) => { if (typeof h === 'string' && h.trim().indexOf('Nº de jogos') === 0) jcols.push(c); }); const j = jcols.length ? jcols[jcols.length - 1] : null;
    const tc = [], cc3 = []; if (j !== null) for (let c = 0; c < j; c++) { const h = typeof hdr[c] === 'string' ? hdr[c].trim().toLowerCase() : ''; if (h === 'total') tc.push(c); if (h.indexOf('cestas') === 0) cc3.push(c); }
    for (let k = i + 1; k < rows.length; k++) {
      const r = rows[k]; const r0 = fedNorm(r[0]); if (!r0 || r0.toUpperCase() === 'TOTAL' || r[1] === '' || r[1] == null) break;
      const reg = String(r0).replace(/[.,]0+$/, '').split(' ')[0]; const nome = fedNorm(r[1]); const cnt = {};
      cols.forEach(c => { const [p, o] = info[c]; const key = p + '|' + o; cnt[key] = (cnt[key] || 0) + 1; const v = r[c]; if (typeof v === 'number') out.jogos.push([cat, p, cnt[key], sig, o, reg, v]); });
      if (ehFinal && j !== null) { const n = x => typeof x === 'number' ? x : ''; out.resumo.push([cat, sig, reg, nome, n(r[tc[tc.length - 1]]), n(r[cc3[cc3.length - 1]]), n(r[j]), n(r[j + 1])]); }
    }
  }
}

function fedFase(cat, label) {
  let l = fedNorm(label.replace(/,/g, ' ')).toUpperCase().replace('RETIURNO', 'RETURNO').replace('SEMIS', 'SEMIFINAL').replace('SEMI ', 'SEMIFINAL ');
  if (l === 'SEMI') l = 'SEMIFINAL';
  const serie = ['Sub-15', 'Sub-16', 'Sub-17', 'Sub-19'].indexOf(cat) >= 0; const parts = l.split(' '); const head = parts[0];
  const nivel = fedTitulo(parts.slice(1).join(' '));
  if (head === 'RETURNO') return serie ? ('Série' + (nivel ? ' ' + nivel : '')) : ('Returno' + (nivel ? ' ' + nivel : ''));
  if (head.indexOf('SEMIFINAL') === 0) return 'Semifinal' + (nivel ? ' ' + nivel : '');
  if (head === 'FINAL') return 'Final' + (nivel ? ' ' + nivel : '');
  return fedTitulo(l);
}

function fedLerTabela(id, feminino) {
  const out = []; const semSigla = {}; const tmp = id ? null : fedConverterXlsx(FED_TABELA_ID);
  try {
  SpreadsheetApp.openById(tmp || id).getSheets().forEach(ws => {
    const nomeAba = ws.getName().trim().toUpperCase();
    const cat = feminino ? (nomeAba === 'ADULTO' ? 'Adulto' : (nomeAba.match(/^SUB_(\d+)$/) ? 'Sub-' + nomeAba.slice(4) : null)) : FED_CAT_TAB[nomeAba]; if (!cat) return;
    let fase = feminino ? 'Classificação' : (FED_DEF[cat] || 'Turno Único');
    ws.getDataRange().getDisplayValues().forEach(r => {
      r = r.map(fedNorm); while (r.length < 10) r.push('');
      if (!r.join('') || r[0] === 'DATA') return;
      if (!r[2] && !r[3]) { const lab = [r[0], r[1]].filter(x => x).join(' '); if (lab && lab !== '/') fase = fedFase(cat, lab); return; }
      if (r[2] === 'GINÁSIO') return;
      const a = feminino ? fedTitulo(r[4]) : (FED_MAP[r[4]] || ''), b = feminino ? fedTitulo(r[8]) : (FED_MAP[r[8]] || '');
      if (r[4] && !a) semSigla[r[4]] = 1; if (r[8] && !b) semSigla[r[8]] = 1;
      out.push([cat, fase, r[3], r[0], r[1].slice(0, 5), a, b, FED_GYM[r[2]] || r[2], r[5], r[7], r[9]]);
    });
  });
  } finally { if (tmp) try { DriveApp.getFileById(tmp).setTrashed(true); } catch (e) {} }
  return { linhas: out, semSigla: Object.keys(semSigla) };
}

function backupFBERJ() {
  const log = fedAba('FBERJ_Backup', ['quando', 'resultado', 'detalhes']); const agora = new Date(); const det = [];
  let ok = true;
  // 1) elenco: só acrescenta
  try {
    const e = fedLerElenco(); const n = Object.keys(e.atletas).length;
    if (n < 200) throw new Error('leitura veio com só ' + n + ' atletas; mantive o backup anterior');
    const sh = fedAba('FBERJ_Atletas', ['categoria', 'sigla', 'matricula', 'nome', 'entrouEm', 'vistoNaFBERJ']);
    const v = sh.getDataRange().getValues(); const idx = {};
    for (let i = 1; i < v.length; i++) idx[v[i][0] + '|' + v[i][1] + '|' + String(v[i][2])] = i + 1;
    const novos = []; const vistos = []; const renom = [];   // renom: FBERJ corrigiu o nome do atleta (Magno, 14/12/2026)
    Object.keys(e.atletas).forEach(k => { const a = e.atletas[k]; if (idx[k]) { vistos.push(idx[k]); if (a.nome && String(v[idx[k] - 1][3]) !== a.nome) renom.push([idx[k], a.nome]); } else novos.push([a.cat, a.sig, "'" + a.reg, a.nome, agora, agora]); });
    renom.forEach(([l, nm]) => sh.getRange(l, 4).setValue(nm));
    if (novos.length) sh.getRange(sh.getLastRow() + 1, 1, novos.length, 6).setValues(novos);
    if (vistos.length && v.length > 1) { const col = sh.getRange(2, 6, v.length - 1, 1).getValues(); vistos.forEach(l => col[l - 2][0] = agora); sh.getRange(2, 6, v.length - 1, 1).setValues(col); }
    const eq = fedAba('FBERJ_Equipes', ['sigla', 'nome']); const ev = eq.getDataRange().getValues(); const tem = {};
    for (let i = 1; i < ev.length; i++) tem[ev[i][0]] = i + 1;
    let renEq = 0; Object.keys(e.equipes).forEach(s => { if (tem[s] && e.equipes[s] && String(ev[tem[s] - 1][1]) !== e.equipes[s]) { eq.getRange(tem[s], 2).setValue(e.equipes[s]); renEq++; } });   // FBERJ corrigiu o nome da equipe
    const novEq = Object.keys(e.equipes).filter(s => !tem[s]).map(s => [s, e.equipes[s]]);
    if (novEq.length) eq.getRange(eq.getLastRow() + 1, 1, novEq.length, 2).setValues(novEq);
    det.push('Elenco: ' + n + ' atletas lidos, ' + novos.length + ' novos' + (renom.length ? ', ' + renom.length + ' nomes corrigidos' : '') + (novEq.length ? ', ' + novEq.length + ' equipes novas' : '') + (renEq ? ', ' + renEq + ' nomes de equipe corrigidos' : ''));
    // cestinhas: troca só se veio completo
    const sr = fedAba('FBERJ_Cestinhas', ['categoria', 'sigla', 'matricula', 'nome', 'total', 'tres', 'jogos', 'media']);
    const antR = Math.max(0, sr.getLastRow() - 1);
    if (e.pontos.resumo.length >= Math.max(200, antR * 0.8)) { if (antR) sr.getRange(2, 1, antR, 8).clearContent(); sr.getRange(2, 1, e.pontos.resumo.length, 8).setValues(e.pontos.resumo.map(x => [x[0], x[1], "'" + x[2], x[3], x[4], x[5], x[6], x[7]])); det.push('Cestinhas: ' + e.pontos.resumo.length); }
    else det.push('Cestinhas: leitura veio com ' + e.pontos.resumo.length + ' (antes ' + antR + '); mantive o anterior');
    const sj = fedAba('FBERJ_PontosJogo', ['categoria', 'fase', 'ocorrencia', 'sigla', 'adversario', 'matricula', 'pts']);
    const antJ = Math.max(0, sj.getLastRow() - 1);
    if (e.pontos.jogos.length >= Math.max(1000, antJ * 0.8)) { if (antJ) sj.getRange(2, 1, antJ, 7).clearContent(); sj.getRange(2, 1, e.pontos.jogos.length, 7).setValues(e.pontos.jogos.map(x => [x[0], x[1], x[2], x[3], x[4], "'" + x[5], x[6]])); det.push('Pontos por jogo: ' + e.pontos.jogos.length); }
    else det.push('Pontos por jogo: leitura veio com ' + e.pontos.jogos.length + ' (antes ' + antJ + '); mantive o anterior');
  } catch (err) { ok = false; det.push('Elenco: ERRO — ' + err.message); }
  // 2) tabela: troca só se veio completa
  try {
    const t = fedLerTabela(); const sh = fedAba('FBERJ_Tabela', ['categoria', 'fase', 'jogo', 'data', 'hora', 'timeA', 'timeB', 'ginasio', 'placarA', 'placarB', 'obs']);
    const antes = Math.max(0, sh.getLastRow() - 1);
    if (t.linhas.length < Math.max(50, antes * 0.8)) throw new Error('leitura veio com ' + t.linhas.length + ' jogos (antes ' + antes + '); mantive o backup anterior');
    if (antes) sh.getRange(2, 1, antes, 11).clearContent();
    sh.getRange(2, 1, t.linhas.length, 11).setNumberFormat('@').setValues(t.linhas);
    det.push('Tabela: ' + t.linhas.length + ' jogos' + (t.semSigla.length ? ' — nomes de time sem sigla: ' + t.semSigla.join(', ') : ''));
  } catch (err) { ok = false; det.push('Tabela: ERRO — ' + err.message); }
  // 3) tabela do feminino (3ª Taça Magaly Costa): troca só se veio completa
  try {
    const t = fedLerTabela(FED_TABELA_FEM_ID, true); const sh = fedAba('FBERJ_TabelaFem', ['categoria', 'fase', 'jogo', 'data', 'hora', 'timeA', 'timeB', 'ginasio', 'placarA', 'placarB', 'obs']);
    const antes = Math.max(0, sh.getLastRow() - 1);
    if (t.linhas.length < Math.max(5, antes * 0.8)) throw new Error('leitura veio com ' + t.linhas.length + ' jogos (antes ' + antes + '); mantive o backup anterior');
    if (antes) sh.getRange(2, 1, antes, 11).clearContent();
    sh.getRange(2, 1, t.linhas.length, 11).setNumberFormat('@').setValues(t.linhas);
    det.push('Feminino: ' + t.linhas.length + ' jogos');
  } catch (err) { ok = false; det.push('Feminino: ERRO — ' + err.message); }
  // 4) classificação por categoria: troca só se veio completa
  try {
    const c = fedLerClassificacao(); const sh = fedAba('FBERJ_Classificacao', CLA_CAB);
    const antes = Math.max(0, sh.getLastRow() - 1);
    if (c.length < Math.max(20, antes * 0.8)) throw new Error('leitura veio com ' + c.length + ' linhas (antes ' + antes + '); mantive o backup anterior');
    if (antes) sh.getRange(2, 1, antes, CLA_CAB.length).clearContent();
    sh.getRange(2, 1, c.length, CLA_CAB.length).setNumberFormat('@').setValues(c);
    det.push('Classificação: ' + c.length + ' linhas');
  } catch (err) { ok = false; det.push('Classificação: ERRO — ' + err.message); }
  // 5) cestinhas 2025 (temporada encerrada): troca só se veio completa
  try {
    const l = fedLerCestinhas2025(); const sh = fedAba('FBERJ_Cestinhas2025', CES25_CAB);
    const antes = Math.max(0, sh.getLastRow() - 1);
    if (l.length < Math.max(500, antes * 0.8)) throw new Error('leitura veio com ' + l.length + ' atletas (antes ' + antes + '); mantive o backup anterior');
    if (antes) sh.getRange(2, 1, antes, CES25_CAB.length).clearContent();
    sh.getRange(2, 1, l.length, CES25_CAB.length).setNumberFormat('@').setValues(l.map(r => r.map(String)));
    det.push('Cestinhas 2025: ' + l.length);
  } catch (err) { ok = false; det.push('Cestinhas 2025: ERRO — ' + err.message); }
  log.appendRow([agora, ok ? 'OK' : 'COM ERRO', det.join(' | ')]);
  fedLimparCache(); ['ces25_n', 'ces_n', 'sum_n', 'fem', 'cla_n'].forEach(k => CacheService.getScriptCache().remove(k));
  return { ok: ok, detalhes: det };
}

function fedLimparCache() { const c = CacheService.getScriptCache(); const n = Number(c.get('fed_n') || 0); const ks = ['fed_n']; for (let i = 0; i < n; i++) ks.push('fed_' + i); c.removeAll(ks); }

function dadosFed() {
  const c = CacheService.getScriptCache(); const n = Number(c.get('fed_n') || 0);
  if (n) { const p = c.getAll(Array.from({ length: n }, (_, i) => 'fed_' + i)); const s = Array.from({ length: n }, (_, i) => p['fed_' + i]).join(''); if (s.length && Object.keys(p).length === n) return JSON.parse(s); }
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  const sa = ss.getSheetByName('FBERJ_Atletas'), st = ss.getSheetByName('FBERJ_Tabela'), se = ss.getSheetByName('FBERJ_Equipes'), sl = ss.getSheetByName('FBERJ_Backup');
  if (!sa || !st) return { ok: false, erro: 'Backup ainda não feito.' };
  const elencos = {};
  sa.getDataRange().getDisplayValues().slice(1).forEach(r => { if (!r[0]) return; ((elencos[r[0]] = elencos[r[0]] || {})[r[1]] = elencos[r[0]][r[1]] || []).push([String(r[2]), r[3]]); });
  Object.keys(elencos).forEach(cat => Object.keys(elencos[cat]).forEach(s => elencos[cat][s].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))));
  const equipes = {}; if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0]) equipes[r[0]] = r[1]; });
  const tabela = [], placar = [];
  st.getDataRange().getDisplayValues().slice(1).forEach(r => { if (!r[0] || !r[5] || !r[6]) return; tabela.push([r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], (r[8] || r[9]) ? 1 : 0, r[10]]); placar.push([r[8], r[9]]); });
  let quando = ''; if (sl && sl.getLastRow() > 1) { const u = sl.getRange(sl.getLastRow(), 1, 1, 2).getValues()[0]; quando = Utilities.formatDate(new Date(u[0]), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') + ' (' + u[1] + ')'; }
  const res = { ok: true, atualizado: quando, elencos: elencos, equipes: equipes, tabela: tabela, placar: placar };
  try { const s = JSON.stringify(res); const parts = []; for (let i = 0; i < s.length; i += 90000) parts.push(s.slice(i, i + 90000)); const o = { fed_n: String(parts.length) }; parts.forEach((x, i) => o['fed_' + i] = x); c.putAll(o, 21600); } catch (e) {}
  return res;
}

/* ---------- Atleta de categoria inferior jogando na superior ----------
 * Aba AtletasExtras: categoria | sigla | matricula | nome | deCategoria | incluidoEm | incluidoPor
 * Mesma matrícula da FBERJ; entra no elenco da categoria superior (dadosFed) marcado com a categoria de origem.
 */
const ORD_CAT = ['Sub-12', 'Sub-13', 'Sub-14', 'Sub-15', 'Sub-16', 'Sub-17', 'Sub-19', 'Sub-22', 'Adulto'];
function abaExtras() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName('AtletasExtras');
  if (!sh) { sh = ss.insertSheet('AtletasExtras'); sh.getRange(1, 1, 1, 7).setValues([['categoria', 'sigla', 'matricula', 'nome', 'deCategoria', 'incluidoEm', 'incluidoPor']]); sh.setFrozenRows(1); sh.getRange('C:C').setNumberFormat('@'); }
  return sh;
}
function lerExtras() {
  const sh = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('AtletasExtras'); if (!sh) return [];
  return sh.getDataRange().getDisplayValues().slice(1).map((r, i) => ({ linha: i + 2, categoria: r[0], sigla: r[1], matricula: String(r[2]).trim(), nome: r[3], deCategoria: r[4] })).filter(x => x.categoria && x.sigla && x.matricula);
}
function comExtras(res) {
  if (!res || !res.ok) return res;
  try { lerExtras().forEach(x => { const c = res.elencos[x.categoria] = res.elencos[x.categoria] || {}; const l = c[x.sigla] = c[x.sigla] || [];
    const a = l.find(y => String(y[0]) === x.matricula); if (a) { if (!a[2] && x.deCategoria !== 'NOVO') a[2] = x.deCategoria; } /* jogador novo que já entrou na lista da FBERJ: vira oficial, sem etiqueta 'novo' nem Excluir (Magno, 23/11/2026) */ else l.push([x.matricula, x.nome, x.deCategoria]); l.sort((p, q) => String(p[1]).localeCompare(String(q[1]), 'pt-BR')); }); } catch (e) {}
  return res;
}
function incluirExtra(token, p) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const cat = String(p.categoria || ''), de = String(p.deCategoria || ''), sig = String(p.sigla || '').trim(), mat = String(p.matricula || '').trim(), nome = String(p.nome || '').replace(/\s+/g, ' ').trim();
  // de = 'NOVO': jogador novo, que ainda não está na lista da FBERJ (Magno, 23/11/2026)
  if (ORD_CAT.indexOf(cat) < 0 || (de !== 'NOVO' && ORD_CAT.indexOf(de) < 0)) return { ok: false, erro: 'Categoria inválida.' };
  if (de !== 'NOVO' && ORD_CAT.indexOf(de) >= ORD_CAT.indexOf(cat)) return { ok: false, erro: 'Só pode subir atleta de categoria inferior.' };
  if (!/^[A-Za-z0-9]{2,12}$/.test(sig) || !/^[0-9A-Za-z]{2,20}$/.test(mat) || nome.length < 3) return { ok: false, erro: 'Dados do atleta inválidos.' };
  if (lerExtras().some(x => x.categoria === cat && x.sigla === sig && x.matricula === mat)) return { ok: true, jaTinha: true };
  const sh = abaExtras(); sh.appendRow([cat, sig, mat, nome, de, new Date(), u.usuario]); sh.getRange(sh.getLastRow(), 3).setNumberFormat('@').setValue(mat);
  return { ok: true };
}
function excluirExtra(token, p) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const x = lerExtras().find(y => y.categoria === String(p.categoria) && y.sigla === String(p.sigla) && y.matricula === String(p.matricula));
  if (!x) return { ok: false, erro: 'Atleta não encontrado na lista de inclusões.' };
  abaExtras().deleteRow(x.linha); return { ok: true };
}

function statusBackup(token) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const sl = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('FBERJ_Backup'); if (!sl || sl.getLastRow() < 2) return { ok: true, ultimo: null };
  const v = sl.getRange(Math.max(2, sl.getLastRow() - 4), 1, Math.min(5, sl.getLastRow() - 1), 3).getValues().reverse();
  return { ok: true, ultimos: v.map(r => ({ quando: Utilities.formatDate(new Date(r[0]), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'), resultado: r[1], detalhes: r[2] })) };
}
function rodarBackupSite(token) { const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' }; return backupFBERJ(); }

/* Rodar UMA vez no editor: cria o gatilho diário das 20h e já faz o primeiro backup. */
function instalarBackupDiario() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'backupFBERJ').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('backupFBERJ').timeBased().everyDays(1).atHour(20).inTimezone('America/Sao_Paulo').create();
  return backupFBERJ();
}


/* ---------- FBERJ — Mesa e Arbitragem (lista única) ----------
 * Aba FBERJ_Arbitragem: nome | funcao | nivel | origem (FBERJ/Klaus TV) | incluidoEm | incluidoPor
 * Qualquer nome pode ser excluído pelo Banco de dados (os da lista oficial pedem confirmação dupla na tela).
 */
const ARB_INICIAL = [["Mauricio Serour", "Árbitro(a)", "Especial"], ["Gabriel de Melo Alves", "Árbitro(a)", "Nacional"], ["Lucas Costa Maia da Silva", "Árbitro(a)", "Nacional"], ["Sandra Victória da Costa", "Árbitro(a)", "Nacional"], ["Tarik Silva Costa", "Árbitro(a)", "Nacional"], ["Juliane de Freitas Campos", "Árbitro(a)", "2ª"], ["Marco Aurelio Custodio Vieira", "Árbitro(a)", "2ª"], ["Rebeca Marciano Pockel Monteiro", "Árbitro(a)", "2ª"], ["Silvia Ferreira de Oliveira", "Árbitro(a)", "2ª"], ["Washington Luís Ferreira Franklin", "Árbitro(a)", "2ª"], ["Allan Madureira Ayres", "Árbitro(a)", "3ª"], ["Artur Louzada Guimarães", "Árbitro(a)", "3ª"], ["Flávia dos Santos Matias", "Árbitro(a)", "3ª"], ["Flávio Peixoto Luna", "Árbitro(a)", "3ª"], ["Felipe Miranda Rodrigues", "Árbitro(a)", "3ª"], ["Gabriela Aypana Delfino Braga", "Árbitro(a)", "3ª"], ["Gabriel Carvalho de Freitas", "Árbitro(a)", "3ª"], ["Gustavo Xisto Furtado", "Árbitro(a)", "3ª"], ["João Paulo Bernaldo de Paula", "Árbitro(a)", "3ª"], ["José Carlos Bastos de Azevedo", "Árbitro(a)", "3ª"], ["Luís Felipe Lage da Rocha", "Árbitro(a)", "3ª"], ["Luiz Felipe Cruz Soares", "Árbitro(a)", "3ª"], ["Maykel Bruno Gomes Fernandes", "Árbitro(a)", "3ª"], ["Michael dos Santos Braga", "Árbitro(a)", "3ª"], ["Rafael Stofel de Paulo", "Árbitro(a)", "3ª"], ["Saul Emmanuel de Mattos Quintans", "Árbitro(a)", "3ª"], ["Alvaro Francisco Gomes de Souza", "Árbitro(a)", "Estagiário(a)"], ["Hugo Ricardo Martins Ramalho", "Árbitro(a)", "Estagiário(a)"], ["Raphael de Miranda Machado", "Árbitro(a)", "Estagiário(a)"], ["Aline Miranda Vianna", "Oficial de mesa", "Especial e FIBA"], ["Elisângela Santana Cardoso", "Oficial de mesa", "Especial e FIBA"], ["Isabela Gomes Valentim", "Oficial de mesa", "Especial e FIBA"], ["Maria Claudia de Mattos Molina", "Oficial de mesa", "Especial e FIBA"], ["Marcelo Santana Cardoso", "Oficial de mesa", "Especial e FIBA"], ["Maria Thereza Rezende", "Oficial de mesa", "Especial e FIBA"], ["Rosângela Esteves Menezes", "Oficial de mesa", "Especial e FIBA"], ["Adriana Schimkus de Lima", "Oficial de mesa", "2ª"], ["Alessandra Rosa Lopes Zachi", "Oficial de mesa", "2ª"], ["Bárbara Silva de Oliveira", "Oficial de mesa", "2ª"], ["Denize de Lima Lourenço", "Oficial de mesa", "2ª"], ["Stéphanie Santana dos Santos Coelho", "Oficial de mesa", "2ª"], ["Alessandra de Oliveira Lages", "Oficial de mesa", "3ª"], ["Carolina Pontes Magalhães Cordeiro", "Oficial de mesa", "3ª"], ["Carolina Ribeiro Leite Chaves", "Oficial de mesa", "3ª"], ["Fernanda Rafaela Andrade Nunes", "Oficial de mesa", "3ª"], ["Helena La Marca de Azevedo", "Oficial de mesa", "3ª"], ["Igor Thales da Silva Souza", "Oficial de mesa", "3ª"], ["Jônatas Rodrigues Silva", "Oficial de mesa", "3ª"], ["Kátia Cristina de Lima Francisco", "Oficial de mesa", "3ª"], ["Luciano da Conceição Daniel", "Oficial de mesa", "3ª"], ["Mateus Pires Ribeiro", "Oficial de mesa", "3ª"], ["Milena Piva Rocha de Araujo", "Oficial de mesa", "3ª"], ["Raphael Queiroz Pereira Martins", "Oficial de mesa", "3ª"], ["Shirlei Regina de Oliveira", "Oficial de mesa", "3ª"], ["Yasmin Almeida Menzes de Souza", "Oficial de mesa", "3ª"], ["Elisangela Cristina Cardoso Mamede", "Oficial de mesa", "Estagiário(a)"], ["Lívia Cristina Alves Viana", "Oficial de mesa", "Estagiário(a)"], ["Mônica Meireles da Silva Molina Freitas", "Oficial de mesa", "Estagiário(a)"], ["Pablo Pereira Miranda da Silva", "Oficial de mesa", "Estagiário(a)"], ["Patrícia Filardi Monteiro", "Oficial de mesa", "Estagiário(a)"], ["Rafael de Lima Carvalho", "Oficial de mesa", "Estagiário(a)"], ["Vanessa de Oliveira Freitas", "Oficial de mesa", "Estagiário(a)"]];
function abaArbitragem() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName('FBERJ_Arbitragem');
  if (!sh) {
    sh = ss.insertSheet('FBERJ_Arbitragem'); sh.getRange(1, 1, 1, 6).setValues([['nome', 'funcao', 'nivel', 'origem', 'incluidoEm', 'incluidoPor']]); sh.setFrozenRows(1);
    const agora = new Date(); sh.getRange(2, 1, ARB_INICIAL.length, 6).setValues(ARB_INICIAL.map(r => [r[0], r[1], r[2], 'FBERJ', agora, 'PDF FBERJ']));
  }
  return sh;
}
function arbNorm(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function lerArbitragem() {
  return abaArbitragem().getDataRange().getValues().slice(1).filter(r => String(r[0]).trim())
    .map((r, i) => ({ linha: i + 2, nome: String(r[0]).trim(), funcao: String(r[1] || ''), origem: String(r[3] || '') }));
}
function listarArbitragem(token) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const l = lerArbitragem().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return { ok: true, lista: l.map(x => ({ nome: x.nome, funcao: x.funcao, origem: x.origem })) };
}
function incluirArbitragem(token, nomes) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const tem = {}; lerArbitragem().forEach(x => tem[arbNorm(x.nome)] = 1);
  const novos = []; (Array.isArray(nomes) ? nomes : [nomes]).forEach(x => {
    let n = (x && typeof x === 'object') ? x.nome : x; let f = (x && typeof x === 'object') ? arbFuncao(x.funcao) : '';
    n = String(n || '').replace(/\s+/g, ' ').trim(); if (n.length < 3 || n.length > 80) return;
    const k = arbNorm(n); if (tem[k]) return; tem[k] = 1; novos.push([n, f, '', 'Klaus TV', new Date(), u.usuario]);
  });
  if (novos.length) { const sh = abaArbitragem(); sh.getRange(sh.getLastRow() + 1, 1, novos.length, 6).setValues(novos); }
  return { ok: true, incluidos: novos.map(r => r[0]) };
}
function excluirArbitragem(token, nome) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const x = lerArbitragem().find(r => arbNorm(r.nome) === arbNorm(nome));
  if (!x) return { ok: false, erro: 'Nome não encontrado.' };
  abaArbitragem().deleteRow(x.linha); return { ok: true };
}

function arbFuncao(f) { f = arbNorm(f); return f.indexOf('arbitro') === 0 ? 'Árbitro(a)' : (f.indexOf('oficial') === 0 ? 'Oficial de mesa' : ''); }
function funcaoArbitragem(token, nome, funcao) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  const x = lerArbitragem().find(r => arbNorm(r.nome) === arbNorm(nome)); if (!x) return { ok: false, erro: 'Nome não encontrado.' };
  if (x.origem === 'FBERJ') return { ok: false, erro: 'Função da lista oficial da FBERJ não se altera.' };
  abaArbitragem().getRange(x.linha, 2).setValue(arbFuncao(funcao)); return { ok: true };
}


/* ================= SÚMULAS DA FBERJ (backup no nosso Drive) =================
 * Copia os PDFs da pasta CEMB 2026 da FBERJ para a pasta "Klaus TV - Súmulas FBERJ 2026" (link público só para ver).
 * Só copia o que é novo; nunca apaga. Se passar do tempo, agenda a continuação sozinho.
 * Aba FBERJ_Sumulas: origemId | categoria | fase | arquivo | copiaId | bytes | criadoNaFBERJ | copiadoEm
 */
const SUM_RAIZ = 'Klaus TV - Súmulas FBERJ 2026';
function sumPasta(nome, pai) {
  const it = pai ? pai.getFoldersByName(nome) : DriveApp.getFoldersByName(nome);
  if (it.hasNext()) return it.next();
  const f = pai ? pai.createFolder(nome) : DriveApp.createFolder(nome);
  if (!pai) { try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {} }
  return f;
}
function sumListar(paiId) {
  const out = []; let tok = null;
  do {
    const r = Drive.Files.list({ q: "'" + paiId + "' in parents and trashed = false", fields: 'nextPageToken, files(id, name, mimeType, size, createdTime)', pageSize: 1000, pageToken: tok, supportsAllDrives: true, includeItemsFromAllDrives: true });
    (r.files || []).forEach(f => out.push(f)); tok = r.nextPageToken;
  } while (tok);
  return out;
}
function backupSumulas() {
  const ini = Date.now(); const sh = fedAba('FBERJ_Sumulas', ['origemId', 'categoria', 'fase', 'arquivo', 'copiaId', 'bytes', 'criadoNaFBERJ', 'copiadoEm']);
  const sv = sh.getDataRange().getValues(); const feitos = {};   // origemId -> linha (a mais nova, se tiver mais de uma)
  sv.forEach((r, i) => { if (i && r[0] && r[4]) feitos[r[0]] = i + 1; });
  const mudou = [];   // já copiado, mas a FBERJ mudou o nome, a pasta ou o conteúdo (Magno, 14/12/2026)
  const raiz = sumPasta(SUM_RAIZ); const pend = [];
  // percorre categoria > fase > arquivos (e arquivos soltos em qualquer nível)
  const andar = (id, caminho) => sumListar(id).forEach(f => {
    if (f.mimeType === 'application/vnd.google-apps.folder') { if (caminho.length < 3) andar(f.id, caminho.concat([f.name])); }
    else if (!feitos[f.id]) pend.push({ f: f, caminho: caminho });
    else { const r = sv[feitos[f.id] - 1]; const cat = caminho[0] || '', fase = caminho.slice(1).join(' / ');
      if (Number(f.size || 0) && Number(r[5] || 0) && Number(f.size) !== Number(r[5])) pend.push({ f: f, caminho: caminho, troca: 1 });   // conteúdo novo: copia de novo (a cópia antiga fica guardada)
      else if (String(r[3]) !== f.name || String(r[1]) !== cat || String(r[2]) !== fase) mudou.push({ l: feitos[f.id], f: f, cat: cat, fase: fase, copia: r[4] }); }
  });
  andar(FED_SUMULAS_ID, []);
  let ren = 0;
  mudou.forEach(m => { try { sh.getRange(m.l, 2, 1, 3).setValues([[m.cat, m.fase, m.f.name]]); if (m.copia) Drive.Files.update({ name: m.f.name }, m.copia, null, { supportsAllDrives: true }); ren++; } catch (e) {} });
  let n = 0; const novas = []; const pastas = {};
  for (const p of pend) {
    if (Date.now() - ini > 270000) break;
    const chave = p.caminho.join('/');
    let dest = pastas[chave]; if (!dest) { dest = raiz; p.caminho.forEach(nm => dest = sumPasta(nm, dest)); pastas[chave] = dest; }
    try {
      const c = Drive.Files.copy({ name: p.f.name, parents: [dest.getId()] }, p.f.id, { supportsAllDrives: true });
      novas.push([p.f.id, p.caminho[0] || '', p.caminho.slice(1).join(' / '), p.f.name, c.id, Number(p.f.size || 0), p.f.createdTime || '', new Date()]); n++;
    } catch (e) { novas.push([p.f.id, p.caminho[0] || '', p.caminho.slice(1).join(' / '), p.f.name, '', 0, p.f.createdTime || '', 'ERRO: ' + e.message]); }
    if (novas.length >= 25) { sh.getRange(sh.getLastRow() + 1, 1, novas.length, 8).setValues(novas); novas.length = 0; }
  }
  if (novas.length) sh.getRange(sh.getLastRow() + 1, 1, novas.length, 8).setValues(novas);
  const faltam = pend.length - n;
  // continua sozinho em 2 minutos se ainda faltar
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'backupSumulasContinuar').forEach(t => ScriptApp.deleteTrigger(t));
  if (faltam > 0) ScriptApp.newTrigger('backupSumulasContinuar').timeBased().after(120000).create();
  if (n || faltam || ren) fedAba('FBERJ_Backup', ['quando', 'resultado', 'detalhes']).appendRow([new Date(), faltam ? 'EM ANDAMENTO' : 'OK', 'Súmulas: ' + n + ' copiadas agora' + (ren ? ', ' + ren + ' com nome/pasta corrigidos pela FBERJ' : '') + (faltam ? ', faltam ' + faltam : '')]);
  CacheService.getScriptCache().removeAll(['sum_n', 'cal_n']);
  return { ok: true, copiadas: n, faltam: faltam, pasta: raiz.getUrl() };
}
function backupSumulasContinuar() { return backupSumulas(); }

/* Rodar UMA vez no editor: gatilhos diários (20h tabela/cestinhas/feminino, 21h súmulas) e primeira cópia. */
function instalarBackupSumulas() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'backupSumulas').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('backupSumulas').timeBased().everyDays(1).atHour(21).inTimezone('America/Sao_Paulo').create();
  const r1 = backupFBERJ();
  const r2 = backupSumulas();
  Logger.log(JSON.stringify(r1)); Logger.log(JSON.stringify(r2));
  return r2;
}

/* ---------- dados públicos para as páginas Cestinhas e Súmulas (com cache) ---------- */
function cachePut(pref, obj, seg) { try { const s = JSON.stringify(obj); const parts = []; for (let i = 0; i < s.length; i += 90000) parts.push(s.slice(i, i + 90000)); const o = {}; o[pref + '_n'] = String(parts.length); parts.forEach((x, i) => o[pref + '_' + i] = x); CacheService.getScriptCache().putAll(o, seg); } catch (e) {} }
function cacheGet(pref) { const c = CacheService.getScriptCache(); const n = Number(c.get(pref + '_n') || 0); if (!n) return null; const p = c.getAll(Array.from({ length: n }, (_, i) => pref + '_' + i)); if (Object.keys(p).length !== n) return null; try { return JSON.parse(Array.from({ length: n }, (_, i) => p[pref + '_' + i]).join('')); } catch (e) { return null; } }
function fedQuando() { const sl = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('FBERJ_Backup'); if (!sl || sl.getLastRow() < 2) return ''; const v = sl.getRange(2, 1, sl.getLastRow() - 1, 2).getValues().filter(r => r[1] === 'OK' || r[1] === 'COM ERRO'); const u = v[v.length - 1]; return u ? Utilities.formatDate(new Date(u[0]), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') : ''; }

// data (dd/mm/aaaa) da última alteração de um arquivo da FBERJ no Drive
function fedDataArquivo(id) { try { return Utilities.formatDate(DriveApp.getFileById(id).getLastUpdated(), 'America/Sao_Paulo', 'dd/MM/yyyy'); } catch (e) { return ''; } }
function dadosCestinhas() {
  const hit = cacheGet('ces'); if (hit) return hit;
  const ss = SpreadsheetApp.openById(PLANILHA_ID); const sr = ss.getSheetByName('FBERJ_Cestinhas');
  if (!sr || sr.getLastRow() < 2) return { ok: false, erro: 'Os cestinhas ainda não foram copiados da FBERJ.' };
  const se = ss.getSheetByName('FBERJ_Equipes'); const equipes = {}; if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0]) equipes[r[0]] = r[1]; });
  const lista = sr.getDataRange().getValues().slice(1).filter(r => r[0]).map(r => [r[0], r[1], String(r[2]), r[3], Number(r[4] || 0), Number(r[5] || 0), Number(r[6] || 0)]);
  const res = { ok: true, atualizado: fedQuando(), fberj: fedDataArquivo(FED_CESTINHAS_ID), equipes: equipes, apelidos: mapaApelidos(), fotos: mapaFotos(), lista: lista };
  cachePut('ces', res, 3600); return res;
}

/* ================= CESTINHAS 2025 (Cestinhas_CEMB_2025.xlsx, temporada encerrada) =================
 * Lê a última aba de cada categoria (acumulada) e guarda em FBERJ_Cestinhas2025.
 * A planilha de 2025 não tem a sigla do time: a sigla vem pela maioria das matrículas do elenco 2026.
 * reg2026 = matrícula de 2026 do mesmo atleta (a mesma, ou pelo nome completo) para usar foto e apelido. */
const FED_CEST2025_ID = '17LnrFESE95ECeSMqd73CnJXcg0KP9kWM';
const FED_FINAL25 = { 'MINIP': 'Sub-12', 'SUB13P': 'Sub-13', 'SUB14F': 'Sub-14', 'SUB15P': 'Sub-15', 'SUB16P': 'Sub-16', 'SUB17P': 'Sub-17', 'SUB19SF': 'Sub-19', 'SUB22P': 'Sub-22', 'ADULTO': 'Adulto' };
const CES25_CAB = ['categoria', 'sigla', 'matricula', 'nome', 'total', 'tres', 'jogos', 'reg2026', 'equipe'];
function fedNomeChave(x) { return fedNorm(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim(); }
function fedLerCestinhas2025() {
  // elenco 2026 (backup + atletas extras) para sigla e foto
  const ss = SpreadsheetApp.openById(PLANILHA_ID); const regSig = {}; const porNome = {};
  ['FBERJ_Atletas', 'AtletasExtras'].forEach(n => { const sh = ss.getSheetByName(n); if (!sh) return;
    sh.getDataRange().getDisplayValues().slice(1).forEach(r => { const reg = String(r[2]).replace(/^'/, ''); if (!reg) return;
      (regSig[reg] = regSig[reg] || {})[r[1]] = 1; const k = fedNomeChave(r[3]); if (k) (porNome[k] = porNome[k] || {})[reg] = 1; }); });
  const tmp = fedConverterXlsx(FED_CEST2025_ID); const brutos = [];
  try {
    SpreadsheetApp.openById(tmp).getSheets().forEach(ws => {
      const cat = FED_FINAL25[ws.getName().toUpperCase().trim()]; if (!cat) return;
      const rows = ws.getDataRange().getValues();
      for (let i = 0; i < rows.length; i++) {
        if (fedNorm(rows[i][0]) !== 'Reg') continue;
        let time = ''; for (let k = i - 1; k >= Math.max(0, i - 4); k--) { const t = fedNorm(rows[k][0]); if (t) { time = t; break; } }
        const H = rows[i].map(h => typeof h === 'string' ? fedNorm(h).toLowerCase() : '');
        const js = []; H.forEach((h, c) => { if (h.indexOf('nº de jogos') === 0) js.push(c); }); if (!js.length) continue; const j = js[js.length - 1];
        let tc = -1, c3 = -1; for (let c = 0; c < j; c++) { if (H[c] === 'total') tc = c; if (H[c].indexOf('cestas') === 0) c3 = c; }
        const n = x => typeof x === 'number' ? Math.round(x) : 0;
        for (let k = i + 1; k < rows.length; k++) {
          const r = rows[k]; const r0 = fedNorm(r[0]); if (!r0 || r0.toUpperCase() === 'TOTAL' || r[1] === '' || r[1] == null) break;
          const reg = r0.replace(/[.,]0+$/, '').split(' ')[0]; if (!/^\d+$/.test(reg)) continue;
          brutos.push([cat, time, reg, fedNorm(r[1]), tc >= 0 ? n(r[tc]) : 0, c3 >= 0 ? n(r[c3]) : 0, n(r[j])]);
        }
      }
    });
  } finally { try { DriveApp.getFileById(tmp).setTrashed(true); } catch (e) {} }
  // sigla de cada time pela maioria das matrículas
  const votos = {}; brutos.forEach(b => Object.keys(regSig[b[2]] || {}).forEach(s => { const v = votos[b[1]] = votos[b[1]] || {}; v[s] = (v[s] || 0) + 1; }));
  const sigla = t => { const v = votos[t]; if (!v) return t; return Object.keys(v).sort((a, b) => v[b] - v[a])[0]; };
  return brutos.map(b => { let r26 = '';
    if (regSig[b[2]]) r26 = b[2]; else { const c = Object.keys(porNome[fedNomeChave(b[3])] || {}); if (c.length === 1) r26 = c[0]; }
    return [b[0], sigla(b[1]), b[2], b[3], b[4], b[5], b[6], r26, b[1]]; });
}
function dadosCestinhas2025() {
  const hit = cacheGet('ces25'); if (hit) return hit;
  const ss = SpreadsheetApp.openById(PLANILHA_ID); const sh = ss.getSheetByName('FBERJ_Cestinhas2025');
  if (!sh || sh.getLastRow() < 2) return { ok: false, erro: 'Os cestinhas de 2025 ainda não foram copiados da FBERJ.' };
  const equipes = {}; const lista = sh.getDataRange().getDisplayValues().slice(1).filter(r => r[0]).map(r => { if (r[8]) equipes[r[1]] = r[8];
    return [r[0], r[1], r[2], r[3], Number(r[4] || 0), Number(r[5] || 0), Number(r[6] || 0), r[7]]; });
  const res = { ok: true, atualizado: fedQuando(), fberj: fedDataArquivo(FED_CEST2025_ID), equipes: equipes, apelidos: mapaApelidos(), fotos: mapaFotos(), lista: lista };
  cachePut('ces25', res, 3600); return res;
}

function dadosSumulas() {
  const hit = cacheGet('sum'); if (hit) return hit;
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  const ssu = ss.getSheetByName('FBERJ_Sumulas'), st = ss.getSheetByName('FBERJ_Tabela'), sj = ss.getSheetByName('FBERJ_PontosJogo'), sa = ss.getSheetByName('FBERJ_Atletas');
  if (!ssu || ssu.getLastRow() < 2) return { ok: false, erro: 'As súmulas ainda estão sendo copiadas da FBERJ.' };
  // tabela por categoria + número do jogo
  const tab = {}; if (st) st.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0] && r[2]) tab[r[0] + '|' + r[2]] = r; });
  // nomes dos atletas
  const nomes = {}; if (sa) sa.getDataRange().getDisplayValues().slice(1).forEach(r => { nomes[r[0] + '|' + r[1] + '|' + r[2]] = r[3]; });
  // pontos por jogo: cat|fase|sigla|adv -> {ocorrencia: [[reg, pts]]}
  const pj = {}; if (sj) sj.getDataRange().getValues().slice(1).forEach(r => { if (!r[0]) return; const k = r[0] + '|' + r[1] + '|' + r[3] + '|' + r[4]; ((pj[k] = pj[k] || {})[r[2]] = pj[k][r[2]] || []).push([String(r[5]), Number(r[6] || 0)]); });
  const cest = (cat, fase, sig, adv) => { const m = pj[cat + '|' + fase + '|' + sig + '|' + adv]; if (!m || Object.keys(m).length !== 1) return null; const l = m[Object.keys(m)[0]].slice().sort((a, b) => b[1] - a[1]); if (!l.length || !l[0][1]) return null; const top = l.filter(x => x[1] === l[0][1]).map(x => nomes[cat + '|' + sig + '|' + x[0]] || x[0]); return [top.join(' / '), l[0][1]]; };
  // estatísticas do Klaus (MVP e números do time), ligadas pelo nº do jogo
  const kt = {}; lerJogos().forEach(j => { const m = jsonOu(j.meta, {}); if (m.avulso || m.treino) return; const num = String(j.jogoFed || '').split(' ')[0]; if (!num || j.status !== 'FINAL') return;
    const st2 = jsonOu(j.stats, {}); const atl = {}; ['A', 'B'].forEach(l => ((m['time' + l] || {}).atletas || []).forEach(a => atl[a.reg] = [a.nome, (m['time' + l] || {}).sigla]));
    let mvp = null; const time = {}; ['A', 'B'].forEach(l => { const sg = (m['time' + l] || {}).sigla; const t = { reb: 0, ast: 0, stl: 0, blk: 0, eff: 0 }; Object.keys(st2[l] || {}).forEach(reg => { const s = st2[l][reg]; ['reb', 'ast', 'stl', 'blk', 'eff'].forEach(k => t[k] += Number(s[k] || 0)); if (!mvp || Number(s.eff || 0) > mvp[1]) mvp = [(atl[reg] || [reg])[0], Number(s.eff || 0), sg]; }); time[sg] = t; });
    kt[j.categoria + '|' + num] = { id: j.id, mvp: mvp, time: time }; });
  const lista = ssu.getDataRange().getValues().slice(1).filter(r => r[4]).map(r => {
    const catP = String(r[1]).toUpperCase().replace(/\s+/g, ''); const cat = catP === 'ADULTO' ? 'Adulto' : (catP.match(/^SUB(\d+)/) ? 'Sub-' + catP.match(/^SUB(\d+)/)[1] : r[1]);
    const nm = String(r[3]); const num = (nm.match(/^\s*(?:jg|jogo)\.?\s*(?:n[º°o]?\.?\s*)?(\d+)/i) || [])[1] || '';
    const t = tab[cat + '|' + num]; const o = { cat: cat, pasta: String(r[2]), arquivo: nm.replace(/\.pdf$/i, '').trim(), id: r[4], num: num };
    if (t) { o.fase = t[1]; o.data = t[3]; o.hora = t[4]; o.a = t[5]; o.b = t[6]; o.pa = t[8]; o.pb = t[9]; o.gin = t[7];
      o.ca = cest(cat, t[1], t[5], t[6]); o.cb = cest(cat, t[1], t[6], t[5]); }
    const k = kt[cat + '|' + num]; if (k) o.kt = k;
    return o; }).filter((o, i, arr) => { if (!o.num) return true; for (let k = arr.length - 1; k >= 0; k--) if (arr[k].cat === o.cat && arr[k].num === o.num) return k === i; return true; }); // mesmo jogo com duas súmulas: mostra a mais nova (Magno, 14/12/2026)
  const se = ss.getSheetByName('FBERJ_Equipes'); const equipes = {}; if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0]) equipes[r[0]] = r[1]; });
  // feminino (só tabela, ainda sem súmulas)
  const sf = ss.getSheetByName('FBERJ_TabelaFem'); const fem = sf ? sf.getDataRange().getDisplayValues().slice(1).filter(r => r[0] && r[5] && r[6]) : [];
  const res = { ok: true, atualizado: fedQuando(), equipes: equipes, lista: lista, feminino: fem };
  cachePut('sum', res, 1800); return res;
}

/* ================= CALENDÁRIO (tabela de jogos de todas as categorias, da NOSSA planilha) ================= */
function dadosCalendario() {
  const hit = cacheGet('cal'); if (hit) return hit;
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  const ler = n => { const sh = ss.getSheetByName(n); return sh && sh.getLastRow() > 1 ? sh.getDataRange().getDisplayValues().slice(1).filter(r => r[0] && r[5] && r[6]).map(r => r.slice(0, 11)) : []; };
  const masc = ler('FBERJ_Tabela'), fem = ler('FBERJ_TabelaFem');
  if (!masc.length && !fem.length) return { ok: false, erro: 'A tabela de jogos ainda está sendo copiada da FBERJ.' };
  // súmulas: categoria|nº do jogo -> id do PDF no Drive
  const sum = {}; const ssu = ss.getSheetByName('FBERJ_Sumulas');
  if (ssu && ssu.getLastRow() > 1) ssu.getDataRange().getValues().slice(1).filter(r => r[4]).forEach(r => {
    const catP = String(r[1]).toUpperCase().replace(/\s+/g, ''); const cat = catP === 'ADULTO' ? 'Adulto' : (catP.match(/^SUB(\d+)/) ? 'Sub-' + catP.match(/^SUB(\d+)/)[1] : r[1]);
    const num = (String(r[3]).match(/^\s*(?:jg|jogo)\.?\s*(?:n[º°o]?\.?\s*)?(\d+)/i) || [])[1]; if (num && !sum[cat + '|' + num]) sum[cat + '|' + num] = String(r[4]); });
  // jogos do Klaus (estatística): categoria|nº -> [id, status]
  const kt = {}; lerJogos().forEach(j => { if (jsonOu(j.meta, {}).avulso || jsonOu(j.meta, {}).treino) return; const num = String(j.jogoFed || '').split(' ')[0]; if (num) kt[j.categoria + '|' + num] = [j.id, j.status]; });
  const se = ss.getSheetByName('FBERJ_Equipes'); const equipes = {}; if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0]) equipes[r[0]] = r[1]; });
  // data da última alteração da planilha da própria FBERJ (Drive)
  const dFed = fedDataArquivo;
  const res = { ok: true, atualizado: fedQuando(), fberj: dFed(FED_TABELA_ID), fberjFem: dFed(FED_TABELA_FEM_ID), equipes: equipes, masc: masc, fem: fem, sum: sum, kt: kt };
  cachePut('cal', res, 120); return res;
}


/* ================= CLASSIFICAÇÃO FBERJ (CEMB 2026.xlsx) ================= */
const CLA_CAB = ['categoria', 'tabela', 'bloco', 'rotulo', 'pos', 'equipe', 'sigla', 'PG', 'J', 'V', 'D', 'PP', 'PF', 'PC', 'SALDO', 'CAV', 'atualizado'];
const CLA_GEN = { CLUBE: 1, CLUB: 1, BASQUETE: 1, ESPORTES: 1, ESPORTE: 1, TENIS: 1, FUTEBOL: 1, REGATAS: 1, ATLETICO: 1, FOOTBALL: 1, ASSOCIACAO: 1, ESCOLINHA: 1, DE: 1, DA: 1, DO: 1, DOS: 1, DAS: 1, E: 1, A: 1, C: 1, S: 1, IC: 1, AC: 1 };
function claNorm(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); }
function claToks(x) { return claNorm(x).split(' ').filter(t => t && !CLA_GEN[t]); }
function claIndiceSiglas() {
  const idx = []; Object.keys(FED_MAP).forEach(k => idx.push([k, FED_MAP[k]]));
  try { const se = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('FBERJ_Equipes'); if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0] && r[1]) idx.push([r[1], r[0]]); }); } catch (e) {}
  return idx.map(x => ({ n: claNorm(x[0]), t: claToks(x[0]), s: x[1] }));
}
function claSigla(nome, idx) {
  const n = claNorm(nome); const ex = idx.find(x => x.n === n); if (ex) return ex.s;
  const t = claToks(nome); if (!t.length) return '';
  const pont = {}; idx.forEach(x => { const sc = t.filter(y => x.t.indexOf(y) >= 0).length; if (sc > 0) pont[x.s] = Math.max(pont[x.s] || 0, sc); });
  const ord = Object.keys(pont).sort((a, b) => pont[b] - pont[a]);
  if (!ord.length || (ord.length > 1 && pont[ord[0]] === pont[ord[1]])) return '';
  return ord[0];
}
function claCategoria(txt) { const m = claNorm(txt).match(/^SUB ?(\d{2})$/); if (m) return 'Sub-' + m[1]; return /^ADULTO$/.test(claNorm(txt)) ? 'Adulto' : ''; }
function fedLerClassificacao() {
  const tmp = fedConverterXlsx(FED_CLASSIF_ID); const out = []; const idx = claIndiceSiglas();
  try {
    SpreadsheetApp.openById(tmp).getSheets().forEach(ws => {
      let cat = claCategoria(ws.getName()); const rows = ws.getDataRange().getDisplayValues(); let tab = 0, bloco = 0;
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i].map(fedNorm);
        const catLinha = r.filter(x => x).length === 1 ? claCategoria(r.find(x => x)) : ''; if (catLinha) { if (catLinha !== cat) { cat = catLinha; tab = 0; } continue; }
        const c0 = r.indexOf('#'); if (c0 < 0 || claNorm(r[c0 + 1]) !== 'EQUIPE' || !cat) continue;
        const col = {}; r.forEach((h, c) => { const k = claNorm(h); if (['PG', 'J', 'V', 'D', 'PP', 'PF', 'PC', 'SALDO', 'CAV'].indexOf(k) >= 0 && col[k] === undefined) col[k] = c; });
        let rot = '', atu = '';
        const acharAtu = l => (l || []).map(fedNorm).find(x => /^Atualizado/i.test(x)) || '';
        atu = acharAtu(rows[i]) || acharAtu(rows[i - 1]) || acharAtu(rows[i - 2]);
        for (let k = i - 1; k >= Math.max(0, i - 2); k--) { if (rows[k].filter(x => fedNorm(x)).length > 2) break; const t = fedNorm(rows[k][c0]) || fedNorm(rows[k][0]); if (t && !/^\d+\s*[ºª°o]?$/.test(t) && !/^Atualizado/i.test(t) && !claCategoria(t) && !/^Legenda/i.test(t) && t !== '#') { rot = t; break; } }
        const linhas = [];
        let k = i + 1;
        for (; k < rows.length; k++) { const q = rows[k].map(fedNorm); const pm = q[c0].match(/^(\d+)\s*[ºª°o]?$/); if (!pm || !q[c0 + 1]) break; linhas.push([Number(pm[1]), q]); }
        if (!linhas.length) continue;
        if (!atu) for (let z = k; z < Math.min(rows.length, k + 3); z++) { atu = acharAtu(rows[z]); if (atu) break; }
        if (linhas[0][0] === 1 || !tab) tab++; bloco++;
        linhas.forEach(([pos, q]) => { const nome = q[c0 + 1]; const g = x => (col[x] === undefined ? '' : q[col[x]]);
          out.push([cat, String(tab), String(bloco), rot, String(pos), nome, claSigla(nome, idx), g('PG'), g('J'), g('V'), g('D'), g('PP'), g('PF'), g('PC'), g('SALDO'), g('CAV'), atu.replace(/^Atualizado\s*/i, '')]); });
        i = k - 1;
      }
    });
  } finally { try { DriveApp.getFileById(tmp).setTrashed(true); } catch (e) {} }
  return out;
}
function dadosClassificacao() {
  const hit = cacheGet('cla'); if (hit) return hit;
  const sh = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('FBERJ_Classificacao');
  if (!sh || sh.getLastRow() < 2) return { ok: false, erro: 'A classificação ainda não foi copiada da FBERJ.' };
  const res = { ok: true, atualizado: fedQuando(), cab: CLA_CAB, linhas: sh.getDataRange().getDisplayValues().slice(1).filter(r => r[0]) };
  cachePut('cla', res, 3600); return res;
}
/* Instalar/rodar só a classificação (para testar sem esperar as 20h) */
function testarClassificacao() { const c = fedLerClassificacao(); Logger.log(c.length + ' linhas'); Logger.log(JSON.stringify(c.slice(0, 12))); const sem = c.filter(r => !r[6]).map(r => r[5]); Logger.log('Sem sigla: ' + JSON.stringify([...new Set(sem)])); }

/* ================= HISTÓRICO KLAUS TV: medalhas dos atletas e troféus dos times ================= */
const KT_CRIT = [['pts', 'PTS'], ['twoMade', '2P'], ['threeMade', '3P'], ['ftMade', 'LL'], ['reb', 'REB'], ['ast', 'AST'], ['stl', 'ROU'], ['blk', 'TOC'], ['eff', 'EF']];
const KT_ITENS = ['PTS', 'AQ', '2P', '3P', 'LL', 'REB', 'AST', 'RB', 'T', 'ERR', 'FP', 'EF'];
function ktNum(s) { const o = {}; ['twoMade', 'twoMiss', 'threeMade', 'threeMiss', 'ftMade', 'ftMiss', 'reb', 'ast', 'stl', 'blk', 'to', 'foul'].forEach(k => o[k] = Number(s && s[k] || 0));
  o.pts = (s && s.pts !== undefined && s.pts !== '') ? Number(s.pts) : 2 * o.twoMade + 3 * o.threeMade + o.ftMade;
  o.eff = (s && s.eff !== undefined && s.eff !== '') ? Number(s.eff) : o.pts + o.reb + o.ast + o.blk + o.stl - (o.twoMiss + o.threeMiss + o.ftMiss + o.to); return o; }
function historicoKT() {
  const hit = cacheGet('hkt4'); if (hit) return hit;
  const J = {}, T = {}, G = []; let nj = 0;
  lerJogos().forEach(x => {
    const m = jsonOu(x.meta, {}), st = jsonOu(x.stats, {}), cat = String(x.categoria || '');
    if (m.treino) return;   // 🏋️ jogo treino não soma nada para os atletas reais (Magno, 17/12/2026)
    const ps = []; ['A', 'B'].forEach(l => { const tm = m['time' + l] || {}; (tm.atletas || []).forEach(a => { if (!a.reg) return; ps.push({ reg: String(a.reg), nome: a.nome, sig: tm.sigla, l: l, s: ktNum((st[l] || {})[a.reg]) }); }); });
    if (!ps.some(p => ['pts', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'twoMiss', 'threeMiss', 'ftMiss'].some(k => p.s[k]))) return;
    nj++; const sa0 = (m.timeA || {}).sigla, sb0 = (m.timeB || {}).sigla;
    const g = { id: x.id, c: cat, d: String(x.dataHora instanceof Date ? x.dataHora.toISOString() : x.dataHora || '').slice(0, 16), a: sa0, b: sb0, ta: {}, tb: {}, m: {} }; if (sa0 && sb0) G.push(g);
    const JC = J[cat] = J[cat] || {}; // medalhas separadas por categoria (quem joga em duas categorias tem uma conta em cada)
    ps.forEach(p => { const o = JC[p.reg] = JC[p.reg] || { n: p.nome, s: p.sig, j: 0, m: {} }; o.j++; });
    KT_CRIT.forEach(([k, lab]) => ps.forEach(p => { const v = p.s[k]; if (v <= 0) return; const pos = 1 + ps.filter(q => q.s[k] > v).length; if (pos > 3) return; const mm = JC[p.reg].m[lab] = JC[p.reg].m[lab] || [0, 0, 0]; mm[pos - 1]++; const gm = (g.m[p.reg] = g.m[p.reg] || {}); const gx = gm[lab] = gm[lab] || [0, 0, 0]; gx[pos - 1]++; }));
    if (m.avulso && !m.timesFed) return;
    const tot = l => { const o = {}; ps.filter(p => p.l === l).forEach(p => Object.keys(p.s).forEach(k => o[k] = (o[k] || 0) + p.s[k])); ['pts', 'twoMade', 'twoMiss', 'threeMade', 'threeMiss', 'ftMade', 'ftMiss', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'eff'].forEach(k => o[k] = o[k] || 0); return o; };
    const ta = tot('A'), tb = tot('B'); const KS = ['pts', 'twoMade', 'twoMiss', 'threeMade', 'threeMiss', 'ftMade', 'ftMiss', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'eff']; g.sa = KS.map(k => ta[k]); g.sb = KS.map(k => tb[k]); const pct = (mk, a) => a ? Math.round(mk * 100 / a) : 0;
    const arr = (o, mk, ms) => ({ v: pct(o[mk], o[mk] + o[ms]), tem: (o[mk] + o[ms]) > 0 });
    const aq = o => { const mk = o.twoMade + o.threeMade, a = mk + o.twoMiss + o.threeMiss; return { v: pct(mk, a), tem: a > 0 }; };
    const num = (o, k) => ({ v: o[k], tem: true });
    const L = [['PTS', num(ta, 'pts'), num(tb, 'pts'), 1], ['AQ', aq(ta), aq(tb), 1], ['2P', arr(ta, 'twoMade', 'twoMiss'), arr(tb, 'twoMade', 'twoMiss'), 1], ['3P', arr(ta, 'threeMade', 'threeMiss'), arr(tb, 'threeMade', 'threeMiss'), 1],
      ['LL', arr(ta, 'ftMade', 'ftMiss'), arr(tb, 'ftMade', 'ftMiss'), 1], ['REB', num(ta, 'reb'), num(tb, 'reb'), 1], ['AST', num(ta, 'ast'), num(tb, 'ast'), 1], ['RB', num(ta, 'stl'), num(tb, 'stl'), 1],
      ['T', num(ta, 'blk'), num(tb, 'blk'), 1], ['ERR', num(ta, 'to'), num(tb, 'to'), -1], ['FP', num(ta, 'foul'), num(tb, 'foul'), -1], ['EF', num(ta, 'eff'), num(tb, 'eff'), 1]];
    const sa = (m.timeA || {}).sigla, sb = (m.timeB || {}).sigla; if (!sa || !sb) return;
    const tc = T[cat] = T[cat] || {}; const oa = tc[sa] = tc[sa] || { j: 0, t: {} }, ob = tc[sb] = tc[sb] || { j: 0, t: {} }; oa.j++; ob.j++;
    L.forEach(([it, a, b, dir]) => { let ga = false, gb = false;
      if ((a.tem || b.tem) && a.v !== b.v && !(a.v === 0 && b.v === 0)) { if ((a.v - b.v) * dir > 0) ga = true; else gb = true; }
      if (a.v === b.v && a.v !== 0 && dir > 0) { ga = gb = true; }
      if (ga) { oa.t[it] = (oa.t[it] || 0) + 1; g.ta[it] = 1; } if (gb) { ob.t[it] = (ob.t[it] || 0) + 1; g.tb[it] = 1; } });
  });
  const res = { ok: true, jogos: nj, crit: KT_CRIT.map(x => x[1]), itens: KT_ITENS, confrontos: G, fotos: mapaFotos(), apelidos: mapaApelidos(), agora: new Date().toISOString() };
  cachePut('hkt4', res, 120); return res;
}

/* ================= ATLETAS NA TEMPORADA (abas dos times no Ao vivo) =================
 * Todos os jogos narrados de uma categoria numa temporada (ano), com os números de cada atleta por jogo.
 * O Ao vivo soma e calcula os prêmios (mesmas regras de sumula.js). Só leitura: não grava nada. */
const KT_ATL_KS = ['pts', 'twoMade', 'twoMiss', 'threeMade', 'threeMiss', 'ftMade', 'ftMiss', 'reb', 'ast', 'stl', 'blk', 'to', 'foul', 'eff', 'oreb', 'dreb'];   // oreb/dreb no fim (Magno, 14/12/2026)
function atletasKT(categoria, ano) {
  const cat = String(categoria || ''), a = String(ano || new Date().getFullYear());
  const ck = 'akt2_' + cat.replace(/[^A-Za-z0-9]/g, '') + '_' + a; const hit = cacheGet(ck); if (hit) return hit;
  const G = [];
  lerJogos().forEach(x => {
    if (String(x.categoria || '') !== cat) return;
    if (ehTreino_(x)) return;   // 🏋️ jogo treino não soma nada para os atletas reais (Magno, 17/12/2026)
    const d = String(x.dataHora instanceof Date ? x.dataHora.toISOString() : x.dataHora || '').slice(0, 16);
    if (d.slice(0, 4) !== a) return;
    const m = jsonOu(x.meta, {}), st = jsonOu(x.stats, {});
    const ps = []; ['A', 'B'].forEach(l => { const tm = m['time' + l] || {}; (tm.atletas || []).forEach(at => { if (!at.reg) return; const r0 = (st[l] || {})[at.reg]; const s = ktNum(r0); s.oreb = Number(r0 && r0.oreb || 0); s.dreb = Number(r0 && r0.dreb || 0); ps.push([String(at.reg), l, tm.sigla || ''].concat(KT_ATL_KS.map(k => s[k]))); }); });
    if (!ps.some(p => p.slice(3).some((v, i) => v && KT_ATL_KS[i] !== 'eff'))) return; // jogo sem estatística
    const of = String(oficialDe(x.id) || ''), vs = String(st.versao || ''); const v = ['4.0', '4.1', '4.2'].includes(of) ? of : (['4.1', '4.2'].includes(vs) ? vs : '4.0');   // de que Scout veio o jogo
    G.push({ id: x.id, d: d, v: v, p: ps, prem: Array.isArray(st.prem) ? st.prem : null });
  });
  const res = { ok: true, categoria: cat, ano: a, ks: KT_ATL_KS, jogos: G, agora: new Date().toISOString() };
  cachePut(ck, res, 120); return res;
}


/* ================= CONTADOR DE VISITAS (Magno, 22/11/2026) =================
 * Início e Ao vivo chamam 'visita'. novo=1 só na 1ª visita do dia daquele navegador (soma 1); novo=0 só lê o total.
 * O total fica nas Propriedades do script (chave 'visitas'). */
function contarVisita(novo) {
  const pr = PropertiesService.getScriptProperties(); const ler = () => Number(pr.getProperty('visitas') || 0);
  if (!novo) return { ok: true, total: ler() };
  const l = LockService.getScriptLock(); if (!l.tryLock(5000)) return { ok: true, total: ler() };
  try { const t = ler() + 1; pr.setProperty('visitas', String(t)); return { ok: true, total: t }; } finally { l.releaseLock(); }
}


/* ================= PLACAR DO OBS (Magno, 23/11/2026) =================
 * O Scout avisa qual jogo abriu ('placarDefinir'); o placar (só o OBS do Klaus) pergunta a cada 2 s ('placar', via doGet).
 * Leitura rápida pela memória (CacheService); as Propriedades só são lidas se a memória esvaziar (protege a cota diária). */
function placarDefinir(token, id) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  id = String(id || ''); if (!id) return { ok: false, erro: 'Jogo inválido.' };
  CacheService.getScriptCache().put('placar_id', id, 21600); PropertiesService.getScriptProperties().setProperty('placarJogo', id);
  return { ok: true };
}
function placarNomes() {
  const c = CacheService.getScriptCache(); const hit = c.get('placar_nomes'); if (hit) return JSON.parse(hit);
  const se = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName('FBERJ_Equipes'); const eq = {};
  if (se) se.getDataRange().getDisplayValues().slice(1).forEach(r => { if (r[0]) eq[r[0]] = r[1]; });
  c.put('placar_nomes', JSON.stringify(eq), 21600); return eq;
}
function placarAtual() {
  const c = CacheService.getScriptCache(); let id = c.get('placar_id');
  if (!id) { id = PropertiesService.getScriptProperties().getProperty('placarJogo') || ''; if (id) c.put('placar_id', id, 21600); }
  if (!id) return { ok: false, erro: 'Nenhum jogo aberto no Scout.' };
  const r = aoVivoJogoCompleto(id); if (!r || !r.ok) return { ok: false, erro: (r && r.erro) || 'Jogo não encontrado.' };
  const j = r.jogo, m = j.meta || {}, st = j.stats || {}, pl = placarDe(st), eq = placarNomes();
  const a = (m.timeA || {}).sigla || j.timeA || '', b = (m.timeB || {}).sigla || j.timeB || '';
  return { ok: true, id: j.id, cat: j.categoria, a: a, b: b, nA: eq[a] || '', nB: eq[b] || '', pa: pl[0], pb: pl[1], qf: Number(st.qFech || 0), ot: ['A', 'B'].some(l => { const v = ((st.periodos || {})[l] || [])[4]; return v !== null && v !== undefined && v !== '' && Number(v) > 0; }), status: j.status || '', agora: r.agora };
}

/* Uso único (26/11/2026): converte para texto, no horário de Brasília, os horários que a planilha tinha transformado em data. */
function corrigirHorariosKT() {
  const sh = abaJogos(), tz = sh.getParent().getSpreadsheetTimeZone(), n = sh.getLastRow() - 1; if (n < 1) return;
  const r = sh.getRange(2, 3, n, 1), v = r.getValues(); let k = 0;
  const novo = v.map(l => { if (l[0] instanceof Date) { k++; return [dhTxt_(l[0], tz)]; } return [String(l[0] || '').replace(' ', 'T').slice(0, 16)]; });
  r.setNumberFormat('@'); r.setValues(novo); CacheService.getScriptCache().remove('lista');
  console.log('Fuso da planilha: ' + tz + ' | datas convertidas para texto: ' + k + ' de ' + n);
}

// ===== Balão de ajuda · E2: dúvida enviada pelo "Minha dúvida não está aqui" (Magno, 14/12/2026) =====
// Grava na aba "Ajuda" do Banco do Site com código AJ-0001 (sequencial, único) e manda e-mail só para o Magno.
// Só quem está logado envia; sem limite por hora; até 4.000 letras.
const ABA_AJUDA = 'Ajuda';
const EMAIL_AJUDA = 'magnororiz@gmail.com';
function abaAjuda_() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID); let sh = ss.getSheetByName(ABA_AJUDA);
  if (!sh) {
    sh = ss.insertSheet(ABA_AJUDA);
    sh.getRange(1, 1, 1, 10).setValues([['Código', 'Data', 'Usuário', 'Nome', 'E-mail', 'Página', 'Dúvida', 'Situação', 'Resposta', 'Respondida em']]).setFontWeight('bold');
    sh.setFrozenRows(1); sh.getRange('A:J').setNumberFormat('@'); sh.setColumnWidth(7, 420); sh.setColumnWidth(9, 420);
  }
  return sh;
}
function textoSeguro_(t) { t = String(t || ''); return /^[=+\-@]/.test(t) ? "'" + t : t; }   // não vira fórmula na planilha
function htmlSeguro_(t) { return String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function enviarDuvida(token, texto, pagina) {
  const u = daSessao(token); if (!u) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
  texto = String(texto || '').trim(); pagina = String(pagina || '').trim().slice(0, 80) || '(sem página)';
  if (texto.length < 5) return { ok: false, erro: 'Escreva a sua dúvida antes de enviar.' };
  if (texto.length > 4000) return { ok: false, erro: 'A dúvida passou de 4.000 letras.' };
  const sh = abaAjuda_(), n = sh.getLastRow() - 1; let maior = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(l => { const m = /^AJ-(\d+)$/.exec(String(l[0]).trim()); if (m) maior = Math.max(maior, +m[1]); });
  const codigo = 'AJ-' + String(maior + 1).padStart(4, '0');   // o lock do doPost garante que dois envios juntos não pegam o mesmo número
  const quando = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
  const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(u.email || '')) ? String(u.email) : '';
  sh.appendRow([codigo, quando, u.usuario, textoSeguro_(u.nome), email, textoSeguro_(pagina), textoSeguro_(texto), 'Aberta', '', '']);
  SpreadsheetApp.flush();
  try {
    const m = { to: EMAIL_AJUDA, name: 'Klaus TV', subject: 'Klaus TV — dúvida ' + codigo + ' (' + pagina + ')',
      htmlBody: '<p><b>Nova dúvida pelo balão de ajuda</b></p>' +
        '<p>Código: <b>' + codigo + '</b><br>Data: ' + quando + '<br>Página: ' + htmlSeguro_(pagina) +
        '<br>Quem enviou: ' + htmlSeguro_(u.nome) + ' (' + htmlSeguro_(u.usuario) + ')' + (email ? '<br>E-mail: ' + htmlSeguro_(email) : '') + '</p>' +
        '<p style="white-space:pre-wrap;border-left:3px solid #ffd54f;padding-left:10px">' + htmlSeguro_(texto) + '</p>' +
        '<p style="color:#666">Para responder, diga ao Claude: "a resposta do ' + codigo + ' é …".</p>' };
    if (email) m.replyTo = email;
    MailApp.sendEmail(m);
  } catch (err) { sh.getRange(sh.getLastRow(), 8).setValue('Aberta (e-mail não saiu: ' + err.message + ')'); }
  return { ok: true, codigo: codigo };
}
