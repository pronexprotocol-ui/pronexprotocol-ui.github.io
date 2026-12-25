/* PRONEX · o Kaizer em 2D, vivo (9.2)
   As poses são desenhos dele (comum/kz/*.webp). Este ficheiro pega num desenho parado e dá-lhe movimento, sem o redesenhar: respira, a cabeça
   segue o rato ou o dedo, o brinco e o fio abanam e os olhos piscam. É um só triângulo em WebGL por figura, e só trabalha à vista.
   Sem WebGL, com «menos movimento» ligado ou sem este ficheiro, fica a imagem, que já está na página.
   Uso: <span class="kz" data-kz="ola"><img …></span> → pxKzVivo(el).fazer('ri', 1800) muda a pose e volta à primeira ao fim desse tempo.
   Para juntar uma pose: a imagem em comum/kz/ (520 e 1200 px, tela de 1560 × 1196) e, se piscar, os olhos em OLHOS. */
(function () {
  'use strict';
  var eu = document.currentScript || document.querySelector('script[src*="kz.js"]'), PASTA = eu ? eu.src.replace(/kz\.js.*$/, 'kz/') : 'comum/kz/';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 1560, H = 1196;
  // em cada pose: dois olhos [x, y, raio x, raio y, inclinação], centro da cabeça, onde o brinco prende, o pendente
  var POSE = {
    ola: { o: [838, 326, 50, 30, .22, 1004, 381, 62, 31, .24], c: [930, 330], b: [1068, 520], p: [763, 985] },
    calmo: { o: [818, 362, 48, 26, .26, 996, 402, 64, 28, .3], c: [930, 350], b: [1058, 540], p: [785, 1040] },
    pensa: { o: [778, 325, 44, 33, .1, 944, 369, 58, 35, .22], c: [880, 330], b: [1015, 520], p: [755, 996] },
    anima: { o: [797, 359, 50, 27, .22, 980, 403, 64, 30, .26], c: [900, 350], b: [1028, 550], p: [731, 1018] },
    confiante: { o: [822, 347, 54, 27, .3, 1015, 401, 70, 30, .26], c: [930, 350], b: [1072, 550], p: [753, 1062] },
    ri: { c: [935, 300], b: [1040, 470], p: [775, 890] }, surpresa: { c: [900, 330], b: [1032, 540], p: [787, 996] }, plano: { c: [890, 380], b: [1030, 560], p: [715, 1100] }
  };
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float t,m,z;uniform vec2 l,c,b,p,cB,bB,pB;uniform vec4 e1,e2;uniform vec2 g;' +
    'const vec2 T=vec2(1560.,1196.);' +
    'vec2 pisca(vec2 q,vec4 e,float an,float f){vec2 d=q-e.xy;float s=sin(an),k=cos(an);vec2 r=vec2(d.x*k+d.y*s,-d.x*s+d.y*k)/e.zw;float w=1.-smoothstep(.86,1.12,abs(r.x)),y=r.y;float a=mix(1.,.07,f*w*(1.-r.x*r.x*.35));if(abs(y)<1.22){float u=abs(y)<a?y/a:sign(y)*mix(1.,1.22,(abs(y)-a)/(1.22-a));r.y=mix(y,u,w);vec2 n=r*e.zw;return e.xy+vec2(n.x*k-n.y*s,n.x*s+n.y*k);}return q;}' +
    'vec2 vivo(vec2 q,vec2 c,vec2 b,vec2 p,float olhos){' +
    'float r=sin(t*1.5),x=q.x-780.;' +
    'float cab=1.-smoothstep(.62,1.28,length((q-c)/vec2(330.,330.)));float pesc=smoothstep(c.y+420.,c.y+120.,q.y);cab*=pesc;' +       // cabeça, sem arrastar o peito
    'vec2 o=q;vec2 piv=c+vec2(30.,330.);float an=(l.x*.034+sin(t*.8)*.009)*cab;vec2 d=o-piv;o=piv+vec2(d.x*cos(an)+d.y*sin(an),-d.x*sin(an)+d.y*cos(an));' +
    'float cara=1.-smoothstep(.0,1.,length((q-c-vec2(-20.,60.))/vec2(230.,250.)));o-=l*vec2(11.,8.)*cara;o-=l*vec2(4.,3.)*cab;' +       // a cara anda mais do que o boné: dá volume
    'float cor=smoothstep(1240.,560.,q.y);o.y+=(r*4.2+2.)*cor*(1.-cab*.25);o.x-=x*.0052*(r*.5+.5)*smoothstep(500.,760.,q.y)*smoothstep(1260.,900.,q.y);' +      // respirar
    'float cb=smoothstep(170.,330.,distance(q,c))*cab;o.x+=sin(t*2.1+q.y*.018)*2.6*cb;' +                                                // pontas do cabelo
    'float br=(1.-smoothstep(34.,62.,abs(q.x-b.x)))*smoothstep(b.y-6.,b.y+70.,q.y)*(1.-smoothstep(b.y+165.,b.y+210.,q.y));o.x-=(sin(t*2.3-.7)*5.+l.x*-6.)*br*clamp((q.y-b.y)/160.,0.,1.);' +
    'float pe=1.-smoothstep(50.,130.,distance(q,p));o-=vec2(sin(t*1.9)*4.-l.x*3.,-abs(sin(t*1.9))*1.)*pe;' +
    'if(olhos>.0){o=pisca(o,e1,g.x,olhos);o=pisca(o,e2,g.y,olhos);}return o;}' +
    'vec4 le(sampler2D s,vec2 o){vec2 u=o/T;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(s,u);}' +
    'void main(){vec2 q=v*T;vec4 a=le(A,vivo(q,c,b,p,z));if(m>0.){vec4 n=le(B,vivo(q,cB,bB,pB,0.));a=mix(a,n,m);}gl_FragColor=a;}';
  var imagens = {}, vivas = [], anda = 0, olhar = { x: 0, y: 0, ax: 0, ay: 0 };
  function imagem(n) { return imagens[n] || (imagens[n] = new Promise(function (ok, mal) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { delete imagens[n]; mal(); }; i.src = PASTA + n + '.webp'; })); }
  addEventListener('pointermove', function (e) { olhar.x = e.clientX; olhar.y = e.clientY; olhar.viu = 1; }, { passive: true });

  function Vivo(el) {
    var img = el.querySelector('img'), base = el.getAttribute('data-kz') || 'ola', este = this, cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    this.el = el; this.visto = false; this.pronto = false; this.pose = base; this.mudar = null; this.pi = 1.6 + Math.random() * 2;
    if (!gl) { this.fazer = function (n) { img.src = PASTA + n + '.webp'; }; return; }
    var pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.fazer = function () { /* fica a imagem */ }; return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 't', 'm', 'z', 'l', 'c', 'b', 'p', 'cB', 'bB', 'pB', 'e1', 'e2', 'g'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var tex = [0, 1].map(function (i) { var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return x; });
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); var ocup = ['', ''];
    function poe(i, n, im) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); if (ocup[i] !== n) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); ocup[i] = n; } }
    function qual() { return cv.clientWidth * Math.min(2, devicePixelRatio || 1) > 620 ? '-g' : ''; }
    cv.setAttribute('aria-hidden', 'true'); cv.className = 'kz-v'; el.appendChild(cv); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); este.pronto = false; el.classList.remove('on'); });
    this.medir = function () { var w = Math.round(Math.min(1200, cv.clientWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round(w * H / W); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
    this.comeca = function () { if (este.pronto || este.aPedir) return; este.aPedir = 1; var q = qual(); imagem(este.pose + q).then(function (im) { poe(0, este.pose + q, im); este.pronto = true; este.medir(); este.pinta(performance.now()); el.classList.add('on'); }).catch(function () { este.aPedir = 0; }); };
    var volta = 0;
    this.fazer = function (n, ms) { clearTimeout(volta); if (!este.visto) { este.pose = n; este.pronto = false; este.aPedir = 0; ocup[0] = ''; img.src = PASTA + n + '.webp'; return; } if (n === este.pose && !este.mudar) return; var q = qual(); imagem(n + q).then(function (im) { if (este.mudar) { var k = este.mudar.n; imagem(k + q).then(function (x) { poe(0, k + q, x); }); este.pose = k; } poe(1, n + q, im); este.mudar = { n: n, im: im, q: q, t: performance.now() }; if (ms) volta = setTimeout(function () { este.fazer(base); }, ms); }).catch(function () { /* fica como está */ }); };
    this.casa = function (n) { base = n; };
    this.pinta = function (agora) {
      var P = POSE[este.pose] || { c: [900, 340], b: [-900, 0], p: [-900, 0] }, r = el.getBoundingClientRect(), t = agora / 1000, z = 0, o = P.o;
      if (o && !este.mudar) { este.pi -= Math.min(.1, (agora - (este.ult || agora)) / 1000); if (este.pi < .2) z = Math.sin(Math.max(0, este.pi) / .2 * Math.PI); if (este.pi <= 0) este.pi = Math.random() < .2 ? .34 : 2.4 + Math.random() * 3.4; } este.ult = agora;
      var cx = r.left + r.width * P.c[0] / W, cy = r.top + r.height * P.c[1] / H, ax = olhar.viu ? Math.max(-1, Math.min(1, (olhar.x - cx) / 420)) : Math.sin(t * .5) * .35, ay = olhar.viu ? Math.max(-1, Math.min(1, (olhar.y - cy) / 420)) : Math.sin(t * .37) * .2;
      este.lx = (este.lx || 0) + (ax - (este.lx || 0)) * .07; este.ly = (este.ly || 0) + (ay - (este.ly || 0)) * .07;
      var m = 0; if (este.mudar) { m = Math.min(1, (agora - este.mudar.t) / 260); m = m * m * (3 - 2 * m); var Q = POSE[este.mudar.n] || P; gl.uniform2fv(U.cB, Q.c); gl.uniform2fv(U.bB, Q.b); gl.uniform2fv(U.pB, Q.p); }
      gl.uniform1f(U.t, t); gl.uniform1f(U.m, m); gl.uniform1f(U.z, z); gl.uniform2f(U.l, este.lx, este.ly); gl.uniform2fv(U.c, P.c); gl.uniform2fv(U.b, P.b); gl.uniform2fv(U.p, P.p); if (o) { gl.uniform4f(U.e1, o[0], o[1], o[2], o[3]); gl.uniform4f(U.e2, o[5], o[6], o[7], o[8]); gl.uniform2f(U.g, o[4], o[9]); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (este.mudar && m >= 1) { var f = este.mudar; este.mudar = null; este.pose = f.n; poe(0, f.n + f.q, f.im); }
    };
  }
  var antes = 0; function ciclo(agora) { anda = 0; var L = vivas.filter(function (v) { return v.visto && v.pronto; }); if (!L.length || document.hidden) return; if (agora - antes > 30) { antes = agora; L.forEach(function (v) { v.pinta(agora); }); } anda = requestAnimationFrame(ciclo); }   // 30 por segundo chegam e poupam bateria
  function acorda() { if (!anda && !document.hidden) anda = requestAnimationFrame(ciclo); }
  document.addEventListener('visibilitychange', acorda);
  var vista = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) { l.forEach(function (e) { var v = e.target._kz; if (!v) return; v.visto = e.isIntersecting; if (v.visto && v.comeca) { v.medir(); v.comeca(); setTimeout(acorda, 60); acorda(); } }); }, { rootMargin: '80px' }) : null;
  addEventListener('resize', function () { vivas.forEach(function (v) { if (v.medir) v.medir(); }); });
  var espera = setInterval(function () { if (vivas.some(function (v) { return v.visto && v.pronto; })) acorda(); }, 500);
  window.pxKzVivo = function (el) {
    if (!el) return null; if (el._kz) return el._kz; if (calmo || !vista) { return el._kz = { fazer: function (n, ms) { var i = el.querySelector('img'), b = el.getAttribute('data-kz'); i.src = PASTA + n + '.webp'; if (ms) setTimeout(function () { i.src = PASTA + b + '.webp'; }, ms); }, casa: function (n) { el.setAttribute('data-kz', n); } }; }
    vivas = vivas.filter(function (v) { if (v.el.isConnected) return true; vista.unobserve(v.el); return false; }); if (vivas.length > 5) return null;
    var v = el._kz = new Vivo(el); vivas.push(v); vista.observe(el); return v;
  };
  function todos(r) { [].forEach.call((r || document).querySelectorAll('.kz[data-vivo]'), pxKzVivo); } window.pxKzTodos = todos; todos();
  window.addEventListener('pagehide', function () { clearInterval(espera); });
})();
