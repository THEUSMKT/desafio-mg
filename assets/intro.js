/* ==== Abertura da landing. WebGL puro, sem biblioteca. ====
   Uma linha de neon vira 90 riscos, os riscos fecham o anel dos 90 dias, a câmera atravessa o anel e chega no app,
   quatro chapas de aço trazem as áreas, as chapas viram uma parede só, e o corte do logo abre essa parede na página.
   quadro(t) é função pura do tempo. Quem decide se a abertura roda é o script do <head> do index.html. */
(function(){
  'use strict';
  var D=document, W=window, raiz=D.documentElement, G=W.__abre;
  if(!G||G.fim) return;
  var cx=D.getElementById('abre'), cv=D.getElementById('ab-c'), hud=D.getElementById('ab-h'), pe=D.getElementById('ab-pe'), fone=D.getElementById('ab-f'), tocaEl=D.getElementById('ab-t');
  var tela2=fone.querySelector('.t2'), toque=fone.querySelector('.toque'), fichas=[].slice.call(cx.querySelectorAll('.ab-ficha')), marcas=[].slice.call(hud.querySelectorAll('i b'));
  /* confete do celular: posição é função do tempo, então nunca congela */
  var cfe=D.getElementById('ab-cf'), CF=[], CORES=['#62d48c','#fff','#ecdcaa','#ff4331','#c9ccd3'];
  for(var ci=0;ci<30;ci++){var ce=D.createElement('i');ce.style.background=CORES[ci%5];cfe.appendChild(ce);CF.push(ce)}
  function confete(d){
    CF.forEach(function(e,i){
      var dur=1.5+2.1*rnd(i,71), u=d/dur;if(d<=0||u>=1){e.style.opacity=0;return}
      var g=PI*(.5+(rnd(i,72)-.42)*1.25), f=(60+130*rnd(i,73))*L.fs, p=(1-Math.exp(-d*4.6)), x=Math.cos(g)*f*p-26*FX*p+Math.sin(d*(1.6+1.5*rnd(i,74))+i)*9*FX*Math.min(d,1), y=-Math.sin(g)*f*p+(16+30*rnd(i,75))*L.fs*d*d/(1+.28*d);
      e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,'+(p*(rnd(i,76)*90*FX)).toFixed(1)+'px) rotateZ('+(rnd(i,77)*360+d*(rnd(i,78)-.5)*420).toFixed(0)+'deg) rotateX('+(d*(200+260*rnd(i,79))).toFixed(0)+'deg)';
      e.style.opacity=(Math.min(d*14,1)*(1-sua(.45,1,u))).toFixed(3);
    });
  }
  var calmo=!!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- tempo (segundos) ---------- */
  var K={curva:.42,cont:1.15,noventa:2.2,s1:7.3,b2:7.75,s2:14.05,b3:14.2,s3:19.6,b4:19.77,corte:25.97,abre:26.24,fim:27.32};
  var FX=1.4;
  var SAI=[K.s1,K.s2,K.s3,K.corte], CENA=[0,K.b2,K.b3,K.b4,K.corte];

  /* ---------- contas ---------- */
  var PI=Math.PI;
  function lim(x,a,b){return x<a?a:x>b?b:x}
  function mix(a,b,t){return a+(b-a)*t}
  function rampa(a,b,t){return lim((t-a)/(b-a),0,1)}
  function sua(a,b,t){t=rampa(a,b,t);return t*t*(3-2*t)}
  function chega(a,d,t){t=rampa(a,a+d,t);return t>=1?1:1-Math.pow(2,-10*t)}      /* freia forte */
  function parte(a,d,t){t=rampa(a,a+d,t);return t*t*t}                            /* arranca */
  function vaivem(a,b,t){t=rampa(a,b,t);return t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2}
  function rnd(i,k){var x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)}
  function golpe(t0,t,q){t-=t0;return t<0?0:Math.exp(-t*q)}

  /* ---------- shaders ---------- */
  var HP='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var MUNDO='uniform vec4 cm;uniform vec2 vp;uniform float F;vec4 tela(vec3 w){w.xy-=cm.xy;float c=cos(cm.w),s=sin(cm.w);w.xy=mat2(c,s,-s,c)*w.xy;float d=F+cm.z-w.z;return vec4(w.xy*2./vp*F,0.,d);}';
  var VQ='attribute vec2 c;uniform vec3 P,R;uniform vec2 H;uniform vec4 U;varying vec2 l,uv;varying vec3 w;'+MUNDO+
    'void main(){l=c*H;vec3 q=vec3(l,0.);float a=cos(R.x),b=sin(R.x);q=vec3(q.x,a*q.y-b*q.z,b*q.y+a*q.z);a=cos(R.y);b=sin(R.y);q=vec3(a*q.x+b*q.z,q.y,-b*q.x+a*q.z);a=cos(R.z);b=sin(R.z);q.xy=mat2(a,b,-b,a)*q.xy;w=q+P;uv=mix(U.xy,U.zw,c*.5+.5);gl_Position=tela(w);}';
  var RUIDO='float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
  /* aço escovado: riscos a 59 graus e faixas claras a 122, iguais às chapas da página */
  var ACO='float esc(vec2 p){vec2 q=vec2(dot(p,vec2(.857,.515)),dot(p,vec2(-.515,.857)));return .46*ns(q*vec2(1.15,.018))+.32*ns(q*vec2(.38,.006)+7.)+.22*ns(q*vec2(2.6,.05)+3.);}'+
    'float fx(float s,float c,float a){s=(s-c)/a;return exp(-s*s);}';
  var FCHAPA=HP+'varying vec2 l;varying vec3 w;uniform vec2 H,lg;uniform vec3 clip,foco,anel,brilho;uniform vec4 A;uniform float ex,al,bo,fa,semente;'+RUIDO+ACO+
    /* A: ponto da linha de neon (xy), direção em ângulo, força */
    'void main(){vec2 p=l+semente*vec2(173.,91.);float b=esc(p),s=dot(l+vec2(semente*60.,0.),vec2(.848,-.53))/lg.x+fa;'+
    'float f=fx(s,-.52,.16)*.55+fx(s,-.06,.13)+fx(s,.5,.2)*.72+fx(s,1.05,.16)*.6+fx(s,-1.05,.2)*.6;'+
    'vec3 c=mix(vec3(.038,.041,.047),vec3(.30,.325,.37),f*(.62+.5*b))*(.62+.76*b);c*=ex;'+
    'vec2 d=w.xy-foco.xy;c+=vec3(.86,.91,1.)*foco.z*exp(-dot(d,d)/(lg.x*lg.x*.12))*(.10+.55*b*b);'+
    'float r=length(w.xy-anel.xy);float e=abs(r-brilho.x);c+=vec3(1.,.11,.055)*anel.z*(exp(-e/26.)*.75+exp(-e/90.)*.34)*(.25+1.25*b*b);'+
    'float n=abs(dot(l-A.xy,vec2(-sin(A.z),cos(A.z))));c+=vec3(1.,.13,.07)*A.w*(exp(-n/20.)*1.1+exp(-n/95.)*.5)*(.3+1.2*b);'+
    /* bordas da chapa: fio de luz em cima, calor do neon em volta */
    'vec2 q=H-abs(l);float m=min(q.x,q.y);float a=smoothstep(0.,1.2,m);c+=bo*(vec3(1.,.14,.07)*(exp(-m/9.)*.55+exp(-m/34.)*.24)*(.3+b)+vec3(1.,.8,.75)*exp(-m/1.5)*.55);'+
    'float k=dot(l,clip.xy)-clip.z;a*=smoothstep(-.7,.7,k);if(clip.z>-9e3)c+=brilho.y*(vec3(1.,.2,.1)*(exp(-k/42.)*.75)+vec3(1.,.75,.62)*exp(-k/5.));'+
    'vec2 v=w.xy/vp0;c*=1.-.42*dot(v,v)*brilho.z;a*=al;gl_FragColor=vec4(c*a,a);}';
  FCHAPA=FCHAPA.replace('uniform vec2 H,lg;','uniform vec2 H,lg,vp0;');
  /* letra: metal chanfrado (0), esmalte vermelho (1), tubo de neon (2), tinta clara (3); nasce em brasa atrás de um corte e esfria */
  var FLETRA=HP+'varying vec2 l,uv;varying vec3 w;uniform sampler2D tx;uniform vec2 H,px;uniform vec3 clip,foco;uniform float mt,al,so,luz,xs,ck,ub,bv;uniform vec4 ct;'+RUIDO+ACO+
    'float M(vec2 o){return texture2D(tx,uv+o*px,-.8).r;}'+
    'void main(){float m=M(vec2(0.)),k=dot(l,clip.xy)-clip.z,cl=smoothstep(-.7,.7,k),g=ct.x-dot(l,vec2(.906,.423)),nasce=smoothstep(0.,1.5,g),sai=smoothstep(0.,1.5,ct.y-dot(l,vec2(.906,.423))+0.);'+
    'float vis=nasce*(1.-sai);float brasa=(exp(-max(g,0.)/ct.z)+exp(-abs(dot(l,vec2(.906,.423))-ct.y)/ct.z)*step(-9e3,ct.y))*ct.w;'+
    'vec2 gr=vec2(0.);float r1=1.3*ub,r2=3.*ub;'+
    'gr+=vec2(1.,0.)*(M(vec2(r1,0.))-M(vec2(-r1,0.)))+vec2(0.,1.)*(M(vec2(0.,r1))-M(vec2(0.,-r1)));'+
    'gr+=.7*(vec2(1.,0.)*(M(vec2(r2,0.))-M(vec2(-r2,0.)))+vec2(0.,1.)*(M(vec2(0.,r2))-M(vec2(0.,-r2))));'+
    'gr+=.5*(vec2(1.,1.)*(M(vec2(r2)*.7)-M(vec2(-r2)*.7))+vec2(1.,-1.)*(M(vec2(r2,-r2)*.7)-M(vec2(-r2,r2)*.7)));'+
    'vec3 N=normalize(vec3(-gr*bv,1.));float b=esc(w.xy*1.3+40.),y=l.y/(H.y-xs)*.5+.5;'+
    'float f1=mix(.74,.90,smoothstep(.0,.26,y));f1=mix(f1,.76,smoothstep(.26,.46,y));f1=mix(f1,.96,smoothstep(.46,.62,y));f1=mix(f1,1.06,smoothstep(.62,.9,y));'+
    'float d=dot(w.xy,vec2(.906,.423))-luz,sp=exp(-d*d/1500.);vec2 e=foco.xy-w.xy;vec3 L=normalize(vec3(e,150.)),h=normalize(L+vec3(-w.xy/900.,1.));'+
    'float nl=dot(N,normalize(vec3(-.45,.8,.55))),aro=1.-N.z,es=pow(max(dot(N,h),0.),30.);vec3 c;'+
    'if(mt<.5){c=vec3(.93,.955,1.)*f1*(.93+.13*b);c*=mix(1.,.30+1.05*max(nl,0.),min(aro*1.9,1.));c+=vec3(1.,.13,.07)*aro*max(dot(N.xy,vec2(.35,-.9)),0.)*.3*bv;c+=vec3(.9,.95,1.)*(es*foco.z*aro*1.6+sp*(.35+aro));}'+
    'else if(mt<1.5){c=mix(vec3(.74,.03,.015),vec3(1.,.27,.17),smoothstep(.1,.95,y))*(.94+.12*b);c*=mix(1.,.45+1.1*max(nl,0.),min(aro*1.7,1.));c+=vec3(1.,.62,.52)*aro*max(nl,0.)*.75+vec3(1.,.8,.74)*sp*(.3+aro);}'+
    'else if(mt<2.5){c=vec3(1.,.42,.31);}'+
    'else c=vec3(.95,.955,.97)*(1.+.2*sp);'+
    'c*=ck;c=mix(c,mix(vec3(1.,.20,.06),vec3(1.,.93,.82),smoothstep(.35,1.,brasa)),min(brasa*1.25,1.));'+
    /* sombra no aço e halo */
    'float s1=texture2D(tx,uv+vec2(-1.5,4.)*ub*px,3.).r*.6+texture2D(tx,uv+vec2(-2.,7.)*ub*px,4.).r*.5;float hl=texture2D(tx,uv,3.2).r*.55+texture2D(tx,uv,4.6).r*.6;'+
    'float a=m*vis,sa=so*s1*vis;vec3 o=c*a;float al2=a+(1.-a)*sa;vec3 bl=vec3(1.,.13,.065)*hl*((mt>.5&&mt<2.5?.62*ck*ck:0.)+brasa*.8)*(1.-a)*max(vis,brasa*.5*nasce);'+
    'gl_FragColor=vec4((o+bl)*al*cl,al2*al*cl);}';
  /* os 90 riscos: linha reta que curva até fechar o anel */
  var VR='attribute vec3 c;uniform vec3 P;uniform vec4 J,Q;uniform float gi,cai;varying vec2 l,hh;varying vec2 k;'+MUNDO+
    'void main(){float s=(c.z+.5)/90.-.5,z=J.x/J.y,a=s*6.28318*J.x*z,L=s*6.28318*J.x;vec2 p=J.x<.002?vec2(L*0.+s*6.28318*J.y,0.):vec2(sin(s*6.28318*J.x)*J.y/J.x,(1.-cos(s*6.28318*J.x))*J.y/J.x-J.y*J.x);'+
    'float t=s*6.28318*J.x;hh=J.zw+1.5;l=c.xy*hh;vec2 q=mat2(cos(t),sin(t),-sin(t),cos(t))*l+p;q=mat2(cos(gi),sin(gi),-sin(gi),cos(gi))*q;'+
    'float n=89.-c.z;k=vec2(smoothstep(-.5,.5,Q.x-n-.5),exp(-max(Q.x-n-1.,0.)/5.)*step(n+.5,Q.x)*Q.w);if(c.z/90.>Q.y)hh=vec2(-9.);gl_Position=tela(vec3(q,0.)+P);if(hh.x<0.)gl_Position=vec4(2.,2.,2.,1.);}';
  var FR=HP+'varying vec2 l,hh,k;uniform vec4 Q;uniform float al;void main(){vec2 q=hh-abs(l);float a=smoothstep(0.,1.5,min(q.x,q.y))*al;float e=max(k.x,Q.z);vec3 c=mix(vec3(.17,.18,.205),mix(vec3(1.,.17,.10),vec3(1.,.36,.26),smoothstep(-1.,1.,l.y/hh.y)),e);c=mix(c,vec3(1.,.93,.88),clamp(k.y,0.,1.));gl_FragColor=vec4(c*a,a);}';
  /* fio de neon solto e clarões */
  var FN=HP+'varying vec2 l;uniform vec2 H;uniform vec4 N;uniform float al;void main(){vec2 q=l/H;float c;if(N.x<.5){float g=smoothstep(N.y,N.y-.02,q.x)*smoothstep(-1.,-.86,q.x)*smoothstep(1.,.9,q.x),y=abs(l.y),cab=exp(-abs(q.x-N.y)*H.x/26.)*step(q.x,N.y+.01);'+
    'vec3 o=(vec3(1.,.93,.9)*smoothstep(N.z,N.z*.35,y)+vec3(1.,.16,.09)*(exp(-y/(N.z*2.2))*.9+exp(-y/(N.z*9.))*.33))*g*(1.+cab*N.w);float b=smoothstep(H.y,H.y*.4,y);gl_FragColor=vec4(o*b*al,smoothstep(N.z,N.z*.5,y)*g*al*step(.5,N.w));}'+
    'else{c=max(1.-dot(q,q),0.);c=c*c*c;gl_FragColor=vec4(N.yzw*c*al,0.);}}';
  var VF='attribute vec4 p;attribute vec4 k;varying vec4 co;varying vec2 q;void main(){co=vec4(k.rgb,1.);q=vec2(k.a,0.);gl_Position=vec4(p.xy,0.,1.);}';
  var FF='precision mediump float;varying vec4 co;varying vec2 q;void main(){float a=1.-abs(q.x);gl_FragColor=vec4(co.rgb*a,0.);}';
  var VP='attribute vec2 c;varying vec2 u;void main(){u=c*.5+.5;gl_Position=vec4(c,0.,1.);}';
  var FB=HP+'varying vec2 u;uniform sampler2D tx;uniform vec2 d;uniform float mo;void main(){vec4 s=vec4(0.);if(mo<.5){s=(texture2D(tx,u+d*vec2(.5,.5))+texture2D(tx,u+d*vec2(-.5,.5))+texture2D(tx,u+d*vec2(.5,-.5))+texture2D(tx,u-d*.5))*.25;float m=max(s.r,max(s.g,s.b));s.rgb*=smoothstep(.52,1.,m)*(.35+.65*smoothstep(.0,.5,s.r-s.b));}'+
    'else{s=texture2D(tx,u)*.196;s+=(texture2D(tx,u+d*1.41)+texture2D(tx,u-d*1.41))*.297;s+=(texture2D(tx,u+d*3.29)+texture2D(tx,u-d*3.29))*.094;s+=(texture2D(tx,u+d*5.18)+texture2D(tx,u-d*5.18))*.011;}gl_FragColor=s;}';
  var FC=HP+'varying vec2 u;uniform sampler2D tx,b1,b2;uniform vec2 rs;uniform float ab,fl,vg,gt;'+RUIDO+'void main(){vec2 q=u-.5,o=q*ab*dot(q,q)*4.;vec4 c=texture2D(tx,u);if(ab>.0004){c.r=texture2D(tx,u-o).r;c.b=texture2D(tx,u+o).b;}vec3 b=texture2D(b1,u).rgb*.42+texture2D(b2,u).rgb*.72;'+
    'vec3 x=c.rgb+b*(1.-c.rgb*.55)+vec3(1.,.42,.32)*fl;x*=1.-vg*smoothstep(.25,.8,length(q*vec2(1.05,.9)));x+=((h1(gl_FragCoord.xy+gt)-.5)*.014)*c.a;gl_FragColor=vec4(max(x,0.),c.a);}';

  var gl, pr={}, bq, br, bf, alvo={}, atlas, fD=new Float32Array(8*6*420), fN=0;
  function prog(v,f,at){
    var o=gl.createProgram();
    [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(z){var s=gl.createShader(z[0]);gl.shaderSource(s,z[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error('intro: '+gl.getShaderInfoLog(s));gl.attachShader(o,s)});
    (at||['c']).forEach(function(n,j){gl.bindAttribLocation(o,j,n)});gl.linkProgram(o);
    if(!gl.getProgramParameter(o,gl.LINK_STATUS)) throw new Error('intro: link');
    var u={p:o},n=gl.getProgramParameter(o,gl.ACTIVE_UNIFORMS);for(var j=0;j<n;j++){var m=gl.getActiveUniform(o,j).name;u[m]=gl.getUniformLocation(o,m)}return u;
  }
  function buf(d,u){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b}
  function textura(w,h){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
  function quadroFbo(w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));var t=textura(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t:t,f:f,w:w,h:h}}
  function solta(o){if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}}

  /* ---------- letras num atlas só ---------- */
  var S={}, L={}, vw=0, vh=0, escala=Math.min(W.devicePixelRatio||1,3), AW=4096, AH=2048, PAD=20;
  var medidor=D.createElement('canvas').getContext('2d');
  function larg(tx,px,fam){medidor.font=fam+' '+px+'px '+(fam===900||fam===700?'Montserrat':'"DM Sans"');return medidor.measureText(tx).width}
  function cabe(tx,w,max){return Math.min(max||999,w/(larg(tx,100,900)/100))}
  function desenhaAtlas(lista,ts){
    var c=D.createElement('canvas'),x=c.getContext('2d'),X=0,Y=0,alt=0,ok=true;c.width=AW;c.height=AH;x.fillStyle='#000';x.fillRect(0,0,AW,AH);x.fillStyle=x.strokeStyle='#fff';x.textBaseline='alphabetic';S={};
    lista.sort(function(a,b){return b.h-a.h}).forEach(function(s){
      var w=Math.ceil((s.w+PAD*2)*ts),h=Math.ceil((s.h+PAD*2)*ts);if(X+w>AW){X=0;Y+=alt;alt=0}if(Y+h>AH||w>AW)ok=false;alt=Math.max(alt,h);
      x.save();x.translate(X+PAD*ts,Y+PAD*ts);x.scale(ts,ts);
      if(s.ic) s.ic(x,s.h); else {x.font=(s.f||900)+' '+s.px+'px Montserrat';x.fillText(s.tx,0,s.h-s.px*.02)}
      x.restore();S[s.k]={U:[X/AW,(Y+h)/AH,(X+w)/AW,Y/AH],w:s.w,h:s.h,hx:w/ts/2,hy:h/ts/2};X+=w;
    });
    return ok&&c;
  }
  /* ícones das áreas, em traço de neon */
  function tr(x,h,p){x.lineWidth=h*.10;x.lineCap='square';x.lineJoin='miter';x.beginPath();p.forEach(function(s){s.forEach(function(q,i){x[i?'lineTo':'moveTo'](q[0]*h,q[1]*h)})});x.stroke()}
  var IC=[
    function(x,h){tr(x,h,[[[.5,.06],[.5,.94]],[[.22,.34],[.78,.34]]])},
    function(x,h){x.lineWidth=h*.10;x.beginPath();x.arc(h*.5,h*.5,h*.39,-PI*.32,PI*1.5);x.stroke();tr(x,h,[[[.5,.25],[.5,.52],[.68,.62]],[[.80,.02],[.76,.23],[.96,.26]]])},
    function(x,h){tr(x,h,[[[.1,.93],[.1,.70]],[[.37,.93],[.37,.56]],[[.64,.93],[.64,.42]],[[.91,.93],[.91,.32]],[[.08,.44],[.40,.24],[.56,.30],[.88,.06]],[[.66,.05],[.90,.05],[.90,.26]]])},
    function(x,h){tr(x,h,[[[.02,.55],[.24,.55],[.37,.14],[.57,.90],[.70,.42],[.78,.55],[.98,.55]]])}
  ];
  var AREAS=[['FÉ','E PROPÓSITO'],['MENTE','E HÁBITOS'],['DINHEIRO','E NEGÓCIOS'],['CORPO','E SAÚDE']];
  function monta(){
    vw=cx.clientWidth;vh=cx.clientHeight;
    var topo=hud.offsetTop+hud.offsetHeight+4, base=vh-pe.offsetHeight-12, U=Math.min(vw-40,440), alt=base-topo, lista=[], i, j;
    function pal(k,tx,px,f){lista.push({k:k,tx:tx,px:px,f:f,w:larg(tx,px,f||900),h:px*.86});}
    /* linha de palavras centrada (ou à esquerda), devolve posições */
    function linha(id,tx,px,y,esq,f){var ps=tx.split(' '),sp=px*.25,ws=ps.map(function(p){return larg(p,px,f||900)}),tot=ws.reduce(function(a,b){return a+b},0)+sp*(ps.length-1),x=esq==null?-tot/2:esq;return ps.map(function(p,n){var k=id+n;pal(k,p,px,f);var o={k:k,x:x+ws[n]/2,y:y,w:ws[n],px:px};x+=ws[n]+sp;return o})}
    L={U:U,topo:topo,base:base};
    var cY=function(y){return vh/2-y};
    /* cena 1: pergunta em volta do anel */
    var a1=cabe('VOCÊ SE IMAGINA',U,40),a2=a1*.84,a3=cabe('ESTANDO MELHOR',U,42),a4=cabe('NAQUILO QUE TANTO',U,40),a5=cabe('QUER MELHORAR?',U,46);
    var fixo=a1+a2+a3+a4+a5+58, d=Math.min(U*.84,alt-fixo-10,340), y=topo+Math.max((alt-fixo-d)*.42,2);
    L.l1=linha('a','VOCÊ SE IMAGINA',a1,cY(y+=a1*.5));L.l2=linha('b','DAQUI A',a2,cY(y+=a1*.5+8+a2*.5));
    y+=a2*.5+18+d/2;L.R=d/2-7;L.ay=cY(y);y+=d/2+18;
    L.l3=linha('c','ESTANDO MELHOR',a3,cY(y+=a3*.5));L.l4=linha('d','NAQUILO QUE TANTO',a4,cY(y+=a3*.5+7+a4*.5));L.l5=linha('e','QUER MELHORAR?',a5,cY(y+=a4*.5+7+a5*.5));
    var nd=L.R*.86;for(i=0;i<10;i++)pal('n'+i,''+i,nd);L.nw=larg('0',nd,900)*.97;L.nd=nd;L.dias=linha('g','DIAS',L.R*.25,L.ay-nd*.60)[0];
    /* cena 2: o sistema */
    var b1=cabe('DESENVOLVEMOS UM',U,40),b2=Math.min(cabe('SISTEMA DE',U,60),b1*1.7),b3=cabe('ACOMPANHAMENTO',U,46);y=topo+6;
    L.t1=linha('h','DESENVOLVEMOS UM',b1,cY(y+=b1*.5));L.t2=linha('i','SISTEMA DE',b2,cY(y+=b1*.5+7+b2*.5));L.t3=linha('j','ACOMPANHAMENTO',b3,cY(y+=b2*.5+7+b3*.5));
    y+=b3*.5+20;L.fh=Math.min(base-y-6,vw*1.4,560);L.fs=L.fh/422*1.03*FX;fone.style.setProperty('--e',L.fs.toFixed(4));L.fy=y+L.fh/2;
    /* cena 3: quatro chapas */
    var c0=Math.min(cabe('PARA VOCÊ EVOLUIR',U*.97,31),cabe('NA ÁREA QUE QUISER',U*.97,31)),n=4,sh=(base+12-topo-c0*2-42)/4.1;L.sh=sh;L.roll=.115;
    L.cab=linha('k','PARA VOCÊ EVOLUIR',c0,cY(topo+22+c0*.5),-U/2+2);L.cab2=linha('w','NA ÁREA QUE QUISER',c0,cY(topo+28+c0*1.5),-U/2+2);L.sy=[];
    var pg=Math.min(cabe('DINHEIRO',U*.74,64),sh*.44),ps=pg*.46,ic=Math.min(sh*.46,pg*1.35);
    for(i=0;i<n;i++){L.sy.push(cY(topo+c0*2+50+sh*(i+.5)));pal('p'+i,AREAS[i][0],pg);pal('q'+i,AREAS[i][1],ps,700);lista.push({k:'r'+i,ic:IC[i],w:ic,h:ic})}
    L.pg=pg;L.ps=ps;L.ic=ic;
    /* cena 4: a cutucada, bloco de cartaz */
    var fr=[['m','QUERER,',1],['o','TU JÁ QUER.',1],['s','VAI FAZER',1],['u','OU ADIAR',1],['v','DE NOVO?',1]],tm=fr.map(function(q){return cabe(q[1],U,vh*.092)}),tt=tm.reduce(function(a,b){return a+b*.8},0)+4*11+26;
    y=topo+(alt-tt)*.46;L.f=fr.map(function(q,i){var px=tm[i];y+=px*.4+(i===2?26:0);var r=linha(q[0],q[1],px,cY(y),-U/2);y+=px*.4+11;return r});
    L.A=lim(Math.atan2(vh*.24,vw),.32,.52);
    /* atlas, diminuindo se não couber */
    var ts=escala,c;while(!(c=desenhaAtlas(lista,ts)))ts*=.96;L.ts=ts;
    if(!atlas)atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    c.width=c.height=1;telas();
  }
  function telas(){
    var pd=Math.min(escala,Math.sqrt(3.4e6/(vw*vh))),w=Math.round(vw*pd),h=Math.round(vh*pd);cv.width=w;cv.height=h;
    ['c','a','b','d','e'].forEach(function(k){solta(alvo[k])});alvo={c:quadroFbo(w,h),a:quadroFbo(vw/2,vh/2),b:quadroFbo(vw/2,vh/2),d:quadroFbo(vw/7,vh/7),e:quadroFbo(vw/7,vh/7)};
  }
  function liga(){
    pr={ch:prog(VQ,FCHAPA),le:prog(VQ,FLETRA),ri:prog(VR,FR),ne:prog(VQ,FN),fa:prog(VF,FF,['p','k']),bl:prog(VP,FB),co:prog(VP,FC)};
    bq=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
    var a=[],i;for(i=0;i<90;i++)[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach(function(q){a.push(q[0],q[1],i)});br=buf(new Float32Array(a));bf=buf(fD,gl.DYNAMIC_DRAW);atlas=null;alvo={};
  }

  /* ---------- pincéis ---------- */
  var cam=[0,0,0,0], FO=900, foco=[0,0,0], usado=null, NADA=[0,0,-1e4];
  function usa(p){if(usado!==p){usado=p;gl.useProgram(p.p);gl.uniform4f(p.cm,cam[0],cam[1],cam[2],cam[3]);gl.uniform2f(p.vp,vw,vh);gl.uniform1f(p.F,FO);if(p===pr.ri){gl.bindBuffer(gl.ARRAY_BUFFER,br);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}else{gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}}return p}
  function lugar(p,o,hx,hy){gl.uniform3f(p.P,o.x||0,o.y||0,o.z||0);gl.uniform3f(p.R,o.rx||0,o.ry||0,o.rz||0);gl.uniform2f(p.H,hx,hy)}
  function chapa(o){var p=usa(pr.ch);lugar(p,o,o.hx,o.hy);gl.uniform2f(p.lg,Math.max(vw,430),vh);gl.uniform2f(p.vp0,vw/2,vh/2);gl.uniform3fv(p.clip,o.clip||NADA);gl.uniform3fv(p.foco,o.foco||[0,0,0]);var a=o.anel||[0,0,0,1];gl.uniform3f(p.anel,a[0],a[1],a[2]);gl.uniform3f(p.brilho,a[3],o.quente||0,o.vin==null?1:o.vin);gl.uniform4fv(p.A,o.fio||[0,0,0,0]);gl.uniform1f(p.ex,o.ex==null?1:o.ex);gl.uniform1f(p.al,o.al==null?1:o.al);gl.uniform1f(p.bo,o.bo||0);gl.uniform1f(p.fa,o.fa||0);gl.uniform1f(p.semente,o.semente||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  /* o.g: 0..1 quanto da palavra já foi forjada; o.fora: 0..1 quanto já saiu; o.br: brasa */
  function letra(k,o){
    var s=S[k];if(!s||o.al<=.004||(o.g!=null&&o.g<=0)||o.fora>=1) return;
    var z=FO+cam[2]-(o.z||0),al=(o.al==null?1:o.al)*rampa(70,230,z);if(al<=0) return;
    var p=usa(pr.le),e=o.s||1,hx=s.hx,hy=s.hy,r=.906*s.w/2+.423*s.h/2+3,g=o.g==null?1:o.g,ca=60;
    gl.uniform3f(p.P,o.x||0,o.y||0,o.z||0);gl.uniform3f(p.R,o.rx||0,o.ry||0,o.rz||0);
    gl.uniform2f(p.H,hx*e,hy*e);gl.uniform4fv(p.U,s.U);gl.uniform2f(p.px,1/AW,1/AH);gl.uniform1f(p.ub,L.ts);gl.uniform1f(p.bv,lim((s.h-14)/44,.2,.8));gl.uniform1f(p.xs,PAD*e);
    gl.uniform4f(p.ct,(-r+(2*r+ca*4)*g)*e,o.fora>0?(-r+2*r*o.fora)*e:-1e4,(o.ca||ca*.5)*e,(o.br==null?1:o.br));
    gl.uniform3fv(p.clip,o.clip||NADA);gl.uniform3fv(p.foco,foco);gl.uniform1f(p.mt,o.m||0);gl.uniform1f(p.al,al);gl.uniform1f(p.so,o.so==null?.8:o.so);gl.uniform1f(p.luz,o.luz==null?-9999:o.luz);gl.uniform1f(p.ck,o.ck==null?1:o.ck);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(p.tx,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  function anel(o){var p=usa(pr.ri);gl.uniform3f(p.P,o.x||0,o.y||0,o.z||0);gl.uniform4f(p.J,o.k==null?1:o.k,o.R,o.tl,o.tr);gl.uniform4f(p.Q,o.n==null?90:o.n,o.dp==null?2:o.dp,o.em||0,o.hot||0);gl.uniform1f(p.gi,o.gi||0);gl.uniform1f(p.al,o.al==null?1:o.al);gl.drawArrays(gl.TRIANGLES,0,540)}
  function neon(o){var p=usa(pr.ne);lugar(p,o,o.hx,o.hy);gl.uniform4f(p.N,0,o.pg==null?2:o.pg,o.e||2,o.cab||0);gl.uniform1f(p.al,o.al==null?1:o.al);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  function clarao(x,y,r,cr,cg,cb,al,z){if(al<=0)return;var p=usa(pr.ne);lugar(p,{x:x,y:y,z:z||0},r,r);gl.uniform4f(p.N,1,cr,cg,cb);gl.uniform1f(p.al,al);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  function proj(x,y,z){x-=cam[0];y-=cam[1];var c=Math.cos(cam[3]),s=Math.sin(cam[3]),d=FO+cam[2]-z;return d<40?null:[(c*x-s*y)*FO/d,(s*x+c*y)*FO/d]}
  /* faísca: risco fino entre dois pontos da tela */
  function risco(a,b,e,r,g,bl){if(!a||!b||fN>=fD.length-48)return;var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.sqrt(dx*dx+dy*dy);if(d<e){dx=e;dy=0;b=[a[0]+e,a[1]];d=e}var nx=-dy/d*e,ny=dx/d*e;
    [[a,-1,0],[b,-1,1],[b,1,1],[a,-1,0],[b,1,1],[a,1,0]].forEach(function(v){fD[fN++]=(v[0][0]+nx*v[1])*2/vw;fD[fN++]=(v[0][1]+ny*v[1])*2/vh;fD[fN++]=0;fD[fN++]=1;fD[fN++]=r*v[2];fD[fN++]=g*v[2];fD[fN++]=bl*v[2];fD[fN++]=v[1]})}
  /* estouro de faíscas na emenda: nasce em t0 ao longo de um segmento e cai */
  function faiscas(t,t0,n,x0,y0,x1,y1,vx,vy,ab,k){
    var d=t-t0;if(d<0||d>1.1)return;
    for(var i=0;i<n;i++){var u=rnd(i,k),vi=.45+.55*rnd(i,k+5),q=d/vi;if(q>1)continue;var a=(rnd(i,k+1)-.5)*ab,s=(.35+.9*rnd(i,k+2)),c=Math.cos(a),e=Math.sin(a),ux=(vx*c-vy*e)*s,uy=(vx*e+vy*c)*s,X=mix(x0,x1,u),Y=mix(y0,y1,u),zz=(rnd(i,k+3)-.2)*420,f=1-q;
      function em(h){h=Math.max(h,0);var w=(1-Math.exp(-h*3))/3;return proj(X+ux*w,Y+uy*w-430*h*h,zz*w*2)}
      risco(em(d-.028),em(d),.9+.7*rnd(i,k+4),1*f+.2,.62*f*f+.05,.34*f*f*f)}
  }
  function poeira(t,forca,vz){for(var i=0;i<34;i++){var z=((rnd(i,3)*900+t*(26+vz))%900)-520,x=(rnd(i,1)-.5)*vw*1.7+Math.sin(t*.4+i)*9,y=((rnd(i,2)*1.5*vh+t*(5+9*rnd(i,4)))%(1.5*vh))-.75*vh,a=proj(x,y,z),b=proj(x,y+.6,z-2-vz*.05),f=forca*(.25+.75*rnd(i,5))*(.6+.4*Math.sin(t*2+i*1.7));risco(b,a,.8+.8*rnd(i,6),.75*f,.42*f,.34*f)}}
  function soltaFaiscas(){if(!fN)return;gl.useProgram(pr.fa.p);usado=null;gl.enableVertexAttribArray(1);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferSubData(gl.ARRAY_BUFFER,0,fD.subarray(0,fN));gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.drawArrays(gl.TRIANGLES,0,fN/8);gl.disableVertexAttribArray(1);fN=0}
  /* palavras de uma linha, forjadas em sequência */
  function frase(li,t,t0,passo,o){li.forEach(function(p,i){var a=t0+i*passo,g=rampa(a,a+(o.d||.62),t),e=chega(a,.75,t);if(g<=0)return;var q={};for(var k in o)q[k]=o[k];q.x=p.x+(o.dx||0);q.y=p.y+(1-e)*(o.sobe==null?-16:o.sobe)+(o.dy||0);q.z=(o.z||0)+(1-e)*(o.vem==null?120:o.vem);q.ry=(1-e)*(o.vira==null?-.5:o.vira);q.g=g;q.br=(1-rampa(a+.35,a+1.05,t));letra(p.k,q)})}

  /* ---------- roteiro ---------- */
  function quadro(t){
    var i,j,e,g,u,k,ab=0,fl=0,vg=.75,sh=0,TT=t;
    usado=null;fN=0;cam=[0,0,0,0];foco=[Math.sin(t*.9)*vw*.35,vh*.28+Math.cos(t*.7)*60,1];
    /* pancadas balançam a câmera */
    [[K.noventa,5],[K.b3+.12,6],[K.b3+.62,6],[K.b3+1.12,6],[K.b3+1.62,7],[K.b4+1.37,5],[K.corte+.1,9],[K.abre,7]].forEach(function(q){var d=t-q[0];if(d>0&&d<.5)sh+=q[1]*Math.exp(-d*9)*Math.sin(d*62)});
    cam[0]+=sh*.6;cam[1]+=sh;
    gl.bindFramebuffer(gl.FRAMEBUFFER,alvo.c.f);gl.viewport(0,0,alvo.c.w,alvo.c.h);gl.clearColor(0,0,0,t<K.abre?1:0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enableVertexAttribArray(0);

    /* ===== 1. a linha, o anel e a pergunta; depois a câmera atravessa ===== */
    var PS=250, NA=13, zo=vaivem(K.s1,K.s1+1.35,t)*PS*NA, saiu=rampa(K.s1,K.s1+.5,t);
    if(t<K.b3+.15){
      cam[3]+=.005*Math.sin(t*.8)*(1-sua(K.s1,K.b2,t));
      var kp=vaivem(K.curva,K.cont+.12,t), n=t<K.cont?0:1+89*Math.pow(sua(K.cont,K.noventa,t),1.15), em=1-sua(K.curva+.3,K.cont,t), imp=golpe(K.noventa,t,4.5);
      n=t>=K.noventa?90:n;
      var R=L.R*(1+.05*imp), cy=mix(0,L.ay,kp), fc=sua(K.s1+.1,K.s1+1.2,t), alvoY=vh/2-L.fy;
      /* parede de aço atrás, acesa pelo próprio anel */
      e=1-sua(K.s1+.15,K.s1+.65,t);
      if(e>0) chapa({hx:vw*1.1,hy:vh*1.1,z:-2+zo*.4,ex:mix(0,.62,sua(.15,1.5,t))+.25*imp,al:e,fa:-.35+t*.075,foco:[foco[0],foco[1],.5*sua(1,2,t)],anel:[0,cy,(kp*.3+.34*n/90)*(kp>.9?1:kp)+imp*.28,L.R],fio:[0,0,L.A,(1-kp)*sua(.02,.35,t)*.8]});
      if(t<K.s1+.9) clarao(0,cy+zo*.1,L.R*2.3,.34,.035,.018,(.3+.4*n/90)*kp*(1-saiu)+imp*.45,-1);
      /* o fio inicial, inteiro, antes de se partir em 90 */
      if(t<K.curva+.3) neon({hx:vw*1.15,hy:60,rz:L.A,pg:mix(-1,1.05,Math.pow(rampa(0,K.curva,t),1.4)),e:2.2,cab:5,al:1-sua(K.curva-.02,K.curva+.26,t)});
      /* túnel: o mesmo anel repetido até o app */
      var tl=mix(L.R*PI/90*1.02,L.R*PI/90*.34,sua(K.curva+.05,K.cont,t)), th=mix(1.6,6.5*L.R/140,sua(K.curva+.05,K.cont,t));
      if(t>K.s1-.5&&zo<PS*NA) for(i=NA-1;i>0;i--){var z=zo-i*PS;if(z>FO-60)continue;var f=rampa(FO-60,FO-420,z)*Math.exp(z/1500)*sua(K.s1-.5,K.s1+.25,t);
        anel({x:0,y:mix(L.ay,alvoY,fc*i/NA+(1-i/NA)*0),z:z,R:L.R*(1+.03*Math.sin(i)),tl:tl,tr:th,gi:(i%2?1:-1)*(t-K.s1)*.5+i*.2,em:.95,al:f})}
      /* anel principal */
      if(t>K.curva-.02&&zo<FO-60) anel({x:0,y:cy,z:zo,R:R,k:kp,tl:tl,tr:th*(1+.6*imp),gi:(1-kp)*L.A,n:n,em:em,hot:t<K.noventa?1:imp,al:sua(K.curva-.02,K.curva+.1,t)*rampa(FO-60,FO-330,zo)});
      if(t>K.cont-.05&&zo<FO){
        var no=Math.max(1,Math.round(n)), da=no/10|0, un=no%10, ga=t<K.cont+.35?rampa(K.cont-.05,K.cont+.3,t):1, pu=1+.16*imp-.04*(1-rampa(K.cont,K.noventa,t)), ot={y:L.ay+L.R*.10,z:zo+12+70*imp,s:pu,g:ga,m:0,br:t<K.cont+.4?1:0,luz:-300+(t-K.noventa)*520,so:.9};
        ot.x=-L.nw/2*pu;letra('n'+da,ot);ot.x=L.nw/2*pu;letra('n'+un,ot);
        frase([L.dias],t,K.noventa-.05,0,{m:3,z:zo+10,dy:0,vem:200});
        fl+=.16*imp*imp;ab+=.05*imp;
      }
      var o1={z:zo*1.02,luz:t<3.1?-420:-420+((t-3.1)%2.5)*430};
      frase(L.l1,t,.62,.13,o1);frase(L.l2,t,1.05,.12,o1);
      frase(L.l3,t,K.noventa+.18,.16,{z:zo*1.02,luz:o1.luz});frase(L.l4,t,K.noventa+.52,.13,{z:zo*1.02,luz:o1.luz});frase(L.l5,t,K.noventa+.92,.18,{m:1,z:zo*1.02,luz:o1.luz});
      if(t>K.noventa) for(i=0;i<8;i++){var an=i/8*2*PI;faiscas(t,K.noventa,7,Math.cos(an)*L.R,L.ay+Math.sin(an)*L.R,Math.cos(an+.7)*L.R,L.ay+Math.sin(an+.7)*L.R,Math.cos(an+.3)*330,Math.sin(an+.3)*330,.9,i*9)}
      ab+=.10*Math.sin(PI*rampa(K.s1+.1,K.s1+1.1,t));
    }

    /* ===== 2. o app, com um anel atrás ===== */
    var fa=chega(K.b2+.1,1.0,t), fs=parte(K.s2,.36,t);
    if(t>K.b2-.3&&t<K.b3+.5){
      u=vaivem(K.s1,K.s1+1.35,t);var yF=vh/2-L.fy, Rf=Math.min(L.fh*.47,vw*.49), feito=K.b2+2.55;
      e=sua(K.b2+.1,K.b2+.9,t)*(1-fs);
      chapa({hx:vw*1.1,hy:vh*1.1,z:-60,ex:.42*e,al:e,fa:.1+t*.06,foco:[foco[0],foco[1],.5],anel:[0,yF,.5*e+.35*golpe(feito,t,3),Rf],vin:1.2});
      clarao(0,yF,Rf*1.9,.36,.04,.02,e*(.8+.5*golpe(feito,t,3)),-50);
      if(u>.3) anel({x:0,y:yF,z:zo-NA*PS-40,R:Rf*(1-.3*fs),tl:Rf*PI/90*.34,tr:7,gi:-(1-u)*2.2,n:t<feito?17:18,em:0,hot:t<feito?0:1.2*golpe(feito,t,1.4),al:sua(.3,.6,u)*(1-fs)});
      var o2={luz:-420+(t-K.b2-1.3)*430,fora:rampa(K.s2-.05,K.s2+.3,t)};
      frase(L.t1,t,K.b2+.38,.16,o2);frase(L.t2,t,K.b2+.72,.14,o2);o2.m=1;frase(L.t3,t,K.b2+1.0,0,o2);
    }

    /* ===== 3. quatro chapas, uma por área ===== */
    if(t>K.b3-.1&&t<K.b4+.4){
      var fim3=vaivem(K.s3,K.s3+.42,t), rl=L.roll*chega(K.b3-.1,.7,t)*(1-fim3);cam[3]+=rl;cam[2]=-30*(1-fim3)+26*sua(K.b3,K.s3,t);
      clarao(0,vh*.3,vw,.30,.03,.015,sua(K.b3-.1,K.b3+.3,t)*(1-fim3));
      frase(L.cab,t,K.b3-.08,.06,{d:.45,so:.3,al:1-sua(K.s3-.05,K.s3+.2,t),vem:60,dx:L.cab[0].y*Math.tan(L.roll),luz:-400+(t-K.b3-.3)*600});frase(L.cab2,t,K.b3+.1,.06,{d:.45,so:.3,al:1-sua(K.s3-.05,K.s3+.2,t),vem:60,dx:L.cab2[0].y*Math.tan(L.roll),luz:-400+(t-K.b3-.3)*600});
      for(i=0;i<4;i++){
        var t0=K.b3+.5*i-.12, dir=i%2?1:-1, v=rampa(t0,t0+.26,t), at=t0+.24; if(v<=0) continue;
        v=v*v*(2.2-1.2*v);var d=t-at, qu=golpe(at,t,3.2), prox=i<3?at+.5:99, acesa=t<prox?1:mix(1,.42,sua(prox-.05,prox+.25,t));
        /* no fim todas acendem juntas antes de virar parede */
        acesa=mix(acesa,1,sua(at+0,at+.01,t)*sua(K.b3+1.95,K.b3+2.2,t));
        var y0=L.sy[i], y1=vh*.5*1.2*(.75-.5*i), sx=(1-v)*dir*vw*1.6, yy=mix(y0,y1,fim3)-(i===0?0:0), hy=mix(L.sh/2-4,vh*.15+1,fim3), zz=(1-v)*260+18*qu*Math.cos(Math.max(d,0)*30);
        /* aro de neon atrás da chapa */
        neon({x:sx,y:yy+hy+1,z:zz,hx:vw*.98,hy:34,e:2.1,al:acesa*(1-fim3)*(1+.8*qu)});neon({x:sx,y:yy-hy-1,z:zz,hx:vw*.98,hy:34,e:2.1,al:acesa*(1-fim3)*(1+.8*qu)});
        chapa({x:sx,y:yy,z:zz,ry:(1-v)*dir*.5,hx:vw*.92,hy:hy,ex:mix(.5,.86,acesa)*(1-.1*fim3)+qu*.35,bo:(.3+.6*acesa+qu*.6)*(1-fim3),semente:(i+1)*(1-fim3),fa:(t-at)*.09-.1,vin:.5,foco:[-vw*.3+d*60,y0+20,acesa*.35]});
        var ob={x:0,z:zz+10,so:.9,luz:-460+(t-at)*620,al:1-sua(K.s3-.12+i*.03,K.s3+.12+i*.03,t),ck:mix(.72,1,acesa)}, xe=-L.U/2+2+y0*Math.tan(L.roll), s;
        var g1=rampa(at-.1,at+.32,t), br3=1-rampa(at+.1,at+.75,t);ob.g=g1;ob.br=br3;ob.ca=22;
        s=S['p'+i];ob.x=sx+xe+s.w/2;ob.y=yy+L.ps*.55+1;letra('p'+i,ob);
        s=S['q'+i];ob.m=3;ob.g=rampa(at,at+.4,t);ob.x=sx+xe+s.w/2+1;ob.y=yy-L.pg*.5-1;ob.ck*=.9;letra('q'+i,ob);
        s=S['r'+i];ob.m=2;ob.so=0;ob.g=rampa(at+.05,at+.5,t);ob.x=sx+L.U/2-s.w/2-6+y0*Math.tan(L.roll);ob.y=yy;ob.ck=mix(.6,1,acesa)*(d<.35&&d>.12&&Math.sin(d*90)>.2?.35:1);letra('r'+i,ob);
        faiscas(t,at,26,-vw*.6,yy+L.sh/2,vw*.6,yy+L.sh/2,-dir*420,120,1.5,60+i*11);
      }
    }

    /* ===== 4. a parede e a cutucada; o corte abre tudo ===== */
    if(t>K.s3+.2){
      cam[3]*=1;var ent=sua(K.s3+.2,K.s3+.5,t), A=L.A, nx=-Math.sin(A), ny=Math.cos(A), pg=rampa(K.corte,K.corte+.2,t), qh=golpe(K.corte+.12,t,2.2), op=t<K.abre?.012*sua(K.corte+.12,K.abre,t):.012+Math.pow(rampa(K.abre,K.fim,t),2.1)*1.25, corta=t>K.corte+.14;
      var emp=1-sua(K.b4+.1,K.b4+3.6,t);cam[2]+=t<K.corte?-20*emp:0;
      var falha=t<K.b4+2.75?1:(Math.sin(t*47)+Math.sin(t*31.7)+Math.sin(t*83)>.9?.78:1)*(.86+.14*Math.sin(t*23));
      var arde=.9+.1*Math.sin(t*17);
      [1,-1].forEach(function(l){
        if(!corta&&l<0) return;
        var q=op*vh*.8, ox=corta?l*(nx*q-Math.cos(A)*q*.16):0, oy=corta?l*(ny*q-Math.sin(A)*q*.16):0, oz=corta?Math.max(op-.012,0)*150:0, cl=corta?[nx*l,ny*l,0]:null, rz=corta?l*Math.max(op-.012,0)*.05:0;
        chapa({x:ox,y:oy,z:oz,rz:rz,hx:vw*1.25,hy:vh*1.1,al:ent,clip:cl,ex:mix(.95,.72,sua(K.b4,K.b4+1,t))+.12*qh,fa:.1+(t-K.s3)*.07,foco:[foco[0],foco[1],.75],quente:corta?.5+.25*qh:0,fio:[0,0,A,corta?.42+.3*qh:0]});
        var vermelho=sua(K.b4+1.32,K.b4+1.57,t);
        if(!corta) clarao(0,L.f[2][0].y,vw*.8,.42,.045,.02,vermelho*1.1*arde);
        var base={so:.95,vem:150,luz:-460+(t-K.b4-.55)*520};
        L.f.forEach(function(li,n){
          var t0=K.b4+[.05,.45,1.35,2.2,2.45][n];
          li.forEach(function(p,i){
            var a=t0+i*.11,gg=rampa(a,a+.6,t),ee=chega(a,.7,t);if(gg<=0)return;
            var X=p.x,Y=p.y+(1-ee)*-14,Z=(1-ee)*150,c=null;
            if(corta){var cr=Math.cos(rz),sr=Math.sin(rz);c=[cr*nx*l-sr*ny*l,sr*nx*l+cr*ny*l,0];var X2=cr*X-sr*Y+ox,Y2=sr*X+cr*Y+oy;c=[nx*l,ny*l,-(X*nx+Y*ny)*l];X=X2;Y=Y2;Z+=oz}
            letra(p.k,{x:X,y:Y,z:Z+2,rz:rz,ry:(1-ee)*-.5,g:gg,br:1-rampa(a+.3,a+.95,t),clip:c,m:n===2?1:0,so:base.so,luz:n<2?base.luz:-9999,ck:n===2?1.12*arde:n>2?.78*falha:mix(1,.80,sua(K.b4+1.5,K.b4+1.9,t)),al:ent});
          });
        });
      });
      faiscas(t,K.b4+1.39,22,-L.U/2,L.f[2][0].y-20,L.U/2,L.f[2][0].y-20,60,260,1.6,130);
      /* o corte */
      if(t>=K.corte){
        neon({hx:vw*1.3,hy:90,z:4,rz:A,pg:mix(-.8,1.05,pg),e:2.4+2.4*qh,cab:t<K.corte+.25?7:0,al:1-sua(K.abre-.02,K.abre+.1,t)});
        if(t>=K.abre) {gl.blendFunc(gl.ONE,gl.ONE);clarao(0,0,vw*1.5,1,.16,.08,(1-rampa(K.abre,K.abre+.5,t))*.42);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
        fl+=.16*golpe(K.corte+.14,t,10)*(t>K.corte+.14?1:0)+.12*golpe(K.abre,t,9);ab+=.09*golpe(K.corte+.12,t,5)+.05*golpe(K.abre,t,4);
        var hxx=vw*.75;for(i=0;i<5;i++){var xa=mix(-hxx,hxx,i/5),xb=mix(-hxx,hxx,(i+1)/5),ta=Math.tan(A);faiscas(t,K.corte+.03+.035*i,16,xa,xa*ta,xb,xb*ta,i%2?-140:160,i%2?-330:360,1.5,200+i*13)}
        for(i=0;i<4;i++)faiscas(t,K.abre,14,-hxx+i*hxx*.5,(-hxx+i*hxx*.5)*Math.tan(A),-hxx+(i+1)*hxx*.5,(-hxx+(i+1)*hxx*.5)*Math.tan(A),i%2?-60:60,i%2?-420:420,1.7,300+i*13);
      }
      if(t>K.abre) vg*=1-rampa(K.abre,K.abre+.4,t);
    }
    /* faíscas e poeira por cima */
    gl.blendFunc(gl.ONE,gl.ONE);
    poeira(t,.55*sua(.3,1.6,t)*(1-rampa(K.abre,K.fim,t)),0);soltaFaiscas();
    gl.disable(gl.BLEND);

    /* ---------- brilho e acabamento ---------- */
    var b=pr.bl;gl.useProgram(b.p);gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(b.tx,0);
    function passa(de,pa,dx,dy,mo){gl.bindFramebuffer(gl.FRAMEBUFFER,pa.f);gl.viewport(0,0,pa.w,pa.h);gl.bindTexture(gl.TEXTURE_2D,de.t);gl.uniform2f(b.d,dx,dy);gl.uniform1f(b.mo,mo);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    var a=alvo;passa(a.c,a.a,2/a.c.w,2/a.c.h,0);passa(a.a,a.b,1/a.a.w,0,1);passa(a.b,a.a,0,1/a.a.h,1);passa(a.a,a.d,1/a.d.w,0,1);passa(a.d,a.e,0,1/a.d.h,1);passa(a.e,a.d,1.6/a.d.w,0,1);passa(a.d,a.e,0,1.6/a.d.h,1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);b=pr.co;gl.useProgram(b.p);
    [a.c,a.a,a.e].forEach(function(q,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q.t)});gl.uniform1i(b.tx,0);gl.uniform1i(b.b1,1);gl.uniform1i(b.b2,2);
    gl.uniform1f(b.ab,ab*.04);gl.uniform1f(b.fl,fl);gl.uniform1f(b.vg,vg);gl.uniform1f(b.gt,Math.floor(TT*24)%97);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.activeTexture(gl.TEXTURE0);

    /* ---------- o que é HTML: celular, fichas, marcador ---------- */
    var vf=t>K.b2&&t<K.s2+.4;fone.style.visibility=vf?'visible':'hidden';
    if(vf){
      var giro=mix(-236,-14,1-Math.pow(1-rampa(K.b2,K.b2+1.35,t),2.6))+5*Math.sin((t-K.b2)*1.1), es=mix(.04,1,fa)/FX*(.97+.03*sua(K.b2+1,K.s2,t));
      fone.style.transform='translate3d(0,'+(L.fy-vh/2+fs*vh*1.05).toFixed(1)+'px,0) scale('+es.toFixed(4)+') rotateX('+(6+(1-fa)*24+fs*40).toFixed(2)+'deg) rotateY('+giro.toFixed(2)+'deg) rotateZ('+(2.5*fa).toFixed(2)+'deg)';
      fone.style.opacity=rampa(K.b2,K.b2+.12,t);
      e=t-(K.b2+2.3);toque.style.opacity=e<0||e>.6?0:Math.sin(PI*Math.min(e/.6,1));toque.style.transform='scale('+mix(1.8,.7,rampa(0,.25,e))*(1+rampa(.25,.6,e)*1.6)+')';tela2.style.opacity=rampa(K.b2+2.53,K.b2+2.63,t);confete(t-K.b2-2.55);
    }
    fichas.forEach(function(f,i){var q=K.b2+[1.5,3.2][i],c=chega(q,.7,t),x=(1-c)*(i?1:-1)*vw*1.05;c=t<q?0:1;f.style.visibility=c&&vf?'visible':'hidden';if(c)f.style.transform='translate3d('+x.toFixed(1)+'px,'+(fs*vh*.9).toFixed(1)+'px,0) rotate('+(-3+((1-chega(q,.7,t))*(i?10:-10))).toFixed(2)+'deg)'});
    marcas.forEach(function(m,i){m.style.transform='scaleX('+rampa(CENA[i],CENA[i+1],t).toFixed(4)+')'});
    e=1-rampa(K.corte,K.corte+.2,t);hud.style.opacity=e;tocaEl.style.opacity=.85*sua(3,3.5,t)*(1-sua(K.s1,K.s1+.3,t));
  }

  /* ---------- vida ---------- */
  var t=0, ant=0, corre=null, vivo=false, abriu=false, qd=0, soma=0, parado=null, conteudo=['pagina','rodape','stick'].map(function(i){return D.getElementById(i)}), veio=location.hash;
  function prende(v){conteudo.forEach(function(e){if(e)e.inert=v});raiz.classList.toggle('trava',v)}
  function some(e){e.preventDefault()}
  /* a página aparece: o logo desce do meio da tela pro lugar dele e o texto sobe */
  function revela(){
    if(abriu) return;abriu=true;raiz.classList.remove('abrindo');cx.style.background='none';D.dispatchEvent(new CustomEvent('mg-abre'));
    var lo=D.querySelector('.hx .lg'),tx=D.querySelector('.hx-tx');if(calmo||!lo||!lo.animate||scrollY>vh) return;
    var r=lo.getBoundingClientRect(),dx=vw/2-(r.left+r.width/2),dy=vh/2-(r.top+r.height/2),s=Math.min(vw*.86/r.width,1.3);
    lo.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+s*1.12+')',easing:'cubic-bezier(.2,.7,.3,1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+')',offset:.42,easing:'cubic-bezier(.7,0,.15,1)'},{transform:'none'}],{duration:1500,fill:'backwards'});
    [].forEach.call(tx.children,function(e,i){e.animate([{opacity:0,transform:'translateY(46px)'},{opacity:1,transform:'none'}],{duration:760,delay:820+i*90,easing:'cubic-bezier(.16,.9,.24,1)',fill:'backwards'})});
  }
  function acaba(){
    if(G.fim) return;G.fim=true;vivo=false;G.solta();
    cx.removeEventListener('touchmove',some);removeEventListener('keydown',tecla);removeEventListener('resize',remede);
    prende(false);revela();if(cx.parentNode) cx.parentNode.removeChild(cx);
    try{var x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}
  }
  function pula(){
    if(G.fim||parado) return;vivo=false;parado=1;revela();cx.style.pointerEvents='none';cx.style.transition='opacity .3s';cx.style.opacity=0;setTimeout(acaba,calmo?0:300);
  }
  function avanca(){if(!vivo||corre!=null) return;if(calmo){ts=99;return}for(var i=0;i<4;i++)if(t<SAI[i]-.02){corre=SAI[i];return}}
  function tecla(e){if(e.key==='Escape'){e.preventDefault();pula()}else if((e.key===' '||e.key==='Enter'||e.key==='ArrowRight')&&e.target.id!=='ab-p'){e.preventDefault();avanca()}}
  function passo(agora){
    if(!vivo) return;requestAnimationFrame(passo);
    try{
      var real=(agora-ant)/1000, dt=lim(real,0,.05);ant=agora;G.bate=Date.now();
      if(corre!=null){t=Math.min(t+dt*13,corre);if(t>=corre)corre=null}else t+=dt;
      if(t>=K.abre) revela();
      if(t>=K.fim) return acaba();
      quadro(t);
      /* aparelho sofrendo: menos pixels */
      if(real<.4&&++qd<=40){soma+=real;if(qd===40){if(soma/40>.042&&escala>2){escala=Math.max(2,escala*.8);qd=soma=0;telas()}}}
    }catch(e){acaba()}
  }
  /* movimento reduzido: quatro quadros parados, com troca suave */
  var PARADOS=[K.s1-.1,K.s2-.1,K.s3-.25,K.corte-.2], cena=0, ts=0;
  function passoCalmo(agora){
    if(!vivo) return;requestAnimationFrame(passoCalmo);
    try{
      ts+=lim((agora-ant)/1000,0,.05);ant=agora;G.bate=Date.now();
      if(ts>4.2){ts=0;if(++cena>3) return pula();quadro(PARADOS[cena])}
      var o=rampa(0,.45,ts)*(1-rampa(3.8,4.2,ts));cv.style.opacity=fone.style.opacity=o;fichas.forEach(function(f){f.style.opacity=o});
    }catch(e){acaba()}
  }
  var tr0;
  function remede(){clearTimeout(tr0);tr0=setTimeout(function(){if(!vivo||(cx.clientWidth===vw&&cx.clientHeight===vh))return;try{monta();quadro(calmo?PARADOS[cena]:t)}catch(e){acaba()}},60)}
  function comeca(){
    if(G.fim) return;
    try{
      gl=cv.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl) return acaba();
      liga();monta();quadro(calmo?PARADOS[0]:0);
    }catch(e){if(W.console)console.warn(e);return acaba()}
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();acaba()});
    prende(true);if(!veio) W.scrollTo({top:0,left:0,behavior:'instant'});
    try{localStorage.setItem('mg_abertura','1')}catch(e){}
    cx.addEventListener('touchmove',some,{passive:false});addEventListener('keydown',tecla);addEventListener('resize',remede);
    D.getElementById('ab-p').addEventListener('click',function(e){e.stopPropagation();pula()});cx.addEventListener('click',avanca);
    cx.classList.add('on');try{cx.focus({preventScroll:true})}catch(e){}
    D.dispatchEvent(new CustomEvent('mg-abertura-comeca'));G.andou=true;G.bate=Date.now();vivo=true;ant=performance.now();
    if(/[?&]mgteste\b/.test(location.search)) G.teste=true;W.__intro={K:K,ir:function(x){vivo=false;t=x;if(t>=K.abre)revela();quadro(t)},t:function(){return t},L:function(){return L}};
    requestAnimationFrame(calmo?passoCalmo:passo);
  }
  /* espera as letras e o busto do topo ficarem prontos (sem segurar mais que 1,6 s) */
  var espera=[new Promise(function(r){if(W.__mgPronto)r();else D.addEventListener('mg-pronto',r)})];
  if(D.fonts&&D.fonts.load) espera.push(D.fonts.load('900 40px Montserrat','ÁÊ90'),D.fonts.load('700 20px Montserrat','ÁÊ'));
  [].forEach.call(fone.querySelectorAll('img'),function(i){i.src=i.getAttribute('data-src');if(i.decode)espera.push(i.decode().catch(function(){}))});
  Promise.race([Promise.all(espera),new Promise(function(r){setTimeout(r,1600)})]).then(comeca,comeca);
})();
