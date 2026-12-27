// Pureal PPA-300 countertop purifier, modelled in centimetres from the product photos.
// Floor at y = 0, width on x, front of the unit faces +z.
// Real size: 15.94 (L) x 4.33 (W) x 13.39 (H) in = 40.5 x 11 x 34 cm.

export const DIM = {
  W: 11, Y0: 2.2, YT: 34, ZB: -16, ZH: 9.6, ZN: 12, ZF: 14,
  nozzle: { x: 0, y: 24.0, z: 17.6 }, tray: { y: 2.9, z: 17.6 },
};

export const COLORS = [
  { id: 'white', name: 'Pure White', hex: 0xf1eee8, css: '#f1eee8' },
  { id: 'ivory', name: 'Cream Ivory', hex: 0xeee2c9, css: '#eee2c9' },
  { id: 'pink', name: 'Light Pink', hex: 0xf1d3cb, css: '#f1d3cb' },
  { id: 'mint', name: 'Icy Mint', hex: 0xbcdccd, css: '#bcdccd' },
];

export const CARTS = [
  { n: '01', name: 'Composite Carbon Block PLUS', site: 'Composite Carbon Filter', job: 'Capture', color: '#3fae8c', z: -7.6 },
  { n: '02', name: 'Electro Positive Membrane PLUS', site: 'Nano Membrane Filter', job: 'Purify', color: '#24408f', z: 0 },
  { n: '03', name: 'Silver Carbon Block PLUS', site: 'Silver Carbon Filter', job: 'Polish', color: '#f0b21b', z: 7.6 },
];

export function buildPurifier(T, opt = {}) {
  const D = DIM, V2 = (x, y) => new T.Vector2(x, y);
  const root = new T.Group();
  const shell = []; // meshes that fade for the x-ray view

  /* ---------- materials ---------- */
  const body = new T.MeshPhysicalMaterial({ color: COLORS[0].hex, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const chrome = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.07 });
  const rodMat = new T.MeshStandardMaterial({ color: 0xc4c4c4, metalness: 1, roughness: 0.12 });
  const backMat = new T.MeshStandardMaterial({ color: 0x45423f, metalness: 1, roughness: 0.32 });
  const grey = new T.MeshStandardMaterial({ color: 0xd7d3ce, roughness: 0.6 });
  const black = new T.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.38, metalness: 0, envMapIntensity: 0.25 });
  const inner = new T.MeshStandardMaterial({ color: 0xe9e5df, roughness: 0.75, transparent: true });

  /* ---------- helpers ---------- */
  const rr = (s, x0, y0, x1, y1, r) => { // rounded rect path
    s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r);
    s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s;
  };
  // capsule seen from the front: flat sides, round arch on top, rounded bottom corners
  const arch = (s, hw, yb, cy, rb) => {
    s.moveTo(-hw + rb, yb); s.lineTo(hw - rb, yb); s.quadraticCurveTo(hw, yb, hw, yb + rb); s.lineTo(hw, cy);
    s.absarc(0, cy, hw, 0, Math.PI, false); s.lineTo(-hw, yb + rb); s.quadraticCurveTo(-hw, yb, -hw + rb, yb); return s;
  };
  const archPath = (hw, yb, cy, rb) => arch(new T.Path(), hw, yb, cy, rb);
  const extrude = (shape, depth, bevel, segs, thick = bevel, curve = 72) =>
    new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: thick, bevelSize: bevel, bevelSegments: segs, curveSegments: curve });
  const add = (geo, mat, parent = root) => { const m = new T.Mesh(geo, mat); parent.add(m); return m; };

  /* ---------- body: two soft lobes, swept as rounded cross-sections along the depth ---------- */
  {
    const hw = 5.47, rT = 4.2, rB = 1.8, z0 = D.ZB, z1 = D.ZH + 0.8, rEnd = 3.0;
    const lobes = [[-10.4, 33.3], [-3.7, 32.05], [2.9, 33.3], [6.5, 31.85], [D.ZH, 34.0], [D.ZH + 2, 34.0]];
    const top = z => { // smooth interpolation through the lobe peaks and valleys
      if (z <= lobes[0][0]) return lobes[0][1];
      for (let i = 0; i < lobes.length - 1; i++) { const [a, ya] = lobes[i], [b, yb] = lobes[i + 1]; if (z <= b) { const t = (z - a) / (b - a); return ya + (yb - ya) * (t * t * (3 - 2 * t)); } }
      return lobes[lobes.length - 1][1];
    };
    const bot = z => 2.2 - 0.45 * Math.exp(-(((z + 2.5) / 7) ** 2));
    const nArc = 10, nSide = 8, nFlat = 4, ring = [];
    const section = (z, a) => { // rounded rectangle, shrunk by a near the rear end
      const k = Math.min(1, Math.max(0, (z - 6.9) / (D.ZH - 6.9))), m = k * k * (3 - 2 * k);
      const w = hw - a, T0 = top(z) - a, B0 = bot(z) + a, rt = Math.max(0.05, Math.min(rT + (hw - 0.012 - rT) * m - a * 0.5, w - 0.012)), rb = Math.max(0.05, rB - a * 0.4);
      const pts = [];
      const arc = (cx, cy, r, a0, a1) => { for (let i = 0; i < nArc; i++) { const t = a0 + (a1 - a0) * (i / nArc); pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
      const line = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } };
      line(-(w - rb), B0, w - rb, B0, nFlat); arc(w - rb, B0 + rb, rb, -Math.PI / 2, 0);
      line(w, B0 + rb, w, T0 - rt, nSide); arc(w - rt, T0 - rt, rt, 0, Math.PI / 2);
      line(w - rt, T0, -(w - rt), T0, nFlat); arc(-(w - rt), T0 - rt, rt, Math.PI / 2, Math.PI);
      line(-w, T0 - rt, -w, B0 + rb, nSide); arc(-(w - rb), B0 + rb, rb, Math.PI, Math.PI * 1.5);
      return pts.map(([x, y]) => [x, y, z]);
    };
    const zs = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; zs.push(z0 + rEnd * (1 - Math.cos(t * Math.PI / 2))); }
    for (let z = z0 + rEnd + 0.5; z < z1; z += 0.5) zs.push(z);
    zs.push(z1);
    const pos = [], idx = [];
    zs.forEach(z => { const d = z - z0, a = d < rEnd ? rEnd - Math.sqrt(rEnd * rEnd - (rEnd - d) ** 2) : 0; ring.push(section(z, a)); });
    const n = ring[0].length;
    ring.forEach(r => r.forEach(p => pos.push(...p)));
    for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < n; i++) {
      const a = j * n + i, b = j * n + (i + 1) % n, c = (j + 1) * n + i, d = (j + 1) * n + (i + 1) % n;
      idx.push(a, b, d, a, d, c);
    }
    // close both ends with a fan
    const cap = (j, flip) => { const c = ring[j].reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]); const ci = pos.length / 3; pos.push(...c);
      for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; flip ? idx.push(ci, b, a) : idx.push(ci, a, b); } };
    cap(0, true); cap(ring.length - 1, false);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    shell.push(add(g, body));
    root.userData.top = top;
  }

  /* ---------- front housing: arched frame with a recessed, chrome-lined niche ---------- */
  const NI = { hw: 4.7, yb: 3.0, cy: 28.2 }; // niche opening
  {
    const b = 0.3, s = arch(new T.Shape(), 5.45 - b, D.Y0 + b, 34 - 5.45, 1.8 - b);
    s.holes.push(archPath(NI.hw + b, NI.yb - b, NI.cy, 0.6 + b));
    const g = extrude(s, D.ZF - D.ZH + 0.5 - 2 * b, b, 6);
    g.translate(0, 0, D.ZH - 0.5 + b);
    shell.push(add(g, body));
    // chrome liner: forms the bezel ring and the niche walls
    const l = arch(new T.Shape(), NI.hw + 0.36, NI.yb - 0.36, NI.cy, 0.9);
    l.holes.push(archPath(NI.hw, NI.yb, NI.cy, 0.6));
    const lg = extrude(l, D.ZF - D.ZN + 0.05, 0.04, 2);
    lg.translate(0, 0, D.ZN - 0.02);
    add(lg, chrome);
    // back wall of the niche
    const bp = arch(new T.Shape(), NI.hw + 0.05, NI.yb, NI.cy, 0.6);
    const bm = add(new T.ShapeGeometry(bp, 48), backMat); bm.position.z = D.ZN;
    // perforations along the arch above the head
    const dot = new T.CircleGeometry(0.11, 14), dm = new T.MeshBasicMaterial({ color: 0x2a2826 });
    for (let i = 0; i < 17; i++) {
      const a = (14 + i * (152 / 16)) * Math.PI / 180, m = new T.Mesh(dot, dm);
      m.position.set(Math.cos(a) * 4.12, NI.cy + Math.sin(a) * 4.12, D.ZN + 0.03); root.add(m);
    }
    // ledge under the head, across the niche
    const ls = rr(new T.Shape(), -NI.hw, D.ZN, NI.hw, D.ZN + 1.1, 0.3), lgeo = extrude(ls, 0.35, 0.06, 2);
    lgeo.rotateX(Math.PI / 2); lgeo.translate(0, 26.25, 0); add(lgeo, chrome);
  }

  /* ---------- fluted chrome rods ---------- */
  {
    const n = 18, rodGeo = new T.CylinderGeometry(0.21, 0.21, 23.2, 18, 1, true);
    const rods = new T.InstancedMesh(rodGeo, rodMat, n), m4 = new T.Matrix4();
    for (let i = 0; i < n; i++) {
      const x = -4.25 + i * (8.5 / (n - 1)), z = D.ZN + 0.32 + 0.55 * (x / NI.hw) ** 2;
      m4.makeTranslation(x, 3.0 + 11.6, z); rods.setMatrixAt(i, m4);
    }
    root.add(rods);
  }

  /* ---------- badge ---------- */
  {
    const pill = (w, h) => rr(new T.Shape(), -w / 2, -h / 2, w / 2, h / 2, h / 2);
    const rim = add(extrude(pill(4.55, 1.38), 0.12, 0.04, 2), chrome); rim.position.set(0, 7.3, D.ZN + 0.82);
    const face = add(extrude(pill(4.3, 1.14), 0.1, 0.03, 2), black); face.position.set(0, 7.3, D.ZN + 0.92);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 136;
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const lbl = add(new T.PlaneGeometry(4.3, 1.14), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    lbl.position.set(0, 7.3, D.ZN + 1.09);
    const drawText = img => {
      const c = cv.getContext('2d'); c.clearRect(0, 0, 512, 136);
      if (img) { // logo artwork recoloured white
        const h = 64, w = img.width * h / img.height; c.drawImage(img, 256 - w / 2, 68 - h / 2, w, h);
        c.globalCompositeOperation = 'source-in'; c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 512, 136); c.globalCompositeOperation = 'source-over';
      } else { c.fillStyle = '#f4f4f4'; c.font = '600 70px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('pureal', 256, 70); }
      tex.needsUpdate = true;
    };
    drawText(null);
    if (opt.logo) { const im = new Image(); im.onload = () => drawText(im); im.src = opt.logo; }
  }

  /* ---------- head: domed nose that reaches out over the glass ---------- */
  const HEAD = { y0: 26.2, front: 21.0 };
  {
    const b = 1.0, t = 2.2, s = arch(new T.Shape(), 3.2 - b, HEAD.y0 + b, 29.3, 0.01);
    const z0 = D.ZN - 0.5 + t, z1 = HEAD.front - t, g = extrude(s, z1 - z0, b, 14, t, 64);
    g.translate(0, 0, z0);
    shell.push(add(g, body));
    // chrome flange under the head, with a thin lip
    const fs = rr(new T.Shape(), -3.22, D.ZN + 0.4, 3.22, HEAD.front - 0.3, 1.3), fg = extrude(fs, 0.2, 0.06, 3);
    fg.rotateX(Math.PI / 2); fg.translate(0, HEAD.y0 + 0.04, 0); add(fg, chrome);
    const ks = rr(new T.Shape(), -2.7, D.ZN + 1.2, 2.7, HEAD.front - 1.2, 1.0), kg = extrude(ks, 0.16, 0.04, 2);
    kg.rotateX(Math.PI / 2); kg.translate(0, HEAD.y0 - 0.24, 0); add(kg, chrome);
    // drop mark on the nose
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    c.strokeStyle = '#9a958f'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 8); c.bezierCurveTo(46, 26, 50, 34, 50, 40);
    c.arc(32, 40, 18, 0, Math.PI, false); c.bezierCurveTo(14, 34, 18, 26, 32, 8); c.stroke();
    const dt = new T.CanvasTexture(cv); dt.colorSpace = T.SRGBColorSpace;
    const drop = add(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false }));
    drop.position.set(1.65, 29.4, HEAD.front + 0.012);
  }

  /* ---------- nozzle ---------- */
  {
    const N = D.nozzle, g = new T.Group(); g.position.set(N.x, 0, N.z); root.add(g);
    const lathe = (pts, mat) => add(new T.LatheGeometry(pts.map(p => V2(...p)), 48), mat, g);
    lathe([[0, 25.85], [1.08, 25.85], [1.1, 25.4], [1.04, 25.12], [0, 25.12]], chrome);
    lathe([[0.99, 25.12], [0.99, 24.84]], grey).material = new T.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.45, side: T.DoubleSide });
    lathe([[0, 24.84], [0.93, 24.84], [0.93, 24.2], [0.86, 24.04], [0.5, 24.0], [0.5, 24.3], [0, 24.3]], chrome);
    const hole = add(new T.CircleGeometry(0.48, 32), new T.MeshBasicMaterial({ color: 0x1b1a19 }), g);
    hole.rotation.x = Math.PI / 2; hole.position.y = 24.01;
  }

  /* ---------- lever: a chrome stem between two balls, turned to pour ---------- */
  const lever = new T.Group();
  {
    lever.position.set(0, 29.0, HEAD.front); root.add(lever);
    const bush = add(new T.CylinderGeometry(0.72, 0.78, 0.5, 40), chrome, lever); bush.rotation.x = Math.PI / 2; bush.position.z = 0.22;
    add(new T.SphereGeometry(0.62, 40, 28), chrome, lever).position.set(0, 0, 0.95);
    const top = new T.Vector3(0, 2.75, 1.05), stem = add(new T.CylinderGeometry(0.2, 0.2, 2.76, 20), chrome, lever);
    stem.position.set(0, top.y / 2, 1.0); stem.rotation.x = Math.atan2(0.1, top.y);
    add(new T.SphereGeometry(0.72, 40, 28), chrome, lever).position.copy(top);
  }

  /* ---------- magnetic drip tray ---------- */
  const tray = new T.Group();
  {
    tray.position.set(0, 0, D.tray.z); root.add(tray);
    const lathe = (pts, mat) => add(new T.LatheGeometry(pts.map(p => V2(...p)), 72), mat, tray);
    lathe([[0, 0.02], [3.05, 0.02], [3.25, 0.12], [3.3, 0.36]], grey);
    shell.push(lathe([[3.3, 0.36], [3.5, 0.42], [4.25, 0.72], [4.85, 1.22], [5.18, 1.82], [5.3, 2.35], [5.32, 2.55]], body));
    lathe([[5.3, 2.5], [5.36, 2.72], [5.3, 2.92], [5.12, 2.98], [4.92, 2.96]], chrome);
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#26231f';
    for (let i = 0; i < 13; i++) { const y = 52 + i * 33; if (Math.abs(y - 256) < 52) { c.fillRect(40, y - 7, 142, 14); c.fillRect(330, y - 7, 142, 14); } else c.fillRect(40, y - 7, 432, 14); }
    c.fillStyle = '#6d6862'; c.beginPath(); c.roundRect(196, 206, 120, 100, 26); c.fill();
    const gt = new T.CanvasTexture(cv); gt.colorSpace = T.SRGBColorSpace; gt.anisotropy = 8;
    const grate = add(new T.CircleGeometry(4.94, 72), new T.MeshStandardMaterial({ map: gt, metalness: 1, roughness: 0.12 }), tray);
    grate.rotation.x = -Math.PI / 2; grate.position.y = 2.9;
  }

  /* ---------- chrome feet, splayed ---------- */
  {
    const prof = [[0, -2.18], [0.12, -2.16], [0.22, -2.04], [0.62, -0.95], [0.9, -0.22], [0.96, 0.0], [0.96, 0.7], [0, 0.7]].map(p => V2(...p));
    const fg = new T.LatheGeometry(prof, 40);
    for (const [x, z] of [[4.05, 9.0], [-4.05, 9.0], [4.05, -12.4], [-4.05, -12.4]]) {
      const f = add(fg, chrome); f.position.set(x, 2.05, z); f.rotation.z = Math.sign(x) * 0.38; f.rotation.x = z > 0 ? 0.08 : -0.12;
    }
  }

  /* ---------- side panels: door seam, vents, finger notch ---------- */
  {
    const zA = D.ZB, zB = 13.4, yA = D.Y0, yB = D.YT, PX = 120; // texture px per cm
    const make = notch => {
      const cv = document.createElement('canvas'); cv.width = Math.round((zB - zA) * PX / 2); cv.height = Math.round((yB - yA) * PX / 2);
      const c = cv.getContext('2d'), s = PX / 2, X = z => (z - zA) * s, Y = y => (yB - y) * s;
      c.strokeStyle = 'rgba(70,60,52,0.42)'; c.lineWidth = 2.2;
      c.beginPath(); c.roundRect(X(-13.4), Y(28.3), X(12.2) - X(-13.4), Y(5.2) - Y(28.3), 1.0 * s); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(X(-13.4) + 2, Y(28.3) + 2, X(12.2) - X(-13.4), Y(5.2) - Y(28.3), 1.0 * s); c.stroke();
      c.fillStyle = 'rgba(80,70,62,0.34)';
      for (const yy of [25.6, 8.6]) for (let k = 0; k < 3; k++) { c.beginPath(); c.roundRect(X(-12.5), Y(yy + k * 0.62), 1.75 * s, 0.24 * s, 0.12 * s); c.fill(); }
      if (notch) {
        const g = c.createLinearGradient(X(11.5), 0, X(12.1), 0); g.addColorStop(0, 'rgba(90,80,70,0.05)'); g.addColorStop(1, 'rgba(90,80,70,0.3)');
        c.fillStyle = g; c.beginPath(); c.roundRect(X(11.5), Y(18.4), 0.6 * s, 2.8 * s, 0.3 * s); c.fill();
      }
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    const geo = new T.PlaneGeometry(zB - zA, yB - yA);
    for (const side of [1, -1]) {
      const m = new T.MeshBasicMaterial({ map: make(side > 0), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const p = add(geo, m); p.position.set(side * 5.473, (yA + yB) / 2, (zA + zB) / 2); p.rotation.y = side * Math.PI / 2;
      if (side > 0) p.scale.x = -1;
      shell.push(p);
    }
  }

  /* ---------- inside: cavity and the three cartridges ---------- */
  const inside = new T.Group(); root.add(inside);
  const cav = add(new T.BoxGeometry(8.6, 22.4, 23.5), inner, inside); cav.position.set(0, 18.6, -0.4); cav.material.side = T.BackSide;
  const carts = CARTS.map(c => {
    const g = new T.Group(); g.position.set(0, 9.0, c.z); g.userData.home = g.position.clone(); inside.add(g);
    const prof = [[0, 0], [2.2, 0], [2.85, 0.22], [3.12, 0.75], [3.2, 1.4], [3.2, 14.15], [3.14, 14.35], [3.2, 14.55], [3.17, 15.25], [2.92, 16.25], [2.35, 16.95], [1.5, 17.32], [0, 17.36]];
    add(new T.LatheGeometry(prof.map(p => V2(...p)), 56), new T.MeshStandardMaterial({ color: 0xfbfbfa, roughness: 0.42 }), g);
    const cap = add(new T.CylinderGeometry(1.25, 1.35, 0.55, 32), new T.MeshStandardMaterial({ color: 0xd9d6d2, roughness: 0.5 }), g); cap.position.y = 17.55;
    const lab = add(new T.CylinderGeometry(3.218, 3.218, 12.4, 48, 1, true, Math.PI / 2 - 1.3, 2.6), new T.MeshStandardMaterial({ map: cartLabel(T, c), transparent: true, roughness: 0.5 }), g);
    lab.position.y = 7.85;
    g.userData.cart = c; return g;
  });

  /* ---------- the water path, revealed in x-ray ---------- */
  const pathPts = [[0, 3.4, -15.9], [0, 5.2, -14.6], [0, 21, -13.9], [0, 27.4, -11.4], [0, 27.2, -8.0], [0, 18, -7.6], [0, 10.4, -7.6],
    [0, 9.6, -5.2], [0, 10.4, -1.6], [0, 18, 0], [0, 27.2, 0.2], [0, 28.2, 3.8], [0, 27.2, 7.4], [0, 18, 7.6], [0, 10.6, 7.8],
    [0, 10.2, 10.0], [0, 15, 11.2], [0, 24, 11.6], [0, 28.6, 13.6], [0, 28.2, 16.6], [0, 26.2, 17.6], [0, 24.4, 17.6]].map(p => new T.Vector3(...p));
  const curve = new T.CatmullRomCurve3(pathPts, false, 'catmullrom', 0.35);
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 8; const fx = fc.getContext('2d');
  const gr = fx.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2f86b8'); gr.addColorStop(0.5, '#a8e3ff'); gr.addColorStop(1, '#2f86b8');
  fx.fillStyle = gr; fx.fillRect(0, 0, 256, 8);
  const flowTex = new T.CanvasTexture(fc); flowTex.wrapS = T.RepeatWrapping; flowTex.repeat.set(14, 1); flowTex.colorSpace = T.SRGBColorSpace;
  const tube = add(new T.TubeGeometry(curve, 420, 0.36, 14, false), new T.MeshBasicMaterial({ map: flowTex, transparent: true, opacity: 0, depthTest: false }));
  tube.renderOrder = 6;

  /* ---------- glass, water and the pour stream ---------- */
  const glass = new T.Group(); glass.position.set(0, D.tray.y + 0.02, D.tray.z); root.add(glass);
  const gProf = [[0, 0], [2.5, 0], [2.6, 0.12], [2.98, 8.6], [2.86, 8.66], [2.5, 0.95], [0, 0.95]];
  add(new T.LatheGeometry(gProf.map(p => V2(...p)), 64), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, side: T.DoubleSide }), glass);
  const waterMat = new T.MeshPhysicalMaterial({ color: 0x8fcbe6, roughness: 0.02, transparent: true, opacity: 0.55, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, emissive: 0x1d6f96, emissiveIntensity: 0.12 });
  const water = add(new T.CylinderGeometry(1, 1, 1, 56), waterMat, glass);
  const setLevel = lv => { // lv 0..1 of the glass
    const h = Math.max(0.01, lv * 7.2), rb = 2.5, rt = 2.5 + (2.86 - 2.5) * (h / 7.71);
    water.geometry.dispose(); water.geometry = new T.CylinderGeometry(rt - 0.01, rb - 0.01, h, 56); water.position.y = 0.95 + h / 2; water.visible = lv > 0.005;
  };
  setLevel(0.18);
  const stream = add(new T.CylinderGeometry(0.17, 0.2, 1, 20, 1, true), new T.MeshPhysicalMaterial({ color: 0xa9daf0, roughness: 0.02, transparent: true, opacity: 0.8, clearcoat: 1, depthWrite: false, emissive: 0x2a86b0, emissiveIntensity: 0.15 }));
  stream.visible = false;

  return {
    root, shell, body, inner, lever, tray, carts, inside, tube, flowTex, glass, setLevel, stream, water,
    setColor: hex => body.color.setHex(hex),
  };
}

/* printed label, laid out like the real cartridges: "eco" and the number, the name, the cycle, a colored spec panel */
const INK = { '01': '#1d8a6e', '02': '#1d3b8c', '03': '#c98a00' };
function cartLabel(T, c) {
  const W = 1024, H = 1517, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const ink = INK[c.n] || c.color, cx = W / 2, cw = 600, L = cx - cw / 2;
  const draw = () => {
    x.clearRect(0, 0, W, H); x.textBaseline = 'alphabetic';
    x.font = '700 250px Inter, Arial, sans-serif'; const nw = x.measureText(c.n).width;
    x.font = 'italic 700 70px Inter, Arial, sans-serif'; const ew = x.measureText('eco').width;
    const gx = cx - (ew + 22 + nw) / 2;
    x.fillStyle = ink; x.textAlign = 'left'; x.fillText('eco', gx, 430);
    x.font = '700 250px Inter, Arial, sans-serif'; x.fillText(c.n, gx + ew + 22, 430);
    x.textAlign = 'center';
    const fit = (txt, wt, sz, max) => { do { x.font = `${wt} ${sz}px Inter, Arial, sans-serif`; sz -= 1; } while (x.measureText(txt).width > max && sz > 20); };
    x.fillStyle = '#3d3936'; fit(c.name, 500, 50, cw + 40); x.fillText(c.name, cx, 522);
    x.fillStyle = ink; fit('Replacement Cycle : 6 Months', 700, 52, cw + 40); x.fillText('Replacement Cycle : 6 Months', cx, 594);
    x.globalAlpha = 0.55; for (let i = 0; i < 3; i++) { const w = (cw - 40) * [1, 0.96, 0.62][i]; x.fillRect(cx - w / 2, 628 + i * 26, w, 9); } x.globalAlpha = 1;
    const bt = 724, bh = 420; x.fillStyle = c.color; x.fillRect(L, bt, cw, bh);
    x.fillStyle = 'rgba(255,255,255,0.88)';
    [0.62, 0.55, 0.6, 0.7].forEach((f, i) => x.fillRect(L + 30, bt + 36 + i * 32, (cw - 60) * f, 10));
    [0.9, 0.84].forEach((f, i) => x.fillRect(L + 30, bt + 196 + i * 32, (cw - 60) * f, 10));
    [0.36, 0.48, 0.42].forEach((f, i) => x.fillRect(L + 30, bt + 290 + i * 28, (cw - 60) * f, 9));
    x.fillRect(L + 30, bt + bh - 34, 170, 10); x.fillRect(L + cw - 200, bt + bh - 34, 170, 10);
    x.fillStyle = '#c9c4be'; x.fillRect(L + 4, bt + bh + 40, 200, 24);
    [[96, 52], [64, 52], [30, 40]].forEach(([o, w]) => x.fillRect(L + cw - o - w / 2, bt + bh + 46, w, 14));
  };
  draw();
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16;
  if (typeof document !== 'undefined' && document.fonts) document.fonts.load('700 100px Inter').then(() => { draw(); t.needsUpdate = true; }).catch(() => {});
  return t;
}
