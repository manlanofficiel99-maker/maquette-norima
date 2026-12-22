/* La carte qui brûle : chaque photo se consume et laisse apparaître la suivante. */
window.NorimaBraise = function (canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform sampler2D A,As,B,Bs;uniform vec2 r,m;uniform float T,P,L,v;uniform vec4 a,b;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.28+n(p*4.3+3.)*.14+n(p*9.1+1.)*.08;}
/* i : proportion de l'image, vapeur, zoom, présence */
vec3 plat(sampler2D t,sampler2D ts,vec2 px,vec4 i){
 vec3 nuit=vec3(.027,.09,.114);
 float lp=clamp(r.y*i.x*1.18,r.x*.4,r.x*.6);
 vec4 q=L>.5?vec4(r.x-lp,0.,lp,r.y):vec4(0.,0.,r.x,r.y*.66);
 vec2 u=(px-q.xy)/q.zw;
 vec2 c=u-.5;float ra=q.z/q.w;
 if(ra>i.x)c.y*=i.x/ra;else c.x*=ra/i.x;
 c/=i.z;c+=m*.012;c.y+=v*.02*sin(u.x*3.14159);
 c+=.5;
 vec3 f=texture2D(t,clamp(c,.002,.998)).rgb;
 float w=fb(vec2(u.x*2.2+sin(T*.2),u.y*2.6+T*.22));
 float va=smoothstep(.42,.85,w)*smoothstep(1.,.25,u.y)*smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);
 f+=vec3(.9,.86,.8)*va*.24*i.y;
 vec3 s=texture2D(ts,clamp(vec2(px.x/r.x,px.y/r.y)*.8+.1,.03,.97)).rgb;
 float g=dot(s,vec3(.3,.6,.1));s=mix(vec3(g),s,1.35);
 vec3 fond=nuit*.75+s*.17;
 float k=L>.5?smoothstep(0.,.42,u.x):smoothstep(1.,.62,u.y);
 f*=mix(.72,1.,smoothstep(0.,.25,u.y));
 return mix(vec3(.02,.055,.07),mix(fond,f,k),i.w);
}
void main(){
 vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);
 vec3 col;
 if(P<=0.)col=plat(A,As,px,a);
 else if(P>=1.)col=plat(B,Bs,px,b);
 else{
  vec2 q=gl_FragCoord.xy/r.y;float y=gl_FragCoord.y/r.y;
  float f=y*.5+fb(q*3.2+vec2(3.,0.))*.62+abs(gl_FragCoord.x/r.x-(L>.5?.68:.5))*.22;
  float d=f-(P*1.45-.12);
  vec3 X=plat(A,As,px,a),Y=plat(B,Bs,px,b);
  float env=smoothstep(0.,.08,P)*smoothstep(1.,.86,P);
  X*=mix(1.,smoothstep(0.,.13,d),env);
  col=d>0.?X:Y;
  float fl=fb(vec2(q.x*7.,q.y*4.-T*2.4));
  float bord=exp(-abs(d)*60.),langue=d>0.?exp(-d*(9.+fl*16.))*smoothstep(.3,.75,fl):0.;
  col+=env*(vec3(1.,.42,.07)*bord*1.5+vec3(1.,.85,.45)*bord*bord*1.4+vec3(1.,.36,.05)*langue*1.5);
  if(d<0.)col+=env*vec3(1.,.4,.08)*exp(d*13.)*.28;
 }
 vec2 e=gl_FragCoord.xy/r.y;float z=0.;
 for(int i=0;i<18;i++){float d=float(i);float s=.06+h(vec2(d,2.))*.14;float y=fract(T*s+h(vec2(d,5.)));
  float x=h(vec2(d,9.))*r.x/r.y+sin(T*(.6+h(vec2(d,3.)))+d)*.05*(.3+y);float ta=.0011+h(vec2(d,7.))*.002;
  float D=length((e-vec2(x,y*1.05))*vec2(1.,.72));z+=(ta/(D+ta*.4))*smoothstep(1.,.45,y)*smoothstep(0.,.08,y)*.34*smoothstep(.05,0.,D);}
 col+=vec3(1.,.5,.12)*z;
 col+=(h(gl_FragCoord.xy+T)-.5)*.018;
 gl_FragColor=vec4(col,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const u = {};
  try {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['A', 'As', 'B', 'Bs', 'r', 'm', 'T', 'P', 'L', 'v', 'a', 'b'].forEach(k => u[k] = gl.getUniformLocation(p, k));
    ['A', 'As', 'B', 'Bs'].forEach((k, i) => gl.uniform1i(u[k], i));
  } catch (e) { return null; }
  const texture = s => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
    return t;
  };
  const petit = s => { const c = document.createElement('canvas'); c.width = c.height = 6; c.getContext('2d').drawImage(s, 0, 0, 6, 6); return c; };
  const vide = document.createElement('canvas'); vide.width = vide.height = 2; vide.getContext('2d').fillRect(0, 0, 2, 2);
  const rien = { t: texture(vide), s: texture(vide), x: 1, chaud: 0, la: 0, t0: 0 };
  const images = {}; let A = rien, B = null, P = 0, but = null, nomA = '', nomB = '', id = 0, avant = 0;
  const souris = [0, 0], vise = [0, 0];
  addEventListener('pointermove', e => { vise[0] = e.clientX / innerWidth * 2 - 1; vise[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const api = { vitesse: 0 };
  api.charge = (nom, img, chaud) => { images[nom] = { t: texture(img), s: texture(petit(img)), x: img.naturalWidth / img.naturalHeight, chaud, la: 1, t0: 0 }; };
  api.vise = nom => { but = nom; };
  api.etat = () => ({ A: nomA, B: nomB, P, but, pret: Object.keys(images).length });
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
  const lie = (k, t) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); };
  const donne = (o, ms) => [o.x, o.chaud, 1.03 + .09 * (1 - Math.exp(-(ms - o.t0) / 5000)), o.la];
  api.dessine = (ms, dt) => {
    taille();
    if (!B && but && but !== nomA && images[but]) { B = images[but]; nomB = but; B.t0 = ms; P = 0; }
    // Photo pas encore arrivée : fond sombre, jamais la photo d'un autre plat
    else if (!B && but && but !== nomA && !images[but] && A !== rien) { B = rien; nomB = ''; P = 0; }
    if (B) { P += dt / (but === nomB ? 950 : 320); if (P >= 1) { A = B; nomA = nomB; B = null; nomB = ''; P = 0; } }
    for (let i = 0; i < 2; i++) souris[i] += (vise[i] - souris[i]) * .05;
    const b = B || A, d = P * P * (3 - 2 * P);
    lie(0, A.t); lie(1, A.s); lie(2, b.t); lie(3, b.s);
    gl.uniform2f(u.r, canvas.width, canvas.height); gl.uniform2f(u.m, souris[0], souris[1]);
    gl.uniform1f(u.T, (ms / 1000) % 1000); gl.uniform1f(u.P, B ? d * .6 + P * .4 : 0); gl.uniform1f(u.L, canvas.width / canvas.height > 1.05 ? 1 : 0);
    gl.uniform1f(u.v, Math.max(-1.5, Math.min(1.5, api.vitesse)));
    gl.uniform4fv(u.a, donne(A, ms)); gl.uniform4fv(u.b, donne(b, ms));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const boucle = ms => { id = requestAnimationFrame(boucle); const dt = ms - avant; if (dt < 15) return; avant = ms; api.dessine(ms, Math.min(dt, 60)); };
  api.lance = () => { if (!id) { avant = performance.now(); id = requestAnimationFrame(boucle); } };
  api.arrete = () => { cancelAnimationFrame(id); id = 0; };
  return api;
};
