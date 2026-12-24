import cairosvg,re
P=dict(normal='',ola='e0:n;e1:i;b0:n;b1:i;m1:i',festejar='e0:n;e1:i;b0:n;b1:i',pensar='b0:n;b2:n;b3:n;b0:i;m2:n',triste='b0:n;b2:i',dormir='e0:n;e2:i;b0:n;b3:i',aponta='m2:i;b0:n;b1:i',surpresa='b0:n;b3:i')
s=open('nex.svg').read()
for n,v in P.items():
    d={'e1':'none','e2':'none','b1':'none','b2':'none','b3':'none','m1':'none','m2':'none','e0':'inline','b0':'inline'}
    for x in filter(None,v.split(';')): k,y=x.split(':'); d[k]='inline' if y=='i' else 'none'
    t=s
    for k,y in d.items(): t=re.sub(r'class="(n-\w+ )?n-%s"'%k,lambda m:m.group(0)+f' display="{y}"',t)
    cairosvg.svg2png(bytestring=t.encode(),write_to=f'p-{n}.png',output_width=420,background_color='#5B7CFF')
