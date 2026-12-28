// One WebGL stage for the whole site. It moves between pages: full-screen behind the
// home story, or inside a framed viewer on the product, filter and how-it-works pages.
// named imports only, so the bundler can leave out the parts of three.js this page never uses
import { ACESFilmicToneMapping, Box3, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Clock, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LatheGeometry, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OrthographicCamera, PMREMGenerator, Path, PerspectiveCamera, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer } from 'three';
const T = { ACESFilmicToneMapping, Box3, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Clock, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LatheGeometry, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OrthographicCamera, PMREMGenerator, Path, PerspectiveCamera, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer };
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { HorizontalBlurShader } from 'three/addons/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/VerticalBlurShader.js';
import { buildPurifier, COLORS, DIM } from './purifier.js';

export { COLORS, DIM };

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = t => t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// camera views: azimuth from the front toward the door side, polar angle, distance, target
export const VIEWS = {
  hero: { az: 0.92, po: 1.3, d: 96, t: [0, 16.5, 3] },
  front: { az: 0.0, po: 1.44, d: 92, t: [0, 17, 3] },
  side: { az: Math.PI / 2, po: 1.4, d: 96, t: [0, 16.5, 2] },
  inside: { az: 1.38, po: 1.33, d: 92, t: [0, 17, 0] },
  filters: { az: 1.08, po: 1.3, d: 92, t: [10, 12, 1] },
  filterset: { az: 1.06, po: 1.33, d: 80, t: [12, 11, 1] },
  pour: { az: 0.66, po: 1.38, d: 80, t: [0, 15.5, 11] },
  size: { az: 0.0, po: 1.5, d: 122, t: [0, 18.5, 3] },
  back: { az: 2.6, po: 1.32, d: 96, t: [0, 16.5, 0] },
};

// How much the 3D asks of the device, by tier. app.js picks the tier from the device before
// anything heavy loads; the frame-time governor below then fine-tunes the resolution live.
const TIERS = {
  high: { prStart: 2, prMax: 2, prMin: 1, aa: true, shadow: 512, spin: 1, labels: 1 },
  mid: { prStart: 1.5, prMax: 2, prMin: 1, aa: true, shadow: 512, spin: 1, labels: 1 },
  low: { prStart: 1, prMax: 1.5, prMin: 0.75, aa: false, shadow: 256, spin: 0, labels: 0.5 },
};

export async function createStage({ logo, tier = 'high' } = {}) {
  const Q = TIERS[tier] || TIERS.high;
  const canvas = document.createElement('canvas');
  canvas.className = 'gl';
  canvas.setAttribute('aria-label', '3D model of the Pureal purifier. Drag or use the arrow keys to turn it.');
  canvas.setAttribute('role', 'img');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: Q.aa, alpha: true, powerPreference: tier === 'low' ? 'low-power' : 'high-performance' });
  } catch (e) { return null; }
  let prCap = Math.min(devicePixelRatio || 1, Q.prStart);
  renderer.setPixelRatio(prCap);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = T.SRGBColorSpace;

  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;
  const camera = new T.PerspectiveCamera(28, 1, 1, 800);
  const key = new T.DirectionalLight(0xfff3e6, 1.5); key.position.set(32, 66, 62); scene.add(key);
  const fill = new T.DirectionalLight(0xeef3ff, 0.45); fill.position.set(-55, 30, 30); scene.add(fill);
  scene.add(new T.HemisphereLight(0xffffff, 0xd9cfc4, 0.3));

  const P = buildPurifier(T, { logo, labelScale: Q.labels });
  scene.add(P.root);
  P.root.position.z = -1.5;

  /* chrome gets its own studio reflections: dark surroundings and soft boxes, as in product photography */
  const studio = new T.Scene();
  const dome = new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const dp = dome.geometry.attributes.position, dc = [];
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < dp.count; i++) { const h = dp.getY(i) / 40; const v = 0.1 + 0.8 * sm(0.12, 0.5, h) + 0.22 * sm(-0.05, -0.4, h); dc.push(v, v * 0.985, v * 0.97); }
  dome.geometry.setAttribute('color', new T.Float32BufferAttribute(dc, 3)); studio.add(dome);
  const box = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.material.color.setScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  box(30, 12, 0, 32, 6, 4);
  [[0.55, 3.2], [2.7, 2.2], [4.5, 2.6]].forEach(([a, k]) => box(6, 26, Math.sin(a) * 30, 2, Math.cos(a) * 30, k));
  const chromeEnv = pmrem.fromScene(studio, 0.02).texture;
  P.root.traverse(o => { const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { if (m.isMeshStandardMaterial && m.metalness === 1) { m.envMap = chromeEnv; m.needsUpdate = true; } }); });

  /* x-ray ghost: keeps the silhouette while the shell fades */
  const ghostMat = new T.ShaderMaterial({
    uniforms: { uA: { value: 0 }, uTint: { value: new T.Color(0xf6f2ee) }, uRim: { value: new T.Color(0x2c7ea6) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uA; uniform vec3 uTint; uniform vec3 uRim; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(mix(uTint, uRim, f), (0.05 + 0.75 * f) * uA); }',
    transparent: true, depthWrite: false, side: T.DoubleSide,
  });
  const ghosts = P.shell.filter(m => m.material === P.body).map(m => { const g = new T.Mesh(m.geometry, ghostMat); g.renderOrder = 3; g.visible = false; m.add(g); return g; });
  const decals = P.shell.filter(m => m.material !== P.body);

  /* dimension lines */
  const dimMat = new T.LineBasicMaterial({ color: 0x6f6660, transparent: true, opacity: 0, depthTest: false });
  const seg = pts => { const g = new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))); const l = new T.LineSegments(g, dimMat); l.renderOrder = 7; P.root.add(l); return l; };
  seg([[-5.5, 36.4, 14], [5.5, 36.4, 14], [-5.5, 35.6, 14], [-5.5, 37.2, 14], [5.5, 35.6, 14], [5.5, 37.2, 14]]);
  seg([[8.6, 0, 14], [8.6, 34, 14], [7.8, 0, 14], [9.4, 0, 14], [7.8, 34, 14], [9.4, 34, 14]]);

  /* contact shadow, rendered from below and blurred (after three.js' contact shadow example) */
  const SH = (() => {
    const w = 70, h = 70, res = Q.shadow, g = new T.Group(); g.position.set(0, 0.02, 1); scene.add(g);
    const rt = new T.WebGLRenderTarget(res, res), rtB = new T.WebGLRenderTarget(res, res);
    rt.texture.generateMipmaps = rtB.texture.generateMipmaps = false;
    const geo = new T.PlaneGeometry(w, h).rotateX(Math.PI / 2);
    const plane = new T.Mesh(geo, new T.MeshBasicMaterial({ map: rt.texture, opacity: 0.62, transparent: true, depthWrite: false }));
    plane.renderOrder = 1; plane.scale.y = -1; g.add(plane);
    const blurPlane = new T.Mesh(geo); blurPlane.visible = false; g.add(blurPlane);
    const cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0, 24); cam.rotation.x = Math.PI / 2; g.add(cam);
    const depth = new T.MeshDepthMaterial(); depth.userData.darkness = { value: 1.6 };
    depth.onBeforeCompile = s => { s.uniforms.darkness = depth.userData.darkness; s.fragmentShader = 'uniform float darkness;\n' + s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );'); };
    depth.depthTest = depth.depthWrite = false;
    const hb = new T.ShaderMaterial(HorizontalBlurShader), vb = new T.ShaderMaterial(VerticalBlurShader);
    hb.depthTest = vb.depthTest = false;
    const blur = amt => {
      blurPlane.visible = true;
      blurPlane.material = hb; hb.uniforms.tDiffuse.value = rt.texture; hb.uniforms.h.value = amt / 256;
      renderer.setRenderTarget(rtB); renderer.render(blurPlane, cam);
      blurPlane.material = vb; vb.uniforms.tDiffuse.value = rtB.texture; vb.uniforms.v.value = amt / 256;
      renderer.setRenderTarget(rt); renderer.render(blurPlane, cam);
      blurPlane.visible = false;
    };
    const hide = [];
    return {
      group: g, plane, hide,
      update() {
        const vis = hide.map(o => o.visible); hide.forEach(o => (o.visible = false)); plane.visible = false;
        const a = renderer.getClearAlpha(); renderer.setClearAlpha(0);
        scene.overrideMaterial = depth; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); scene.overrideMaterial = null;
        blur(2.2); blur(0.9);
        renderer.setRenderTarget(null); renderer.setClearAlpha(a);
        hide.forEach((o, i) => (o.visible = vis[i])); plane.visible = true;
      },
    };
  })();
  SH.hide.push(P.tube, P.stream);
  let shadowDirty = 2;

  /* ---------- state ---------- */
  const st = {
    mode: 'viewer', view: VIEWS.hero,
    xray: 0, xrayT: 0, carts: 0, cartsT: 0, flow: 0, flowT: 0, dims: 0, dimsT: 0, glass: 1, glassT: 1,
    story: null, // { getS, keys }
    yaw: 0, pitch: 0, zoom: 1, spin: 0,
  };
  const cam = { az: VIEWS.hero.az, po: VIEWS.hero.po, d: VIEWS.hero.d, t: new T.Vector3(...VIEWS.hero.t) };
  let host = null, Wd = 1, Ht = 1, offX = 0, offY = 0, needSize = true, forceRender = 2, offMoving = false, snap = true;

  // Size changes are applied inside the render loop, right before drawing, so the canvas is
  // never cleared without being redrawn in the same frame (no flashes while a phone's toolbar
  // shows or hides). The drawing buffer is only reallocated when the size really changes.
  const ro = new ResizeObserver(() => { needSize = true; });
  function applySize() {
    needSize = false;
    if (!host) return;
    const r = host.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    // a full-screen canvas on a phone draws at up to 1.75x, which keeps scrolling smooth
    const pr = Math.min(prCap, st.mode === 'story' && w < 700 ? 1.75 : 2);
    if (pr !== renderer.getPixelRatio()) { renderer.setPixelRatio(pr); Wd = 0; }
    if (w !== Wd || h !== Ht || renderer.domElement.width === 300) { Wd = w; Ht = h; renderer.setSize(Wd, Ht, false); }
    camera.aspect = Wd / Ht; applyOffset(); forceRender = 2;
  }
  function applyOffset() {
    if (offX || offY) camera.setViewOffset(Wd, Ht, -Wd * offX, Ht * offY, Wd, Ht); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  /* ---------- drag to turn, pinch/wheel to zoom in the viewer ---------- */
  // On touch screens a vertical swipe always scrolls the page and never turns the model:
  // the drag only starts once the finger has clearly moved sideways.
  // once someone turns the model themselves, the slow auto-turn stops until the next page
  let drag = null, velY = 0, velP = 0, moved = false, handled = false;
  const dragging = () => !!(drag && drag.live);
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const touch = e.pointerType !== 'mouse';
    drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, touch, live: !touch }; if (!touch) handled = true;
    moved = false; velY = 0; velP = 0;
    if (!touch) { canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); }
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.live) {
      const ax = Math.abs(e.clientX - drag.x0), ay = Math.abs(e.clientY - drag.y0);
      if (ax + ay < 10) return;
      if (ay >= ax * 0.8) { drag = null; return; }
      drag.live = true; handled = true; drag.x = e.clientX; drag.y = e.clientY; canvas.classList.add('drag');
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    st.yaw -= dx * 0.009; velY = -dx * 0.009;
    if (st.mode === 'viewer' && !drag.touch) { st.pitch = clamp(st.pitch - dy * 0.005, -0.5, 0.5); velP = -dy * 0.005; }
    if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; api.onInteract?.(); }
  });
  const end = e => { if (e && e.type === 'pointercancel') { velY = 0; velP = 0; } drag = null; canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('lostpointercapture', () => { if (drag && drag.live) end(); });
  canvas.addEventListener('dblclick', () => { st.yaw = 0; st.pitch = 0; st.zoom = 1; });
  canvas.addEventListener('wheel', e => { if (st.mode !== 'viewer' || !e.ctrlKey && !host?.dataset.zoom) return; e.preventDefault(); st.zoom = clamp(st.zoom * (1 + e.deltaY * 0.0012), 0.55, 1.35); }, { passive: false });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') st.yaw += 0.25; else if (e.key === 'ArrowRight') st.yaw -= 0.25; else if (e.key === 'ArrowUp') st.pitch = clamp(st.pitch - 0.1, -0.5, 0.5); else if (e.key === 'ArrowDown') st.pitch = clamp(st.pitch + 0.1, -0.5, 0.5); else return;
    handled = true;
    e.preventDefault(); api.onInteract?.();
  });

  /* ---------- pour ---------- */
  let pour = null, level = 0.18, lastLevel = -1;
  function startPour() { if (pour) return false; if (level > 0.9) level = 0.12; pour = { t: 0 }; return true; }

  /* ---------- pins ---------- */
  const anchors = {
    in: () => new T.Vector3(0, 3.4, -15.9), out: () => new T.Vector3(0, 24.0, 17.6),
    f1: () => P.carts[0].position.clone().add(new T.Vector3(0, 18.4, 0)), f2: () => P.carts[1].position.clone().add(new T.Vector3(0, 18.4, 0)), f3: () => P.carts[2].position.clone().add(new T.Vector3(0, 18.4, 0)),
    lever: () => new T.Vector3(0, 32.6, 21.6), w: () => new T.Vector3(0, 37.6, 14), h: () => new T.Vector3(9.6, 17, 14),
    tray: () => new T.Vector3(0, 2.9, 22.9), nozzle: () => new T.Vector3(0, 24, 18.9),
  };
  const tmp = new T.Vector3();

  /* ---------- colour ---------- */
  let colFrom = new T.Color(COLORS[0].hex), colTo = colFrom.clone(), colT = 1;
  function setColor(id, instant) { const c = COLORS.find(x => x.id === id) || COLORS[0]; colFrom.copy(P.body.color); colTo.setHex(c.hex); colT = instant || reduce ? 1 : 0; if (colT === 1) P.body.color.copy(colTo); forceRender = 2; }

  /* ---------- loop ---------- */
  const clock = new T.Clock();
  let running = false, raf = 0;
  const cartOut = [[15.5, 0.05, -12.4], [15.5, 0.05, 0.2], [15.5, 0.05, 12.8]];
  const lerpView = (A, B, k, out) => {
    out.az = A.az + (B.az - A.az) * k; out.po = A.po + (B.po - A.po) * k; out.d = A.d + (B.d - A.d) * k;
    out.t = out.t || new T.Vector3(); out.t.set(A.t[0] + (B.t[0] - A.t[0]) * k, A.t[1] + (B.t[1] - A.t[1]) * k, A.t[2] + (B.t[2] - A.t[2]) * k); return out;
  };
  const goal = { t: new T.Vector3() };

  /* On a phone the hero model has to fit the gap between the header and the first card, whatever the
     screen height. Measure the model's on-screen height over a full turn and pick the distance and
     vertical offset that fit it into that gap. Cached until the gap or the canvas size changes. */
  const skip = new Set([P.glass, P.stream, P.tube]);
  const corners = [];
  {
    const box = new T.Box3(); P.root.updateMatrixWorld(true);
    P.root.traverse(o => { if (!o.isMesh) return; for (let a = o; a; a = a.parent) if (skip.has(a)) return; box.expandByObject(o, false); });
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new T.Vector3(x, y, z).applyMatrix4(P.root.matrixWorld));
  }
  const fitCam = new T.PerspectiveCamera(28, 1, 1, 800);
  let fitKey = '', fitVal = null;
  function fitHero(v, band) {
    const key = [Wd, Ht, Math.round(band.top), Math.round(band.bottom), v.az, v.po, v.d].join();
    if (key === fitKey) return fitVal;
    fitKey = key; fitVal = null;
    const gap = band.bottom - band.top; if (gap < 60) return null;
    const narrow = Wd / Ht < 0.8 ? clamp(0.8 / (Wd / Ht), 1, 2.1) : 1, d0 = 100, t = new T.Vector3(...v.t);
    fitCam.copy(camera); fitCam.clearViewOffset(); fitCam.aspect = Wd / Ht; fitCam.updateProjectionMatrix();
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < 12; i++) {
      const az = v.az + (i / 12) * Math.PI * 2, sp = Math.sin(v.po), d = d0 * narrow;
      fitCam.position.set(t.x + d * sp * Math.sin(az), t.y + d * Math.cos(v.po), t.z + d * sp * Math.cos(az)); fitCam.lookAt(t); fitCam.updateMatrixWorld();
      for (const c of corners) { const y = (1 - tmp.copy(c).project(fitCam).y) / 2 * Ht; lo = Math.min(lo, y); hi = Math.max(hi, y); }
    }
    const k = (hi - lo) / (gap * 0.98), dFit = d0 * k;                  // screen size scales with 1/distance
    const mid = Ht / 2 + ((lo + hi) / 2 - Ht / 2) / k;                   // model centre on screen at the new distance
    fitVal = { d: dFit, oy: (mid - (band.top + band.bottom) / 2) / Ht };
    return fitVal;
  }

  // viewers (not the home story): back the camera off if the purifier would spill past the frame,
  // e.g. a side view in a tall, narrow phone viewer. Never moves closer than the view's own distance.
  let fwKey = '', fwVal = 0;
  function fitView(v) {
    const key = [Wd, Ht, v.az, v.po, v.t.join()].join();
    if (key === fwKey) return fwVal;
    fwKey = key;
    const d0 = 100, t = new T.Vector3(...v.t), sp = Math.sin(v.po);
    fitCam.copy(camera); fitCam.clearViewOffset(); fitCam.aspect = Wd / Ht; fitCam.updateProjectionMatrix();
    fitCam.position.set(t.x + d0 * sp * Math.sin(v.az), t.y + d0 * Math.cos(v.po), t.z + d0 * sp * Math.cos(v.az)); fitCam.lookAt(t); fitCam.updateMatrixWorld();
    let mx = 0, my = 0;
    for (const c of corners) { tmp.copy(c).project(fitCam); mx = Math.max(mx, Math.abs(tmp.x)); my = Math.max(my, Math.abs(tmp.y)); }
    fwVal = d0 * Math.max(mx / 0.8, my / 0.86);
    return fwVal;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05), damp = 1 - Math.exp(-dt * (reduce ? 14 : 4.2));
    if (needSize) applySize();

    // where the camera wants to be
    if (st.mode === 'story' && st.story) {
      const { getS, keys } = st.story, s = clamp(getS(), 0, keys.length - 1), i = Math.min(keys.length - 2, Math.floor(s)), k = ease(clamp(s - i));
      const A = keys[i], B = keys[i + 1];
      lerpView(A.v, B.v, k, goal); goal.d *= Wd > 900 ? 1.34 : Wd / Ht > 0.8 ? 1.2 : 1.45;
      const mix = n => (A[n] ?? 0) + ((B[n] ?? 0) - (A[n] ?? 0)) * k;
      const fw = mix('fit'), band = fw > 0.001 && Wd < 700 && st.story.band ? st.story.band() : null, f = band && fitHero(keys[0].v, band);
      st.fitW = f ? fw : 0; if (f) { goal.d += (f.d - goal.d) * fw; st.fitOY = f.oy; }
      const xu = mix('e') > 0.5 ? 1 : (st.xrayUser ?? 1);
      st.xrayT = mix('x') * xu; st.cartsT = mix('e'); st.flowT = mix('f') * xu; st.dimsT = mix('dim'); st.spin = mix('spin'); st.glassT = mix('g');
      st.offX = mix('offX'); st.offY = mix('offY');
    } else {
      const v = st.view, nw = Wd / Ht < 0.8 ? clamp(0.8 / (Wd / Ht), 1, 2.1) : 1; goal.az = v.az; goal.po = v.po; goal.d = Math.max(v.d, corners.length ? fitView(v) / nw : 0) * st.zoom; goal.t.set(...v.t); st.spin = st.spinView || 0;
    }
    // first frame after a mount or a jump: start in the final pose, so nothing fades in or out on load
    if (snap) {
      snap = false;
      for (const n of ['xray', 'carts', 'flow', 'dims', 'glass']) st[n] = st[n + 'T'];
      cam.az = goal.az + st.yaw; cam.po = clamp(goal.po + st.pitch, 0.55, 1.62); cam.d = goal.d; cam.t.copy(goal.t);
      if (st.mode === 'story') { offX = Wd > 900 ? (st.offX ?? 0) : 0; offY = Wd > 900 ? -0.05 : (st.offY ?? 0.1); if (st.fitW) offY += (st.fitOY - offY) * st.fitW; applyOffset(); }
    }
    if (!dragging()) { st.yaw += velY; velY *= Math.pow(0.03, dt); st.pitch += velP; velP *= Math.pow(0.03, dt); st.pitch = clamp(st.pitch, -0.5, 0.5); }
    if (!reduce && !dragging() && !handled) st.yaw += (st.spin || 0) * Q.spin * dt;
    if (st.mode === 'story' && (st.spin || 0) < 0.02 && !dragging()) { const wrap = Math.round(st.yaw / (Math.PI * 2)) * Math.PI * 2; st.yaw += (wrap - st.yaw) * damp * 0.9; st.pitch *= 1 - damp; }

    cam.az += (goal.az + st.yaw - cam.az) * damp; cam.po += (clamp(goal.po + st.pitch, 0.55, 1.62) - cam.po) * damp; cam.d += (goal.d - cam.d) * damp; cam.t.lerp(goal.t, damp);
    const narrow = Wd / Ht < 0.8 ? clamp(0.8 / (Wd / Ht), 1, 2.1) : 1;
    const d = cam.d * narrow, sp = Math.sin(cam.po);
    camera.position.set(cam.t.x + d * sp * Math.sin(cam.az), cam.t.y + d * Math.cos(cam.po), cam.t.z + d * sp * Math.cos(cam.az));
    camera.lookAt(cam.t);
    if (st.mode === 'story') {
      const ox = Wd > 900 ? (st.offX ?? 0) : 0;
      let oy = Wd > 900 ? -0.05 : (st.offY ?? 0.1); if (st.fitW) oy += (st.fitOY - oy) * st.fitW;
      offMoving = Math.abs(ox - offX) > 0.001 || Math.abs(oy - offY) > 0.001;
      if (offMoving) { offX += (ox - offX) * damp; offY += (oy - offY) * damp; applyOffset(); }
    }

    // states
    for (const n of ['xray', 'carts', 'flow', 'dims', 'glass']) st[n] += (st[n + 'T'] - st[n]) * damp;
    const xr = st.xray, op = 1 - 0.96 * xr;
    P.body.opacity = op; P.body.depthWrite = op > 0.7; P.body.visible = op > 0.02;
    const tr = op < 0.995; if (tr !== P.body.transparent) { P.body.transparent = tr; P.body.needsUpdate = true; }
    decals.forEach(m => (m.material.opacity = op)); P.inner.opacity = Math.min(1, op + 0.35);
    ghostMat.uniforms.uA.value = xr; ghostMat.uniforms.uTint.value.copy(P.body.color); ghosts.forEach(g => (g.visible = xr > 0.01));
    const e = ease(clamp(st.carts));
    P.carts.forEach((c, k) => { c.position.lerpVectors(c.userData.home, tmp.set(...cartOut[k]), e); c.position.y += Math.sin(e * Math.PI) * 6; c.rotation.y = -e * 0.45; });
    const reveal = clamp(st.flow);
    P.tube.material.opacity = clamp(reveal * 1.4) * clamp(xr * 1.5) * (1 - clamp(st.carts * 2));
    P.tube.geometry.setDrawRange(0, Math.floor((P.tube.geometry.index.count * clamp(reveal * 1.15)) / 3) * 3);
    if (!reduce) P.flowTex.offset.x -= dt * 0.9;
    dimMat.opacity = clamp(st.dims);
    P.glass.visible = st.glass > 0.05;
    if (Math.abs(e - (st._e ?? -1)) > 0.002) { st._e = e; shadowDirty = 1; }

    if (colT < 1) { colT = Math.min(1, colT + dt * 2.5); P.body.color.copy(colFrom).lerp(colTo, ease(colT)); }

    if (pour) {
      pour.t += dt; const t = pour.t, dur = 2.8;
      P.lever.rotation.z = -1.0 * clamp(t / 0.28) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.3) : 1);
      const flowing = t > 0.22 && t < dur;
      if (flowing) level = Math.min(1, level + dt * 0.24);
      const top = 24.0, surf = 2.92 + 0.95 + level * 7.2 * 0.98;
      P.stream.visible = flowing || (t >= dur && t < dur + 0.22);
      const len = (top - surf) * (t < 0.5 ? clamp((t - 0.22) / 0.28) : 1);
      P.stream.scale.y = Math.max(0.01, len); P.stream.position.set(0, top - len / 2, 17.6);
      if (t > dur + 0.35) { pour = null; P.stream.visible = false; P.lever.rotation.z = 0; api.onPourEnd?.(); }
    }
    if (Math.abs(level - lastLevel) > 0.002) { P.setLevel(level); lastLevel = level; }

    // render only when something on screen changed; an idle model costs nothing
    const moving = Math.abs(goal.az + st.yaw - cam.az) + Math.abs(cam.d - goal.d) * 0.02 + cam.t.distanceTo(goal.t) * 0.05 > 0.0004
      || Math.abs(velY) + Math.abs(velP) > 0.0001 || dragging() || !!pour || colT < 1 || needSize
      || ['xray', 'carts', 'flow', 'dims', 'glass'].some(n => Math.abs(st[n] - st[n + 'T']) > 0.001)
      || (!handled && !reduce && (st.spin || 0) * Q.spin > 0) || P.tube.material.opacity > 0.01 || shadowDirty > 0 || offMoving || forceRender > 0;
    if (!moving && idleFrames > 2) return;
    idleFrames = moving ? 0 : idleFrames + 1;
    if (shadowDirty > 0) { SH.update(); shadowDirty--; }
    renderer.render(scene, camera);
    if (forceRender > 0) forceRender--;
    if (api.onFirstFrame) { const f = api.onFirstFrame; api.onFirstFrame = null; f(); }
    govern(dt);

    if (api.onPins) {
      P.root.updateMatrixWorld();
      const out = {};
      for (const k in anchors) {
        tmp.copy(anchors[k]()).applyMatrix4(P.root.matrixWorld).project(camera);
        out[k] = { x: (tmp.x + 1) / 2 * Wd, y: (1 - tmp.y) / 2 * Ht, z: tmp.z };
      }
      api.onPins(out, { xray: st.xray, carts: st.carts, flow: st.flow, dims: st.dims });
    }
  }

  // Frame-time governor: if frames run slow, draw fewer pixels; if there is headroom, go back up.
  let idleFrames = 0, gN = 0, gT = 0, gGood = 0;
  function govern(dt) {
    gN++; gT += dt;
    if (gN < 45) return;
    const ms = (gT / gN) * 1000; gN = 0; gT = 0;
    const max = Math.min(devicePixelRatio || 1, Q.prMax);
    if (ms > 30 && prCap > Q.prMin) { prCap = Math.max(Q.prMin, +(prCap - 0.25).toFixed(2)); needSize = true; gGood = 0; }
    else if (ms < 19 && prCap < max) { if (++gGood >= 3) { prCap = Math.min(max, +(prCap + 0.25).toFixed(2)); needSize = true; gGood = 0; } }
    else gGood = 0;
  }

  // Draw only while the model can be seen: tab hidden, host scrolled away or story faded out all pause it.
  let paused = false, onScreen = true;
  const io = new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; sync(); }, { rootMargin: '100px' });
  function sync() { if (host && !paused && onScreen && !document.hidden) start(); else stop(); }
  function start() { if (!running) { running = true; clock.getDelta(); idleFrames = 0; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', sync);

  const api = {
    canvas, P, renderer, scene, key, fill,
    mount(el, { mode = 'viewer', view = 'hero', story = null, offX: ox = 0, offY: oy = 0 } = {}) {
      if (host) { ro.unobserve(host); io.unobserve(host); }
      host = el; el.prepend(canvas); st.mode = mode; st.story = story; onScreen = true; idleFrames = 0; snap = true; handled = false;
      offX = ox; offY = oy; st.yaw = 0; st.pitch = 0; st.zoom = 1;
      if (mode === 'viewer') api.view(view, true);
      ro.observe(el); io.observe(el); needSize = true; sync();
    },
    unmount() { if (host) { ro.unobserve(host); io.unobserve(host); } host = null; canvas.remove(); stop(); },
    pause(on) { paused = !!on; sync(); },
    debug: () => ({ handled, yaw: +st.yaw.toFixed(3), spin: st.spin, Wd, Ht, prCap, pr: renderer.getPixelRatio(), cam: { d: +cam.d.toFixed(2), az: +cam.az.toFixed(3), po: +cam.po.toFixed(3) }, goal: { d: +goal.d.toFixed(2) }, offX, offY, running, paused, onScreen, idleFrames, mode: st.mode }),
    tier,
    onFirstFrame: null,
    view(name, instant) {
      const v = VIEWS[name] || VIEWS.hero; st.view = v; st.yaw = 0; st.pitch = 0;
      if (instant) { cam.az = v.az; cam.po = v.po; cam.d = v.d; cam.t.set(...v.t); }
      forceRender = 2;
    },
    set(o) { for (const k in o) if (k + 'T' in st) st[k + 'T'] = o[k]; else st[k] = o[k]; forceRender = 2; },
    pour: startPour, isPouring: () => !!pour,
    setColor,
    snapshot: () => renderer.domElement.toDataURL('image/png'),
  };
  setColor('white', true);
  return api;
}
