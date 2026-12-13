import * as THREE from 'three';
const N = 6000;
function garudaPoints() { // siluet Garuda sederhana digambar di canvas lalu disampel
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#fff';
  const f = fn => { g.beginPath(); fn(); g.fill(); };
  f(() => g.ellipse(128, 96, 15, 20, 0, 0, 7));
  f(() => g.ellipse(128, 150, 20, 46, 0, 0, 7));
  f(() => { g.moveTo(112, 190); g.lineTo(144, 190); g.lineTo(166, 240); g.lineTo(90, 240); });
  for (const s of [-1, 1]) f(() => {
    const x = v => 128 + s * v;
    g.moveTo(x(14), 118); g.bezierCurveTo(x(60), 55, x(100), 45, x(124), 66);
    g.bezierCurveTo(x(112), 88, x(116), 108, x(100), 124); g.bezierCurveTo(x(96), 142, x(84), 150, x(70), 160);
    g.bezierCurveTo(x(58), 176, x(36), 170, x(14), 172);
  });
  const d = g.getImageData(0, 0, 256, 256).data, px = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) px.push((i / 4) % 256, Math.floor(i / 1024));
  return px;
}
export function initHero(canvas) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return () => {}; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, 0.1, 50); cam.position.z = 5;
  const px = garudaPoints(), pos = new Float32Array(N * 3), sc = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N);
  const pal = [[.83, .69, .22], [.83, .69, .22], [.86, .08, .16], [1, 1, 1]].map(a => new THREE.Color(...a));
  for (let i = 0; i < N; i++) {
    const k = Math.floor(Math.random() * px.length / 2) * 2;
    pos.set([(px[k] - 128) / 66, -(px[k + 1] - 128) / 66 + 0.1, (Math.random() - .5) * .3], i * 3);
    sc.set([(Math.random() - .5) * 9, (Math.random() - .5) * 6, (Math.random() - .5) * 4], i * 3);
    pal[Math.floor(Math.random() * 4)].toArray(col, i * 3); seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aScatter', new THREE.BufferAttribute(sc, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uProg: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute vec3 aScatter,aColor; attribute float aSeed;
      uniform float uTime,uProg,uPR; uniform vec2 uMouse; varying vec3 vC;
      void main(){ vec3 p=mix(position,aScatter,smoothstep(0.,1.,uProg));
        p.y+=sin(uTime*.6+aSeed*20.)*.03; p.x+=cos(uTime*.5+aSeed*13.)*.03;
        vec2 d=p.xy-uMouse; p.xy+=normalize(d+1e-4)*exp(-dot(d,d)*4.)*.45;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=uPR*(2.+aSeed*2.5)*(4./-mv.z);
        gl_Position=projectionMatrix*mv; vC=aColor; }`,
    fragmentShader: `varying vec3 vC;
      void main(){ float d=length(gl_PointCoord-.5), e=fwidth(d);
        float a=(1.-smoothstep(.3-e,.3+e,d))+.35*smoothstep(.5,0.,d);
        gl_FragColor=vec4(vC,a*.85); }`,
  });
  const pts = new THREE.Points(geo, mat); scene.add(pts);
  const mouse = new THREE.Vector2(9, 9), goal = new THREE.Vector2(9, 9); let t = 0;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < .8 ? 8 : 5; cam.updateProjectionMatrix(); };
  const move = e => { const h = Math.tan(cam.fov * Math.PI / 360) * cam.position.z; goal.set((e.clientX / innerWidth * 2 - 1) * h * cam.aspect, -(e.clientY / innerHeight * 2 - 1) * h); };
  addEventListener('resize', resize); addEventListener('pointermove', move); resize();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .1), k = 1 - Math.exp(-6 * dt);
    if (!reduce) t += dt;
    mouse.lerp(goal, k);
    mat.uniforms.uTime.value = t; mat.uniforms.uMouse.value.copy(mouse);
    const target = Math.min(scrollY / innerHeight, 1);
    mat.uniforms.uProg.value += (target - mat.uniforms.uProg.value) * (1 - Math.exp(-4 * dt));
    pts.rotation.y += ((reduce ? 0 : mouse.x * .03) - pts.rotation.y) * k;
    renderer.render(scene, cam);
  });
  return () => { renderer.setAnimationLoop(null); removeEventListener('resize', resize); removeEventListener('pointermove', move); geo.dispose(); mat.dispose(); renderer.dispose(); };
}
