window.INSTR_F.python=(el,E)=>{"use strict";const EX=[["Contas","2 ** 10 + 7 // 2"],["Texto",'"pronex".upper()'],["Lista","[n * n for n in range(6)]"],["Fatia",'"programar"[0:4]'],["Tipo","type(3.0)"],["Ciclo",'for i in range(3): print("linha", i)'],["Função","def dobro(x): return 2 * x"]],H=[],bom=[];let ocupado=!1,k=-1;el.innerHTML='<p class="ins-n">Escreve uma linha e carrega em Correr. As variáveis ficam guardadas até fechares.</p><div class="ins-f">'+EX.map((x,i)=>'<button type="button" data-x="'+i+'">'+x[0]+"</button>").join("")+'</div><div class="ins-con"><div class="ins-h" aria-live="polite"></div><form><span aria-hidden="true">&gt;&gt;&gt;</span><textarea rows="1" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Linha de Python" placeholder="x = 5"></textarea><button type="submit" class="btn pri">Correr</button></form></div><button type="button" class="ins-vt" data-l>Limpar tudo</button>';const t=el.querySelector("textarea"),h=el.querySelector(".ins-h"),bt=el.querySelector("form button"),cresce=()=>{t.style.height="auto",t.style.height=t.scrollHeight+"px"},monta=c=>`import ast, io, contextlib
_amb = {}
for _p in `+JSON.stringify(bom).replace(/\u2028|\u2029/g,"")+`:
    with contextlib.redirect_stdout(io.StringIO()):
        exec(_p, _amb)
_c = `+JSON.stringify(c)+`
_t = ast.parse(_c)
if _t.body and isinstance(_t.body[-1], ast.Expr):
    _u = ast.Expression(_t.body.pop().value)
    exec(compile(_t, "linha", "exec"), _amb)
    _v = eval(compile(_u, "linha", "eval"), _amb)
    if _v is not None: print(repr(_v))
else:
    exec(compile(_t, "linha", "exec"), _amb)
`,linha=(c,s,erro)=>{h.insertAdjacentHTML("beforeend",'<div class="ins-ln"><code>&gt;&gt;&gt; '+E(c).replace(/\n/g,`
... `)+"</code>"+(s?"<pre"+(erro?' class="mau"':"")+">"+E(s)+"</pre>":"")+"</div>"),h.scrollTop=h.scrollHeight},corre=async()=>{const c=t.value.replace(/\s+$/,"");if(!c||ocupado){c||t.focus();return}ocupado=!0,bt.textContent="A correr…",H.push(c),k=-1;const r=await XD.pyRun(monta(c),[]).catch(e=>({out:"",err:/http|fetch|import|network|load/i.test(e.message)?"Liga-te à internet uma vez para descarregar o Python (cerca de 10 MB).":e.message}));if(ocupado=!1,!el.isConnected)return;bt.textContent="Correr";const err=String(r.err||"").trim(),ult=err?err.split(`
`).pop():"";linha(c,String(r.out||"").replace(/\n$/,"")+(err?(r.out?`
`:"")+ult:""),!!err),err?h.lastElementChild.insertAdjacentHTML("beforeend",XD.ptErr?XD.ptErr(err).replace(/ ?\(linha \d+\)/,""):""):bom.push(c),t.value=err?c:"",cresce(),t.focus()};el.querySelector("form").onsubmit=e=>{e.preventDefault(),corre()},t.oninput=cresce,t.onkeydown=e=>{e.key==="Enter"&&!e.shiftKey&&!/:\s*$/.test(t.value)&&!/\n/.test(t.value)?(e.preventDefault(),corre()):e.key==="ArrowUp"&&!t.value.includes(`
`)&&H.length?(e.preventDefault(),k=k<0?H.length-1:Math.max(0,k-1),t.value=H[k]):e.key==="ArrowDown"&&k>=0&&(e.preventDefault(),k++,t.value=k<H.length?H[k]:(k=-1,""))},el.querySelectorAll("[data-x]").forEach(b=>{b.onclick=()=>{t.value=EX[+b.dataset.x][1],cresce(),corre()}}),el.querySelector("[data-l]").onclick=()=>{bom.length=H.length=0,h.innerHTML="",t.focus()}};
