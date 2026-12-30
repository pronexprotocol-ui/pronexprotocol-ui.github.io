/* Pronex_Study · 00-matematica-tipos.js (9.11)
   O que a app precisa de saber de Matemática para mostrar o primeiro ecrã: as contas de números e a lista dos tipos de exercício (tema, nome, fórmula e se é prioritário).
   Quem faz os exercícios é js/01-matematica-geradores.js (GMAT), que se descarrega a seguir. A ordem é a mesma nos dois: é pela posição que se guarda o progresso,
   por isso um tipo novo entra sempre no fim, nos dois ficheiros. O validar-conteudo.mjs confirma que estão iguais. */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function G(rng){return{
  int:(a,b)=>a+Math.floor(rng()*(b-a+1)),
  pick:a=>a[Math.floor(rng()*a.length)],
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
};}
const rnd=(x,d=2)=>{x=Number(x);if(!isFinite(x))return x;const s=Math.abs(x).toPrecision(12);return Math.sign(x)*Number(Math.round(Number(s+'e'+d))+'e-'+d);};
const nf=(x,d=2)=>rnd(x,d).toLocaleString('pt-PT',{minimumFractionDigits:d,maximumFractionDigits:d});
const ni=x=>Number(x).toLocaleString('pt-PT',{maximumFractionDigits:0});
const eur=x=>nf(x)+' €';
const pc=(x,d=1)=>nf(x,d)+'%';
const r2=x=>rnd(x,2);
const dec=x=>String(+x.toFixed(6)).replace('.',',');
const fq=x=>Math.abs(x-Math.round(x))<1e-9?ni(Math.round(x)):nf(x,1);
const T=(head,rows)=>'<div class="tbl" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<td class="l"><b>'+c+'</b></td>':'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const TYPES=[
 ['Eleições','Votos validamente expressos','vve'], ['Eleições','Percentagem de abstenção','abst'], ['Eleições','Percentagem de um candidato','pctc',1], ['Eleições','Maioria absoluta','maj',1], ['Eleições','Maioria simples (boletins)','simples'], ['Eleições','Método de Borda (3 candidatos)','borda'], ['Eleições','Candidato menos desejado','menos',1], ['Eleições','Método de Borda (4 candidatos)','borda',1],
 ['Partilha','Método de Hondt','hondt'], ['Partilha','Método de Sainte-Laguë','sl'], ['Partilha','Quantos faltam para 1 lugar (Hondt)','falta'],
 ['Finanças','Salário líquido','liq'], ['Finanças','Salário bruto por hora','hora',1], ['Finanças','Retenção na fonte (tabela)','ret',1], ['Finanças','Taxa efetiva de retenção','efet',1], ['Finanças','IRS anual: coleta líquida','irs',1], ['Finanças','IRS: reembolso ou pagamento','acerto'], ['Finanças','Juro simples: capital acumulado','js'], ['Finanças','Juro simples: calcular o tempo','jsn',1], ['Finanças','Juro composto anual','jc'], ['Finanças','Juro composto semestral/trimestral','jck',1], ['Finanças','Juro composto mensal','jck'], ['Finanças','Taxa de esforço','esf'], ['Finanças','Encargos máximos permitidos','max',1], ['Finanças','MTIC e custo total','mtic',1], ['Finanças','Comparar propostas (TAN/TAEG)','taeg',1], ['Finanças','Recibo com seguro de saúde','liq2',1], ['Finanças','Juro simples: juro e capital','js',1], ['Finanças','Juro composto em meses','jck',1], ['Finanças','Retenção: taxa marginal','ret',1],
 ['Eleições','Método de Condorcet','cond',1],
 ['Finanças','Orçamento familiar','orc',1], ['Finanças','Crédito: total pago e custo','cred'],
 ['Estatística','Tipos de variáveis','stvar'], ['Estatística','População, amostra e variável','stpop'], ['Estatística','Frequência relativa','stfr'], ['Estatística','Frequência relativa acumulada','stfa',1], ['Estatística','Moda','stmoda'], ['Estatística','Média (tabela de frequências)','stmedia',1], ['Estatística','Mediana (n par e ímpar)','stmed',1], ['Estatística','Média de dados agrupados','stagr',1], ['Estatística','Quartis e amplitude interquartil','stquart',1], ['Estatística','Amplitude e desvio-padrão','stdp',1], ['Estatística','Ler um histograma','sthist',1], ['Estatística','Diagrama de extremos e quartis','stbox',1], ['Estatística','Coeficiente de correlação','stcorr'], ['Estatística','Reta de regressão: prever e interpretar','streg',1],
].map(([t,n,h,pri],i)=>{const x={t,n,h,g:(...a)=>GMAT[i].g(...a)};if(pri)x.pri=1;return x;});
