/* PRONEX · comum/cristal3d.js
   Mostra em 3D, no próprio aparelho, os modelos de cristal da marca (feitos em Blender, comum/_fabrico/): a mascote Nex e as peças das matérias.
   WebGL simples, sem bibliotecas: as cores usam a mesma conta do material do Blender (rampa de quatro tons pela luz, cor lateral e brilho).
   PX3.modelo(json) prepara um modelo; PX3.palco(canvas, modelo) devolve { desenhar(pose), medir(), fechar() }. */
(function () {
  'use strict';
  // as cinco cores de cada face saem do vértice: escolhê-las em cada ponto do ecrã custava quase todo o tempo do desenho
  var VS = 'attribute vec3 p,n;attribute vec4 k;uniform mat4 VP;uniform mat4 M;uniform vec3 C[80];varying vec3 vp,vn,c0,c1,c2,c3,c4;varying vec4 vk;void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;vk=k;int b=int(k.x+.5)*5;c0=C[b];c1=C[b+1];c2=C[b+2];c3=C[b+3];c4=C[b+4];gl_Position=VP*w;}';
  var FS = 'precision highp float;varying vec3 vp,vn,c0,c1,c2,c3,c4;varying vec4 vk;uniform vec3 olho;uniform float alfa,brilho;uniform vec3 ncor;uniform vec2 nev;' +
    'vec3 sg(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));}' +
    'void main(){vec3 n=normalize(vn),v=normalize(olho-vp);float tipo=vk.w;vec3 a;' +
    'float f=dot(n,normalize(vec3(-.42,-.40,.81)))*.5+.5+vk.y*.30-.15;' +
    'a=f<.5?mix(c0,c1,clamp((f-.14)/.36,0.,1.)):f<.82?mix(c1,c2,(f-.5)/.32):mix(c2,c3,clamp((f-.82)/.18,0.,1.));' +
    'a=mix(a,c4,clamp((dot(n,normalize(vec3(.93,-.28,-.22)))-.55)/.45,0.,1.)*.72);' +
    'vec3 K=normalize(vec3(-3.2,-4.2,5.2)),R=normalize(vec3(4.6,-1.4,1.2)),L=normalize(vec3(-4.6,-.6,-1.2)),T=normalize(vec3(.5,4.2,4.2));' +
    'vec3 luz=vec3(1.)*.66*max(dot(n,K),0.)+vec3(.33,.13,1.)*.50*max(dot(n,R),0.)+vec3(.21,.73,1.)*.26*max(dot(n,L),0.)+vec3(.68,.79,1.)*.34*max(dot(n,T),0.)+vec3(.10,.12,.48)*.42;' +
    'float ao=mix(.42,1.,vk.z);float em=tipo>1.5?1.:(tipo>.5&&tipo<1.5?.55:.33);vec3 o=a*(luz*ao+em*mix(.7,1.,ao)+brilho);' +
    'float s1=pow(max(dot(n,normalize(K+v)),0.),70.),s2=pow(max(dot(n,normalize(R+v)),0.),60.),s3=pow(max(dot(n,normalize(T+v)),0.),40.);' +
    'float fr=pow(1.-max(dot(n,v),0.),3.);if(tipo<1.5)o+=(vec3(1.)*s1*.85+vec3(.55,.40,1.)*s2*.55+vec3(.6,.85,1.)*s3*.35)*ao+vec3(.16,.42,.95)*fr*.38*ao;' +
    'o=sg(o);if(nev.y>0.){float q=smoothstep(nev.x,nev.y,distance(olho,vp));o=mix(o,ncor,q);}gl_FragColor=vec4(o*alfa,alfa);}';
  var SVS = 'attribute vec2 q;uniform mat4 VP;uniform vec4 S;varying vec2 u;void main(){u=q;gl_Position=VP*vec4(S.x+q.x*S.w,S.y+q.y*S.w*.8,S.z,1.);}';
  var SFS = 'precision mediump float;varying vec2 u;uniform vec4 cor;void main(){float d=length(u);float a=cor.a*pow(max(1.-d,0.),1.6);gl_FragColor=vec4(cor.rgb*a,a);}';
  /* segundo formato (a mascote): cor da raiz à ponta de cada pena, arestas a apanhar a luz e olhos com íris */
  var VS2 = 'attribute vec3 p,n,d;attribute vec4 k;attribute float g;uniform mat4 VP,M;uniform vec3 C[84];uniform vec3 eixo;varying vec3 vp,vn,vb,vs,vl,vt,vd;varying vec3 vk;void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;int b=int(k.x+.5)*6;vec3 a=C[b],m=C[b+1],t=C[b+2];vb=g<.5?mix(a,m,g*2.):mix(m,t,g*2.-1.);vs=k.w>1.5&&k.w<2.5?p-eixo:C[b+3];vl=C[b+4];vt=C[b+5];vd=d;vk=k.yzw;gl_Position=VP*w;}';
  var FS2 = '#extension GL_OES_standard_derivatives : enable\nprecision highp float;varying vec3 vp,vn,vb,vs,vl,vt,vd;varying vec3 vk;uniform vec3 olho,gz,gc;uniform float alfa,brilho,tom;uniform vec3 ncor;uniform vec2 nev;' +
    'vec3 sg(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));}' +
    'vec3 hue(vec3 c,float a){float s=sin(a),q=cos(a);vec3 k=vec3(.57735);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}' +
    'void main(){vec3 n=normalize(vn),v=normalize(olho-vp);if(vk.z<1.5||vk.z>2.5){if(dot(n,v)<0.)n=-n;}float ao=mix(.30,1.,vk.y);vec3 o;' +
    'vec3 K=normalize(vec3(-.42,-.62,.66)),Rr=normalize(vec3(.94,-.24,.24)),L=normalize(vec3(-.95,.26,.20)),T=normalize(vec3(.12,.78,.61));' +
    'float s1=max(dot(n,normalize(K+v)),0.),s2=max(dot(n,normalize(Rr+v)),0.),s3=max(dot(n,normalize(T+v)),0.),s4=max(dot(n,normalize(L+v)),0.),nv=max(dot(n,v),0.);' +
    'if(vk.z>1.5&&vk.z<2.5){vec3 q=normalize(vs),x=normalize(cross(gc,gz)),y=cross(gz,x);float X=dot(q,x),Y=dot(q,y),Z=dot(q,gz),a=atan(Y,X),r=acos(clamp(Z,-1.,1.));' +
      'float ra=.5+.5*sin(a*19.+sin(a*7.+1.)*2.2+r*3.);ra*=.6+.4*sin(a*43.+sin(a*11.)*1.7);vec3 c=r<.32?mix(vec3(.48,.93,1.),vec3(.040,.60,1.),smoothstep(.20,.32,r)):mix(vec3(.040,.60,1.),vec3(.004,.035,.58),smoothstep(.32,.52,r));' +
      'c=mix(c,vec3(.003,.05,.68),ra*.45*smoothstep(.21,.30,r));c=mix(c,vec3(.003,.010,.20),smoothstep(.02,.40,Y)*.60);c=mix(vec3(.001,.0015,.011),c,smoothstep(.205,.240,r));c=mix(c,vec3(.002,.003,.045),smoothstep(.470,.520,r));' +
      'vec3 br=mix(vec3(.90,.93,1.),vec3(.22,.27,.72),smoothstep(.12,.62,Y)*.75);c=mix(c,br,smoothstep(.545,.585,r));' +
      'o=c*(.62+.62*max(dot(n,K),0.)+brilho*.5)*mix(.55,1.,ao);o+=vec3(1.)*(smoothstep(.9905,.9935,s1)*.95+smoothstep(.9945,.9965,s2)*.55)+vec3(.30,.55,1.)*pow(1.-nv,3.)*.35;}' +
    'else{float s=dot(n,normalize(vec3(-.42,-.45,.79)))+.55*vk.x;vec3 a=vb;a=mix(a,vs,(1.-smoothstep(-.45,.62,s))*.95);a=mix(a,vl,smoothstep(.92,1.5,s)*.55);a=mix(a,vt,smoothstep(.45,1.,dot(n,normalize(vec3(.93,-.25,-.25))))*.65);' +
      'float dm=min(vd.x,min(vd.y,vd.z)),fw=fwidth(dm);float ar=(1.-smoothstep(.002,.008+fw,dm))*min(1.,.012/max(fw,.0001));a=mix(a,vl,ar*.24);a=mix(a,vl,smoothstep(.60,1.,1.-nv)*.20);if(tom!=0.)a=max(hue(a,tom),0.);' +
      'vec3 luz=vec3(1.)*1.12*max(dot(n,K),0.)+vec3(.40,.17,1.)*.80*max(dot(n,Rr),0.)+vec3(.10,.62,1.)*.70*max(dot(n,L),0.)+vec3(.60,.78,1.)*.42*max(dot(n,T),0.)+vec3(.13,.18,.74)*.50;float em=vk.z>.5&&vk.z<1.5?.42:.20;' +
      'o=a*(luz*ao+em*mix(.6,1.,ao)+brilho);if(vk.z>.5&&vk.z<1.5){float z=pow(1.-nv,1.5);o=mix(o,o*1.25+vl*.16,z);o+=vb*vb*.30*(1.-z)*(.4+.6*vk.x);}' +
      'if(vk.z<2.5)o+=(vec3(1.)*(pow(s1,90.)*.95+pow(s1,14.)*.10)+vec3(.62,.42,1.)*pow(s2,70.)*.75+vec3(.65,.85,1.)*pow(s3,50.)*.40+vec3(.25,.80,1.)*pow(s4,40.)*.55)*ao+vec3(.18,.42,1.)*pow(1.-nv,4.)*.35*ao;}' +
    'float lu=dot(o,vec3(.30,.55,.15));o=max(mix(vec3(lu),o,1.34),0.);o=o/(1.+max(max(o.r,max(o.g,o.b))-1.,0.)*.55);o=sg(o);if(nev.y>0.){float q=smoothstep(nev.x,nev.y,distance(olho,vp));o=mix(o,ncor,q);}gl_FragColor=vec4(o*alfa,alfa);}';
  /* matrizes 4x4 em coluna */
  var I = function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  var mul = function (a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  var tr = function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; };
  var es = function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; };
  var rx = function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  var ry = function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  var rz = function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, cruz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var nor = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, pt = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var ver = function (o, c) { var z = nor(sub(o, c)), x = nor(cruz([0, 0, 1], z)), y = cruz(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -pt(x, o), -pt(y, o), -pt(z, o), 1]; };
  var persp = function (f, a, n, l) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, 2 * l * n / (n - l), 0]; };

  function modelo2(d) {
    var s = atob(d.t), n = s.length / 25, u8 = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
    var dv = new DataView(u8.buffer), F = new Float32Array(n * 42), par = 0, C = new Float32Array(252), ix = {};
    for (i = 0; i < n; i++) {
      while (par < d.partes.length - 1 && i >= d.partes[par].a + d.partes[par].c) par++;
      var o = i * 25, P = []; for (var j = 0; j < 9; j++) P.push(dv.getInt16(o + j * 2, true) / d.esc);
      var a = P.slice(0, 3), b = P.slice(3, 6), c = P.slice(6, 9), N = cruz(sub(b, a), sub(c, a)), A = Math.hypot(N[0], N[1], N[2]) || 1e-6, fl = u8[o + 21] & 15, es_ = u8[o + 21] >> 4, V = [a, b, c]; N = [N[0] / A, N[1] / A, N[2] / A];
      for (j = 0; j < 3; j++) { var k = i * 42 + j * 14, v = V[j], q = V[(j + 1) % 3], w = V[(j + 2) % 3], l = sub(w, q), h = A / (Math.hypot(l[0], l[1], l[2]) || 1); F.set(v, k); F.set(fl === 2 ? nor(sub(v, d.partes[par].e)) : N, k + 3); F[k + 6] = u8[o + 18]; F[k + 7] = u8[o + 19] / 255; F[k + 8] = u8[o + 20] / 255; F[k + 9] = fl; F[k + 10] = u8[o + 22 + j] / 255; for (var e = 0; e < 3; e++) F[k + 11 + e] = es_ >> e & 1 ? (e === j ? h : 0) : 9; }
    }
    d.pal.forEach(function (m, i) { m.r.forEach(function (c, j) { C.set(c, (i * 6 + j) * 3); }); }); d.partes.forEach(function (p, i) { ix[p.n] = i; });
    return { v: 2, F: F, C: C, partes: d.partes, ix: ix };
  }
  function modelo(d) {
    if (d.v === 2) return modelo2(d);
    var s = atob(d.t), n = s.length / 22, u8 = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
    var dv = new DataView(u8.buffer), F = new Float32Array(n * 30), mapa = {}, q = [];
    for (i = 0; i < n; i++) {
      var o = i * 22, P = []; for (var j = 0; j < 9; j++) P.push(dv.getInt16(o + j * 2, true) / d.esc);
      var a = P.slice(0, 3), b = P.slice(3, 6), c = P.slice(6, 9), N = nor(cruz(sub(b, a), sub(c, a))), pal = u8[o + 18], rnd = u8[o + 19] / 255, ao = u8[o + 20] / 255, ls = u8[o + 21], m = d.pal[pal], tp = m.u ? (m.g ? 2 : 1.8) : m.q ? 1 : 0;
      for (j = 0; j < 3; j++) { var k = i * 30 + j * 10, v = [a, b, c][j]; F.set(v, k); F.set(N, k + 3); F[k + 6] = pal; F[k + 7] = rnd; F[k + 8] = ao; F[k + 9] = m.u && !m.g ? 1.4 : tp;
        if (ls) { var h = v.map(function (x) { return Math.round(x * 400); }).join() + pal; (mapa[h] = mapa[h] || [0, 0, 0]); for (var e = 0; e < 3; e++) mapa[h][e] += N[e]; q.push([k, h]); } }
    }
    q.forEach(function (x) { F.set(nor(mapa[x[1]]), x[0] + 3); });
    var C = new Float32Array(240); d.pal.forEach(function (m, i) { var l = m.r || [m.u, m.u, m.u, m.u, m.u]; l.forEach(function (c, j) { C.set(c, (i * 5 + j) * 3); }); });
    var ix = {}; d.partes.forEach(function (p, i) { ix[p.n] = i; });
    return { F: F, C: C, partes: d.partes, ix: ix };
  }
  /* põe primeiro, em cada parte, os sólidos fechados: desses, as faces viradas para trás nunca se veem e não precisam de ser pintadas */
  function solidos(M) {
    if (M.solidos) return M; M.solidos = 1; var L = M.v === 2 ? 42 : 30, S = L / 3, F = M.F, ch = function (o) { return Math.round(F[o] * 7000) + ',' + Math.round(F[o + 1] * 7000) + ',' + Math.round(F[o + 2] * 7000); };
    M.partes.forEach(function (p) {
      if (/^boca|^fx_/.test(p.n)) return; var n = p.c, pai = [], ar = {}, i, j, id = {}, nv = 0, V = new Int32Array(n * 3), de = function (x) { while (pai[x] !== x) x = pai[x] = pai[pai[x]]; return x; };
      for (i = 0; i < n; i++) { pai[i] = i; for (j = 0; j < 3; j++) { var c = ch((p.a + i) * L + j * S); V[i * 3 + j] = id[c] == null ? (id[c] = nv++) : id[c]; } }
      for (i = 0; i < n; i++) for (j = 0; j < 3; j++) { var a = V[i * 3 + j], b = V[i * 3 + (j + 1) % 3], k = a < b ? a + '_' + b : b + '_' + a; (ar[k] = ar[k] || []).push([i, a < b]); }
      var mau = {}, vol = {}; Object.keys(ar).forEach(function (k) { var q = ar[k]; for (var z = 1; z < q.length; z++) pai[de(q[z][0])] = de(q[0][0]); }); Object.keys(ar).forEach(function (k) { var q = ar[k]; if (q.length !== 2 || q[0][1] === q[1][1]) mau[de(q[0][0])] = 1; });
      for (i = 0; i < n; i++) { var o = (p.a + i) * L, r = de(i), A = [F[o], F[o + 1], F[o + 2]], B = [F[o + S], F[o + S + 1], F[o + S + 2]], C_ = [F[o + 2 * S], F[o + 2 * S + 1], F[o + 2 * S + 2]]; vol[r] = (vol[r] || 0) + pt(A, cruz(B, C_)); }
      var bons = [], res = []; for (i = 0; i < n; i++) { var r2 = de(i); (!mau[r2] && vol[r2] > 0 ? bons : res).push(i); } var N = new Float32Array(n * L); bons.concat(res).forEach(function (x, y) { N.set(F.subarray((p.a + x) * L, (p.a + x + 1) * L), y * L); }); F.set(N, p.a * L); p.f = bons.length; });
    return M;
  }
  function prog(gl, v, f) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); return p; }
  function palco(cv, o) {
    o = o || {}; var gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.guardar, powerPreference: 'low-power' }); if (!gl) return null;
    var P = prog(gl, VS, FS), S = prog(gl, SVS, SFS), U = {}, US = {}, bs = gl.createBuffer(), bufs = [], P2 = null, U2 = {}, L2 = null;
    var segundo = function () { if (P2) return; gl.getExtension('OES_standard_derivatives'); P2 = prog(gl, VS2, FS2); ['VP', 'M', 'C', 'olho', 'alfa', 'brilho', 'ncor', 'nev', 'eixo', 'gz', 'gc', 'tom'].forEach(function (n) { U2[n] = gl.getUniformLocation(P2, n); }); L2 = ['p', 'n', 'k', 'g', 'd'].map(function (n) { return gl.getAttribLocation(P2, n); }); };
    ['VP', 'M', 'C', 'olho', 'alfa', 'brilho', 'ncor', 'nev'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
    ['VP', 'S', 'cor'].forEach(function (n) { US[n] = gl.getUniformLocation(S, n); });
    gl.bindBuffer(gl.ARRAY_BUFFER, bs); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var L = ['p', 'n', 'k'].map(function (n) { return gl.getAttribLocation(P, n); }), lq = gl.getAttribLocation(S, 'q');
    var buf = function (m) { for (var i = 0; i < bufs.length; i++) if (bufs[i].m === m) return bufs[i].b; var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, m.F, gl.STATIC_DRAW); bufs.push({ m: m, b: b }); return b; };
    return {
      gl: gl,
      tamanho: function (w, h) { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
      medir: function (d) { var r = cv.getBoundingClientRect(), k = d || Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
      /* cam = { de:[x,y,z], para:[x,y,z], fov }, itens = [{ m: modelo, T: matriz, pose: { parte: matriz local }, alfa, brilho }], sombra = [x,y,z,raio,força] */
      desenhar: function (cam, itens, sombras) {
        var w = cv.width, h = cv.height, vp = mul(persp(cam.fov || .42, w / h, .5, 60), ver(cam.de, cam.para)); if (cam.dx) vp = mul(tr(cam.dx, cam.dy || 0, 0), vp);
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (sombras && !Array.isArray(sombras[0])) sombras = [sombras]; var chao = function () { if (!sombras) return; gl.depthMask(false); sombras.forEach(function (sombra) { gl.useProgram(S); gl.bindBuffer(gl.ARRAY_BUFFER, bs); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(US.VP, false, vp); gl.uniform4f(US.S, sombra[0], sombra[1], sombra[2], sombra[3]); var c = sombra[5] || [0, .01, .08]; gl.uniform4f(US.cor, c[0], c[1], c[2], sombra[4]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.depthMask(true); };
        gl.enable(gl.DEPTH_TEST); if (!cam.chao) chao(); var nv = cam.nevoa, usa = null;
        var abre = function (p, u) { if (usa === p) return; usa = p; for (var z = 0; z < 8; z++) gl.disableVertexAttribArray(z); gl.useProgram(p); gl.uniformMatrix4fv(u.VP, false, vp); gl.uniform3fv(u.olho, cam.de); gl.uniform2f(u.nev, nv ? nv[0] : 0, nv ? nv[1] : 0); gl.uniform3fv(u.ncor, nv ? nv[2] : [0, 0, 0]); };
        itens.forEach(function (it, ni) {
          if (cam.chao && ni === cam.chao) { chao(); usa = null; }
          var dois = it.m.v === 2, u = U; if (dois) { segundo(); u = U2; } abre(dois ? P2 : P, u); gl.bindBuffer(gl.ARRAY_BUFFER, buf(it.m));
          (dois ? [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 1, 40], [4, 3, 44]] : [[0, 3, 0], [1, 3, 12], [2, 4, 24]]).forEach(function (x) { var l = (dois ? L2 : L)[x[0]]; if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, dois ? 56 : 40, x[2]); });
          gl.uniform3fv(u.C, it.m.C); gl.uniform1f(u.alfa, it.alfa == null ? 1 : it.alfa); gl.uniform1f(u.brilho, it.brilho || 0); if (dois) gl.uniform1f(u.tom, it.tom || 0);
          var g = {}, T = it.T || I(), po = it.pose || {};
          it.m.partes.forEach(function (p) { var b = p.p ? g[p.p] : T, l = po[p.n]; if (l === null) { g[p.n] = null; return; } if (b === null) { g[p.n] = null; return; } g[p.n] = l ? mul(b, mul(tr(p.e[0], p.e[1], p.e[2]), mul(l, tr(-p.e[0], -p.e[1], -p.e[2])))) : b; if (dois && p.o) { gl.uniform3fv(u.eixo, p.e); gl.uniform3fv(u.gz, p.o[0]); gl.uniform3fv(u.gc, p.o[1]); } gl.uniformMatrix4fv(u.M, false, g[p.n]); if (p.f) { gl.enable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, p.a * 3, p.f * 3); gl.disable(gl.CULL_FACE); if (p.c > p.f) gl.drawArrays(gl.TRIANGLES, (p.a + p.f) * 3, (p.c - p.f) * 3); } else gl.drawArrays(gl.TRIANGLES, p.a * 3, p.c * 3); });
        });
      },
      fechar: function () { var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
    };
  }
  window.PX3 = { modelo: modelo, solidos: solidos, palco: palco, mul: mul, tr: tr, es: es, rx: rx, ry: ry, rz: rz, I: I };
})();
