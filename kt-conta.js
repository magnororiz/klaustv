/* 🎓 Login de aluno (Magno, 17/12/2026): o aluno não vê no menu as páginas fechadas para ele (Banco de dados, Montar Jogo, Escalação, Placar, Usuários). */
(function(){ try{ if(window.KT_ALUNO_ON||localStorage.getItem('klaustv_perfil')!=='Aluno') return; window.KT_ALUNO_ON=1; document.documentElement.classList.add('ktAluno');
  const st=document.createElement('style'); st.textContent=['bancodados','montar-jogo','escalacao','placar','usuarios'].map(p=>'html.ktAluno a[href="'+p+'.html"]').join(',')+'{display:none!important}'; document.head.appendChild(st); }catch(e){} })();
/* Klaus TV · 👤 Minha conta presa na ponta direita da faixa do menu (Magno, 14/12/2026)
   Para as páginas sem balão de ajuda (Início, Cestinhas, Classificação, Calendários).
   Mesmo jeito do kt-ajuda.js: o botão não some quando o menu rola para o lado. Nas páginas com balão quem faz isso é o kt-ajuda.js. */
(function(){
  if(window.KT_CONTA_ON||window.KT_AJUDA) return; window.KT_CONTA_ON=1;
  const st=document.createElement('style');
  st.textContent='.ktConta{position:sticky;right:0;margin-left:auto;display:flex;align-items:center;gap:2px;flex:0 0 auto;z-index:3;padding-left:6px;background:linear-gradient(90deg,rgba(30,91,216,0),rgb(33,84,190) 10px)}.ktConta a.ktLogin{display:flex;align-items:center;align-self:stretch}';
  document.head.appendChild(st);
  function prende(){ if(document.querySelector('.ktConta')) return;
    const conta=document.querySelector('.ktFaixa a.ktLogin'); if(!conta) return;
    const fixo=document.createElement('span'); fixo.className='ktConta'; conta.parentNode.insertBefore(fixo,conta); fixo.appendChild(conta);
    // se a logo não fica em cima da faixa (celular), o botão vai até a beirada da tela
    const nav=fixo.parentNode, ajusta=()=>{ const pr=parseFloat(getComputedStyle(nav).paddingRight)||0, lg=document.querySelector('.ktMenu .bola'), n=nav.getBoundingClientRect(), l=lg&&lg.getBoundingClientRect();
      const cobre=l&&l.width&&l.bottom>n.top+4&&l.top<n.bottom-4&&l.left<n.right; fixo.style.right=(cobre?0:-pr)+'px'; };
    ajusta(); addEventListener('resize',ajusta); addEventListener('load',ajusta); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',prende); else prende();
})();
