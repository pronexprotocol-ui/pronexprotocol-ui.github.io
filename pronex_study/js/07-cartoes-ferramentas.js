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
    if(FC.i>=FC.list.length){const n=FC.list.length;o.innerHTML='<div class="x10in x10end">'+NEX8(FC.ok===n?'festejar':'incentivar',150)+'<h2>'+(FC.ok===n?'Sabias todos!':'Ronda feita')+'</h2><p>Sabias <b>'+FC.ok+'</b> de '+n+'. Os que falhaste voltam amanhã; os que sabias voltam daqui a uns dias.</p><div class="x10btns"><button type="button" class="x8p w" id="x10-more">Mais cartões</button><button type="button" class="x8p gh" id="x10-x">Fechar</button></div></div>';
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
  /* 5.0: os emblemas das ligas são peças 3D (comum/pecas/liga_*.webp) */
  function emblem(name,size){const w=size||48;return pxPeca(PXL[name]||'liga_bronze',w,'x10emb').replace('alt=""','alt="Emblema da liga '+esc(name)+'"');}
  function ladder(){if(typeof TIERS==='undefined')return;const me=tierOf(stats().xp);document.querySelectorAll('.x10lad,.x10lad-bg').forEach(e=>e.remove());const bg=document.createElement('div');bg.className='x8sheet-bg x10lad-bg';const sh=document.createElement('div');sh.className='x8sheet x10lad';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Ligas');
    sh.innerHTML='<span class="grab"></span><h2 style="margin:4px 0 4px">As ligas</h2><p class="x8sub" style="margin:0 0 14px">Sobes de liga com o XP que ganhas esta semana. Tudo recomeça à segunda-feira.</p><div class="x10tiers">'+TIERS.map(t=>'<div class="x10tier'+(t[1]===me.name?' me':'')+'">'+emblem(t[1],52)+'<div><b style="color:'+t[2]+'">Liga '+t[1]+'</b><span>'+(t[0]?'a partir de '+t[0]+' XP':'onde todos começam')+'</span></div>'+(t[1]===me.name?'<em>Estás aqui</em>':'')+'</div>').join('')+'</div><button type="button" class="x8p w" style="width:100%;margin-top:14px" id="x10-lok">Percebi</button>';
    document.body.appendChild(bg);document.body.appendChild(sh);const cl=()=>{sh.remove();bg.remove();};bg.onclick=cl;sh.querySelector('#x10-lok').onclick=cl;}
  /* --- Avatares do Nex --- */
  const AV=[['#9178E6','#B3A2FF','#2A2350','normal'],['#2DD4A0','#8CF0CF','#0F3A30','festejar'],['#FF7A3D','#FFB08A','#3D1E10','incentivar'],['#E879C0','#F5B3DD','#3A1530','normal'],['#4F8CFF','#9DBFFF','#122650','festejar'],['#FFC93C','#FFE39A','#3D300B','incentivar'],['#7FE7FF','#C5F5FF','#0D3540','normal'],['#F4F2FF','#FFFFFF','#2A2D45','festejar']];
  function avSvg(a){let s=NEX(a[3],200).replace(/#9178E6/gi,a[0]).replace(/#B3A2FF/gi,a[1]);if(a[0]==='#FFC93C')s=s.replace(/fill="#FFC93C"([^>]*stroke="#090C18" stroke-width="5")/,'fill="#FF7A3D"$1');
    s=s.replace(/<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><rect width="160" height="160" fill="'+a[2]+'"/><svg x="14" y="12" width="132" height="136" viewBox="-8 -8 216 222">'+s+'</svg></svg>';}
  function avPng(a){return new Promise((res,rej)=>{const u=URL.createObjectURL(new Blob([avSvg(a)],{type:'image/svg+xml'}));const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;c.getContext('2d').drawImage(im,0,0,160,160);URL.revokeObjectURL(u);let d=c.toDataURL('image/webp',.9);if(!/^data:image\/webp/.test(d))d=c.toDataURL('image/png');res(d);};im.onerror=e=>{URL.revokeObjectURL(u);rej(e);};im.src=u;});}
  function avRow(){return'<div class="x10avs" role="group" aria-label="Avatares do Nex"><span class="x10avl">Ou escolhe um Nex</span>'+AV.map((a,i)=>'<button type="button" class="x10av" data-x10av="'+i+'" aria-label="Avatar Nex '+(i+1)+'" style="background:'+a[2]+'">'+NEX(a[3],40).replace(/#9178E6/gi,a[0]).replace(/#B3A2FF/gi,a[1])+'</button>').join('')+'</div>';}
  function bindAv(el){el.querySelectorAll('[data-x10av]').forEach(b=>b.onclick=async()=>{try{b.disabled=true;ME.foto=await avPng(AV[+b.dataset.x10av]);saveMeLocal();lastSync='';syncProfile();if(typeof logEv==='function')logEv('avatar-nex');renderProfile();renderChrome();toast('Avatar atualizado.');}catch(e){b.disabled=false;toast('Não foi possível usar este avatar.');}});}
  return{open,tileInfo,dueCount:()=>dueList().length,emblem,ladder,avRow,bindAv,avPng,AV};
})();
{const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const m=document.querySelector('#v-home .x8modes');if(m&&!m.querySelector('[data-x10]')){m.insertAdjacentHTML('beforeend','<button type="button" class="x8mode x10tile" data-x10="fc" ><span class="mp">'+pxPeca('cartoes',52)+'</span><b>Cartões de memória</b><span>'+X10.tileInfo()+'</span></button>');m.querySelector('[data-x10]').onclick=()=>X10.open();}}catch(e){}return r;};}
{const _rc3=renderComm;renderComm=function(){const r=_rc3.apply(this,arguments);try{if(commTab==='rank'){const L=document.querySelector('#v-comm .card.league');if(L&&!L.querySelector('.x10emb')&&typeof tierOf==='function'){const t=tierOf(stats().xp);L.insertAdjacentHTML('afterbegin','<button type="button" class="x10embb" aria-label="Ver as ligas">'+X10.emblem(t.name,58)+'</button>');L.querySelector('.x10embb').onclick=X10.ladder;}}}catch(e){}return r;};}
{const _rp=renderProfile;renderProfile=function(){const r=_rp.apply(this,arguments);try{const el=document.getElementById('v-profile');const ph=el&&el.querySelector('.phrow');if(ph&&!el.querySelector('.x10avs')){ph.insertAdjacentHTML('afterend',X10.avRow());X10.bindAv(el);}}catch(e){}return r;};}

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
    Object.keys(temas).forEach(tm=>{h+='<h3 class="x11h3">'+esc(tm)+'</h3><div class="x11grid">'+temas[tm].map(t=>{const a=agg[t],l=lvl(a);return'<button type="button" class="x11cell m'+l+'" data-x11t="'+t+'"><b>'+esc(TYPES[t].n)+'</b><span>'+(a?Math.round(a.o/a.d*100)+'% · '+a.d+' feitos':'por fazer')+'</span></button>';}).join('')+'</div>';});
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
  let FT=null;
  function focus(){const s=sheet('Modo foco','<div class="x11foc">'+NEX8('pensar',90)+'<div class="x11fmode" role="group"><button type="button" data-m="25" class="on">Foco 25 min</button><button type="button" data-m="5">Pausa 5 min</button><button type="button" data-m="50">Foco 50 min</button></div><div class="x11ft" id="x11-ft">25:00</div><div class="x11fb"><i id="x11-fbar"></i></div><p class="x8sub" id="x11-fs">Põe o telemóvel de lado e estuda só isto. O Nex avisa quando acabar.</p><div class="x10btns"><button type="button" class="x8p w" id="x11-fgo">Começar</button><button type="button" class="x8p gh" id="x11-fst">Parar</button></div><p class="x11fcount">Sessões de foco hoje: <b id="x11-fc">'+((ls.get('x11-focus',{})[today()])||0)+'</b></p></div>',{onClose:()=>{}});
    let min=25;const t=s.sh.querySelector('#x11-ft'),bar=s.sh.querySelector('#x11-fbar'),st_=s.sh.querySelector('#x11-fs');
    const show=()=>{if(!FT){t.textContent=String(min).padStart(2,'0')+':00';bar.style.width='0';return;}const left=Math.max(0,FT.end-Date.now()),m=Math.floor(left/6e4),sec=Math.floor(left/1e3)%60;t.textContent=String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');bar.style.width=Math.round((1-left/(FT.min*6e4))*100)+'%';};
    s.sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(FT)return;min=+b.dataset.m;s.sh.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));show();});
    s.sh.querySelector('#x11-fgo').onclick=()=>{if(FT)return;FT={end:Date.now()+min*6e4,min,iv:setInterval(()=>{if(!document.body.contains(t)){return;}show();if(Date.now()>=FT.end){clearInterval(FT.iv);const was=FT.min;FT=null;show();if(was>=25){const F=ls.get('x11-focus',{});F[today()]=(F[today()]||0)+1;ls.set('x11-focus',F);const c=s.sh.querySelector('#x11-fc');if(c)c.textContent=F[today()];}st_.textContent=was>=25?'Boa! Sessão de foco feita. Faz uma pausa de 5 minutos.':'Pausa acabada. Voltamos?';try{if(typeof tone==='function'&&typeof SND!=='undefined')tone(SND.win);}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}if(X8.confetti&&was>=25)X8.confetti(40);}},500)};st_.textContent='A contar. Não mudes de app.';show();};
    s.sh.querySelector('#x11-fst').onclick=()=>{if(FT){clearInterval(FT.iv);FT=null;}st_.textContent='Parado.';show();};show();}
  /* --- pesquisa --- */
  function search(){const s=sheet('Pesquisar','<input class="x11in" id="x11-sq" type="search" placeholder="Matéria, ecrãs, colegas, pedidos…" aria-label="Pesquisar" autofocus><div id="x11-sr" class="x11sr"></div>');const q=s.sh.querySelector('#x11-sq'),out=s.sh.querySelector('#x11-sr');
    const run=()=>{const v=q.value.trim().toLowerCase();if(v.length<2){out.innerHTML='<p class="x8sub">Escreve pelo menos 2 letras.</p>';return;}const R=[],fora=pxDestinosHTML(q.value);
      active().forEach(t=>{const T=TYPES[t];if((T.n+' '+T.t).toLowerCase().includes(v))R.push(['Exercício',T.n,T.t,'t'+t]);});
      Object.keys(HELP).forEach(k=>{const H=HELP[k];if((H.n+' '+strip(H.f)).toLowerCase().includes(v))R.push(['Fórmula',H.n,H.t,'h'+k]);});
      if(typeof PERFIS!=='undefined')Object.keys(PERFIS).forEach(u=>{const p=PERFIS[u];if(p&&p.nick&&String(p.nick).toLowerCase().includes(v))R.push(['Colega',String(p.nick),p.curso||'','u'+u]);});
      [['Fichas de treino','fic'],['Encontra o erro','err'],['Tema claro','defs'],['Cartões de memória','fc'],['Mapa de domínio','dom'],['Plano de estudo','plan'],['Calculadora','calc'],['Glossário','glo'],['Modo foco','foc'],['Retrospetiva do mês','ret'],['Tutor Nex','tut'],['Definições','defs']].forEach(([n,k])=>{if(n.toLowerCase().includes(v))R.push(['Ferramenta',n,'','x'+k]);});
      out.innerHTML=fora+R.slice(0,30).map(r=>'<button type="button" class="x11ri" data-r="'+esc(r[3])+'"><em>'+r[0]+'</em><b>'+esc(r[1])+'</b><span>'+esc(r[2])+'</span></button>').join('');
      out.querySelectorAll('.pxr a').forEach(a=>a.addEventListener('click',()=>s.close()));out.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=b.dataset.r,k=r.slice(1);s.close();if(r[0]==='t')startSess('tipo',+k);else if(r[0]==='h')formula(k);else if(r[0]==='u')openUser(k);else tool(k);});};
    q.oninput=run;run();setTimeout(()=>q.focus(),50);}
  function formula(k){const H=HELP[k];sheet(esc(H.n),'<div class="fcard x11f">'+H.f+'</div>'+(H.steps?'<ol class="x11ol">'+H.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>':'')+(H.trap?'<p class="x11trap"><b>Cuidado:</b> '+H.trap+'</p>':''));}
  /* --- retrospetiva do mês --- */
  function retro(){const d=new Date(),ym=d.toISOString().slice(0,7);const days=HIST.filter(x=>x.date&&x.date.startsWith(ym));const items=days.flatMap(x=>realItems?realItems(x.items||[]):(x.items||[]));const ok=items.filter(i=>i.ok).length;
    const best=days.reduce((m,x)=>(x.items||[]).length>(m?(m.items||[]).length:0)?x:m,null);const byT={};items.forEach(i=>{const T=TYPES[i.t];if(T)byT[T.t]=(byT[T.t]||0)+1;});const topT=Object.keys(byT).sort((a,b)=>byT[b]-byT[a])[0];
    const mes=d.toLocaleDateString('pt-PT',{month:'long'});
    const cards=[['Exercícios em '+mes,items.length,items.length?'Um a um, isto soma.':'Ainda nada este mês. Começa hoje.'],['Acertaste',items.length?Math.round(ok/items.length*100)+'%':'—',ok+' respostas certas'],['Dias a estudar',days.length,'de '+d.getDate()+' dias deste mês'],['O teu melhor dia',best?(best.items||[]).length:'—',best?new Date(best.date+'T12:00').toLocaleDateString('pt-PT',{day:'numeric',month:'long'}):'—'],['Tema preferido',topT||'—',topT?byT[topT]+' exercícios':'']];
    const s=sheet('O teu mês','<div class="x11ret">'+cards.map((c,i)=>'<div class="x11rc c'+i+'"><span>'+esc(c[0])+'</span><b>'+esc(String(c[1]))+'</b><em>'+esc(c[2])+'</em></div>').join('')+'</div><div class="x11rn">'+NEX8(items.length>=50?'festejar':'incentivar',80)+'<p>'+(items.length>=100?'Mês de campeão. Continua assim.':items.length>=30?'Bom ritmo. Mais um pouco e chegas aos 100.':'Cada dia conta. Tenta fazer o objetivo todos os dias.')+'</p></div>');}
  /* --- objetivo pessoal --- */
  function goalEdit(){const G=ls.get('x11-goal',{});const s=sheet('O meu objetivo','<p class="x8sub">Escreve o que queres conseguir. Aparece no início para te lembrar.</p><label class="x11lab">Objetivo<input class="x11in" id="x11-gt" maxlength="80" placeholder="Ex.: subir a nota de Matemática" value="'+esc(G.t||'')+'"></label><div class="x11two"><label class="x11lab">Nota atual<input class="x11in" id="x11-ga" type="number" min="0" max="20" value="'+esc(G.a!=null?G.a:'')+'"></label><label class="x11lab">Nota que queres<input class="x11in" id="x11-gb" type="number" min="0" max="20" value="'+esc(G.b!=null?G.b:'')+'"></label></div><div class="x10btns"><button type="button" class="x8p w" id="x11-gs">Guardar</button>'+(G.t?'<button type="button" class="x8p gh" id="x11-gx">Tirar objetivo</button>':'')+'</div>');
    s.sh.querySelector('#x11-gs').onclick=()=>{const t=s.sh.querySelector('#x11-gt').value.trim(),a=s.sh.querySelector('#x11-ga').value,b=s.sh.querySelector('#x11-gb').value;ls.set('x11-goal',t?{t,a:a===''?null:Math.max(0,Math.min(20,+a)),b:b===''?null:Math.max(0,Math.min(20,+b))}:{});s.close();renderHome();toast('Objetivo guardado.');};
    const x=s.sh.querySelector('#x11-gx');if(x)x.onclick=()=>{ls.set('x11-goal',{});s.close();renderHome();};}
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
  const TOOLS=[['exam','Modo exame','Com tempo, como no teste','cal','var(--x8-coral)'],['fic','Fichas de treino','Como as do professor','book','#5FA0FC'],['err','Encontra o erro','Corrige a resolução','target','#E879C0'],['dom','Mapa de domínio','O que já sabes','target','var(--x8-green)'],['plan','Plano até ao teste','O que fazer em cada dia','check','var(--x8-blue)'],['sum','Resumos','As fórmulas por tema','book','var(--x8-lil)'],['glo','Glossário','Os termos explicados','info','var(--x8-pink)'],['calc','Calculadora','Com histórico','calc','var(--x8-yel)'],['foc','Modo foco','Temporizador de estudo','flame','#FF7A3D'],['ret','O teu mês','Retrospetiva','trophy','#7FE7FF'],['goal','O meu objetivo','A nota que queres','star','#B3A2FF'],['find','Pesquisar','Tudo na app','spark','#F4F2FF'],['pts','Os teus pontos','XP, nível e liga','trophy','#FFC93C']];
  function tool(k){({fic:()=>X13.fichas(),err:()=>X13.err(),exam,dom:mastery,plan,sum:summaries,glo:glossary,calc,foc:focus,ret:retro,goal:goalEdit,find:search,fc:()=>X10.open(),tut:()=>{commTab='ai';go('comm');},defs:()=>{profTab='defs';go('profile');},pts:()=>X16.points()}[k]||(()=>{}))();}
  function toolsHTML(){return'<h2 class="x8h2">Ferramentas</h2><div class="x11tools">'+TOOLS.map(([k,n,d,i,c])=>'<button type="button" class="x11tool" data-x11="'+k+'"><span class="ti">'+pxPeca({exam:'calendario',fic:'ficha',err:'lupa',dom:'alvo',plan:'foguetao',sum:'texto',glo:'estudar',calc:'matematica',foc:'ofensiva',ret:'trofeu',goal:'feito',find:'lupa',pts:'xp'}[k]||'cartoes',52)+'</span><b>'+n+'</b><span>'+d+'</span></button>').join('')+'</div>';}
  /* --- mensagem do Nex de manhã / revisão antes de dormir / objetivo --- */
  function nexMsg(){const hr=new Date().getHours(),td=testDays(),due=reviewDue().length,fc=X10.dueCount(),weak=weakTypes(3);const dis=ls.get('x11-msg','');
    if(hr>=20&&hr<24&&fc){if(dis==='n'+today())return'';return'<div class="x11msg night">'+NEX8('dormir',64)+'<div><b>Revisão de 5 minutos antes de dormir</b><span>Rever à noite ajuda a guardar a matéria. São só '+Math.min(5,fc)+' cartões.</span><div class="x11mb"><button type="button" class="x8p w sm" data-x11m="bed">Rever agora</button><button type="button" class="x8p gh sm" data-x11m="xn">Hoje não</button></div></div></div>';}
    if(dis==='d'+today())return'';let t,a;
    if(td!==null&&td<=7){t=td===0?'O teste é hoje. Uma simulação rápida e estás pronto.':'Faltam '+td+' dia'+(td>1?'s':'')+' para o teste. Segue o plano de hoje.';a=['plan','Ver o plano de hoje'];}
    else if(due){t='Tens '+due+' tipo'+(due>1?'s':'')+' para rever hoje. É o melhor momento para não te esqueceres.';a=['rev','Fazer a revisão'];}
    else if(weak.length){t='Hoje proponho '+esc(TYPES[weak[0].t].n)+'. É onde erras mais.';a=['t'+weak[0].t,'Treinar agora'];}
    else return'';/* 1.27: sem teste, revisão ou ponto fraco, o plano repetia o botão principal do Início */
    return'<div class="x11msg">'+NEX8('incentivar',64)+'<div><b>O plano do Nex para hoje</b><span>'+t+'</span><div class="x11mb"><button type="button" class="x8p w sm" data-x11m="'+a[0]+'">'+a[1]+'</button><button type="button" class="x8p gh sm" data-x11m="xd">Fechar</button></div></div></div>';}
  function goalHTML(){const G=ls.get('x11-goal',{});if(!G.t)return'';return'<button type="button" class="x11goal" data-x11="goal"><span class="x11gi">'+IC.target+'</span><div><em>O meu objetivo</em><b>'+esc(G.t)+'</b>'+(G.a!=null&&G.b!=null?'<span>'+G.a+' → '+G.b+' valores</span>':'')+'</div></button>';}
  function bindHome(el){el.querySelectorAll('[data-x11]').forEach(b=>b.onclick=()=>tool(b.dataset.x11));
    el.querySelectorAll('[data-x11m]').forEach(b=>b.onclick=()=>{const k=b.dataset.x11m;if(k==='xd'){ls.set('x11-msg','d'+today());renderHome();return;}if(k==='xn'){ls.set('x11-msg','n'+today());renderHome();return;}
      if(k==='bed')X10.open();else if(k==='go')startSess(weakTypes(1).length?'weak':'mix');else if(k==='rev')startSess('rev');else if(k[0]==='t')startSess('tipo',+k.slice(1));else tool(k);});}
  /* --- subida de nível --- */
  function checkLevel(){try{if(view==='disc'&&document.querySelector('#v-disc .xdplay'))return;const n=stats().lv.n,prev=ls.get('x11-lv',null);if(prev===null){ls.set('x11-lv',n);return;}if(n>prev){ls.set('x11-lv',n);const s=sheet('Subiste de nível!','<div class="x11empty x11lvup">'+NEX8('festejar',150)+'<div class="x11lvn">'+n+'</div><b>Nível '+n+' · '+esc(LV[Math.min(n-1,LV.length-1)])+'</b><p>Continua a treinar para chegares a '+esc(LV[Math.min(n,LV.length-1)])+'.</p><button type="button" class="x8p w" id="x11-lok">Continuar</button></div>');s.sh.querySelector('#x11-lok').onclick=s.close;if(X8.confetti)X8.confetti(80);try{if(typeof tone==='function'&&typeof SND!=='undefined')tone(SND.win);}catch(e){}}else if(n<prev)ls.set('x11-lv',n);}catch(e){}}
  /* --- acessibilidade --- */
  const A11={fs:ls.get('x11-fs',100),hc:ls.get('x11-hc',false),rm:ls.get('x11-rm',false)};
  function applyA11y(){document.documentElement.style.setProperty('--x11-zoom',A11.fs/100);document.body.classList.toggle('x11zoom',A11.fs!==100);document.body.style.zoom=A11.fs===100?'':String(A11.fs/100);document.body.classList.toggle('x11hc',!!A11.hc);document.body.classList.toggle('x11rm',!!A11.rm);}
  function a11yHTML(){return'<div class="x8card x11a11y"><h3 aria-level="2">Acessibilidade</h3><div class="x8row"><div><b>Tamanho da letra</b><span>'+A11.fs+'%</span></div><div class="x11seg" role="group" aria-label="Tamanho da letra">'+[90,100,115,130].map(v=>'<button type="button" data-fs="'+v+'" class="'+(A11.fs===v?'on':'')+'">'+(v===90?'A−':v===100?'A':v===115?'A+':'A++')+'</button>').join('')+'</div></div>'+
    '<label class="x8row"><div><b>Alto contraste</b><span>Texto mais forte e contornos visíveis</span></div><input type="checkbox" class="x11sw" id="x11-hc"'+(A11.hc?' checked':'')+'></label><label class="x8row"><div><b>Reduzir movimento</b><span>Sem animações do Nex nem transições</span></div><input type="checkbox" class="x11sw" id="x11-rm"'+(A11.rm?' checked':'')+'></label></div>';}
  function bindA11y(el){el.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{A11.fs=+b.dataset.fs;ls.set('x11-fs',A11.fs);applyA11y();renderProfile();});const hc=el.querySelector('#x11-hc');if(hc)hc.onchange=()=>{A11.hc=hc.checked;ls.set('x11-hc',A11.hc);applyA11y();};const rm=el.querySelector('#x11-rm');if(rm)rm.onchange=()=>{A11.rm=rm.checked;ls.set('x11-rm',A11.rm);applyA11y();};}
  /* --- conquistas --- */
  // cada conquista tem a sua peça (comum/pecas/); por ganhar, a peça fica sem cor
  const PCONQ={first:'feito',g1:'alvo',s3:'ofensiva',s7:'calendario',c50:'xp',c200:'foguetao',sim:'ficha',sim12:'trofeu',ele:'matematica',fin:'moeda',ai:'lupa',chat:'comunidade'};
  function medals(el){el.querySelectorAll('.badges .badge').forEach((b,i)=>{const B=BADGES[i],bi=b.querySelector('.bi');if(B&&bi)bi.outerHTML='<span class="pxcq">'+pxPeca(PCONQ[B.id]||'trofeu',64)+'</span>';});}
  /* --- atalhos do ícone (?a=) --- */
  function shortcut(){try{const a=new URLSearchParams(location.search).get('a');if(!a)return;history.replaceState(null,'',location.pathname);setTimeout(()=>{if(document.getElementById('x8onb'))return;if(a==='praticar')startSess(weakTypes(1).length?'weak':'mix');else if(a==='cartoes')X10.open();else if(a==='tutor'){commTab='ai';go('comm');}else if(a==='exame')exam();},1200);}catch(e){}}
  return{tool,toolsHTML,nexMsg,goalHTML,bindHome,checkLevel,examTick:()=>{if(!EXI)EXI=setInterval(examTick,500);examTick();},a11yHTML,bindA11y,applyA11y,medals,shortcut,calcEval,sheet};
})();
X11.applyA11y();
{const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const el=document.getElementById('v-home');const H=el.querySelector('.x8home');if(H&&!el.querySelector('.x11tools')){const hi=H.querySelector('h1.hi');const top=X11.nexMsg()+X11.goalHTML();if(hi&&top)hi.insertAdjacentHTML('afterend','<div class="full x11top">'+top+'</div>');const subs=H.querySelector('.x8subjs');if(subs)subs.insertAdjacentHTML('afterend',X11.toolsHTML());X11.bindHome(el);}}catch(e){}return r;};}
{const _rp2=renderPlay;renderPlay=function(){const r=_rp2.apply(this,arguments);try{const S=st.sess,pc=document.getElementById('p-count');document.body.classList.toggle('x11exam',!!(S&&S.exam&&S.exam.end>Date.now()));if(S&&S.exam&&pc&&!document.getElementById('x11-et')){pc.insertAdjacentHTML('beforeend',' · <span class="x11et" id="x11-et"></span>');X11.examTick();}}catch(e){}return r;};}
{const _rc4=renderChrome;renderChrome=function(){const r=_rc4.apply(this,arguments);X11.checkLevel();return r;};}
{const _rp3=renderProfile;renderProfile=function(){const r=_rp3.apply(this,arguments);try{const el=document.getElementById('v-profile');X11.medals(el);if(profTab==='defs'&&!el.querySelector('.x11a11y')){const cards=el.querySelectorAll('.x8card');const after=cards[cards.length-1];if(after){after.insertAdjacentHTML('afterend',X11.a11yHTML());X11.bindA11y(el);}}}catch(e){}return r;};}
{const _go=go;go=function(v){const changed=v!==view;const r=_go.apply(this,arguments);try{if(changed){const sec=document.querySelector('[data-view="'+v+'"]');if(sec){sec.classList.remove('x11enter');void sec.offsetWidth;sec.classList.add('x11enter');}}}catch(e){}return r;};}
/* 1.25: vistas «rank», «social» e «nex» abrem a Comunidade no separador certo */
{const _goP=go;go=function(v){if(v==='rank'){commTab='rank';v='comm';}else if(v==='nex'){commTab='ai';v='comm';}else if(v==='social'){commTab=lastSocial||'chat';v='comm';}
  const r=_goP.call(this,v);try{renderChrome();}catch(e){}return r;};}
{const _rcS=renderComm;renderComm=function(){if(commTab==='mural'||commTab==='chat')lastSocial=commTab;const r=_rcS.apply(this,arguments);try{
  const el=document.getElementById('v-comm'),ph=el.querySelector('.pagehead'),seg=el.querySelector('.sect > .seg');el.classList.toggle('x25chatmode',commTab==='chat');el.classList.toggle('nxmode',commTab==='ai');
  if(commTab==='rank'||commTab==='ai'){if(seg)seg.remove();if(ph)ph.innerHTML=commTab==='rank'?'<h1>Ranking</h1><p class="muted">A tua liga desta semana e a classificação da turma.</p>':'<div class="eyebrow">O teu tutor</div><h1>Nex</h1><p class="muted">Responde com a matéria da app: definições, diferenças, exemplos e exercícios corrigidos.</p>';}
  else{if(seg){seg.querySelectorAll('[data-ct="rank"],[data-ct="ai"]').forEach(b=>b.remove());const c=seg.querySelector('[data-ct="chat"]');if(c){c.textContent='Conversa da turma';seg.prepend(c);}}if(ph)ph.innerHTML='<div class="eyebrow">Turma</div><h1>Estuda com a turma</h1>';}
  try{renderChrome();}catch(e){}}catch(e){}return r;};}
/* 1.25: ações de uma mensagem num menu (antes «apagar/denunciar» em texto pequeno em todas) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-more]');if(!b)return;e.preventDefault();const box=b.closest('.msg')||b.parentElement,del=box.querySelector('[data-del]'),rp=box.querySelector('[data-rep]');
  if(typeof X11==='undefined'){(del||rp)&&(del||rp).click();return;}
  const sh=X11.sheet('Mensagem','<div class="x25acts">'+(del?'<button type="button" class="x8p gh w" id="x25-del">Apagar mensagem</button>':'')+(rp?'<button type="button" class="x8p gh w" id="x25-rep">Denunciar mensagem</button>':'')+'<button type="button" class="x8p l w" id="x25-x">Cancelar</button></div>');
  const q=id=>sh.sh.querySelector(id);if(q('#x25-del'))q('#x25-del').onclick=()=>{sh.close();del.click();};if(q('#x25-rep'))q('#x25-rep').onclick=()=>{sh.close();rp.click();};q('#x25-x').onclick=sh.close;});
/* 1.25: «O que estudas?» — o ano e as disciplinas. Usado no Início (ordem), nas disciplinas (ano aberto) e no Nex. */
function estudoGet(){try{return JSON.parse(localStorage.getItem('x25-estudo')||'null');}catch(e){return null;}}
function estudoCard(){const E0=estudoGet();if(E0&&E0.ano)return'';const D=window.XD?XD.DISC:[];
  return'<div class="card x25est" id="x25-est"><div class="eyebrow">Para começar</div><h2>O que estudas?</h2><p class="muted">Assim o Pronex abre logo a matéria do teu ano.</p><div class="x25yr" role="radiogroup" aria-label="Ano">'+[10,11,12].map(a=>'<button type="button" role="radio" aria-checked="false" data-ano="'+a+'">'+a+'.º ano</button>').join('')+'</div>'+
   '<div class="x25ds">'+[['mat','Matemática']].concat(D.map(d=>[d.id,d.n])).map(([k,n])=>'<button type="button" aria-pressed="false" data-dsel="'+k+'">'+esc(n)+'</button>').join('')+'</div><button type="button" class="x8p l w" id="x25-ok" disabled>Guardar</button></div>';}
/* 1.47: a escolha em curso (ano, disciplinas, cartão aberto) fica fora do cartão. O Início redesenha-se quando chegam
   dados da conta e, antes, isso apagava o que o aluno já tinha marcado. */
const X25E={ano:null,sel:new Set(),aberto:false};
function bindEstudo(el){const c=el.querySelector('#x25-est');if(!c)return;const sel=X25E.sel;
  const pintar=()=>{c.querySelectorAll('[data-ano]').forEach(x=>x.setAttribute('aria-checked',String(+x.dataset.ano===X25E.ano)));c.querySelectorAll('[data-dsel]').forEach(x=>x.setAttribute('aria-pressed',String(sel.has(x.dataset.dsel))));c.querySelector('#x25-ok').disabled=!X25E.ano;};
  pintar();
  c.querySelectorAll('[data-ano]').forEach(b=>b.onclick=()=>{X25E.ano=+b.dataset.ano;pintar();});
  c.querySelectorAll('[data-dsel]').forEach(b=>b.onclick=()=>{const k=b.dataset.dsel;sel.has(k)?sel.delete(k):sel.add(k);pintar();});
  c.querySelector('#x25-ok').onclick=()=>{try{localStorage.setItem('x25-estudo',JSON.stringify({ano:X25E.ano,disc:[...sel]}));}catch(e){}toast('Guardado. Podes mudar nas Definições.');c.remove();};}

X11.shortcut();
