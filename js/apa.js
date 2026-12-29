/* Apa: unde reale peste fotografia aeriană.
   Înălțimea apei se calculează pe o grilă (ecuația undelor), malul le reflectă,
   iar panta lor refractă fotografia și numele scris pe râu. */
(() => {
  const COL = 768, RAND = 182, ZONA = [.18, .60];
  const CURTE = [1500 / 4000, 1150 / 2250, 1600 / 4000, 1100 / 2250];

  const VS = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

  const UNDE = `#version 300 es
precision highp float;
uniform sampler2D h, masca; uniform vec2 px, zona; uniform vec4 seg[3]; uniform vec2 forta[3];
in vec2 q; out vec4 o;
float M(vec2 s){ return smoothstep(.3,.6,texture(masca,vec2(s.x,mix(zona.x,zona.y,s.y))).r); }
float H(vec2 d,float eu){ vec2 s=q+d*px; return mix(eu,texture(h,s).r,M(s)); }
void main(){
  vec2 c=texture(h,q).rg; float e=c.r;
  float l=(H(vec2(1,0),e)+H(vec2(-1,0),e)+H(vec2(0,1),e)+H(vec2(0,-1),e))*.66667
         +(H(vec2(1,1),e)+H(vec2(-1,1),e)+H(vec2(1,-1),e)+H(vec2(-1,-1),e))*.16667-e*3.33333;
  float n=(e+(e-c.g)*.988+l*.3)*.9985;
  vec2 g=q/px;
  for(int i=0;i<3;i++){
    vec2 a=seg[i].xy,b=seg[i].zw-a; float k=clamp(dot(g-a,b)/max(dot(b,b),1e-4),0.,1.);
    float d=length(g-a-b*k); n-=forta[i].y*exp(-d*d/(forta[i].x*forta[i].x));
  }
  o=vec4(n*M(q),e,0.,1.);
}`;

  const TABLOU = `#version 300 es
precision highp float;
uniform sampler2D foto, curte, masca, h, txt;
uniform vec4 cam, rc, tz; uniform vec2 vp, px, zona; uniform float dpr, t, detaliu, litera;
out vec4 o;
float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float zg(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
float val(vec2 p){ /* două rânduri de valuri care se încrucișează, rupte de un zgomot lent */
  float b=zg(p*.11+vec2(t*.05,-t*.03)); p+=vec2(b*3.,b*9.);
  return zg(mat2(.94,.34,-.34,.94)*p+vec2(t*.6,t*.35))*.55+zg(mat2(.87,-.5,.5,.87)*p*1.73+vec2(-t*.4,t*.7))*.45; }
vec3 poza(vec2 u){
  vec3 c=texture(foto,u).rgb; vec2 d=(u-rc.xy)/rc.zw;
  vec2 m=smoothstep(vec2(0.),vec2(.05),d)*(1.-smoothstep(vec2(.95,1.1),vec2(1.,1.2),d));
  float a=m.x*m.y*detaliu; return a>0.?mix(c,texture(curte,d).rgb,a):c;
}
void main(){
  vec2 u=cam.xy+(vec2(gl_FragCoord.x,-gl_FragCoord.y)/dpr+vec2(-vp.x,vp.y)*.5)*cam.zw;
  float m=texture(masca,u).r; vec3 c;
  if(m<.01){ c=poza(u); }
  else{
    vec2 s=vec2(u.x,(u.y-zona.x)/(zona.y-zona.x));
    vec2 g=vec2(texture(h,s+vec2(px.x,0.)).r-texture(h,s-vec2(px.x,0.)).r,
                texture(h,s+vec2(0.,px.y)).r-texture(h,s-vec2(0.,px.y)).r);
    vec2 w=u*vec2(1.7778,1.)*vec2(62.,150.); float v=val(w);
    vec2 a=vec2(val(w+vec2(.35,0.))-v,val(w+vec2(0.,.35))-v);
    vec2 r=(g*1.0+a*.05)*m;
    vec2 du=u+r*vec2(.010,.0178); du=mix(u,du,smoothstep(.2,.7,texture(masca,du).r));
    c=poza(du);
    float p=dot(g,vec2(-.42,-.9)), pa=dot(a,vec2(-.42,-.9));
    c*=1.+clamp(p*1.5,-.32,.5)*m+pa*.28*m;
    c+=vec3(.95,1.,.9)*(smoothstep(.16,.62,p)*.5+smoothstep(.17,.36,pa)*.09*smoothstep(.35,.75,zg(u*vec2(14.,22.)+t*.07)))*m;
    if(litera>.001){
      vec2 l=(u+r*vec2(.015,.0267)-tz.xy)/(tz.zw-tz.xy);
      if(l.x>0.&&l.y>0.&&l.x<1.&&l.y<1.){
        float um=textureLod(txt,l-vec2(-.004,.03),3.2).a, al=texture(txt,l).a;
        c*=1.-um*.26*litera; c=mix(c,vec3(1.)*(1.+clamp(p*.5,-.16,.0)),al*litera);
      }
    }
  }
  o=vec4(c,1.);
}`;

  class Apa {
    constructor(panza) {
      const gl = this.gl = panza.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('fără WebGL2');
      if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('fără texturi float');
      this.panza = panza;
      this.unde = this.program(UNDE); this.tablou = this.program(TABLOU);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.h = [0, 1].map(() => {
        const t = this.textura(gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, COL, RAND, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fără framebuffer float');
        gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        return { t, f };
      });
      this.txt = this.textura(gl.LINEAR_MIPMAP_LINEAR); this.gol(this.txt);
      this.curte = this.textura(gl.LINEAR); this.gol(this.curte);
      this.tz = [0, 0, 1, 1]; this.detaliu = 0; this.coada = []; this.rest = 0;
    }
    program(fs) {
      const gl = this.gl, p = gl.createProgram();
      for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
        const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      }
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
      return { p, u };
    }
    textura(min) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    gol(t) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    incarca(t, sursa, mip) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sursa); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
    fotografii(foto, masca) {
      const gl = this.gl;
      this.foto = this.textura(gl.LINEAR_MIPMAP_LINEAR); this.incarca(this.foto, foto, true);
      this.masca = this.textura(gl.LINEAR); this.incarca(this.masca, masca);
    }
    clar(foto) { this.incarca(this.foto, foto, true); }
    amanunt(img) { this.incarca(this.curte, img); this.areAmanunt = true; }
    litere(panza, zona) { this.incarca(this.txt, panza, true); this.tz = zona; }
    marime(w, h, dpr) {
      this.vp = [w, h]; this.dpr = dpr; const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (this.panza.width !== W || this.panza.height !== H) { this.panza.width = W; this.panza.height = H; }
    }
    /* de la a la b, în coordonatele fotografiei (0..1) */
    atinge(a, b, raza, forta) {
      const c = p => [p[0] * COL, (p[1] - ZONA[0]) / (ZONA[1] - ZONA[0]) * RAND];
      if (this.coada.length < 9) this.coada.push([...c(a), ...c(b), raza, forta]);
    }
    leaga(prog, tex) {
      const gl = this.gl; gl.useProgram(prog.p); let i = 0;
      for (const n in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(prog.u[n], i++); }
    }
    pas(dt) {
      const gl = this.gl; this.rest = Math.min(this.rest + dt * 60, 3);
      while (this.rest >= 1) {
        this.rest--; const [a, b] = this.h, u = this.unde.u;
        this.leaga(this.unde, { h: a.t, masca: this.masca });
        const seg = new Float32Array(12), f = new Float32Array([1, 0, 1, 0, 1, 0]);
        this.coada.splice(0, 3).forEach((d, i) => { seg.set(d.slice(0, 4), i * 4); f.set(d.slice(4), i * 2); });
        gl.uniform2f(u.px, 1 / COL, 1 / RAND); gl.uniform2f(u.zona, ...ZONA); gl.uniform4fv(u.seg, seg); gl.uniform2fv(u.forta, f);
        gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, COL, RAND); gl.drawArrays(gl.TRIANGLES, 0, 3);
        this.h.reverse();
      }
    }
    deseneaza(cam, t, litera, dt) {
      const gl = this.gl, u = this.tablou.u;
      if (this.areAmanunt) this.detaliu = Math.min(1, this.detaliu + dt * 2.5);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.panza.width, this.panza.height);
      this.leaga(this.tablou, { foto: this.foto, curte: this.curte, masca: this.masca, h: this.h[0].t, txt: this.txt });
      gl.uniform4f(u.cam, cam.x, cam.y, 1 / cam.s, 1 / (cam.s * .5625)); gl.uniform4f(u.rc, ...CURTE); gl.uniform4f(u.tz, ...this.tz);
      gl.uniform2f(u.vp, ...this.vp); gl.uniform2f(u.px, 1 / COL, 1 / RAND); gl.uniform2f(u.zona, ...ZONA);
      gl.uniform1f(u.dpr, this.dpr); gl.uniform1f(u.t, t); gl.uniform1f(u.detaliu, this.detaliu); gl.uniform1f(u.litera, litera);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.Apa = Apa;
})();
