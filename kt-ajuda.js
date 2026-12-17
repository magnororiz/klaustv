/* 🎓 Login de aluno (Magno, 17/12/2026): o aluno não vê no menu as páginas fechadas para ele (Banco de dados, Montar Jogo, Escalação, Placar, Usuários). */
(function(){ try{ if(window.KT_ALUNO_ON||localStorage.getItem('klaustv_perfil')!=='Aluno') return; window.KT_ALUNO_ON=1; document.documentElement.classList.add('ktAluno');
  const st=document.createElement('style'); st.textContent=['bancodados','montar-jogo','escalacao','placar','usuarios'].map(p=>'html.ktAluno a[href="'+p+'.html"]').join(',')+'{display:none!important}'; document.head.appendChild(st); }catch(e){} })();
/* Klaus TV · Balão de ajuda (14/12/2026, pedido do Magno; modelo: balão do SNIER)
   Peça reaproveitável: cada página carrega o seu conteúdo em window.KT_AJUDA e depois este arquivo.
   KT_AJUDA = { titulo:'Scout 4.2', pagina:'Scout 4.2',
                assuntos:[{t:'título', adm:true|false, p:[{q:'pergunta', r:'resposta em HTML', k:'palavras para a busca', adm:true|false}]}] }
   adm:true = só o perfil Dono vê.
   Regras: o botão "Ajuda" só aparece para quem está logado (html.ktLog), logo depois do 👤 Minha conta; os dois ficam presos na ponta direita da faixa do menu.
   Etapa 1: menu por assunto, perguntas e respostas, busca por palavra.
   Etapa 2 (Atualização 45, 14/12/2026): "Minha dúvida não está aqui" envia a dúvida ao servidor (acao enviarDuvida, com o token do login);
   o servidor grava na aba "Ajuda" com código AJ-0001… e manda o e-mail ao Magno. */
(function(){
  const C=window.KT_AJUDA; if(!C||window.KT_AJUDA_ON) return; window.KT_AJUDA_ON=1;
  if(typeof window.KT_AJUDA_ENVIA!=='function') window.KT_AJUDA_ENVIA=async function(texto,pagina){
    let tk=''; try{ tk=localStorage.getItem('klaustv_token_v1')||''; }catch(e){}
    if(!tk) throw new Error('entre de novo com o seu login');
    const r=await fetch('https://script.google.com/macros/s/AKfycbxJBusZKcHRLpV9_qG4Gs6_8b37Dp5lj5OSXXXdcMRNrRnrO_K1sLo3MiQQ_wEjDx-S/exec',
      {method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({acao:'enviarDuvida',token:tk,texto:texto,pagina:pagina})})
      .then(x=>x.json()).catch(()=>null);
    if(!r) throw new Error('sem resposta do servidor');
    if(!r.ok) throw new Error(r.erro||'erro no servidor');
    return {codigo:r.codigo}; };
  const logado=()=>document.documentElement.classList.contains('ktLog');
  const adm=()=>document.documentElement.classList.contains('ktDono');
  const css=`.ktAjBt{display:none;align-items:center;gap:5px;align-self:center;margin:0 4px;border:1px solid #ffd54f;background:#141414;color:#ffd54f;border-radius:99px;padding:3px 10px 3px 8px;font:700 12.5px Barlow,Arial,sans-serif;letter-spacing:.3px;cursor:pointer;white-space:nowrap;line-height:1.3}
html.ktLog .ktAjBt{display:inline-flex}.ktAjBt:hover{background:#2a2a2a}.ktAjBt svg{width:16px;height:16px}
.ktConta{position:sticky;right:0;margin-left:auto;display:flex;align-items:center;gap:2px;flex:0 0 auto;z-index:3;padding-left:6px;background:linear-gradient(90deg,rgba(30,91,216,0),rgb(33,84,190) 10px)}
.ktConta a.ktLogin{display:flex;align-items:center;align-self:stretch}
.ktAjBt.solto{position:fixed;right:14px;bottom:14px;z-index:9997;padding:8px 14px 8px 11px;box-shadow:0 4px 18px rgba(0,0,0,.45)}
.ktAjP{position:fixed;right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));background:#fff;border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.45);display:flex;flex-direction:column;z-index:99998;overflow:hidden;font:14px/1.5 Arial,Helvetica,sans-serif;color:#1b1b1b;text-align:left;letter-spacing:0;text-transform:none}
.ktAjP[hidden]{display:none}
.ktAjH{background:#111;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px;border-bottom:3px solid #ffd54f}.ktAjH b{flex:1;font:700 15px Barlow,Arial,sans-serif;letter-spacing:.3px}
.ktAjH button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:2px 6px;border-radius:6px}.ktAjH button:hover{background:rgba(255,255,255,.14)}
.ktAjC{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f3f3f3}
.ktAjM{max-width:88%;padding:8px 11px;border-radius:12px;background:#fff;border:1px solid #ddd;align-self:flex-start}
.ktAjM.eu{align-self:flex-end;background:#111;color:#fff;border-color:#111}
.ktAjM ol,.ktAjM ul{margin:4px 0;padding-left:20px}.ktAjM p{margin:4px 0}.ktAjM li{margin:2px 0}
.ktAjO{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}
.ktAjO button{border:1px solid #bbb;background:#fff;color:#111;border-radius:99px;padding:5px 11px;font:600 13px Arial,sans-serif;cursor:pointer;text-align:left}
.ktAjO button:hover{background:#fff6cf;border-color:#e0b400}.ktAjO button.v{border-style:dashed;color:#555}
.ktAjF{display:flex;gap:6px;padding:8px;border-top:1px solid #ddd;background:#fff}
.ktAjF input{flex:1;min-width:0;border:1px solid #ccc;border-radius:8px;padding:8px 10px;font:14px Arial,sans-serif;color:#111;background:#fff}
.ktAjF button{border:0;background:#111;color:#ffd54f;border-radius:8px;padding:0 12px;font:700 13px Arial,sans-serif;cursor:pointer}`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  const ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.3 2.1-2.3 3.4"/><path d="M12 16.5h.01"/></svg>';
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let P,corpo;
  function painel(){ if(P) return P;
    P=document.createElement('div'); P.className='ktAjP'; P.hidden=true; P.setAttribute('role','dialog'); P.setAttribute('aria-label','Ajuda');
    P.innerHTML='<div class="ktAjH">'+ICO.replace('<svg','<svg style="width:20px;height:20px;color:#ffd54f"')+'<b>Ajuda · '+esc(C.titulo||'Klaus TV')+'</b><button type="button" data-aj="ini" title="Voltar ao início" aria-label="Voltar ao início">⌂</button><button type="button" data-aj="x" title="Fechar (Esc)" aria-label="Fechar">✕</button></div><div class="ktAjC" aria-live="polite"></div><form class="ktAjF"><input placeholder="Procure uma palavra (ex.: rebote)" aria-label="Procurar na ajuda"><button type="submit">Procurar</button></form>';
    document.body.appendChild(P); corpo=P.querySelector('.ktAjC');
    P.querySelector('[data-aj="x"]').onclick=()=>{P.hidden=true};
    P.querySelector('[data-aj="ini"]').onclick=()=>{corpo.innerHTML='';inicio()};
    P.querySelector('form').onsubmit=e=>{e.preventDefault();const i=P.querySelector('.ktAjF input'),q=i.value.trim();if(!q)return;i.value='';busca(q)};
    // o que se digita no balão não aciona as teclas do Scout
    ['keydown','keyup','keypress'].forEach(ev=>P.addEventListener(ev,e=>{ if(e.key==='Escape'){ P.hidden=true; e.preventDefault(); } e.stopPropagation(); }));
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&P&&!P.hidden) P.hidden=true; });
    return P; }
  const rola=()=>requestAnimationFrame(()=>{corpo.scrollTop=corpo.scrollHeight});
  const msg=(h,eu)=>{const d=document.createElement('div');d.className='ktAjM'+(eu?' eu':'');d.innerHTML=h;corpo.appendChild(d);rola();return d};
  const ops=lst=>{const d=document.createElement('div');d.className='ktAjO';lst.forEach(([t,f,v])=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(v)b.className='v';b.onclick=f;d.appendChild(b)});corpo.appendChild(d);rola();return d};
  const assuntos=()=>(C.assuntos||[]).filter(a=>!a.adm||adm()).filter(a=>perguntas(a).length);
  const perguntas=a=>a.p.filter(x=>!x.adm||adm());
  const naoAchou=()=>['Minha dúvida não está aqui',()=>{msg('Minha dúvida não está aqui',true);pergunta()},1];
  function pergunta(){
    if(!logado()){ msg('Para mandar a sua dúvida, entre com o seu login e senha (👤 Login, no menu).'); ops([['Voltar aos assuntos',inicio,1]]); return; }
    const d=msg('<p style="margin:0 0 6px">Escreva aqui a sua dúvida:</p><textarea rows="5" maxlength="4000" style="width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:8px;padding:8px;font:14px/1.5 Arial,sans-serif;resize:vertical;color:#111;background:#fff" aria-label="Sua dúvida"></textarea><div style="display:flex;gap:6px;align-items:center;margin-top:6px"><button type="button" style="border:0;background:#111;color:#ffd54f;border-radius:8px;padding:7px 14px;font:700 13px Arial,sans-serif;cursor:pointer">Enviar</button><small style="color:#b91c1c"></small></div>');
    d.style.maxWidth='100%'; d.style.alignSelf='stretch';
    const tx=d.querySelector('textarea'),bt=d.querySelector('button'),er=d.querySelector('small'); tx.focus(); tx.oninput=()=>{er.textContent=''};
    bt.onclick=async()=>{ const t=tx.value.trim(); if(t.length<5){ er.textContent='Escreva a sua dúvida antes de enviar.'; tx.focus(); return; }
      if(typeof window.KT_AJUDA_ENVIA!=='function'){ er.textContent='O envio ainda está sendo ligado. Por enquanto, fale com o Magno.'; return; }
      bt.disabled=true; bt.textContent='Enviando…';
      try{ const r=await window.KT_AJUDA_ENVIA(t, C.pagina||C.titulo||document.title); d.remove(); msg(esc(t).replace(/\n/g,'<br>'),true);
        msg('Em breve você receberá a sua resposta, que poderá chegar por e-mail ou por WhatsApp.'+(r&&r.codigo?'<br><small style="color:#555">Código da sua pergunta: <b>'+esc(r.codigo)+'</b></small>':''));
        ops([['Voltar aos assuntos',inicio,1]]); }
      catch(e){ bt.disabled=false; bt.textContent='Enviar'; er.textContent='Não enviou: '+String((e&&e.message)||e||'')+'. Tente de novo.'; } }; }
  function inicio(){ msg('Olá! Sobre qual assunto é a sua dúvida?'); ops(assuntos().map(a=>[a.t,()=>abreAssunto(a)]).concat([naoAchou()])); }
  function abreAssunto(a){ msg(esc(a.t),true); msg('Escolha a pergunta:'); ops(perguntas(a).map(x=>[x.q,()=>responde(x)]).concat([['Voltar aos assuntos',inicio,1],naoAchou()])); }
  function responde(x){ msg(esc(x.q),true); msg(x.r); ops([['Voltar aos assuntos',inicio,1],naoAchou()]); }
  const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function busca(q){ msg(esc(q),true); const ws=norm(q).split(/\s+/).filter(w=>w.length>1); const R=[];
    assuntos().forEach(a=>perguntas(a).forEach(x=>{ const tx=norm(x.q+' '+(x.k||'')+' '+x.r.replace(/<[^>]+>/g,' ')); const n=ws.filter(w=>tx.includes(w)).length; if(n) R.push([n,x]); }));
    R.sort((a,b)=>b[0]-a[0]);
    if(!R.length){ msg('Não achei nada com essa palavra. Tente outra, ou escolha um assunto.'); ops([['Ver os assuntos',inicio,1],naoAchou()]); return; }
    msg('Achei '+(R.length>1?'estas perguntas':'esta pergunta')+':'); ops(R.slice(0,8).map(([n,x])=>[x.q,()=>responde(x)]).concat([['Voltar aos assuntos',inicio,1],naoAchou()])); }
  function abre(){ if(!logado()) return; painel(); P.hidden=!P.hidden; if(!P.hidden){ if(!corpo.children.length) inicio(); setTimeout(()=>{const i=P.querySelector('.ktAjF input'); if(i) i.focus();},50); } }
  function botao(){ if(document.querySelector('.ktAjBt')) return;
    const b=document.createElement('button'); b.type='button'; b.className='ktAjBt'; b.title='Ajuda desta página'; b.setAttribute('aria-label','Ajuda');
    b.innerHTML=ICO+'Ajuda'; b.onclick=e=>{e.preventDefault();e.stopPropagation();abre()};
    const conta=document.querySelector('.ktFaixa a.ktLogin');
    if(!conta){ b.classList.add('solto'); document.body.appendChild(b); return; }
    // 👤 Minha conta + Ajuda presos na ponta direita da faixa do menu: não somem quando o menu rola para o lado (Magno, 14/12/2026)
    const fixo=document.createElement('span'); fixo.className='ktConta'; conta.parentNode.insertBefore(fixo,conta); fixo.appendChild(conta); fixo.appendChild(b);
    // se a logo não fica em cima da faixa (celular), os dois vão até a beirada da tela
    const nav=fixo.parentNode, ajusta=()=>{ const pr=parseFloat(getComputedStyle(nav).paddingRight)||0, lg=document.querySelector('.ktMenu .bola'), n=nav.getBoundingClientRect(), l=lg&&lg.getBoundingClientRect();
      const cobre=l&&l.width&&l.bottom>n.top+4&&l.top<n.bottom-4&&l.left<n.right; fixo.style.right=(cobre?0:-pr)+'px'; };
    ajusta(); addEventListener('resize',ajusta); addEventListener('load',ajusta); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',botao); else botao();
})();
