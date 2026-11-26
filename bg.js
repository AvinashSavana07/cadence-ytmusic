// WebGL adaptive background: Mesh (0), Solid (1), Aurora (2), and OLED Pure Black (3).
self.CadenceBG = function (canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uT,uPulse,uEnergy,uMode;uniform vec3 uC0,uC1,uC2,uC3;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=(gl_FragCoord.xy/uRes-.5)*vec2(uRes.x/uRes.y,1.);
  float t=uT*.14;
  vec3 c=vec3(0.);
  if(uMode>2.5){
    // OLED pure black with subtle outer palette halo
    float rim=smoothstep(.45,1.15,length(p));
    float wave=.75+.25*sin(p.x*2.4+t*.7)*cos(p.y*2.1-t*.5);
    c=(uC0*.55+uC1*.45)*rim*wave*(.22+uPulse*.16+uEnergy*.12);
  }else if(uMode>1.5){
    // Aurora silk ribbons
    float a1=exp(-5.5*abs(p.y+.18*sin(p.x*2.6+t*1.1)+.08*cos(p.x*5.1-t*.7)-.12));
    float a2=exp(-4.8*abs(p.y+.22*cos(p.x*2.1-t*.9)+.10*sin(p.x*4.2+t*.8)+.14));
    float a3=exp(-6.2*abs(p.x*.35+p.y*.8+.20*sin(p.x*3.1+t*1.4)));
    vec3 base=(uC0*.35+uC3*.25)*(1.-dot(p,p)*.4);
    c=base+uC1*a1*(.78+uPulse*.32)+uC2*a2*(.74+uEnergy*.35)+uC0*a3*.52;
    c*=1.-dot(p,p)*.28;
  }else{
    float sw=sin(t*.45+p.x*1.2)*.04;
    vec2 q=p+vec2(sw,-sw*.7);
    vec2 b0=vec2(.55*sin(t*1.1),.35*cos(t*.9));
    vec2 b1=vec2(.60*cos(t*.8+2.),.40*sin(t*1.2+1.));
    vec2 b2=vec2(.50*sin(t*.7+4.),.45*cos(t*1.+3.));
    vec2 b3=vec2(.65*cos(t*.6+5.),.30*sin(t*.9+.5));
    float k=4.2-uPulse*.55-uEnergy*.3;
    float w0=exp(-k*dot(q-b0,q-b0)),w1=exp(-k*dot(q-b1,q-b1)),w2=exp(-k*dot(q-b2,q-b2)),w3=exp(-k*dot(q-b3,q-b3));
    c=(uC0*w0+uC1*w1+uC2*w2+uC3*w3)/(w0+w1+w2+w3+.05);
    c*=1.+uPulse*.1+uEnergy*.05;
    c*=1.-dot(p,p)*.34;
    c=mix(c,uC0*.72,clamp(uMode,0.,1.));
  }
  c+=(h(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

  let pr, u;
  function initGL() {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    u = {
      res: U('uRes'), t: U('uT'), pulse: U('uPulse'), energy: U('uEnergy'), mode: U('uMode'),
      c: [U('uC0'), U('uC1'), U('uC2'), U('uC3')]
    };
    return true;
  }

  if (!initGL()) return null;

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = !initGL(); t0 = performance.now(); });

  const DEF = [0.16, 0.17, 0.30, 0.30, 0.16, 0.34, 0.12, 0.26, 0.34, 0.22, 0.14, 0.22];
  const cur = new Float32Array(DEF);
  const from = new Float32Array(DEF);
  const to = new Float32Array(DEF);
  let t0 = 0, scale = 0.6, mode = 0, dirty = true;
  let cssW = canvas.clientWidth || 1280, cssH = canvas.clientHeight || 720;
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver((entries) => {
      for (const e of entries) {
        if (e.contentRect.width > 0) { cssW = e.contentRect.width; cssH = e.contentRect.height; dirty = true; }
      }
    }).observe(canvas);
  }

  return {
    setColors(cols) {
      from.set(cur);
      for (let i = 0; i < 4; i++) {
        const col = cols[i] || cols[0];
        to[i * 3] = col[0] / 255;
        to[i * 3 + 1] = col[1] / 255;
        to[i * 3 + 2] = col[2] / 255;
      }
      t0 = performance.now();
      dirty = true;
    },
    setScale(s) { if (scale !== s) { scale = s; dirty = true; } },
    setMode(m) { if (mode !== m) { mode = m; dirty = true; } },
    setSolid(v) { const m = v ? 1 : 0; if (mode !== m) { mode = m; dirty = true; } },
    isSettled() { return !dirty && performance.now() - t0 >= 1300; },
    draw(time, pulse, energy = 0) {
      if (lost) return;
      const k = Math.min(1, (performance.now() - t0) / 1300);
      const e = k * k * (3 - 2 * k);
      for (let i = 0; i < 12; i++) cur[i] = from[i] + (to[i] - from[i]) * e;
      const w = Math.max(2, Math.round((cssW || canvas.clientWidth) * scale));
      const h = Math.max(2, Math.round((cssH || canvas.clientHeight) * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(u.res, w, h);
      gl.uniform1f(u.t, time % 10000);
      gl.uniform1f(u.pulse, pulse);
      gl.uniform1f(u.energy, energy);
      gl.uniform1f(u.mode, mode);
      for (let i = 0; i < 4; i++) gl.uniform3f(u.c[i], cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (k >= 1) dirty = false;
    }
  };
};
