/* Photo vivante : les flammes de la photo montent, le steak ne bouge pas, des braises s'envolent. */
window.NorimaFlamme = function (canvas, img) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform sampler2D t;uniform vec2 r;uniform float T,z;uniform vec4 b;uniform vec2 s;uniform float g,K;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
float chaud(vec2 u){vec3 c=texture2D(t,u).rgb;return smoothstep(.62,.95,c.r)*smoothstep(.12,.4,c.r-c.b*.8);}
float masque(vec2 u){float m=chaud(u)*.28;m+=chaud(u+vec2(0.,.035))*.18;m+=chaud(u+vec2(0.,.07))*.18;m+=chaud(u+vec2(.03,.02))*.18;m+=chaud(u-vec2(.03,-.02))*.18;return clamp(m*1.5,0.,1.);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);
 vec2 u=(px-b.xy)/b.zw;
 vec3 nuit=vec3(.027,.09,.114);
 vec2 c=clamp(u,0.001,.999);
 float m=masque(c);
 vec2 q=c*vec2(5.,3.6);
 float w=fb(q+vec2(0.,T*1.1))-.5,w2=fb(q*1.7+vec2(9.,T*1.7))-.5;
 float a=fract(T*.55),a2=fract(T*.55+.5);
 vec2 k=vec2(w*.05+w2*.02,.0)*m;
 vec3 A=texture2D(t,clamp(c+k+vec2(0.,.055*(a-.5))*m,.001,.999)).rgb;
 vec3 B=texture2D(t,clamp(c+k+vec2(0.,.055*(a2-.5))*m,.001,.999)).rgb;
 vec3 col=mix(A,B,abs(1.-2.*a));
 col*=1.+m*(.22*(w+w2)+.1*sin(T*9.)*n(vec2(T*3.,1.)));
 col+=vec3(.28,.09,.01)*m*(.35+w);
 float bord=smoothstep(0.,g,u.x)*step(0.,u.y);
 col=mix(nuit,col,g>0.001?bord:1.);
 vec2 f=gl_FragCoord.xy/r.y;float e=0.;
 for(int i=0;i<26;i++){float d=float(i);float v=.07+h(vec2(d,2.))*.13;float y=fract(T*v+h(vec2(d,5.)));
  float x=h(vec2(d,9.))*r.x/r.y;x=mix(x,(s.x*r.x)/r.y,.45);x+=sin(T*(.6+h(vec2(d,3.)))+d)*.05*(.3+y)+(w)*.02;
  float ta=.0012+h(vec2(d,7.))*.0022;float D=length((f-vec2(x,y*1.05))*vec2(1.,.72));
  e+=(ta/(D+ta*.4))*smoothstep(1.,.45,y)*smoothstep(0.,.08,y)*.34*smoothstep(.05,.0,D);}
 col+=vec3(1.,.5,.12)*e;
 col+=(h(gl_FragCoord.xy+T)-.5)*.018;
 col*=z;
 float op=1.;
 if(K>0.){
  vec2 q2=gl_FragCoord.xy/r.y;float yb=q2.y;
  float br=fb(q2*3.4+5.)*.7+fb(q2*9.)*.3;
  float d2=yb+br*.42*(1.-K)-K*1.0;
  float env=smoothstep(0.,.05,K)*smoothstep(1.,.9,K);
  op=step(0.,d2);
  col*=mix(1.,smoothstep(0.,.14,d2),env);
  float fl=fb(vec2(q2.x*7.,q2.y*4.-T*2.4));
  float bo=exp(-abs(d2)*55.),la=d2>0.?exp(-d2*(8.+fl*15.))*smoothstep(.28,.72,fl):0.;
  vec3 g2=env*(vec3(1.,.42,.07)*bo*1.5+vec3(1.,.85,.45)*bo*bo*1.4+vec3(1.,.36,.05)*la*1.6);
  col=col*op+g2;op=max(op,clamp(bo*env*1.3,0.,1.));
 }
 gl_FragColor=vec4(min(col,vec3(1.)),op);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let u = {};
  try {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['r', 'T', 'z', 'b', 's', 'g', 'K'].forEach(k => u[k] = gl.getUniformLocation(p, k));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
  } catch (e) { return null; }
  const api = { zoom: 1, lumiere: 1, brule: 0 };
  let souris = 0.7, cible = 0.7, id = 0, t0 = 0;
  addEventListener('pointermove', e => { cible = e.clientX / innerWidth; }, { passive: true });
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
  api.dessine = ms => {
    taille();
    const W = canvas.width, H = canvas.height, large = W / H > 1.05;
    let w = large ? Math.max(W * 0.64, H * 0.9) : Math.max(W, H * 0.8), h = w * 1.25;
    w *= api.zoom; h *= api.zoom;
    const x = large ? W - w * 0.98 : (W - w) * 0.42, y = large ? (H - h) * 0.42 : (H - h) * 0.2;
    souris += (cible - souris) * 0.04;
    gl.uniform2f(u.r, W, H); gl.uniform1f(u.T, (ms / 1000) % 1000); gl.uniform1f(u.z, api.lumiere); gl.uniform1f(u.K, api.brule);
    gl.uniform4f(u.b, x, y, w, h); gl.uniform2f(u.s, souris, 0); gl.uniform1f(u.g, large ? 0.3 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const boucle = ms => { id = requestAnimationFrame(boucle); if (ms - t0 < 15) return; t0 = ms; api.dessine(ms); };
  api.lance = () => { if (!id) id = requestAnimationFrame(boucle); };
  api.arrete = () => { cancelAnimationFrame(id); id = 0; };
  return api;
};
