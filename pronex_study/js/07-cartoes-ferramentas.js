/* Pronex_Study · 07-cartoes-ferramentas.js
   Cartões de memória, emblemas das ligas e ferramentas de estudo (folhas, glossário, plano até ao teste).
   Os ficheiros js/01 a js/11 correm por esta ordem e partilham as mesmas variáveis globais (ver ESTRUTURA.md). */
/* ================= 1.10: cartões de memória, emblemas de liga e avatares do Nex ================= */
const X10=(()=>{
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
  const DAY=864e5,GAP=[0,1,3,7,14,30];
  /* --- Cartões de memória (fórmulas), com repetição espaçada simples (caixas de Leitner) --- */
  const deck=()=>Object.keys(HELP).filter(k=>HELP[k]&&HELP[k].f);
  const st=()=>ls.get('x10-fc',{});
  function dueList(){const s=st(),now=Date.now();return deck().filter(k=>!s[k]||s[k].due<=now);}
  function tileInfo(){const s=st(),d=dueList(),novos=d.filter(k=>!s[k]).length,rev=d.length-novos;return rev?rev+' para rever':novos?novos+' por aprender':'tudo em dia';}
  let FC=null;
  function open(){const s=st();let list=dueList();list.sort((a,b)=>(s[a]?0:1)-(s[b]?0:1));list=list.slice(0,10);
    if(!list.length){list=deck().sort(()=>Math.random()-.5).slice(0,6);}
    FC={list,i:0,ok:0,flip:false,start:Date.now()};draw();}
  function close(){const o=document.getElementById('x10fc');if(o)o.remove();FC=null;document.body.style.overflow='';}
  function draw(){let o=document.getElementById('x10fc');if(!o){o=document.createElement('div');o.id='x10fc';o.className='x10fc';o.setAttribute('role','dialog');o.setAttribute('aria-label','Cartões de memória');document.body.appendChild(o);document.body.style.overflow='hidden';}
    if(FC.i>=FC.list.length){const n=FC.list.length;o.innerHTML='<div class="x10in x10end">'+pxNex(FC.ok===n?'vitoria':'certo',150,true,'corpo')+'<h2>'+(FC.ok===n?'Sabias todos os cartões.':'Ronda feita')+'</h2><p>Sabias <b>'+FC.ok+'</b> de '+n+'. Os que falhaste voltam amanhã; os que sabias voltam daqui a uns dias.</p><div class="x10btns"><button type="button" class="x8p w" id="x10-more">Mais cartões</button><button type="button" class="x8p gh" id="x10-x">Fechar</button></div></div>';
      o.querySelector('#x10-more').onclick=open;o.querySelector('#x10-x').onclick=()=>{close();if(typeof renderHome==='function')renderHome();};if(FC.ok===n&&X8.confetti)X8.confetti(60);return;}
    const k=FC.list[FC.i],H=HELP[k],box=(st()[k]||{}).b|0;
    o.innerHTML='<div class="x10in"><div class="x10top"><button type="button" class="x10close" id="x10-x" aria-label="Fechar">✕</button><div class="x10bar"><i style="width:'+Math.round(FC.i/FC.list.length*100)+'%"></i></div><span>'+(FC.i+1)+'/'+FC.list.length+'</span></div>'+
      '<div class="x10card'+(FC.flip?' on':'')+'" id="x10-c" tabindex="0" role="button" aria-label="Virar cartão"><div class="x10f x10front"><span class="x10t">'+esc(H.t)+(box?' · caixa '+box:' · novo')+'</span><h2>'+esc(H.n)+'</h2><p>Lembras-te da fórmula e de como se usa?</p><em>Toca para virar</em></div>'+
      '<div class="x10f x10back"><span class="x10t">'+esc(H.n)+'</span><div class="x10form fcard">'+H.f+'</div>'+(H.steps&&H.steps[0]?'<p class="x10s"><b>Começa por:</b> '+H.steps[0]+'</p>':'')+(H.trap?'<p class="x10trap"><b>Cuidado:</b> '+H.trap+'</p>':'')+'</div></div>'+
      '<div class="x10btns">'+(FC.flip?'<button type="button" class="x8p" style="background:var(--x8-coral)" id="x10-no">Ainda não sei</button><button type="button" class="x8p g" id="x10-yes">Já sei</button>':'<button type="button" class="x8p w" id="x10-flip">Virar cartão</button>')+'</div></div>';
    o.querySelector('#x10-x').onclick=close;const c=o.querySelector('#x10-c');const flip=()=>{FC.flip=!FC.flip;draw();};c.onclick=flip;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}};
    const f=o.querySelector('#x10-flip');if(f)f.onclick=flip;
    const ans=ok=>{const s=st(),cur=s[k]||{b:0};const b=ok?Math.min(GAP.length-1,(cur.b|0)+1):0;s[k]={b,due:Date.now()+(ok?GAP[b]:1)*DAY-36e5};ls.set('x10-fc',s);if(ok)FC.ok++;FC.i++;FC.flip=false;draw();};
    const y=o.querySelector('#x10-yes');if(y)y.onclick=()=>ans(true);const n=o.querySelector('#x10-no');if(n)n.onclick=()=>ans(false);}
  document.addEventListener('keydown',e=>{if(FC&&e.key==='Escape')close();});
  /* --- Emblemas das ligas --- */
  /* 5.0: os emblemas das ligas são peças 3D (comum/objetos/liga_*.webp) */
  function emblem(name,size){const w=size||48;return pxPeca(PXL[name]||'liga_bronze',w,'x10emb').replace('alt=""','alt="Emblema da liga '+esc(name)+'"');}
  function ladder(){if(typeof TIERS==='undefined')return;const me=tierOf(stats().xp);document.querySelectorAll('.x10lad,.x10lad-bg').forEach(e=>e.remove());const bg=document.createElement('div');bg.className='x8sheet-bg x10lad-bg';const sh=document.createElement('div');sh.className='x8sheet x10lad';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Ligas');
    sh.innerHTML='<span class="grab"></span><h2 style="margin:4px 0 4px">As ligas</h2><p class="x8sub" style="margin:0 0 14px">Sobes de liga com o XP que ganhas esta semana. Tudo recomeça à segunda-feira.</p><div class="x10tiers">'+TIERS.map(t=>'<div class="x10tier'+(t[1]===me.name?' me':'')+'">'+emblem(t[1],52)+'<div><b style="color:'+t[2]+'">Liga '+t[1]+'</b><span>'+(t[0]?'a partir de '+t[0]+' XP':'onde todos começam')+'</span></div>'+(t[1]===me.name?'<em>Estás aqui</em>':'')+'</div>').join('')+'</div><button type="button" class="x8p w" style="width:100%;margin-top:14px" id="x10-lok">Percebi</button>';
    document.body.appendChild(bg);document.body.appendChild(sh);const cl=()=>{sh.remove();bg.remove();};bg.onclick=cl;sh.querySelector('#x10-lok').onclick=cl;}
  /* --- Avatares prontos (comum/pronex.js, pxAvatares) --- */
  const avRow=()=>pxAvataresHTML();
  function bindAv(el){el.querySelectorAll('[data-pxav]').forEach(b=>b.onclick=async()=>{try{b.disabled=true;ME.foto=await pxAvatarImagem(b.dataset.pxav);saveMeLocal();lastSync='';syncProfile();if(typeof logEv==='function')logEv('avatar-nex');renderProfile();renderChrome();toast('Avatar atualizado.');}catch(e){b.disabled=false;toast('Não foi possível usar este avatar.');}});}
  return{open,tileInfo,dueCount:()=>dueList().length,emblem,ladder,avRow,bindAv};
})();
{const _rc3=renderComm;renderComm=function(){const r=_rc3.apply(this,arguments);try{if(commTab==='rank'){const L=document.querySelector('#v-comm .card.league');if(L&&!L.querySelector('.x10emb')&&typeof tierOf==='function'){const t=tierOf(stats().xp);L.insertAdjacentHTML('afterbegin','<button type="button" class="x10embb" aria-label="Ver as ligas">'+X10.emblem(t.name,58)+'</button>');L.querySelector('.x10embb').onclick=X10.ladder;}}}catch(e){}return r;};}
{const _rp=renderProfile;renderProfile=function(){const r=_rp.apply(this,arguments);try{const el=document.getElementById('v-profile');const ph=el&&el.querySelector('.phrow');if(ph&&!el.querySelector('.pxav')){ph.insertAdjacentHTML('afterend',X10.avRow());X10.bindAv(el);}}catch(e){}return r;};}

/* ================= 1.11: ferramentas de estudo ================= */
const X11=(()=>{
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
  const strip=h=>String(h).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  const today=()=>dstr(new Date());
  /* folha genérica */
  function sheet(title,html,opts){document.querySelectorAll('.x11sh,.x11sh-bg').forEach(e=>e.remove());const bg=document.createElement('div');bg.className='x8sheet-bg x11sh-bg';const sh=document.createElement('div');sh.className='x8sheet x11sh'+(opts&&opts.wide?' wide':'');sh.setAttribute('role','dialog');sh.setAttribute('aria-label',title);
    sh.innerHTML='<span class="grab"></span><div class="x11hd"><h2>'+title+'</h2><button type="button" class="x11x" aria-label="Fechar">✕</button></div><div class="x11body">'+html+'</div>';document.body.appendChild(bg);document.body.appendChild(sh);
    const close=()=>{sh.remove();bg.remove();if(opts&&opts.onClose)opts.onClose();};bg.onclick=close;sh.querySelector('.x11x').onclick=close;return{sh,close};}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const x=document.querySelector('.x11sh .x11x');if(x)x.click();}});
  /* --- domínio por tipo --- */
  function lvl(a){if(!a||!a.d)return 0;const p=a.o/a.d;return a.d<3?(p>=.8?2:1):p>=.8?3:p>=.5?2:1;}
  const LVN=['Por fazer','A começar','Quase lá','Dominado'];
  function mastery(){const agg=typeAgg(),ts=active();const temas={};ts.forEach(t=>{const T=TYPES[t];(temas[T.t]=temas[T.t]||[]).push(t);});
    const all=ts.map(t=>lvl(agg[t]));const dom=all.filter(x=>x===3).length;
    let h='<p class="x8sub">Toca num tipo para o praticar. Fica verde quando acertas 80% ou mais em pelo menos 3 exercícios.</p><div class="x11leg">'+LVN.map((n,i)=>'<span><i class="m'+i+'"></i>'+n+'</span>').join('')+'</div><div class="x11dsum"><b>'+dom+'</b> de '+ts.length+' tipos dominados<div class="x11db"><i style="width:'+Math.round(dom/Math.max(1,ts.length)*100)+'%"></i></div></div>';
    Object.keys(temas).forEach(tm=>{h+='<h3 class="x11h3">'+esc(tm)+'</h3><div class="x11grid">'+temas[tm].map(t=>{const a=agg[t],l=lvl(a);return'<button type="button" class="x11cell m'+l+'" data-x11t="'+t+'"><b>'+esc(TYPES[t].n)+'</b><span>'+(a?Math.round(a.o/a.d*100)+'% · '+pl(a.d,'feito','feitos'):'por fazer')+'</span></button>';}).join('')+'</div>';});
    const s=sheet('Mapa de domínio',h,{wide:true});s.sh.querySelectorAll('[data-x11t]').forEach(b=>b.onclick=()=>{s.close();startSess('tipo',+b.dataset.x11t);});}
  /* --- plano até ao teste --- */
  function plan(){const td=testDays();if(td===null){const s=sheet('Plano de estudo','<div class="x11empty">'+NEX8('pensar',100)+'<b>Marca a data do teste</b><p>Com a data, o Nex divide a matéria pelos dias que faltam.</p><button type="button" class="x8p w" id="x11-pd">Marcar data</button></div>');s.sh.querySelector('#x11-pd').onclick=()=>{s.close();profTab='edit';go('profile');};return;}
    const agg=typeAgg(),ts=active().slice().sort((a,b)=>lvl(agg[a])-lvl(agg[b])||(agg[a]?agg[a].o/agg[a].d:0)-(agg[b]?agg[b].o/agg[b].d:0));
    const todo=ts.filter(t=>lvl(agg[t])<3),days=Math.max(1,td);const per=Math.max(1,Math.ceil(todo.length/Math.max(1,days-1||1)));
    const out=[];for(let d=0;d<Math.min(days,14);d++){const dt=new Date();dt.setDate(dt.getDate()+d);const lab=d===0?'Hoje':d===1?'Amanhã':dt.toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'short'});
      let items;if(d===days-1&&days>1)items=[['sim','Simulação completa do teste']];else{const sl=todo.slice(d*per,(d+1)*per);items=sl.length?sl.map(t=>['t'+t,TYPES[t].n]):[['rev','Revisão e cartões de memória']];}out.push([lab,items]);}
    let h='<p class="x8sub">'+(td===0?'O teste é hoje: faz a simulação e revê os cartões.':'Faltam <b>'+td+' dia'+(td>1?'s':'')+'</b>. Primeiro o que sabes menos, no fim uma simulação.')+'</p><div class="x11plan">'+out.map(([l,it],i)=>'<div class="x11pd'+(i===0?' now':'')+'"><span>'+esc(l)+'</span><div>'+it.map(([k,n])=>'<button type="button" class="x11pi" data-x11p="'+k+'">'+esc(n)+'</button>').join('')+'</div></div>').join('')+'</div>';
    const s=sheet('Plano até ao teste',h);s.sh.querySelectorAll('[data-x11p]').forEach(b=>b.onclick=()=>{s.close();const k=b.dataset.x11p;if(k==='sim')exam();else if(k==='rev'){if(reviewDue().length)startSess('rev');else X10.open();}else startSess('tipo',+k.slice(1));});}
  /* --- resumos e glossário (a partir das fichas de fórmulas) --- */
  function summaries(){const temas={};Object.keys(HELP).forEach(k=>{const H=HELP[k];(temas[H.t]=temas[H.t]||[]).push(k);});
    let h='<div class="x11chips">'+Object.keys(temas).map((t,i)=>'<button type="button" class="x11chip'+(i?'':' on')+'" data-x11tm="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div><div id="x11-sum"></div>';
    const s=sheet('Resumos',h,{wide:true});const show=t=>{s.sh.querySelectorAll('[data-x11tm]').forEach(b=>b.classList.toggle('on',b.dataset.x11tm===t));s.sh.querySelector('#x11-sum').innerHTML=temas[t].map(k=>{const H=HELP[k];return'<article class="x11sum"><h3>'+esc(H.n)+'</h3><div class="fcard x11f">'+H.f+'</div>'+(H.steps?'<ol>'+H.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>':'')+(H.trap?'<p class="x11trap"><b>Cuidado:</b> '+H.trap+'</p>':'')+'</article>';}).join('');};
    s.sh.querySelectorAll('[data-x11tm]').forEach(b=>b.onclick=()=>show(b.dataset.x11tm));show(Object.keys(temas)[0]);}
  function glossary(){const seen={},list=[];Object.keys(HELP).forEach(k=>(HELP[k].vars||[]).forEach(([v,d])=>{const t=strip(v);const key=t.toLowerCase();if(!t||seen[key])return;seen[key]=1;list.push({t,d:strip(d),f:HELP[k].n});}));list.sort((a,b)=>a.t.localeCompare(b.t,'pt'));
    const s=sheet('Glossário','<input class="x11in" id="x11-gq" type="search" placeholder="Procurar um termo…" aria-label="Procurar um termo"><dl class="x11gl" id="x11-gl"></dl>');
    const draw=q=>{q=(q||'').toLowerCase();s.sh.querySelector('#x11-gl').innerHTML=list.filter(x=>!q||x.t.toLowerCase().includes(q)||x.d.toLowerCase().includes(q)).map(x=>'<div><dt>'+esc(x.t)+'</dt><dd>'+esc(x.d)+'<small>em '+esc(x.f)+'</small></dd></div>').join('')||'<p class="x8sub">Nenhum termo encontrado.</p>';};
    const q=s.sh.querySelector('#x11-gq');q.oninput=()=>draw(q.value);draw('');}
  /* --- calculadora (sem eval) --- */
  function calcEval(src){const s=String(src).replace(/×/g,'*').replace(/÷/g,'/').replace(/,/g,'.').replace(/\s+/g,'');let i=0;
    const num=()=>{const m=/^\d*\.?\d+(e[+-]?\d+)?/i.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return parseFloat(m[0]);};
    const atom=()=>{if(s[i]==='('){i++;const v=add();if(s[i]!==')')throw 0;i++;return pct(v);}if(s[i]==='-'){i++;return -atom();}if(s[i]==='+'){i++;return atom();}return pct(num());};
    const pct=v=>{if(s[i]==='%'){i++;return v/100;}return v;};
    const pw=()=>{const b=atom();if(s[i]==='^'){i++;return Math.pow(b,pw());}return b;};
    const mul=()=>{let v=pw();while(s[i]==='*'||s[i]==='/'){const o=s[i++];const r=pw();v=o==='*'?v*r:v/r;}return v;};
    const add=()=>{let v=mul();while(s[i]==='+'||s[i]==='-'){const o=s[i++];const r=mul();v=o==='+'?v+r:v-r;}return v;};
    const v=add();if(i<s.length||!isFinite(v))throw 0;return v;}
  const fmt=v=>(Math.round(v*1e10)/1e10).toLocaleString('pt-PT',{maximumFractionDigits:10});
  function calc(){const K=['7','8','9','÷','4','5','6','×','1','2','3','−','0',',','%','+','(',')','^','='];
    const s=sheet('Calculadora','<input class="x11in x11cd" id="x11-ce" inputmode="decimal" placeholder="0" aria-label="Expressão"><div class="x11cr" id="x11-cr" aria-live="polite"></div><div class="x11keys">'+K.map(k=>'<button type="button" data-k="'+k+'" class="'+(k==='='?'eq':/[÷×−+%^()]/.test(k)?'op':'')+'">'+k+'</button>').join('')+'<button type="button" data-k="C" class="cl">Apagar</button><button type="button" data-k="⌫" class="cl">⌫</button></div><h3 class="x11h3">Histórico</h3><ol class="x11hist" id="x11-ch"></ol>');
    const e=s.sh.querySelector('#x11-ce'),r=s.sh.querySelector('#x11-cr'),hl=s.sh.querySelector('#x11-ch');
    const hist=()=>{const H=ls.get('x11-calc',[]);hl.innerHTML=H.map(x=>'<li><button type="button" data-h="'+esc(x.e)+'">'+esc(x.e)+' = <b>'+esc(x.r)+'</b></button></li>').join('')||'<li class="x8sub">As contas aparecem aqui.</li>';hl.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{e.value=b.dataset.h;live();});};
    const live=()=>{try{r.textContent=e.value?'= '+fmt(calcEval(e.value.replace(/−/g,'-'))):'';}catch(_){r.textContent='';}};
    const eq=()=>{try{const v=fmt(calcEval(e.value.replace(/−/g,'-')));const H=ls.get('x11-calc',[]);H.unshift({e:e.value,r:v});ls.set('x11-calc',H.slice(0,20));e.value=String(v).replace(/\s/g,'');r.textContent='';hist();}catch(_){r.textContent='Conta incompleta';}};
    s.sh.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='=')eq();else if(k==='C'){e.value='';live();}else if(k==='⌫'){e.value=e.value.slice(0,-1);live();}else{e.value+=k;live();}});
    e.oninput=live;e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();eq();}};hist();}
  /* --- modo foco (pomodoro) --- */
  /* 9.16: escolhe-se o que se vai praticar, e o tempo acaba mesmo com a folha fechada (antes ficava parado e não avisava). No fim diz-se o que se fez. */
  let FT=null;
  const fhoje=()=>(ls.get('x11-focus',{})[today()])||0;
  function ffim(){const F0=FT;if(!F0)return;clearInterval(F0.iv);FT=null;let m='Pausa acabada.';
    if(F0.min>=25){const F=ls.get('x11-focus',{});F[today()]=(F[today()]||0)+1;ls.set('x11-focus',F);const I=allItems().filter(i=>i&&i.ts>=F0.ini&&i.ts<=F0.end),c=I.filter(i=>i.ok).length;
      m='Acabaram os '+F0.min+' minutos. '+(I.length?'Fizeste '+pl(I.length,'exercício','exercícios')+', '+(c===1?'1 certo':c+' certos')+'. ':'')+'Descansa cinco.';}
    const st=document.querySelector('#x11-fs');if(st){st.textContent=m;fpinta();if(X8.confetti&&F0.min>=25)X8.confetti(40);}else toast(m);
    try{if(typeof tone==='function'&&typeof SND!=='undefined')tone(SND.win);}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}}
  let FMIN=25;
  function fpinta(){const t=document.querySelector('#x11-ft');if(!t)return;const q=x=>document.querySelector(x),left=FT?Math.max(0,FT.end-Date.now()):FMIN*6e4,sec=Math.ceil(left/1e3);
    t.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');q('#x11-fbar').style.transform='scaleX('+(FT?1-left/(FT.min*6e4):0)+')';
    q('#x11-fgo').hidden=!!FT;q('#x11-fst').hidden=!FT;q('#x11-fop').hidden=!!FT;const c=q('#x11-fc');if(c)c.textContent=fhoje();}
  async function focus(){const x=FOCO.id(),M=await FOCO.modelo(x),G=[];if(FT)FMIN=FT.min;
    if(M&&M.seg)G.push(['seguir',M.seg.lab]);if(M&&M.rever)G.push(['rever','Rever os erros']);G.push(['papel','Estudar fora da app']);let que=G[0][0];
    const s=sheet('Modo foco','<div class="x11foc">'+NEX8('pensar',90)+'<div id="x11-fop"><div class="x11fmode" role="group" aria-label="Quanto tempo">'+[[25,'25 minutos'],[50,'50 minutos'],[5,'Pausa de 5']].map(([m,n])=>'<button type="button" data-m="'+m+'" aria-pressed="'+(m===FMIN)+'"'+(m===FMIN?' class="on"':'')+'>'+n+'</button>').join('')+'</div><p class="x11fq">O que vais fazer?</p><div class="x11fmode" role="group" aria-label="O que vais fazer">'+G.map(([k,n],i)=>'<button type="button" data-fq="'+k+'" aria-pressed="'+!i+'"'+(i?'':' class="on"')+'>'+esc(n)+'</button>').join('')+'</div></div><div class="x11ft" id="x11-ft"></div><div class="x11fb"><i id="x11-fbar"></i></div><p class="x8sub" id="x11-fs" role="status">'+(FT?'A contar. Podes fechar: avisamos-te quando acabar.':'Podes fechar esta folha: o tempo continua a contar enquanto a app estiver aberta.')+'</p><div class="x10btns"><button type="button" class="x8p w" id="x11-fgo">Começar</button><button type="button" class="x8p gh" id="x11-fst">Parar</button></div><p class="x11fcount">Sessões de foco hoje: <b id="x11-fc"></b></p></div>',{onClose:()=>{}});
    const marca=(sel,b)=>s.sh.querySelectorAll(sel).forEach(y=>{y.classList.toggle('on',y===b);y.setAttribute('aria-pressed',String(y===b));}),op=s.sh.querySelectorAll('[data-fq]'),st=s.sh.querySelector('#x11-fs');
    const pausa=()=>{const p=FMIN===5;s.sh.querySelector('.x11fq').hidden=p;op[0].parentNode.hidden=p;};
    s.sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{FMIN=+b.dataset.m;marca('[data-m]',b);pausa();fpinta();});op.forEach(b=>b.onclick=()=>{que=b.dataset.fq;marca('[data-fq]',b);});
    s.sh.querySelector('#x11-fgo').onclick=()=>{if(FT)return;const a=Date.now();FT={ini:a,end:a+FMIN*6e4,min:FMIN,iv:setInterval(()=>{if(FT&&Date.now()>=FT.end)ffim();else fpinta();},500)};
      if(FMIN===5||que==='papel'){st.textContent='A contar. Podes fechar: avisamos-te quando acabar.';fpinta();s.sh.querySelector('#x11-fst').focus();return;}
      s.close();toast(FMIN+' minutos a contar. Avisamos-te quando acabarem.');if(que==='rever'){if(x==='mat')startSess('rev');else XD.fazer(x,'rev');}else if(x==='mat')openNode(M.seg.id);else XD.ficha(x,M.seg.id);};
    s.sh.querySelector('#x11-fst').onclick=()=>{if(FT){clearInterval(FT.iv);FT=null;}st.textContent='Parado.';fpinta();s.sh.querySelector('#x11-fgo').focus();};pausa();fpinta();}
  /* --- pesquisa --- */
  /* 9.0: a pesquisa é a de toda a PRONEX (comum/procurar.js); aqui juntam-se os exercícios, as fórmulas, as ferramentas e as pessoas */
  const FERR=[['Fichas de treino','fic','ficha'],['Encontra o erro','err','lupa'],['Mapa de domínio','dom','mapa'],['Plano de estudo','plan','calendario'],['Calculadora','calc','calculadora'],['Glossário','glo','livro'],['Modo foco','foc','cronometro'],['O teu mês','ret','calendario'],['Os teus pontos','pts','xp'],['Cartões de memória','fc','cartoes']];
  function search(texto){pxProcurar({base:'../',study:/\/pronex_study\//.test(location.pathname)?'pronex_study/':'pronex/',texto:typeof texto==='string'?texto:'',extra:async v=>{
    const R=[],n=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),L=v.length<2?[]:await AULAS.procurar(v);
    L.filter(a=>a.d==='mat').slice(0,6).forEach(a=>R.push({g:'Aulas',t:a.nome,s:'Matemática',p:'mat',f:()=>AULAS.abrir('mat',a.id)}));
    active().forEach(t=>{const T=TYPES[t];if(n(T.n+' '+T.t).includes(v))R.push({g:'Exercícios',t:T.n,s:'Matemática',p:'mat',f:()=>startSess('tipo',t)});});
    Object.keys(HELP).forEach(k=>{if(n(HELP[k].n).includes(v))R.push({g:'Fórmulas',t:HELP[k].n,s:'',p:'calculadora',f:()=>formula(k)});});
    FERR.forEach(([t,k,p])=>{if(n(t).includes(v))R.push({g:'Ferramentas',t,s:'',p,f:()=>tool(k)});});
    if(typeof INSTR!=='undefined')Object.keys(INSTR.T).forEach(d=>{if(d!=='mat'&&n(INSTR.nome(d)+' '+INSTR.frase(d)).includes(v))R.push({g:'Ferramentas',t:INSTR.nome(d),s:INSTR.frase(d),p:INSTR.peca(d),f:()=>INSTR.ferramenta(d)});});
    if(typeof PERFIS!=='undefined')Object.keys(PERFIS).forEach(u=>{const p=PERFIS[u];if(p&&p.nick&&n(p.nick).includes(v))R.push({g:'Pessoas',t:String(p.nick),s:p.curso||'',p:'perfil',f:()=>openUser(u)});});
    return R;}});}
  function formula(k){const H=HELP[k];sheet(esc(H.n),'<div class="fcard x11f">'+H.f+'</div>'+(H.steps?'<ol class="x11ol">'+H.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>':'')+(H.trap?'<p class="x11trap"><b>Cuidado:</b> '+H.trap+'</p>':''));}
  /* --- retrospetiva do mês --- */
  function retro(){const d=new Date(),ym=today().slice(0,7);const days=HIST.filter(x=>x.date&&x.date.startsWith(ym));const items=days.flatMap(x=>realItems?realItems(x.items||[]):(x.items||[]));const ok=items.filter(i=>i.ok).length;
    const best=days.reduce((m,x)=>(x.items||[]).length>(m?(m.items||[]).length:0)?x:m,null);const byT={};items.forEach(i=>{const T=TYPES[i.t];if(T)byT[T.t]=(byT[T.t]||0)+1;});const topT=Object.keys(byT).sort((a,b)=>byT[b]-byT[a])[0];
    const mes=d.toLocaleDateString('pt-PT',{month:'long'});
    const cards=[['Exercícios em '+mes,items.length,items.length?'Um a um, isto soma.':'Ainda nada este mês. Começa hoje.'],['Acertaste',items.length?Math.round(ok/items.length*100)+'%':'—',pl(ok,'resposta certa','respostas certas')],['Dias a estudar',days.length,'de '+d.getDate()+' dias deste mês'],['O teu melhor dia',best?(best.items||[]).length:'—',best?new Date(best.date+'T12:00').toLocaleDateString('pt-PT',{day:'numeric',month:'long'}):'—'],['Tema preferido',topT||'—',topT?pl(byT[topT],'exercício','exercícios'):'']];
    sheet('O teu mês','<div class="x11ret">'+cards.map((c,i)=>'<div class="x11rc c'+i+'"><span>'+esc(c[0])+'</span><b>'+esc(String(c[1]))+'</b><em>'+esc(c[2])+'</em></div>').join('')+'</div><div class="x11rn">'+NEX8(items.length>=50?'festejar':'incentivar',80)+'<p>'+(items.length>=100?'Mês de campeão. Continua assim.':items.length>=30?'Bom ritmo. Mais um pouco e chegas aos 100.':'Cada dia conta. Tenta fazer o objetivo todos os dias.')+'</p></div>');}
  /* --- objetivo pessoal --- */
  function goalEdit(){const G=ls.get('x11-goal',{});const s=sheet('O meu objetivo','<p class="x8sub">Escreve o que queres conseguir. Aparece em Hoje, para te lembrar.</p><label class="x11lab">Objetivo<input class="x11in" id="x11-gt" maxlength="80" placeholder="Ex.: subir a nota de Matemática" value="'+esc(G.t||'')+'"></label><div class="x11two"><label class="x11lab">Nota atual<input class="x11in" id="x11-ga" type="number" min="0" max="20" value="'+esc(G.a!=null?G.a:'')+'"></label><label class="x11lab">Nota que queres<input class="x11in" id="x11-gb" type="number" min="0" max="20" value="'+esc(G.b!=null?G.b:'')+'"></label></div><div class="x10btns"><button type="button" class="x8p w" id="x11-gs">Guardar</button>'+(G.t?'<button type="button" class="x8p gh" id="x11-gx">Tirar objetivo</button>':'')+'</div>');
    s.sh.querySelector('#x11-gs').onclick=()=>{const t=s.sh.querySelector('#x11-gt').value.trim(),a=s.sh.querySelector('#x11-ga').value,b=s.sh.querySelector('#x11-gb').value;ls.set('x11-goal',t?{t,a:a===''?null:Math.max(0,Math.min(20,+a)),b:b===''?null:Math.max(0,Math.min(20,+b))}:{});s.close();renderHome();toast('Objetivo guardado.');};
    const x=s.sh.querySelector('#x11-gx');if(x)x.onclick=()=>{ls.set('x11-goal',{});s.close();refresh();};}
  /* --- exame cronometrado --- */
  function exam(){const s=sheet('Modo exame','<div class="x11empty">'+NEX8('pensar',96)+'<b>14 perguntas, como no teste</b><p>Escolhe o tempo. Quando acabar, vês logo o resultado. Não há dicas nem tutor durante o exame.</p><div class="x11fmode" role="group"><button type="button" data-d="30">30 min</button><button type="button" data-d="45" class="on">45 min</button><button type="button" data-d="90">90 min</button></div><button type="button" class="x8p w" id="x11-eg">Começar exame</button></div>');let dur=45;
    s.sh.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{dur=+b.dataset.d;s.sh.querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('on',x===b));});
    s.sh.querySelector('#x11-eg').onclick=()=>{s.close();startSess('sim');if(st.sess){st.sess.exam={end:Date.now()+dur*6e4,dur};st.sess.title='Exame · '+dur+' min';save();renderPlay();}};}
  let EXI=null;
  function examTick(){const S=st.sess;const el=document.getElementById('x11-et');if(!S||!S.exam||!el){clearInterval(EXI);EXI=null;return;}const left=S.exam.end-Date.now();
    if(left<=0){clearInterval(EXI);EXI=null;el.textContent='0:00';delete S.exam;save();document.body.classList.remove('x11exam');
      if(!S.list.some(([t,n])=>st.ans[K(t,n)]!==undefined)){st.sess=null;save();go('home');sheet('Tempo esgotado','<div class="x11empty">'+NEX8('triste',90)+'<b>Acabou o tempo sem respostas</b><p>Não respondeste a nenhuma pergunta. Tenta outra vez com mais tempo.</p></div>');return;}sheet('Tempo esgotado','<div class="x11empty">'+NEX8('incentivar',90)+'<b>Acabou o tempo do exame</b><p>As perguntas que ficaram por responder contam como não feitas.</p><button type="button" class="x8p w" id="x11-er">Ver resultado</button></div>').sh.querySelector('#x11-er').onclick=()=>{document.querySelector('.x11sh .x11x').click();showResult(S);};return;}
    const m=Math.floor(left/6e4),s=Math.floor(left/1e3)%60;el.textContent=m+':'+String(s).padStart(2,'0');el.classList.toggle('warn',left<5*6e4);}
  /* --- ferramentas (hub) --- */
  function tool(k){({aul:()=>AULAS.abrirIndice(FOCO.id()),fic:()=>X13.fichas(),err:()=>X13.err(),exam,dom:mastery,plan,sum:summaries,glo:glossary,calc,foc:focus,ret:retro,goal:goalEdit,find:search,fc:()=>X10.open(),tut:()=>{commTab='ai';go('comm');},defs:()=>{profTab='defs';go('profile');},pts:()=>X16.points()}[k]||(()=>{}))();}
  /* --- subida de nível --- */
  function checkLevel(){try{if(view==='play'||view==='disc'&&document.querySelector('#v-disc .xdplay'))return;const n=stats().lv.n,prev=ls.get('x11-lv',null);if(prev===null){ls.set('x11-lv',n);return;}if(n>prev){ls.set('x11-lv',n);const s=sheet('Subiste de nível!','<div class="x11empty x11lvup">'+pxNex('coroa',150,true,'corpo')+'<div class="x11lvn">'+n+'</div><b>Nível '+n+' · '+esc(LV[Math.min(n-1,LV.length-1)])+'</b><p>Continua a treinar para chegares a '+esc(LV[Math.min(n,LV.length-1)])+'.</p><button type="button" class="x8p w" id="x11-lok">Continuar</button></div>');s.sh.querySelector('#x11-lok').onclick=s.close;if(X8.confetti)X8.confetti(80);try{if(typeof tone==='function'&&typeof SND!=='undefined')tone(SND.win);}catch(e){}}else if(n<prev)ls.set('x11-lv',n);}catch(e){}}
  /* --- acessibilidade --- */
  // 9.6: o tamanho, o contraste, a letra e a poupança valem na app toda (comum/movimento.js); as chaves antigas continuam a ser escritas
  const A11={rm:ls.get('x11-rm',false)};
  function applyA11y(){const v=pxLeitura.v;document.body.classList.toggle('x11hc',!!v.c);document.body.classList.toggle('x11rm',!!A11.rm);}
  function a11yHTML(){return'<div class="x8card x11a11y"><h3 aria-level="2">Acessibilidade</h3>'+pxLeituraCartao('<label class="x8row"><div><b>Reduzir movimento</b><span>Sem animações do Nex nem transições</span></div><input type="checkbox" class="x11sw" id="x11-rm"'+(A11.rm?' checked':'')+'></label>')+'</div>';}
  function bindA11y(el){pxLeituraLigar(el,k=>{ls.set('x11-fs',pxLeitura.v.t);ls.set('x11-hc',!!pxLeitura.v.c);applyA11y();if(k==='t')renderProfile();});const rm=el.querySelector('#x11-rm');if(rm)rm.onchange=()=>{A11.rm=rm.checked;ls.set('x11-rm',A11.rm);applyA11y();};}
  /* --- conquistas --- */
  // cada conquista tem a sua peça (comum/objetos/); por ganhar, a peça fica sem cor
  const PCONQ={first:'feito',g1:'alvo',s3:'ofensiva',s7:'calendario',c50:'xp',c200:'foguetao',sim:'ficha',sim12:'trofeu',ele:'matematica',fin:'moeda',ai:'lupa',chat:'comunidade'};
  function medals(el){el.querySelectorAll('.badges .badge').forEach((b,i)=>{const B=BADGES[i],bi=b.querySelector('.bi');if(B&&bi)bi.outerHTML='<span class="pxcq">'+pxPeca(PCONQ[B.id]||'trofeu',64)+'</span>';});}
  /* --- atalhos do ícone (?a=) --- */
  function shortcut(){try{const a=new URLSearchParams(location.search).get('a');if(!a)return;history.replaceState(null,'',location.pathname);setTimeout(()=>{if(document.getElementById('x8onb'))return;if(a==='praticar')startSess(weakTypes(1).length?'weak':'mix');else if(a==='cartoes')X10.open();else if(a==='tutor'){commTab='ai';go('comm');}else if(a==='exame')exam();},1200);}catch(e){}}
  return{tool,procurar:search,checkLevel,examTick:()=>{if(!EXI)EXI=setInterval(examTick,500);examTick();},a11yHTML,bindA11y,applyA11y,medals,shortcut,calcEval,sheet};
})();
X11.applyA11y();
{const _rp2=renderPlay;renderPlay=function(){const r=_rp2.apply(this,arguments);try{const S=st.sess,pc=document.getElementById('p-count');document.body.classList.toggle('x11exam',!!(S&&S.exam&&S.exam.end>Date.now()));if(S&&S.exam&&pc&&!document.getElementById('x11-et')){pc.insertAdjacentHTML('beforeend',' · <span class="x11et" id="x11-et"></span>');X11.examTick();}}catch(e){}return r;};}
{const _rc4=renderChrome;renderChrome=function(){const r=_rc4.apply(this,arguments);X11.checkLevel();return r;};}
{const _rp3=renderProfile;renderProfile=function(){const r=_rp3.apply(this,arguments);try{const el=document.getElementById('v-profile');X11.medals(el);if(profTab==='defs'&&!el.querySelector('.x11a11y')){const cards=el.querySelectorAll('.x8card');const after=cards[cards.length-1];if(after){after.insertAdjacentHTML('afterend',X11.a11yHTML());X11.bindA11y(el);}}}catch(e){}return r;};}
{const _go=go;go=function(v){const changed=v!==view;const r=_go.apply(this,arguments);try{if(changed){const sec=document.querySelector('[data-view="'+v+'"]');if(sec){sec.classList.remove('x11enter');void sec.offsetWidth;sec.classList.add('x11enter');}}}catch(e){}return r;};}
/* 1.25: as vistas «rank» e «nex» abrem este ecrã no separador certo. 9.13: a conversa, os grupos de estudo e o Mural passaram para a Comunidade (pronex_link/):
   o endereço antigo (#conversa) leva lá, sem ficar no «voltar». */
function irComunidade(h){location.replace('../pronex_link/'+(h||'#sala/ca~geral'));}
{const _goP=go;go=function(v){if(v==='rank'){commTab='rank';v='comm';}else if(v==='nex'){commTab='ai';v='comm';}else if(v==='social'){irComunidade();return;}
  const r=_goP.call(this,v);try{renderChrome();}catch(e){}return r;};}
{const _rcS=renderComm;renderComm=function(){if(commTab==='mural'||commTab==='chat')lastSocial=commTab;const r=_rcS.apply(this,arguments);try{
  const el=document.getElementById('v-comm'),ph=el.querySelector('.pagehead'),seg=el.querySelector('.sect > .seg');el.classList.toggle('x25chatmode',commTab==='chat');el.classList.toggle('nxmode',commTab==='ai');
  if(commTab==='rank'||commTab==='ai'){if(seg)seg.remove();if(ph)ph.remove();}
  else{if(seg){seg.querySelectorAll('[data-ct="rank"],[data-ct="ai"]').forEach(b=>b.remove());const c=seg.querySelector('[data-ct="chat"]');if(c){seg.prepend(c);}}}
  try{renderChrome();}catch(e){}}catch(e){}return r;};}
/* 1.25: ações de uma mensagem num menu (antes «apagar/denunciar» em texto pequeno em todas) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-more]');if(!b)return;e.preventDefault();const box=b.closest('.msg')||b.parentElement,del=box.querySelector('[data-del]'),rp=box.querySelector('[data-rep]');
  if(typeof X11==='undefined'){(del||rp)&&(del||rp).click();return;}
  const sh=X11.sheet('Mensagem','<div class="x25acts">'+(del?'<button type="button" class="x8p gh w" id="x25-del">Apagar mensagem</button>':'')+(rp?'<button type="button" class="x8p gh w" id="x25-rep">Denunciar mensagem</button>':'')+'<button type="button" class="x8p l w" id="x25-x">Cancelar</button></div>');
  const q=id=>sh.sh.querySelector(id);if(q('#x25-del'))q('#x25-del').onclick=()=>{sh.close();del.click();};if(q('#x25-rep'))q('#x25-rep').onclick=()=>{sh.close();rp.click();};q('#x25-x').onclick=sh.close;});
/* 1.25: «O que estudas?» — o ano e as disciplinas. Usado no Início (ordem), nas disciplinas (ano aberto) e no Nex. */
function estudoGet(){try{return JSON.parse(localStorage.getItem('x25-estudo')||'null');}catch(e){return null;}}
X11.shortcut();
