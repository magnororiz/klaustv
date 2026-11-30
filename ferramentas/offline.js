/* ===== Scout 4.0 OFFLINE (Magno, 29/11/2026) =====
   Tudo fica neste computador (localStorage do navegador). Não precisa de internet.
   Banco de dados embutido (times, atletas, camisas, apelidos, último elenco). "Atualizar banco" usa a internet quando houver.
   No fim do jogo: Finalizar → baixa o arquivo do jogo (.json) para levar ao site (Importar). */
const KTO_VER='4.0-offline';
const KTO_JOGOS_K='kto_jogos_v1', KTO_BANCO_K='kto_banco_v1', KTO_MAN_K='kto_manuais_v1';
const KTO_API='https://script.google.com/macros/s/AKfycbxJBusZKcHRLpV9_qG4Gs6_8b37Dp5lj5OSXXXdcMRNrRnrO_K1sLo3MiQQ_wEjDx-S/exec';
try{ localStorage.removeItem('kt_leitura'); }catch(e){}

/* ---------- banco de dados ---------- */
let KTO_B=JSON.parse(JSON.stringify(KTO_BASE));   // KTO_BASE vem embutido pelo montador
(function(){ let n=null; try{ n=JSON.parse(localStorage.getItem(KTO_BANCO_K)||'null'); }catch(e){} if(n&&n.elencos) KTO_mesclarBanco(n); })();
function KTO_mesclarBanco(n){
  if(n.elencos) Object.keys(n.elencos).forEach(c=>{ KTO_B.elencos[c]=Object.assign(KTO_B.elencos[c]||{},n.elencos[c]); if(KTO_B.ordem.indexOf(c)<0) KTO_B.ordem.push(c); });
  if(n.equipes) KTO_B.equipes=Object.assign(KTO_B.equipes||{},n.equipes);
  if(n.cam) KTO_B.cam=Object.assign(KTO_B.cam||{},n.cam);
  if(n.ap) KTO_B.ap=Object.assign(KTO_B.ap||{},n.ap);
  if(n.ult) KTO_B.ult=Object.assign(KTO_B.ult||{},n.ult);
  if(n.atualizado) KTO_B.atualizado=n.atualizado;
}
function KTO_camKey(r,cat){ return String(r)+'-'+String(cat||'').replace(/[^A-Za-z0-9]/g,''); }
function KTO_cam(r,cat){ const c=KTO_B.cam||{}; const k=KTO_camKey(r,cat); return c[k]!==undefined?c[k]:(c[r]!==undefined?c[r]:''); }
function KTO_manuais(){ try{ return JSON.parse(localStorage.getItem(KTO_MAN_K)||'{}')||{}; }catch(e){ return {}; } }

/* ---------- jogos guardados neste computador ---------- */
function KTO_ler(){ try{ return JSON.parse(localStorage.getItem(KTO_JOGOS_K)||'[]')||[]; }catch(e){ return []; } }
function KTO_gravar(l){ try{ localStorage.setItem(KTO_JOGOS_K,JSON.stringify(l)); return true; }catch(e){ alert('⚠️ Não foi possível guardar neste navegador (memória cheia?). Use 💾 Exportar agora para não perder o jogo.'); return false; } }
function KTO_placar(st){ const t=l=>{ let p=0; const o=(st&&st[l])||{}; Object.keys(o).forEach(k=>p+=Number((o[k]||{}).pts||0)); return p; }; return [t('A'),t('B')]; }
function KTO_resumo(j){ return {id:j.id,categoria:j.categoria,dataHora:j.dataHora,ginasio:j.ginasio,jogoFed:j.jogoFed||'',meta:j.meta,status:j.status||'',placarA:j.placarA||0,placarB:j.placarB||0}; }

/* servidor local: responde às mesmas ações que o Apps Script */
async function KTO_api(d){
  const l=KTO_ler(); const i=d.id?l.findIndex(x=>x.id===d.id):-1; const j=i>=0?l[i]:null;
  switch(d.acao){
    case 'listarJogos': return {ok:true,jogos:l.map(KTO_resumo)};
    case 'aoVivoJogo': {
      if(!j) return {ok:false,erro:'Jogo não encontrado neste computador.'};
      const st=JSON.parse(JSON.stringify(j.stats||{})); delete st.editor;
      return {ok:true,apelidos:KTO_B.ap||{},jogo:Object.assign(KTO_resumo(j),{stats:st,oficial:'',teste:false,zerado:0})};
    }
    case 'salvarStats': {
      if(!j) return {ok:false,erro:'Jogo não encontrado neste computador.'};
      if(d.stats) j.stats=d.stats; if(d.status!==undefined) j.status=d.status;
      const p=KTO_placar(j.stats); j.placarA=p[0]; j.placarB=p[1]; j.atualizado=new Date().toISOString();
      if(!KTO_gravar(l)) return {ok:false,erro:'Memória do navegador cheia.'};
      KTO_marcarSalvo();
      if(d.status==='FINAL') setTimeout(()=>{ KTO_exportar(j.id,true); },400);
      return {ok:true,placar:p};
    }
    case 'excluirJogo': if(i<0) return {ok:false,erro:'Jogo não encontrado.'}; l.splice(i,1); KTO_gravar(l); return {ok:true};
    case 'placarDefinir': case 'scoutOficial': case 'modoTeste': return {ok:true};
    default: return {ok:false,erro:'Sem internet: esta função só funciona no site.'};
  }
}
function KTO_marcarSalvo(){ const e=document.getElementById('ktoSalvo'); if(e) e.textContent='💾 Guardado neste computador às '+new Date().toLocaleTimeString('pt-BR'); }

/* ---------- escudos ---------- */
function KTO_escudo(sig,t){ return (KTO_ESC[sig])||kt_bolaLetra(t||'A',(t||'A')==='A'?'#1e5bd8':'#e8590c'); }

/* ---------- MONTAR JOGO ---------- */
const KTO_MAX=12;
let KTO_EDIT=null;   // id do jogo que está sendo editado (null = jogo novo)
function KTO_e(x){ return String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function KTO_agoraLocal(){ const d=new Date(); const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes()); }
function KTO_abrirMontar(editar){
  KTO_EDIT=null; const m=document.getElementById('ktoMontar');
  const cs=document.getElementById('ktoCat'); cs.innerHTML='<option value="">Categoria</option>'+KTO_B.ordem.map(c=>'<option>'+c+'</option>').join('');
  document.getElementById('ktoData').value=KTO_agoraLocal(); document.getElementById('ktoGin').value=''; document.getElementById('ktoFed').value='';
  ['A','B'].forEach(t=>{ document.getElementById('ktoTime'+t).innerHTML='<option value="">Escolha a categoria</option>'; document.getElementById('ktoNome'+t).value=''; document.getElementById('ktoNome'+t).style.display='none'; document.getElementById('ktoLista'+t).innerHTML=''; KTO_contar(t); });
  document.getElementById('ktoTitulo').textContent='➕ Montar jogo (sem internet)';
  if(editar){
    const j=KTO_ler().find(x=>x.id===KT_JOGO_ID); if(!j) return alert('Abra primeiro o jogo que quer corrigir.');
    KTO_EDIT=j.id; document.getElementById('ktoTitulo').textContent='✏️ Corrigir o jogo aberto (elenco, camisas, data)';
    cs.value=j.categoria; KTO_catMudou(); document.getElementById('ktoData').value=String(j.dataHora||'').slice(0,16); document.getElementById('ktoGin').value=j.ginasio||''; document.getElementById('ktoFed').value=j.jogoFed||'';
    ['A','B'].forEach(t=>{ const tm=j.meta['time'+t]||{}; const s=document.getElementById('ktoTime'+t);
      if(tm.digitado){ s.value='__OUTRO'; KTO_timeMudou(t); document.getElementById('ktoNome'+t).value=tm.nome||''; } else { s.value=tm.sigla||''; KTO_timeMudou(t,true); }
      (tm.atletas||[]).forEach(a=>{ let row=document.querySelector('#ktoLista'+t+' .ktoAtl[data-reg="'+CSS.escape(a.reg)+'"]'); if(!row) row=KTO_linha(t,{reg:a.reg,nome:a.nome,manual:true}); row.querySelector('input[type=checkbox]').checked=true; row.querySelector('.ktoNum').value=a.numero||''; row.querySelector('.ktoAp').value=a.apelido||''; });
      KTO_contar(t); });
  }
  m.classList.add('on');
}
function KTO_fechar(){ document.getElementById('ktoMontar').classList.remove('on'); }
function KTO_catMudou(){ const cat=document.getElementById('ktoCat').value; const el=KTO_B.elencos[cat]||{};
  const sig=Object.keys(el).sort((a,b)=>(KT_CURTO[a]||a).localeCompare(KT_CURTO[b]||b,'pt-BR'));
  ['A','B'].forEach(t=>{ const s=document.getElementById('ktoTime'+t); s.innerHTML='<option value="">Time '+t+'</option>'+sig.map(x=>'<option value="'+x+'">'+KTO_e(KT_CURTO[x]||KTO_B.equipes[x]||x)+'</option>').join('')+'<option value="__OUTRO">✍️ Outro time (digitar o nome)</option>'; document.getElementById('ktoLista'+t).innerHTML=''; document.getElementById('ktoNome'+t).style.display='none'; KTO_contar(t); }); }
function KTO_linha(t,a){ const box=document.getElementById('ktoLista'+t); const cat=document.getElementById('ktoCat').value;
  const d=document.createElement('label'); d.className='ktoAtl'+(a.manual?' man':''); d.dataset.reg=a.reg; d.dataset.nome=a.nome;
  d.innerHTML='<input type="checkbox" onchange="KTO_contar(\''+t+'\',this)"><input class="ktoNum" maxlength="2" inputmode="numeric" placeholder="#" value="'+KTO_e(a.manual?(a.numero||''):KTO_cam(a.reg,cat))+'"><span class="nm">'+KTO_e(a.nome)+(a.manual?' <small>(à mão)</small>':'')+'</span><input class="ktoAp" placeholder="apelido" value="'+KTO_e(a.manual?(a.apelido||''):((KTO_B.ap||{})[a.reg]||''))+'">';
  box.appendChild(d); return d; }
function KTO_timeMudou(t,semMarcar){ const cat=document.getElementById('ktoCat').value, sig=document.getElementById('ktoTime'+t).value; const box=document.getElementById('ktoLista'+t); box.innerHTML='';
  const nm=document.getElementById('ktoNome'+t); nm.style.display=sig==='__OUTRO'?'':'none';
  if(sig && sig!=='__OUTRO'){ const ult=new Set((KTO_B.ult||{})[cat+'|'+sig]||[]);
    ((KTO_B.elencos[cat]||{})[sig]||[]).forEach(a=>{ const r=KTO_linha(t,{reg:a[0],nome:a[1]}); if(!semMarcar&&ult.has(a[0])) r.querySelector('input[type=checkbox]').checked=true; }); }
  const man=KTO_manuais()[cat+'|'+(sig==='__OUTRO'?'':sig)]||[]; if(sig) man.forEach(a=>KTO_linha(t,Object.assign({manual:true},a)));
  KTO_contar(t); }
function KTO_contar(t,cb){ const n=document.querySelectorAll('#ktoLista'+t+' input[type=checkbox]:checked').length;
  if(cb&&cb.checked&&n>KTO_MAX){ cb.checked=false; alert('Máximo de '+KTO_MAX+' atletas por time.'); return KTO_contar(t); }
  document.getElementById('ktoCont'+t).textContent=n+' / '+KTO_MAX+' marcados'; }
function KTO_incluir(t){ const sig=document.getElementById('ktoTime'+t).value; if(!document.getElementById('ktoCat').value||!sig) return alert('Escolha primeiro a categoria e o time.');
  const nome=(prompt('Nome do jogador (como na súmula):')||'').trim(); if(!nome) return;
  const num=(prompt('Número da camisa de '+nome+':')||'').trim().slice(0,2);
  const r=KTO_linha(t,{reg:'MAN-'+Date.now().toString(36)+Math.floor(Math.random()*99),nome,numero:num,manual:true}); r.querySelector('input[type=checkbox]').checked=true; KTO_contar(t,r.querySelector('input[type=checkbox]')); r.scrollIntoView({block:'nearest'}); }
function KTO_salvarMontado(){
  const cat=document.getElementById('ktoCat').value, dh=document.getElementById('ktoData').value;
  if(!cat) return alert('Escolha a categoria.'); if(!dh) return alert('Preencha a data e a hora do jogo.');
  const times={}, manuais=KTO_manuais(); let avulso=false;
  for(const t of ['A','B']){ const sig=document.getElementById('ktoTime'+t).value; if(!sig) return alert('Escolha o Time '+t+'.');
    const outro=sig==='__OUTRO'; const nome=outro?document.getElementById('ktoNome'+t).value.trim():(KTO_B.equipes[sig]||sig); if(outro&&!nome) return alert('Digite o nome do Time '+t+'.');
    if(outro) avulso=true;
    const rows=[...document.querySelectorAll('#ktoLista'+t+' .ktoAtl')]; const atl=[];
    rows.forEach(r=>{ if(!r.querySelector('input[type=checkbox]').checked) return; atl.push({reg:r.dataset.reg,nome:r.dataset.nome,numero:r.querySelector('.ktoNum').value.trim(),apelido:r.querySelector('.ktoAp').value.trim(),camisaJogo:false}); });
    if(!atl.length) return alert('Marque pelo menos 1 atleta no Time '+t+'.');
    const sg=outro?('X'+t):sig; const k=cat+'|'+(outro?'':sig);
    manuais[k]=rows.filter(r=>r.classList.contains('man')).map(r=>({reg:r.dataset.reg,nome:r.dataset.nome,numero:r.querySelector('.ktoNum').value.trim(),apelido:r.querySelector('.ktoAp').value.trim()}));
    times[t]={sigla:sg,nome:outro?nome:nome,curto:outro?nome:(KT_CURTO[sig]||nome),digitado:outro,atletas:atl,tecnico:{nome:'',apelido:''}}; }
  if(!times.A.digitado && times.A.sigla===times.B.sigla) return alert('Time A e Time B estão iguais.');
  if(avulso) ['A','B'].forEach(t=>{ const tm=times[t]; tm.nome=tm.curto; tm.escudo=tm.digitado?'':KTO_escudo(tm.sigla,t); });
  try{ localStorage.setItem(KTO_MAN_K,JSON.stringify(manuais)); }catch(e){}
  const l=KTO_ler(); const agora=new Date().toISOString(); const gin=document.getElementById('ktoGin').value.trim(), fed=document.getElementById('ktoFed').value.trim();
  const meta={timeA:times.A,timeB:times.B,oficiais:{},ginasio:gin,mandante:'',jogoFed:fed,dataFed:'',avulso,timesFed:!avulso,catFed:cat,offline:true,atualizadoEm:agora};
  let id=KTO_EDIT;
  if(id){ const j=l.find(x=>x.id===id); if(!j) return alert('Jogo não encontrado.'); Object.assign(j,{categoria:cat,dataHora:dh,ginasio:gin,jogoFed:fed,meta,atualizado:agora}); }
  else { const p=n=>String(n).padStart(2,'0'), d=new Date(); id='OFF-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+'-'+Math.floor(Math.random()*1000);
    l.push({id,categoria:cat,dataHora:dh,ginasio:gin,jogoFed:fed,meta,stats:{},status:'',placarA:0,placarB:0,criado:agora,atualizado:agora}); }
  if(!KTO_gravar(l)) return;
  KTO_fechar(); KTO_abrirNoScout(id,!!KTO_EDIT);
}
async function KTO_abrirNoScout(id,recarregar){
  if(recarregar){ try{ localStorage.setItem('kt_scout_atual',JSON.stringify({id,ts:Date.now()})); }catch(e){} KT_JOGO_ID=null; }
  await kt_listarMontados(); const sel=document.getElementById('ktSelJogo'); sel.value=id; await kt_abrirMontado(id,!!recarregar);
  kt_msg(recarregar?'✏️ Jogo corrigido. Os números já marcados foram mantidos.':'✅ Jogo montado neste computador. Pode marcar!');
}

/* ---------- exportar / importar ---------- */
function KTO_baixar(nome,obj){ const b=new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=nome; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); }
function KTO_nomeArq(j){ const m=j.meta||{}; const n=t=>String((m['time'+t]||{}).curto||(m['time'+t]||{}).sigla||t).replace(/[^A-Za-z0-9]+/g,''); return 'KlausTV_'+String(j.categoria||'').replace(/[^A-Za-z0-9]/g,'')+'_'+n('A')+'x'+n('B')+'_'+String(j.dataHora||'').slice(0,16).replace(/[-:T]/g,'')+'.json'; }
function KTO_pacote(j){ const c=JSON.parse(JSON.stringify(j)); ['A','B'].forEach(t=>{ const tm=c.meta&&c.meta['time'+t]; if(tm&&String(tm.escudo||'').startsWith('data:')&&!tm.digitado) tm.escudo=''; }); return c; }
function KTO_exportar(id,doFim){
  id=id||KT_JOGO_ID; if(!id) return alert('Abra primeiro o jogo que quer exportar.');
  if(!doFim && KT_JOGO_ID===id && typeof kt_statsDaTela==='function'){ KTO_api({acao:'salvarStats',id,stats:kt_statsDaTela()}); }
  const j=KTO_ler().find(x=>x.id===id); if(!j) return alert('Jogo não encontrado.');
  KTO_baixar(KTO_nomeArq(j),{tipo:'klaustv-jogo-offline',v:1,scout:KTO_VER,exportadoEm:new Date().toISOString(),jogo:KTO_pacote(j)});
  kt_msg((doFim?'✅ Jogo finalizado e guardado. ':'')+'💾 Arquivo do jogo baixado ('+KTO_nomeArq(j)+'). Leve-o para o site (Importar) ou mande para o Magno.');
}
function KTO_exportarTodos(){ const l=KTO_ler(); if(!l.length) return alert('Nenhum jogo guardado neste computador.'); const d=new Date(); const p=n=>String(n).padStart(2,'0');
  KTO_baixar('KlausTV_offline_TODOS_'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'.json',{tipo:'klaustv-jogos-offline',v:1,scout:KTO_VER,exportadoEm:d.toISOString(),jogos:l.map(KTO_pacote)}); }
function KTO_importar(inp){ const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return; const rd=new FileReader();
  rd.onload=()=>{ let o; try{ o=JSON.parse(rd.result); }catch(e){ return alert('Arquivo inválido.'); }
    const lista=o.jogos||(o.jogo?[o.jogo]:[]); if(!lista.length) return alert('Este arquivo não tem jogo do Klaus TV.');
    const l=KTO_ler(); let n=0; lista.forEach(j=>{ if(!j||!j.id||!j.meta) return; const i=l.findIndex(x=>x.id===j.id);
      if(i>=0){ if(!confirm('O jogo '+kt_rotuloJM(j)+' já está neste computador.\n\nSubstituir pelo do arquivo?')) return; l[i]=j; } else l.push(j); n++; });
    if(n&&KTO_gravar(l)){ kt_listarMontados(); alert('✅ '+n+' jogo(s) importado(s) para este computador.'); } };
  rd.readAsText(f); }

/* ---------- atualizar banco (só com internet) ---------- */
async function KTO_atualizarBanco(bt){
  if(!navigator.onLine && !confirm('Parece que este computador está sem internet. Tentar mesmo assim?')) return;
  const p=d=>fetch(KTO_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)}).then(r=>r.json());
  bt.disabled=true; const t0=bt.textContent; bt.textContent='⏳ Atualizando…';
  try{
    const fed=await p({acao:'dadosFed'}); if(!fed.ok) throw new Error(fed.erro||'sem resposta');
    const lis=await p({acao:'aoVivoLista'}); const js=((lis&&lis.jogos)||[]).filter(j=>!j.avulso).sort((a,b)=>String(a.dataHora).localeCompare(String(b.dataHora)));
    let cam={}, ap={}; if(js.length){ const e=await fetch(KTO_API+'?acao=escalacaoJogo&id='+encodeURIComponent(js[js.length-1].id)).then(r=>r.json()); cam=e.camisas||{}; ap=e.apelidos||{}; }
    const ult={}; for(let i=0;i<js.length;i+=8){ const part=await Promise.all(js.slice(i,i+8).map(j=>p({acao:'aoVivoJogo',id:j.id,leve:true}).catch(()=>({})))); part.forEach((r,k)=>{ const m=(r&&r.jogo&&r.jogo.meta)||{}; ['timeA','timeB'].forEach(x=>{ const tm=m[x]; if(tm&&tm.sigla&&(tm.atletas||[]).length) ult[js[i+k].categoria+'|'+tm.sigla]=tm.atletas.map(a=>a.reg); }); }); }
    const n={atualizado:fed.atualizado||new Date().toLocaleString('pt-BR'),elencos:fed.elencos,equipes:fed.equipes,cam,ap,ult};
    localStorage.setItem(KTO_BANCO_K,JSON.stringify(n)); KTO_mesclarBanco(n); KTO_pintarBanco();
    alert('✅ Banco de dados atualizado ('+(fed.atualizado||'agora')+'). Já pode levar o computador sem internet.');
  }catch(e){ alert('Não foi possível atualizar agora (precisa de internet). O banco embutido continua valendo.\n\n'+e.message); }
  bt.disabled=false; bt.textContent=t0;
}
function KTO_pintarBanco(){ const e=document.getElementById('ktoBanco'); if(e) e.textContent='📚 Banco de dados: '+(KTO_B.atualizado||'?'); }

/* ---------- trocas no scout para funcionar sem internet ---------- */
function kt_mapaFooter(){}
document.addEventListener('DOMContentLoaded',()=>{ KTO_pintarBanco();
  const s=document.getElementById('ktoGinList'); if(s) s.innerHTML=(KTO_B.ginasios||[]).map(g=>'<option value="'+KTO_e(g)+'">').join(''); });
window.addEventListener('beforeunload',e=>{ if(typeof KT_SUJO!=='undefined'&&KT_SUJO&&KT_JOGO_ID){ try{ KTO_api({acao:'salvarStats',id:KT_JOGO_ID,stats:kt_statsDaTela()}); }catch(x){} } });
