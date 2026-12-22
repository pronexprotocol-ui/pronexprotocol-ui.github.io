/* Pronex_Study · 11-arranque.js
   Arranque da app: é o último ficheiro do núcleo a correr.
   Os ficheiros js/01 a js/11 correm por esta ordem e partilham as mesmas variáveis globais (ver ESTRUTURA.md). */
/* O cartão «O teu estudo» entra no Início depois de todas as outras camadas (por isso fica aqui). */
setTimeout(()=>{const _rhE=renderHome;renderHome=function(){const r=_rhE.apply(this,arguments);try{const el=document.getElementById('v-home');if(el&&!el.querySelector('#x25-est')){const h=estudoCard();if(h){const f=el.firstElementChild;if(f)f.insertAdjacentHTML('afterend',h);else el.insertAdjacentHTML('afterbegin',h);bindEstudo(el);}}}catch(e){}return r;};try{if(view==='home')renderHome();}catch(e){}},0);
/* ================= Arranque ================= */
iconesComuns();   // 5.0: também para os ícones que os ficheiros 05 a 10 acrescentaram
importOld();
try{frzTick();}catch(e){}
go(ecraDaMorada(location.hash)||'home');
connect();
handleLaunchParams();
splash(()=>setTimeout(()=>{onboarding();},350));

/* 1.49: guarda dos dados (js/guarda.js). Diz a versão, para ficar uma cópia do aparelho antes de cada versão nova, e o que está guardado. */
try{if(window.pxGuarda){window.pxGuarda.versao(APP_VERSION);window.pxGuarda.contar=()=>[{nome:'exercícios feitos',n:allItems().filter(i=>i.ts).length}];}}catch(e){}
/* 1.55: o resumo do dia, para o Início da PRONEX (o site) mostrar «O teu dia» (js/marca.js, pxResumo). Só números; sai quando a pessoa sai da conta. */
function resumoDoDia(){
  let saiu=false;try{saiu=localStorage.getItem('x18-saiu')==='1';}catch(e){}
  if(saiu){pxResumo(null);return;}
  if(!hasProfile||!ME.nick)return;
  const S=stats(),tent=(f,d)=>{try{const v=f();return v==null?d:v;}catch(e){return d;}};
  pxResumo({nome:String(ME.nick).slice(0,30),dia:today(),hoje:S.today||0,meta:ME.goal||15,seq:S.streak||0,rever:tent(()=>reviewDue().length,0),teste:tent(()=>testDays(),null),pontos:{},perfil:{nivel:S.lv.n,nome:S.lv.name,xp:S.xp,liga:tent(()=>tierOf(weekXP()).name,'Bronze'),feitos:S.total,acerto:S.total?Math.round(S.ok/S.total*100):null}});
}
{const _rcR=renderChrome;let t=null;renderChrome=function(){const r=_rcR.apply(this,arguments);clearTimeout(t);t=setTimeout(()=>{try{resumoDoDia();}catch(e){}},400);return r;};}
{const _lo=logout;logout=function(){pxResumo(null);return _lo.apply(this,arguments);};}
resumoDoDia();
/* 1.55: no computador, a tecla / abre a pesquisa (como em Trabalhos e Comunidade) */
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||view==='play'||!hasProfile||(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))||document.querySelector('#x8onb,.x8sheet,.x11sh'))return;e.preventDefault();pxMenu.procurar();});
