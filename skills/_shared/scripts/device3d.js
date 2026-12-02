const smooth = (u) => u * u * (3 - 2 * u);
const spring = (u) => 1 - Math.exp(-7 * u) * (Math.cos(9 * u) + (7 / 9) * Math.sin(9 * u));
const FIELDS = ['rotX', 'rotY', 'z', 'x', 'y'];

export function poseAt(keys, t) {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  const pose = (k) => Object.fromEntries(FIELDS.map((f) => [f, k[f] ?? 0]));
  if (!ks.length) return pose({});
  if (t <= ks[0].at) return pose(ks[0]);
  const last = ks[ks.length - 1];
  if (t >= last.at) return pose(last);
  let i = 0;
  while (t > ks[i + 1].at) i++;
  const a = pose(ks[i]), b = pose(ks[i + 1]);
  const u = (t - ks[i].at) / (ks[i + 1].at - ks[i].at);
  const e = ks[i + 1].ease === 'spring' ? spring(u) : smooth(u);
  return Object.fromEntries(FIELDS.map((f) => [f, a[f] + (b[f] - a[f]) * e]));
}

function roundedRect(THREE, w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function plateGeometry(THREE, w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(THREE, w, h, r), 24);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

function slabGeometry(THREE, w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(THREE, w - 2 * bevel, h - 2 * bevel, Math.max(r - bevel, 0.001)), {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 28, steps: 1,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

function lighten(THREE, hex, amount) {
  return new THREE.Color(hex).lerp(new THREE.Color('#d9dde3'), amount);
}

function environment(THREE, renderer) {
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#26282c', side: THREE.BackSide }));
  env.add(dome);
  const panel = (w, h, pos, intensity, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(14, 6, [-4, 12, 6], 7);
  panel(3, 12, [14, 2, 4], 5, '#f1f5ff');
  panel(3, 12, [-14, 0, 2], 2.4);
  panel(14, 3, [0, -12, 4], 1.4, '#ffe9d2');
  panel(10, 8, [0, 3, -16], 3, '#f3f6ff');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.04);
  pmrem.dispose();
  env.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt.texture;
}

export function createStage(THREE, { width, height, supersample = 2, transparent = true, fov = 30, background = '#ffffff' }) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: transparent, preserveDrawingBuffer: true, premultipliedAlpha: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (transparent) renderer.setClearColor(0x000000, 0); else renderer.setClearColor(new THREE.Color(background), 1);
  const scene = new THREE.Scene();
  scene.environment = environment(THREE, renderer);
  scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
  camera.position.set(0, 0, 1 / Math.tan((fov / 2) * Math.PI / 180));
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight('#ffffff', 0.55));
  const key = new THREE.DirectionalLight('#fff6ea', 2.1);
  key.position.set(-2.2, 3.2, 4.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#eef2ff', 0.5);
  fill.position.set(3, -0.5, 3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#e6eeff', 1.3);
  rim.position.set(3.5, 1.5, -3.5);
  scene.add(rim);
  const resize = (w, h) => {
    width = w; height = h;
    renderer.setSize(Math.round(w * supersample), Math.round(h * supersample), false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize(width, height);
  return { renderer, scene, camera, canvas: renderer.domElement, resize, render() { renderer.render(scene, camera); return renderer.domElement; } };
}

function screenTexture(THREE, aspect) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = Math.max(2, Math.round(1024 / aspect));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0d10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return { canvas, tex };
}

function screenSetter(THREE, aspect) {
  const { canvas, tex } = screenTexture(THREE, aspect);
  const setScreen = (source) => {
    const sw = source.naturalWidth || source.videoWidth || source.width, sh = source.naturalHeight || source.videoHeight || source.height;
    const target = Math.min(2048, Math.max(512, sw));
    canvas.width = target; canvas.height = Math.max(2, Math.round(target / aspect));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const k = Math.max(canvas.width / sw, canvas.height / sh), dw = sw * k, dh = sh * k;
    ctx.drawImage(source, (canvas.width - dw) / 2, 0, dw, dh);
    tex.needsUpdate = true;
  };
  return { tex, setScreen };
}

function glassSheen(THREE, w, h, r) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.32, 'rgba(255,255,255,0.025)');
  g.addColorStop(0.34, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(plateGeometry(THREE, w, h, r), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
}

function centre(THREE, content) {
  const box = new THREE.Box3().setFromObject(content), c = box.getCenter(new THREE.Vector3());
  content.position.sub(c);
  const group = new THREE.Group();
  group.add(content);
  return group;
}

function buildPhone(THREE, { screenAspect, body, radius }) {
  const H = 1.7, bezel = 0.026, bevel = 0.014, depth = 0.07;
  const sh = H - 2 * bezel, sw = sh * screenAspect, W = sw + 2 * bezel;
  const r = radius ?? Math.min(W, H) * 0.17;
  const faceMat = new THREE.MeshStandardMaterial({ color: body, metalness: 0.2, roughness: 0.4 });
  const frameMat = new THREE.MeshStandardMaterial({ color: lighten(THREE, body, 0.32), metalness: 1, roughness: 0.26 });
  const content = new THREE.Group();
  const slab = new THREE.Mesh(slabGeometry(THREE, W, H, r, depth, bevel), [faceMat, frameMat]);
  content.add(slab);
  const front = depth / 2 + bevel;
  const glassMat = new THREE.MeshStandardMaterial({ color: '#05070a', metalness: 0.1, roughness: 0.15 });
  const glass = new THREE.Mesh(plateGeometry(THREE, W - 0.012, H - 0.012, r - 0.006), glassMat);
  glass.position.z = front + 0.0006;
  content.add(glass);
  const { tex, setScreen } = screenSetter(THREE, screenAspect);
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const screenMesh = new THREE.Mesh(plateGeometry(THREE, sw, sh, Math.max(r - bezel, 0.01)), screenMat);
  screenMesh.position.z = front + 0.0012;
  content.add(screenMesh);
  const sheen = glassSheen(THREE, sw, sh, Math.max(r - bezel, 0.01));
  sheen.position.z = front + 0.0024;
  content.add(sheen);
  const island = new THREE.Mesh(plateGeometry(THREE, sw * 0.27, 0.052, 0.026), new THREE.MeshBasicMaterial({ color: '#020304' }));
  island.position.set(0, sh / 2 - 0.058, front + 0.0018);
  content.add(island);
  const btn = (y, h, side) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, h, 0.034), frameMat);
    m.position.set(side * (W / 2 + 0.003), y, 0);
    content.add(m);
  };
  btn(0.32, 0.17, 1); btn(0.42, 0.07, -1); btn(0.28, 0.12, -1); btn(0.12, 0.12, -1);
  const back = -front - 0.0006;
  const isle = new THREE.Mesh(plateGeometry(THREE, W * 0.46, W * 0.46, 0.07), new THREE.MeshStandardMaterial({ color: lighten(THREE, body, 0.12), metalness: 0.5, roughness: 0.3 }));
  isle.rotation.y = Math.PI; isle.position.set(W * 0.22, H / 2 - W * 0.3, back - 0.004);
  content.add(isle);
  const lensMat = new THREE.MeshStandardMaterial({ color: '#06080b', metalness: 0.9, roughness: 0.12 });
  [[-0.5, 0.5], [0.5, 0.5], [0, -0.5]].forEach(([dx, dy]) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.052, W * 0.052, 0.012, 32), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(W * 0.22 - dx * W * 0.12, H / 2 - W * 0.3 + dy * W * 0.12, back - 0.012);
    content.add(lens);
  });
  return { group: centre(THREE, content), setScreen, screenMesh };
}

function buildLaptop(THREE, { screenAspect, body, radius }) {
  const sw = 1.7, sh = sw / screenAspect, bezel = 0.03, bottom = 0.045, bevel = 0.008, lidDepth = 0.028;
  const lw = sw + 2 * bezel, lh = sh + bezel + bottom;
  const r = radius ?? 0.045;
  const aluminium = lighten(THREE, body, 0.55);
  const alu = new THREE.MeshStandardMaterial({ color: aluminium, metalness: 1, roughness: 0.3 });
  const faceMat = new THREE.MeshStandardMaterial({ color: body, metalness: 0.2, roughness: 0.4 });
  const content = new THREE.Group();
  const baseDepth = lh * 0.72, baseT = 0.035;
  const deckGeo = slabGeometry(THREE, lw, baseDepth, r, baseT, bevel);
  deckGeo.rotateX(-Math.PI / 2);
  const deck = new THREE.Mesh(deckGeo, alu);
  deck.position.set(0, 0, 0);
  content.add(deck);
  const deckTop = baseT / 2 + bevel;
  const well = new THREE.Mesh(plateGeometry(THREE, lw * 0.9, baseDepth * 0.5, 0.02), new THREE.MeshStandardMaterial({ color: aluminium.clone().multiplyScalar(0.55), metalness: 0.6, roughness: 0.5 }));
  well.rotation.x = -Math.PI / 2; well.position.set(0, deckTop + 0.0004, -baseDepth * 0.17);
  content.add(well);
  const pad = new THREE.Mesh(plateGeometry(THREE, lw * 0.3, baseDepth * 0.28, 0.02), new THREE.MeshStandardMaterial({ color: aluminium, metalness: 1, roughness: 0.22 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, deckTop + 0.0004, baseDepth * 0.28);
  content.add(pad);
  const lid = new THREE.Group();
  const lidSlab = new THREE.Mesh(slabGeometry(THREE, lw, lh, r, lidDepth, bevel), [faceMat, alu]);
  lidSlab.position.set(0, lh / 2, 0);
  lid.add(lidSlab);
  const front = lidDepth / 2 + bevel;
  const bezelMesh = new THREE.Mesh(plateGeometry(THREE, lw - 0.01, lh - 0.01, r - 0.004), new THREE.MeshStandardMaterial({ color: '#05070a', metalness: 0.1, roughness: 0.18 }));
  bezelMesh.position.set(0, lh / 2, front + 0.0006);
  lid.add(bezelMesh);
  const { tex, setScreen } = screenSetter(THREE, screenAspect);
  const screenMesh = new THREE.Mesh(plateGeometry(THREE, sw, sh, 0.012), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screenMesh.position.set(0, bottom + sh / 2, front + 0.0012);
  lid.add(screenMesh);
  const sheen = glassSheen(THREE, sw, sh, 0.012);
  sheen.position.set(0, bottom + sh / 2, front + 0.0024);
  lid.add(sheen);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), new THREE.MeshBasicMaterial({ color: '#12161c' }));
  cam.position.set(0, lh - bezel / 2, front + 0.0018);
  lid.add(cam);
  lid.position.set(0, deckTop - 0.004, -baseDepth / 2 + lidDepth / 2 + bevel);
  lid.rotation.x = -(100 - 90) * Math.PI / 180;
  content.add(lid);
  return { group: centre(THREE, content), setScreen, screenMesh };
}

export function createDevice(THREE, { model = 'phone', screenAspect, body = '#111418', radius } = {}) {
  const aspect = screenAspect || (model === 'laptop' ? 1.6 : 1170 / 2532);
  return (model === 'laptop' ? buildLaptop : buildPhone)(THREE, { screenAspect: aspect, body, radius });
}

export function createSlab(THREE, { image, aspect = 1, depth = 0.08, radius = 0.12, body = '#ffffff' }) {
  const H = 1, W = aspect, bevel = Math.min(0.02, depth * 0.3);
  const faceMat = new THREE.MeshStandardMaterial({ color: body, metalness: 0.05, roughness: 0.32 });
  const sideMat = new THREE.MeshStandardMaterial({ color: lighten(THREE, body, 0.1), metalness: 0.7, roughness: 0.3 });
  const content = new THREE.Group();
  content.add(new THREE.Mesh(slabGeometry(THREE, W, H, radius, depth, bevel), [faceMat, sideMat]));
  const front = depth / 2 + bevel;
  const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
  const fit = Math.min((W * 0.78) / iw, (H * 0.78) / ih);
  const tex = new THREE.Texture(image);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(iw * fit, ih * fit), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  logo.position.z = front + 0.001;
  content.add(logo);
  const band = document.createElement('canvas');
  band.width = 512; band.height = 8;
  const bctx = band.getContext('2d'), grad = bctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.4, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,255,255,1)'); grad.addColorStop(0.6, 'rgba(255,255,255,0)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  bctx.fillStyle = grad; bctx.fillRect(0, 0, 512, 8);
  const sweepTex = new THREE.CanvasTexture(band);
  sweepTex.colorSpace = THREE.SRGBColorSpace;
  sweepTex.repeat.set(1 / 2.2, 1);
  const sheen = new THREE.Mesh(plateGeometry(THREE, W - 0.004, H - 0.004, radius), new THREE.MeshBasicMaterial({
    map: sweepTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.0, toneMapped: false,
  }));
  sheen.position.z = front + 0.002;
  content.add(sheen);
  const glint = new THREE.PointLight('#ffffff', 0, 3, 2);
  glint.position.set(0, 0, 0.5);
  content.add(glint);
  const setSweep = (p) => {
    const q = Math.min(1, Math.max(0, p));
    sweepTex.offset.x = (1 - q) * (1 - sweepTex.repeat.x);
    const edge = Math.sin(Math.PI * q);
    sheen.material.opacity = 0.55 * edge;
    glint.position.x = (q - 0.5) * W * 1.6;
    glint.position.y = (0.5 - q) * 0.5;
    glint.intensity = 1.2 * edge;
  };
  setSweep(0);
  return { group: centre(THREE, content), setSweep };
}
