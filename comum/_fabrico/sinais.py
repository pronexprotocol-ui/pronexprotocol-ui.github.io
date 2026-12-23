# desenha os sinais das matérias a partir da Source Serif 4 (OFL): contornos vetoriais, centrados e com o mesmo tamanho aparente
from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont; from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.transformPen import TransformPen; from fontTools.pens.boundsPen import BoundsPen; import json
D='node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-%s-standard-normal.woff2'
F={s:instantiateVariableFont(TTFont(D%s),{'wght':600,'opsz':60}) for s in ('latin','greek')}
S={'mat':('greek','Σ'),'filosofia':('greek','φ'),'portugues':('latin','ã'),'ingles':('latin','th'),'desenho':('latin','A'),'teologia':('greek','αω'),'modelacao3d':('latin','3D'),'python':('latin','>>'),'psicologia':('greek','ψ'),'hca':('latin','XV')}
out={}
for k,(s,t) in S.items():
    f=F[s]; gs=f.getGlyphSet(); cm=f.getBestCmap(); x=0; P=[]
    esp={'python':-90,'hca':-20,'teologia':-10}.get(k,0)
    for ch in t:
        g=cm[ord(ch)]; P.append((g,x)); x+=gs[g].width+esp
    b=BoundsPen(gs)
    for g,dx in P: gs[g].draw(TransformPen(b,(1,0,0,1,dx,0)))
    x0,y0,x1,y1=b.bounds; w,h=x1-x0,y1-y0
    # tamanho aparente: a altura manda nos sinais de uma letra, a largura nos de duas
    alvoH={'portugues':56,'filosofia':60,'psicologia':60,'mat':54,'desenho':54}.get(k,50); m=min(alvoH/h,(64 if len(t)>1 else 60)/w)
    ox=50-(x0+w/2)*m; oy=50+(y0+h/2)*m
    p=SVGPathPen(gs,lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
    for g,dx in P: gs[g].draw(TransformPen(p,(m,0,0,-m,ox+dx*m,oy)))
    out[k]=p.getCommands()
json.dump(out,open('sinais.json','w'),ensure_ascii=False); print({k:len(v) for k,v in out.items()},sum(map(len,out.values())))
