/* 液体。器の形を水面の平面で切り、切り口を画素ごとに計算して水面として描く。 */
import { kit } from './stage3d.js';
const { THREE } = kit;
const NOISE = `float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15; }
  vec2 cell(vec2 p){ vec2 i=floor(p); float a=9., b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y), q=i+g+vec2(h1(i+g),h1(i+g+17.))-p; float d=length(q); if(d<a){b=a;a=d;} else b=min(b,d);} return vec2(a,b-a); }`;
export function liquid(R, bottom, top) {
  const u = { pl: { value: new THREE.Vector4(0, 1, 0, 0) }, R: { value: R }, t: { value: 0 }, hit: { value: new THREE.Vector3() }, amp: { value: 0 }, calm: { value: 0.1 }, rise: { value: 0 }, bed: { value: 0 }, wet: { value: null }, dry: { value: new THREE.Color() }, damp: { value: new THREE.Color() }, foam: { value: 0 }, ext: { value: 0 }, span: { value: 60 }, thin: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, inv: { value: new THREE.Matrix4() }, vp: { value: new THREE.Matrix4() } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 w; varying vec3 n; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform vec4 pl; uniform sampler2D wet; uniform vec3 dry,damp; uniform float R,t,amp,calm,foam,ext,span,rise,bed; uniform vec3 hit,thin,deep; uniform mat4 inv,vp; varying vec3 w,n; ${NOISE}
    float wave(vec2 p){ float d=length(p-hit.xz); return amp*sin(d*.95-t*17.)*exp(-d*.085)*.34 + amp*(ns(p*.35+t*3.)-.5)*.8 + calm*(ns(p*.09+vec2(t*.5,-t*.3))-.5)*1.6; }
    void main(){
      float over=dot(pl.xyz,w)-pl.w; if(over>0.) discard;
      vec3 V=normalize(cameraPosition-w);
      if(gl_FrontFacing){
        float d=-over, k=clamp(d/span,0.,1.); k=mix(k,1.-k,rise);
        vec2 q=vec2(atan(n.x,n.z)*3.2, w.y*.045);
        float smoke=fb(vec2(q.x*1.3+fb(q*1.5+t*.08)*1.4, q.y*1.1+t*.22));
        float m=smoothstep(-.18,.3, ext*1.5-k*.95+(smoke-.5)*.75*(1.-ext*.6));
        vec3 N=normalize(n); float side=pow(1.-abs(dot(N,V)),2.5);
        vec3 mid=mix(thin,deep,.5)*vec3(1.15,.78,.5); vec3 c=m<.5?mix(thin,mid,m*2.):mix(mid,deep,m*2.-1.); c=mix(c,c*1.9+thin*.16,side*.55);
        c+=thin*.35*smoothstep(2.2,0.,d);                       /* 水際の細い明るみ */
        c+=vec3(.5,.42,.32)*smoothstep(.05,0.,abs(N.x+.5))*.22;
        /* 底にたまった粉。縁は少し波打つ */
        float ly=(inv*vec4(w,1.)).y+33.-fb(vec2(q.x*2.,1.))*4.; if(rise>.5) c=mix(c,mix(dry,damp,.75)*(.8+ns(vec2(q.x*14.,w.y*1.6))*.35),smoothstep(.8,-.4,ly));
        gl_FragColor=vec4(c,1.); gl_FragDepth=gl_FragCoord.z; return;
      }
      vec3 ray=w-cameraPosition; float s=(pl.w-dot(pl.xyz,cameraPosition))/dot(pl.xyz,ray); vec3 p=cameraPosition+ray*s;
      vec3 L=(inv*vec4(p,1.)).xyz; float r=length(L.xz)/R, edge=1.-r; if(r>1.004||s>1.) discard;  // 器の外は水面ではない
      vec2 e=vec2(.35,0.); float h=wave(p.xz);
      vec3 N=normalize(pl.xyz+vec3(h-wave(p.xz+e.xy),0.,h-wave(p.xz+e.yx))/e.x);
      float m=smoothstep(0.,.55,ext+.1);
      vec3 body=mix(thin*.9,deep,m), c=body;
      /* 澄んだ湯の底に、沈んだ粉がうっすら見える。深くなるほど隠れる */
      if(bed>.0){ float wk=texture2D(wet,L.xz/(R*2.)+.5+vec2(h*.02)).r; c=mix(c,mix(dry,damp,wk)*(.9+ns(p.xz*1.7)*.2),bed); body=c; }
      c=mix(c,thin*1.1+body*.3,smoothstep(.13,0.,edge)*.75);    /* 浅い淵は琥珀に透ける */
      vec3 rf=reflect(-V,N); float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
      float win=smoothstep(.1,.0,abs(rf.x+.22)-.16)*smoothstep(.08,.0,abs(rf.z+.42)-.2)*(1.-smoothstep(.018,.0,abs(rf.x+.22))*.8);
      c+=vec3(.95,.72,.46)*win*(.07+fr*1.2)+mix(vec3(.1,.05,.03),vec3(.55,.42,.32),smoothstep(-.1,.9,rf.y))*fr*1.4;
      c+=vec3(1.,.9,.75)*pow(max(dot(rf,normalize(vec3(-.45,.72,.53))),0.),90.)*.8;
      /* 泡:淵に集まり、落ちた所のまわりにも湧く */
      vec2 b=cell(p.xz*.55+vec2(h*.2)), b2=cell(p.xz*1.15+5.);
      float where=foam*smoothstep(.3,.04,edge+fb(p.xz*.12+t*.04)*.3)+amp*.8*smoothstep(6.,1.,length(p.xz-hit.xz));
      float bub=max(smoothstep(.02,.16,b.y)*.75+.25, 0.)*(.8+.35*smoothstep(.35,.05,b.x));
      vec3 fc=mix(mix(vec3(.5,.27,.11),vec3(.78,.52,.27),smoothstep(.1,.45,b2.y)),vec3(.8,.88,.88),rise*(1.-m))*bub;
      c=mix(c,fc,clamp(where,0.,1.)*step(.22,where+b2.y*.4));
      gl_FragColor=vec4(c,1.); vec4 cp=vp*vec4(p,1.); gl_FragDepth=clamp(cp.z/cp.w*.5+.5,0.,1.);
    }` });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, top - bottom, 48), mat); m.position.y = (top + bottom) / 2; m.frustumCulled = false; m.renderOrder = -1;
  const sl = { x: 0, vx: 0, z: 0, vz: 0, amp: 0 }, v = new THREE.Vector3();
  return { mesh: m, u, slosh: sl,
    /* y は軸上の水面(世界座標)。揺れはばねで遅れてついてくる */
    set(x, y, z, dt, t) {
      for (const k of ['x', 'z']) { sl['v' + k] += (-sl[k] * 130 - sl['v' + k] * 3.4) * dt; sl[k] = Math.max(-0.16, Math.min(0.16, sl[k] + sl['v' + k] * dt)); }
      sl.amp *= Math.exp(-dt * 2.6); v.set(sl.x, 1, sl.z).normalize(); u.pl.value.set(v.x, v.y, v.z, v.x * x + v.y * y + v.z * z);
      u.amp.value = Math.min(1, sl.amp); u.calm.value = 0.1 + Math.min(0.5, Math.hypot(sl.vx, sl.vz) * 0.4); u.t.value = t;
      m.updateWorldMatrix(true, false); u.inv.value.copy(m.matrixWorld).invert(); u.vp.value.multiplyMatrices(kit.camera.projectionMatrix, kit.camera.matrixWorldInverse);
    } };
}
/* 落ちる流れ。重力で速くなるほど細くなり、下ほど揺れる。出始めと切れ際も落ちていく */
const SEG = 30, RAD = 10;
export function stream(parent) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array((SEG + 1) * (RAD + 1) * 3), uv = new Float32Array((SEG + 1) * (RAD + 1) * 2), nor = new Float32Array(pos.length), idx = [];
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i <= SEG; i++) for (let j = 0; j <= RAD; j++) uv.set([j / RAD, i / SEG], (i * (RAD + 1) + j) * 2);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const u = { col: { value: new THREE.Color() }, rimc: { value: new THREE.Color() }, a: { value: 0.5 }, t: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n,v; varying vec2 q; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=-p.xyz; q=uv; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform vec3 col,rimc; uniform float a,t; varying vec3 n,v; varying vec2 q; ${NOISE} void main(){ vec3 N=normalize(n); if(!gl_FrontFacing) discard; float f=pow(1.-abs(dot(N,normalize(v))),1.6);
      float run=smoothstep(.55,.8,ns(vec2(q.x*9., q.y*7.-t*14.)));
      float sp=smoothstep(.22,.0,abs(N.x+.42))*(.55+run*.6);
      gl_FragColor=vec4(mix(col,rimc,f*.8)+vec3(1.,.95,.86)*sp*.6, clamp(a+f*.35+sp*.5,0.,1.)); }` }));
  m.frustumCulled = false; parent.add(m);
  const s = { mesh: m, u, on: 0, off: 9, T: 0.24, p0: new THREE.Vector3(), p1: new THREE.Vector3(), landed: false };
  s.update = (active, from, to, r0, dt, t) => {
    if (active) { if (s.off > 0) s.on = 0; s.on += dt; s.off = 0; s.p0.copy(from); s.p1.copy(to); s.r = r0; } else { s.on += dt; s.off += dt; }
    const head = Math.min(1, s.on / s.T), tail = s.off / s.T; m.visible = tail < head && s.r > 0; s.landed = m.visible && head >= 1; if (!m.visible) return;
    const H = s.p0.y - s.p1.y, v0 = 0.22; u.t.value = t;
    for (let i = 0; i <= SEG; i++) {
      const k = tail + (head - tail) * (i / SEG), fall = (v0 * k + k * k * (1 - v0)), speed = (v0 + 2 * k * (1 - v0)) / v0, wob = k * k * 0.9;
      const x = s.p0.x + (s.p1.x - s.p0.x) * k + Math.sin(t * 31 - k * 9) * 0.35 * wob + Math.sin(t * 53 - k * 21) * 0.2 * wob, y = s.p0.y - H * fall, z = s.p0.z + (s.p1.z - s.p0.z) * k + Math.cos(t * 27 - k * 11) * 0.3 * wob;
      /* 流量が同じなら速いほど細い。下のほうは粒に分かれかける */
      const bead = 1 + Math.sin(k * 60 - t * 55) * 0.16 * k * k, cap = Math.min(1, (1 - i / SEG) * (head < 1 ? 5 : 99) + 0.1, i / SEG * (tail > 0 ? 5 : 99) + (tail > 0 ? 0.1 : 1)), rr = s.r * Math.max(0.42, Math.pow(speed, -0.42)) * bead * cap;
      for (let j = 0; j <= RAD; j++) { const a = (j / RAD) * 6.2832, c = Math.cos(a), q = Math.sin(a), o = (i * (RAD + 1) + j) * 3; pos[o] = x + c * rr; pos[o + 1] = y; pos[o + 2] = z + q * rr; nor[o] = c; nor[o + 1] = 0; nor[o + 2] = q; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return s;
}
/* 跳ねたしずく */
export function drops(parent, n = 48) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0.1, emissive: 0x332a20 }), m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat, n), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
  const p = Array.from({ length: n }, () => ({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 })); m.frustumCulled = false; for (let k = 0; k < n; k++) m.setColorAt(k, c); parent.add(m);
  return { add(x, y, z, vx, vy, vz, r, col, floor, hit) { const q = p[i]; Object.assign(q, { l: 1.2, x, y, z, vx, vy, vz, r, floor, hit }); m.setColorAt(i, c.set(col)); m.instanceColor.needsUpdate = true; i = (i + 1) % n; },
    update(dt) { p.forEach((q, k) => { if (q.l > 0) { q.l -= dt; q.vy -= 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.floor && q.vy < 0) { q.l = 0; q.hit?.(q.x, q.z); } } const st = Math.min(1.9, 1 + Math.abs(q.vy) / 260); o.position.set(q.x, q.y, q.z); o.scale.set(q.r / Math.sqrt(st), q.r * st, q.r / Math.sqrt(st)).multiplyScalar(q.l > 0 ? 1 : 0); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }); m.instanceMatrix.needsUpdate = true; } };
}
/* 粉の層。乾いた粉 → ぬれて沈んだ色 → 湯に浮いて細かい泡のふくらみ、と一枚のなめらかな面で変わる */
export function bed(R, H) {
  const S = 32, data = new Uint8Array(S * S * 4), tx = new THREE.DataTexture(data, S, S); tx.magFilter = tx.minFilter = THREE.LinearFilter;
  const u = { wet: { value: tx }, R: { value: R }, t: { value: 0 }, bloom: { value: 0 }, dark: { value: 0 }, hit: { value: new THREE.Vector3() }, amp: { value: 0 }, dry: { value: new THREE.Color() }, damp: { value: new THREE.Color() } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 48), new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: 'varying vec3 o,n,w; void main(){ o=position; n=normal; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D wet; uniform float R,t,bloom,dark,amp; uniform vec3 hit,dry,damp; varying vec3 o,n,w; ${NOISE}
    void main(){
      vec2 p=o.xz; float k=texture2D(wet,p/(R*2.)+.5).r, g=ns(p*1.9+o.y*2.3);
      k=smoothstep(.2,.8,k+(fb(p*.3)-.5)*.25);
      vec3 c=mix(dry*(.9+g*.2),damp*(.92+g*.16),k);
      if(n.y<.5){ gl_FragColor=vec4(c*(.72+.18*smoothstep(-2.,2.,o.y)),1.); return; }
      /* 浮いた層は、細かい泡でほんのり明るい。動きはごくゆっくり */
      vec2 q=p+vec2(fb(p*.1+t*.05),fb(p*.1-t*.04))*5.; float mar=fb(q*.11), fine=cell(p*1.25).y;
      vec3 cream=mix(damp*1.25,dry*1.2,smoothstep(.3,.68,mar))*(.95+.08*smoothstep(.0,.3,fine));
      c=mix(c,cream,bloom*k); c*=1.-dark*.22;
      float d=length(w.xz-hit.xz);
      c=mix(c,dry*1.45,amp*smoothstep(7.,2.,d)*.5); c*=1.+amp*bloom*sin(d*1.05-t*15.)*exp(-d*.13)*.2;
      c*=1.-.25*smoothstep(R-3.,R,length(p));
      gl_FragColor=vec4(c,1.); }` }));
  m.castShadow = false;
  return { mesh: m, u, paint(pts) { for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = ((i + 0.5) / S - 0.5) * 2 * R, z = ((j + 0.5) / S - 0.5) * 2 * R; let a = 0, b = 1e-4; for (const q of pts) { const e = Math.exp(-((x - q.x) ** 2 + (z - q.z) ** 2) / 26); a += e * q.wet; b += e; } data[(j * S + i) * 4] = (a / b) * 255; } tx.needsUpdate = true; } };
}
