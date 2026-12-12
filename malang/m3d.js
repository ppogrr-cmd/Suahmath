/* 말랑 공방 3D — Three.js PBR 렌더러 (만들기 화면 미리보기 · 완성 손맛 · 썸네일 굽기)
   ─ 모바일 사파리 안정성을 위해 WebGL 캔버스는 이 파일이 만드는 단 1개만 쓴다.
     도감·진열장·놀이 화면은 이 캔버스로 구운 썸네일 이미지(PNG)를 보여 준다.
   ─ 외부 HDRI 없이 RoomEnvironment + PMREMGenerator 로 스튜디오 반사광을 만든다.
   ─ 주 스크립트(index.html)와는 window.M3D 로만 주고받는다.
       M3D.attach(el)            캔버스를 el 안으로 옮김(미리보기 ↔ 완성 화면)
       M3D.show(s,{crack,broken,phys})  지금 레시피를 무대에 올림(바뀐 것만 다시 만듦)
       M3D.setCrack(n,broken)    왁스 금(0~6) / 깨짐
       M3D.snapshot(s,{broken,size}) → 투명 배경 PNG dataURL (받침대·그림자 없이)
       M3D.on = {press(hit), release(amount), rub(speed)}   소리는 주 스크립트가 낸다 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const COLOR = {
  straw:'#ff8fb1', peach:'#ffb38a', lemon:'#ffe066', mint:'#7ee0c3', sky:'#8ccfff', lav:'#c3a6ff',
  milk:'#fff3e0', choco:'#a8735a', clear:'#eef7ff',
};
const GRAD = {
  rainbow:['#ff9aa8','#ffc98a','#ffef8a','#9fe8b8','#8fd0ff','#c3a6ff'],
  aurora:['#a8f0d8','#9fd8ff','#c9b6ff','#ffc2e2'],
  galaxy:['#2b2a6b','#4b3a96','#8a4fb8','#34609e'],
  sunset:['#ffe08a','#ffa982','#ff8fb1','#c3a0ff'],
  opal:['#ffe3f0','#dff6ff','#fff6cf','#ece4ff','#dcfff2'],
};
const TRANS = { water:1, silicone:1, slime:1 };          // 속이 비치는 베이스 → 파츠가 안에 뜬다
const DEFAULT_PHYS = { k:170, c:9, fk:520, fc:38, dep:.24 };

/* ---------- 렌더러 · 무대 ---------- */
const canvas = document.createElement('canvas');
canvas.className = 'm3d';
canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;-webkit-user-select:none;user-select:none;cursor:grab';
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance', preserveDrawingBuffer:false });
} catch (e) { console.warn('M3D: WebGL 없음', e); throw e; }
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
if ('transmissionResolutionScale' in renderer) renderer.transmissionResolutionScale = .6;   // 물·젤리 굴절은 낮은 해상도로 충분 (훨씬 가벼움)

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1.0;

function radialTex(stops, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), gr = g.createRadialGradient(size/2, size*.6, 0, size/2, size*.6, size*.75);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BG = radialTex([[0, '#ffffff'], [.7, '#fff3f7'], [1, '#fde8ef']]);   // 미리보기 그릇과 같은 색 (투명 재질이 이 배경을 굴절해 비춘다)
scene.background = BG;

const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
const CAM = { view:new THREE.Vector3(0, 1.35, 6.0), look:new THREE.Vector3(0, .82, 0) };
camera.position.copy(CAM.view); camera.lookAt(CAM.look);

const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2.5, 4, 3); scene.add(key);
const rim = new THREE.DirectionalLight(0xfff0f6, .6); rim.position.set(-3, 2.5, -2.5); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0xffe4ec, .35));

/* 유리 받침대(공방 트레이) + 부드러운 그림자 */
const TRAY_TOP = .12;
const tray = new THREE.Group(); scene.add(tray);
{
  const prof = [];
  const R = 1.55;
  prof.push(new THREE.Vector2(0, 0));
  for (let i = 0; i <= 12; i++) { const a = i / 12; prof.push(new THREE.Vector2(R * .82 * a, .02 + .01 * a)); }
  prof.push(new THREE.Vector2(R * .92, .05), new THREE.Vector2(R, .13), new THREE.Vector2(R * 1.02, .16), new THREE.Vector2(R * .97, .17), new THREE.Vector2(R * .9, .1), new THREE.Vector2(R * .82, TRAY_TOP), new THREE.Vector2(0, TRAY_TOP));
  const g = new THREE.LatheGeometry(prof, 96);
  const m = new THREE.MeshPhysicalMaterial({ color:'#f4faff', transmission:1, roughness:.06, ior:1.5, thickness:.35, specularIntensity:1, clearcoat:1, clearcoatRoughness:.05, attenuationColor:new THREE.Color('#dff3ff'), attenuationDistance:2.5 });
  tray.add(new THREE.Mesh(g, m));
}
function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(120,70,90,.55)'); gr.addColorStop(.55, 'rgba(120,70,90,.18)'); gr.addColorStop(1, 'rgba(120,70,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const SHT = shadowTex();
const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map:SHT, transparent:true, depthWrite:false, opacity:.55 }));
floorShadow.rotation.x = -Math.PI / 2; floorShadow.position.y = -.005; tray.add(floorShadow);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map:SHT, transparent:true, depthWrite:false, opacity:.75 }));
contact.rotation.x = -Math.PI / 2; contact.position.y = TRAY_TOP + .004; scene.add(contact);

/* 말랑이 무대 구조: root(돌리기) → squash(바닥 기준 눌림) → model */
const root = new THREE.Group(); root.position.y = TRAY_TOP; scene.add(root);
const squash = new THREE.Group(); root.add(squash);

/* ---------- 작은 도우미 ---------- */
const rnd = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const col = h => new THREE.Color(h);
function spriteTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,250,220,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 4); g.lineTo(32, 60); g.moveTo(4, 32); g.lineTo(60, 32); g.stroke();
  const t = new THREE.CanvasTexture(c); return t;
}
const SPRITE = spriteTex();
function noiseTex(seed = 7) {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), d = g.createImageData(s, s), r = rnd(seed);
  for (let i = 0; i < s * s; i++) { const v = 150 + r() * 105; d.data[i*4] = d.data[i*4+1] = d.data[i*4+2] = v; d.data[i*4+3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); return t;
}
const POWDER = noiseTex(11);

/* ---------- 모양 (모두 '부풀린' 모양: 버텍스가 고르게 있어야 눌림 변형이 자연스럽다) ---------- */
function sphereMorph(fxy, zScale = 1, seg = [96, 72]) {
  const g = new THREE.SphereGeometry(1, seg[0], seg[1]);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rho = Math.hypot(x, y), ph = Math.atan2(y, x), R = fxy(ph);
    p.setXYZ(i, rho * R * Math.cos(ph), rho * R * Math.sin(ph), z * zScale);
  }
  g.computeVertexNormals(); return g;
}
const heartR = (() => {   // 하트 윤곽을 '각도 → 반지름' 표로
  const N = 720, bins = new Float32Array(N), cy = -2.2;
  for (let i = 0; i < 6000; i++) {
    const t = i / 6000 * Math.PI * 2, hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    const a = Math.atan2(hy - cy, hx), r = Math.hypot(hx, hy - cy), b = ((Math.round((a + Math.PI) / (2 * Math.PI) * N)) % N + N) % N;
    if (r > bins[b]) bins[b] = r;
  }
  for (let i = 0; i < N; i++) if (!bins[i]) { let a = i, b = i; while (!bins[a]) a = (a - 1 + N) % N; while (!bins[b]) b = (b + 1) % N; bins[i] = (bins[a] + bins[b]) / 2; }
  const sm = new Float32Array(N);
  for (let i = 0; i < N; i++) { let s = 0; for (let k = -6; k <= 6; k++) s += bins[(i + k + N) % N]; sm[i] = s / 13; }
  let mx = 0; sm.forEach(v => mx = Math.max(mx, v));
  return ph => { const b = ((Math.round((ph + Math.PI) / (2 * Math.PI) * N)) % N + N) % N; return sm[b] / mx * 1.18; };
})();
const starR = ph => .66 + .5 * Math.pow(.5 + .5 * Math.cos(5 * (ph - Math.PI / 2)), 2.4);
function dropGeo() {
  const pts = [], N = 72;
  for (let i = 0; i <= N; i++) { const th = Math.PI * (1 - i / N); pts.push(new THREE.Vector2(Math.max(1e-4, Math.sin(th) * Math.pow(Math.sin(th / 2), 1.35) * 1.36), Math.cos(th) * 1.18)); }
  const g = new THREE.LatheGeometry(pts, 96); g.computeVertexNormals(); return g;
}
function shapeGeo(id) {
  let g;
  if (id === 'heart') g = sphereMorph(heartR, .66);
  else if (id === 'star') g = sphereMorph(starR, .6);
  else if (id === 'drop') g = dropGeo();
  else if (id === 'cube') g = new RoundedBoxGeometry(1.8, 1.6, 1.8, 14, .45);
  else if (id === 'bear') { g = new THREE.SphereGeometry(1, 96, 72); g.scale(1.02, .94, .97); }
  else { g = new THREE.SphereGeometry(1, 96, 72); g.scale(1.03, .93, 1.03); }
  g.computeBoundingBox(); const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  g.translate(-cx, -bb.min.y, -cz);          // 바닥 가운데가 원점
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

/* ---------- 재질 ---------- */
function baseColor(s) { return GRAD[s.color] ? GRAD[s.color][Math.floor(GRAD[s.color].length / 2)] : (COLOR[s.color] || '#ff8fb1'); }
function paintGradient(geo, stops) {        // 세로 그라데이션(무지개·노을·오로라·오팔·갤럭시)
  const p = geo.attributes.position, bb = geo.boundingBox, h = bb.max.y - bb.min.y, cs = stops.map(col), out = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = 1 - (p.getY(i) - bb.min.y) / h, f = Math.min(.9999, Math.max(0, t)) * (cs.length - 1), k = Math.floor(f);
    c.copy(cs[k]).lerp(cs[k + 1] || cs[k], f - k); c.toArray(out, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
}
function bodyMaterial(s) {
  const grad = GRAD[s.color], base = col(baseColor(s)), m = new THREE.MeshPhysicalMaterial({ color:grad ? 0xffffff : base, vertexColors:!!grad });
  const tex = s.texture;
  if (s.base === 'clay') {
    Object.assign(m, { roughness:.88, metalness:0, sheen:.5, sheenRoughness:.85, sheenColor:col('#ffffff'), bumpMap:POWDER, bumpScale:.6 });
    if (tex === 'fluffy') { m.roughness = .97; m.sheen = .9; }
    if (tex === 'chewy') { m.roughness = .7; m.sheen = .7; m.clearcoat = .15; m.clearcoatRoughness = .6; }
  } else if (s.base === 'water') {
    Object.assign(m, { transmission:.92, ior:1.38, thickness:1.5, roughness:.05, metalness:0, specularIntensity:1, attenuationDistance:1.6, attenuationColor:grad ? col(grad[1]) : base });
    if (!grad) m.color = new THREE.Color('#ffffff').lerp(base, .45);
  } else if (s.base === 'silicone') {
    Object.assign(m, { transmission:.45, roughness:.28, sheen:.35, sheenRoughness:.4, sheenColor:col('#ffffff'), thickness:1.2, ior:1.42, attenuationDistance:1.2, attenuationColor:grad ? col(grad[1]) : base });
  } else {   // slime
    Object.assign(m, { clearcoat:1, clearcoatRoughness:.05, transmission:.65, roughness:.08, thickness:1.3, ior:1.45, attenuationDistance:1, attenuationColor:grad ? col(grad[2] || grad[0]) : base });
  }
  if (s.color === 'aurora' || s.color === 'opal') Object.assign(m, { iridescence:1, iridescenceIOR:1.3, iridescenceThicknessRange:[180, 820] });
  if (s.color === 'galaxy') { m.emissive = col('#2a1f66'); m.emissiveIntensity = .45; if (s.base !== 'clay') { m.attenuationDistance = 1.1; m.color = col('#cdbdff'); } }
  if (tex === 'bouncy' && s.base !== 'clay') { m.clearcoat = Math.max(m.clearcoat || 0, .7); m.clearcoatRoughness = .08; }
  return m;
}

/* ---------- 파츠 (최대 3개) ---------- */
function extrudeShape(sh, depth = .05, bev = .03) {
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled:true, bevelThickness:bev, bevelSize:bev, bevelSegments:4, curveSegments:24 }); g.center(); return g;
}
function starShape(r1 = .12, r2 = .055) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }
function heartShape(k = .009) { const s = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 2, x = 16 * Math.sin(t) ** 3 * k, y = (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * k; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; }
const PM = {
  gold: () => new THREE.MeshPhysicalMaterial({ color:'#ffd24a', metalness:1, roughness:.22, clearcoat:.5 }),
  candy: h => new THREE.MeshPhysicalMaterial({ color:h, roughness:.25, clearcoat:1, clearcoatRoughness:.08 }),
  pearl: () => new THREE.MeshPhysicalMaterial({ color:'#fffaf2', roughness:.18, clearcoat:1, iridescence:.7, iridescenceIOR:1.4, sheen:.5, sheenColor:col('#ffe8f2') }),
};
function partMesh(id, r) {
  const g = new THREE.Group();
  if (id === 'star') g.add(new THREE.Mesh(extrudeShape(starShape(), .04, .02), PM.gold()));
  else if (id === 'heart') { const m = new THREE.Mesh(extrudeShape(heartShape(), .05, .025), PM.candy('#ff4f7b')); m.rotation.z = Math.PI; g.add(m); }
  else if (id === 'pearl') { [[0, 0, 0, .1], [.12, -.06, .03, .065], [-.1, -.08, -.02, .055]].forEach(([x, y, z, rr]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rr, 32, 24), PM.pearl()); m.position.set(x, y, z); g.add(m); }); }
  else if (id === 'glitter') {
    const n = 46, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.045, .045), new THREE.MeshPhysicalMaterial({ metalness:1, roughness:.15, side:THREE.DoubleSide, iridescence:.8 }), n), o = new THREE.Object3D(), cs = ['#ffd24a', '#ff9ec4', '#c9d6ff', '#ffffff', '#b8f5e0'];
    for (let i = 0; i < n; i++) { o.position.set((r() - .5) * .9, (r() - .5) * .8, (r() - .5) * .7); o.rotation.set(r() * 6, r() * 6, r() * 6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col(cs[i % cs.length])); }
    g.add(im); g.userData.spread = 1;
  }
  else if (id === 'flower') { const pm = PM.candy('#ff9ec4'); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), pm); m.scale.set(1, .45, 1.5); const a = i / 5 * Math.PI * 2; m.position.set(Math.cos(a) * .08, Math.sin(a) * .08, 0); m.rotation.z = a; m.rotation.x = Math.PI / 2; g.add(m); } const c = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), PM.candy('#ffd24a')); c.position.z = .02; g.add(c); }
  else if (id === 'cherry') {
    const rm = PM.candy('#e8173b'), sm = new THREE.MeshStandardMaterial({ color:'#3f8f3a', roughness:.5 });
    [[-.07, -.06], [.08, -.08]].forEach(([x, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.075, 28, 20), rm); m.position.set(x, y, 0); g.add(m); const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, y + .06, 0), new THREE.Vector3(x * .4, y + .14, .01), new THREE.Vector3(0, .11, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .008, 6), sm)); });
    const lf = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 10), sm); lf.scale.set(1.3, .45, .2); lf.position.set(.05, .12, 0); g.add(lf);
  }
  else if (id === 'bead') { const cs = ['#ff6b8b', '#ffd24a', '#5cc8ff', '#7ee0a3', '#b18cff', '#ff9e5c']; cs.forEach((h, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), PM.candy(h)); const a = i / cs.length * Math.PI * 2; m.position.set(Math.cos(a) * .09, Math.sin(a) * .09, (r() - .5) * .05); g.add(m); }); }
  else if (id === 'ribbon') { const m = PM.candy('#ff7aa8'); [-1, 1].forEach(sd => { const c = new THREE.Mesh(new THREE.ConeGeometry(.07, .14, 20), m); c.rotation.z = sd * Math.PI / 2; c.position.x = sd * .07; c.scale.z = .45; g.add(c); }); const k = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), m); g.add(k); [-1, 1].forEach(sd => { const t = new THREE.Mesh(new THREE.ConeGeometry(.025, .12, 10), m); t.position.set(sd * .03, -.07, 0); t.rotation.z = sd * .4; t.scale.z = .4; g.add(t); }); }
  return g;
}

/* ---------- 얼굴 데칼 ---------- */
function faceTex(face) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const ink = '#3d2b38', ex = [W * .32, W * .68], ey = H * .42;
  g.fillStyle = 'rgba(255,120,150,.32)'; [[W * .2, H * .66], [W * .8, H * .66]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 34, 18, 0, 0, Math.PI * 2); g.fill(); });
  const eye = (x) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, ey, 19, 25, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 7, ey - 9, 7, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x - 6, ey + 9, 3.2, 0, Math.PI * 2); g.fill(); };
  const arc = (x, up) => { g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); up ? g.arc(x, ey + 10, 20, Math.PI * 1.15, Math.PI * 1.85) : g.arc(x, ey - 6, 20, Math.PI * .15, Math.PI * .85); g.stroke(); };
  g.strokeStyle = ink; g.lineWidth = 8; g.lineCap = 'round';
  if (face === 'smile') { ex.forEach(eye); g.beginPath(); g.arc(W / 2, H * .6, 26, Math.PI * .15, Math.PI * .85); g.stroke(); }
  else if (face === 'wink') { eye(ex[0]); arc(ex[1], true); g.beginPath(); g.arc(W / 2, H * .6, 24, Math.PI * .15, Math.PI * .85); g.stroke(); }
  else if (face === 'sleep') { arc(ex[0], false); arc(ex[1], false); g.fillStyle = ink; g.beginPath(); g.ellipse(W / 2, H * .7, 9, 11, 0, 0, Math.PI * 2); g.fill(); }
  else if (face === 'wow') { ex.forEach(eye); g.fillStyle = ink; g.beginPath(); g.ellipse(W / 2, H * .72, 17, 22, 0, 0, Math.PI * 2); g.fill(); }
  else if (face === 'love') { g.fillStyle = '#ff4f7b'; ex.forEach(x => { g.beginPath(); g.moveTo(x, ey + 18); g.bezierCurveTo(x - 34, ey - 8, x - 14, ey - 34, x, ey - 14); g.bezierCurveTo(x + 14, ey - 34, x + 34, ey - 8, x, ey + 18); g.fill(); }); g.beginPath(); g.arc(W / 2, H * .62, 24, Math.PI * .15, Math.PI * .85); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------- 꾸미기 (한정·칭호) ---------- */
function accGroup(id, s, top, bodyMat, M) {
  const g = new THREE.Group(), gold = PM.gold();
  const at = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
  if (id === 'crown' || id === 'legend') {
    const big = id === 'legend';
    const ring = at(new THREE.Mesh(new THREE.CylinderGeometry(.36, .4, .16, 40, 1, true), gold), 0, top + .02, 0); ring.material.side = THREE.DoubleSide;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = at(new THREE.Mesh(new THREE.ConeGeometry(.07, big ? .26 : .2, 16), gold), Math.cos(a) * .37, top + .18, Math.sin(a) * .37); c.lookAt(Math.cos(a) * .37, top + 1, Math.sin(a) * .37); c.rotateX(Math.PI / 2); const b = at(new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), gold), Math.cos(a) * .37, top + (big ? .32 : .29), Math.sin(a) * .37); }
    const gem = at(new THREE.Mesh(big ? new THREE.OctahedronGeometry(.1, 0) : new THREE.SphereGeometry(.06, 20, 14), new THREE.MeshPhysicalMaterial({ color:big ? '#9ef0ff' : '#ff4f7b', transmission:.6, roughness:.02, ior:2, thickness:.2, iridescence:big ? 1 : 0 })), 0, top + .04, .4);
    if (big) gem.scale.set(1, 1.3, .6);
    g.rotation.z = .12;
  } else if (id === 'halo') {
    const h = at(new THREE.Mesh(new THREE.TorusGeometry(.4, .045, 16, 64), new THREE.MeshPhysicalMaterial({ color:'#ffe066', metalness:.9, roughness:.2, emissive:'#ffcc33', emissiveIntensity:.6 })), 0, top + .38, 0);
    h.rotation.x = Math.PI / 2 - .25; g.userData.bob = h;
  } else if (id === 'catears' || id === 'bunny') {
    const outer = new THREE.MeshPhysicalMaterial({ color:bodyMat.vertexColors ? '#ffffff' : bodyMat.color.clone(), roughness:.55, sheen:.6, sheenColor:col('#fff') }), inner = new THREE.MeshStandardMaterial({ color:'#ffb3c8', roughness:.6 });
    [-1, 1].forEach(sd => {
      const e = new THREE.Group();
      if (id === 'catears') { const o = new THREE.Mesh(new THREE.ConeGeometry(.2, .36, 24), outer); o.scale.z = .55; e.add(o); const i = new THREE.Mesh(new THREE.ConeGeometry(.12, .24, 20), inner); i.scale.z = .3; i.position.set(0, -.03, .06); e.add(i); e.position.set(sd * .44, top - .02, 0); e.rotation.z = -sd * .35; }
      else { const o = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .5, 8, 16), outer); o.scale.z = .6; e.add(o); const i = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .36, 6, 12), inner); i.scale.z = .3; i.position.set(0, -.02, .06); e.add(i); e.position.set(sd * .22, top + .28, -.02); e.rotation.z = -sd * .18; }
      g.add(e);
    });
  } else if (id === 'horn') {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(.1 * (1 - t) ** .9 + .002, t * .55)); }
    const h = at(new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshPhysicalMaterial({ color:'#fff1c9', roughness:.2, metalness:.3, iridescence:1, iridescenceIOR:1.3, clearcoat:1 })), 0, top - .12, .42);
    h.rotation.x = .55;
    const curve = new THREE.CatmullRomCurve3(Array.from({ length:30 }, (_, i) => { const t = i / 29, r = .1 * (1 - t) + .008, a = t * Math.PI * 6; return new THREE.Vector3(Math.cos(a) * r, t * .53, Math.sin(a) * r); }));
    const sp = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, .012, 6), gold); h.add(sp);
  } else if (id === 'wings' || id === 'butterfly') {
    const fly = id === 'butterfly';
    const mat = fly ? new THREE.MeshPhysicalMaterial({ color:'#ffffff', vertexColors:true, roughness:.3, transmission:.25, thickness:.05, side:THREE.DoubleSide, iridescence:.8, clearcoat:.6 })
                    : new THREE.MeshPhysicalMaterial({ color:'#ffffff', roughness:.55, sheen:1, sheenColor:col('#fff6fb'), side:THREE.DoubleSide });
    const mk = (sd) => {
      const sh = new THREE.Shape();
      if (fly) { sh.moveTo(0, 0); sh.bezierCurveTo(.25, .55, .75, .6, .7, .15); sh.bezierCurveTo(.68, -.05, .5, -.1, .35, -.05); sh.bezierCurveTo(.55, -.25, .45, -.55, .2, -.45); sh.bezierCurveTo(.08, -.38, 0, -.2, 0, 0); }
      else { sh.moveTo(0, 0); sh.bezierCurveTo(.2, .45, .62, .62, .82, .5); sh.bezierCurveTo(.72, .38, .78, .3, .7, .22); sh.bezierCurveTo(.6, .14, .66, .06, .55, .0); sh.bezierCurveTo(.45, -.06, .45, -.14, .3, -.16); sh.bezierCurveTo(.15, -.18, 0, -.1, 0, 0); }
      const geo = new THREE.ExtrudeGeometry(sh, { depth:.015, bevelEnabled:true, bevelThickness:.012, bevelSize:.012, bevelSegments:3, curveSegments:24 });
      if (fly) { const p = geo.attributes.position, cs = new Float32Array(p.count * 3), a = col('#ff9ec4'), b = col('#8fd0ff'), c2 = col('#ffe066'), cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.hypot(p.getX(i), p.getY(i)) / .75); cc.copy(c2).lerp(t < .5 ? a : b, t); cc.toArray(cs, i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(cs, 3)); }
      const m = new THREE.Mesh(geo, mat); const w = new THREE.Group(); w.add(m); m.scale.set(sd * 1.5, 1.5, 1.5); w.position.set(sd * M.halfW * .62, top * (fly ? .52 : .58), -M.halfW * .38); w.rotation.y = sd * -.3; w.rotation.z = sd * (fly ? .12 : -.08); return w;
    };
    const L = mk(-1), R = mk(1); g.add(L, R); g.userData.flap = [L, R];
  } else if (id === 'flowercrown') {
    const vine = at(new THREE.Mesh(new THREE.TorusGeometry(.44, .025, 8, 48), new THREE.MeshStandardMaterial({ color:'#5fae5a', roughness:.6 })), 0, top - .06, 0); vine.rotation.x = Math.PI / 2;
    const cs = ['#ff9ec4', '#fff3a8', '#c9b6ff', '#ffffff', '#ffb38a'];
    for (let i = 0; i < 9; i++) { const f = partMesh('flower', Math.random); f.children.forEach(ch => { if (ch.material) ch.material = ch.material.clone(); }); f.children[0].material.color = col(cs[i % cs.length]); for (let k = 1; k < 5; k++) f.children[k].material = f.children[0].material; const a = i / 9 * Math.PI * 2; f.position.set(Math.cos(a) * .44, top - .03, Math.sin(a) * .44); f.lookAt(Math.cos(a) * 2, top + .9, Math.sin(a) * 2); f.scale.setScalar(.9); g.add(f); }
  } else if (id === 'sprout') {
    const gm = new THREE.MeshPhysicalMaterial({ color:'#6fcf6a', roughness:.35, clearcoat:.6 });
    at(new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .2, 10), gm), 0, top + .08, 0);
    [-1, 1].forEach(sd => { const l = at(new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), gm), sd * .1, top + .2, 0); l.scale.set(1.2, .4, .65); l.rotation.z = sd * .45; });
  } else if (id === 'wand') {
    const w = new THREE.Group(); w.add(new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .75, 12), new THREE.MeshPhysicalMaterial({ color:'#ff9ec4', roughness:.3, clearcoat:1 })));
    const st = new THREE.Mesh(extrudeShape(starShape(.16, .075), .05, .025), gold); st.position.y = .45; w.add(st);
    w.position.set(1.02, top * .45, .25); w.rotation.z = -.45; g.add(w); g.userData.wand = st;
  }
  return g;
}

/* ---------- 왁스 껍질 금 텍스처 ---------- */
function crackCanvases() {
  const W = 1024, H = 512, a = document.createElement('canvas'), m = document.createElement('canvas'); a.width = m.width = W; a.height = m.height = H;
  return { a, m, ga:a.getContext('2d'), gm:m.getContext('2d'), W, H };
}
function drawCracks(cc, n, alpha0) {
  const { ga, gm, W, H } = cc;
  ga.fillStyle = `rgb(${alpha0},${alpha0},${alpha0})`; ga.fillRect(0, 0, W, H);
  gm.fillStyle = '#fffaf0'; gm.fillRect(0, 0, W, H);
  const r = rnd(4242);
  for (let k = 0; k < n; k++) {
    const walk = (x, y, ang, len, w, depth) => {
      const pts = [[x, y]];
      for (let i = 0; i < len; i++) { ang += (r() - .5) * .9; x += Math.cos(ang) * (14 + r() * 14); y += Math.sin(ang) * (8 + r() * 10); pts.push([x, y]);
        if (depth < 2 && r() < .18) walk(x, y, ang + (r() < .5 ? 1 : -1) * (.6 + r() * .6), Math.floor(len * .5), w * .65, depth + 1); }
      [[ga, '#202020', w * 2.4], [gm, '#ffffff', w * 1.1]].forEach(([g, c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach(([px, py], i) => { const X = ((px % W) + W) % W; i ? g.lineTo(X, py) : g.moveTo(X, py); }); g.stroke(); });
    };
    walk(r() * W, H * (.3 + r() * .4), r() * Math.PI * 2, 16 + Math.floor(r() * 8), 4.2, 0);
  }
}

/* =========================================================
   모델 만들기
   ========================================================= */
function buildModel(s, o = {}) {
  const M = { s, group:new THREE.Group(), disp:[] };
  const geo = shapeGeo(s.shape);
  if (GRAD[s.color]) paintGradient(geo, GRAD[s.color]);
  const mat = bodyMaterial(s);
  const body = new THREE.Mesh(geo, mat); M.group.add(body); M.body = body; M.disp.push(geo, mat);
  M.height = geo.boundingBox.max.y; M.halfW = (geo.boundingBox.max.x - geo.boundingBox.min.x) / 2;
  // 버텍스 원본 + 이음새 짝(노멀 평균용)
  const P = geo.attributes.position; M.P0 = Float32Array.from(P.array); M.N0 = Float32Array.from(geo.attributes.normal.array);
  const map = new Map(), dup = [];
  if (!o.lite) for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + ',' + P.getY(i).toFixed(4) + ',' + P.getZ(i).toFixed(4); const a = map.get(k); if (a) a.push(i); else map.set(k, [i]); }
  map.forEach(v => { if (v.length > 1) dup.push(v); }); M.dup = dup;
  const ray = new THREE.Raycaster(), hitAt = (from, dir) => { ray.set(from, dir.normalize()); const h = ray.intersectObject(body, false)[0]; return h ? h.point : null; };
  body.updateMatrixWorld(true);
  const topP = hitAt(new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, -1, 0)); M.top = topP ? topP.y : M.height;
  // 곰돌이 귀
  if (s.shape === 'bear') [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(.32, 40, 28), mat); e.scale.z = .75; e.position.set(sd * .62, M.height * .88, -.05); M.group.add(e); M.disp.push(e.geometry); });
  // 파츠
  const trans = !!TRANS[s.base], r = rnd(97 + (s.parts || []).join('').length * 13);
  const SPOTS = [[-.24, .46, .16], [.26, .3, .1], [.02, .68, -.06]];
  M.parts = [];
  (s.parts || []).slice(0, 3).forEach((id, i) => {
    const pm = partMesh(id, r), sp = SPOTS[i];
    const c = new THREE.Vector3(sp[0] * M.halfW, sp[1] * M.height, sp[2] * M.halfW);
    if (trans) { pm.position.copy(c); pm.rotation.set(r() * .6 - .3, r() * 1.2 - .6, r() * .8 - .4); pm.scale.setScalar(pm.userData.spread ? 1.2 : 1.35); }
    else { const ctr = new THREE.Vector3(0, M.height * .5, 0), dir = c.clone().sub(ctr).setZ(Math.abs(c.z) + .55), hp = hitAt(ctr.clone().add(dir.clone().multiplyScalar(4)), dir.clone().negate()) || c;
      pm.position.copy(hp).add(dir.clone().normalize().multiplyScalar(-.03)); pm.lookAt(hp.clone().add(dir)); pm.scale.setScalar(pm.userData.spread ? .9 : 1.25); }
    pm.userData.home = pm.position.clone(); pm.userData.ph = r() * 6; M.group.add(pm); M.parts.push(pm);
  });
  // 사각 알갱이(속이 비치면 안에 작은 알갱이)
  if (s.texture === 'crunchy' && trans) {
    const n = 70, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.022, 0), new THREE.MeshPhysicalMaterial({ color:'#ffffff', roughness:.2, clearcoat:1 }), n), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) { d.position.set((r() - .5) * M.halfW * 1.2, M.height * (.2 + r() * .6), (r() - .5) * M.halfW); d.rotation.set(r() * 6, r() * 6, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    M.group.add(im); M.disp.push(im.geometry, im.material);
  }
  // 갤럭시 별빛
  if (s.color === 'galaxy') {
    const n = trans ? 240 : 160, pos = new Float32Array(n * 3), PA = geo.attributes.position, NA = geo.attributes.normal;
    for (let i = 0; i < n; i++) {
      if (trans) { pos[i*3] = (r() - .5) * M.halfW * 1.3; pos[i*3+1] = M.height * (.15 + r() * .7); pos[i*3+2] = (r() - .5) * M.halfW * 1.1; }
      else { const v = Math.floor(r() * PA.count); pos[i*3] = PA.getX(v) + NA.getX(v) * .01; pos[i*3+1] = PA.getY(v) + NA.getY(v) * .01; pos[i*3+2] = PA.getZ(v) + NA.getZ(v) * .01; }
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size:trans ? .11 : .07, map:SPRITE, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, color:'#fff6d8' }));
    pts.userData.points = 1; M.group.add(pts); M.stars = pts; M.disp.push(pg, pts.material);
  }
  // 겉 코팅
  const waxed = s.coat === 'wax' || s.coat === 'wax2';
  if (waxed && !o.broken) {
    const cc = crackCanvases(), a0 = s.coat === 'wax2' ? 178 : 145; drawCracks(cc, o.crack || 0, a0);
    const am = new THREE.CanvasTexture(cc.a), mm = new THREE.CanvasTexture(cc.m); mm.colorSpace = THREE.SRGBColorSpace;
    const sm = new THREE.MeshPhysicalMaterial({ color:'#fff6e6', map:mm, alphaMap:am, transparent:true, roughness:.35, sheen:.7, sheenColor:col('#fff'), clearcoat:.4, clearcoatRoughness:.3, depthWrite:false });
    const shell = new THREE.Mesh(geo, sm); const k = s.coat === 'wax2' ? 1.075 : 1.045; shell.scale.set(k, 1 + (k - 1) * .7, k); shell.position.y = -(k - 1) * .2; shell.renderOrder = 2;
    M.group.add(shell); M.shell = shell; M.crackCC = cc; M.crackA0 = a0; M.crackTex = [am, mm]; M.disp.push(sm, am, mm);
  }
  if (s.coat === 'sugar' || s.coat === 'shine') {
    const sugar = s.coat === 'sugar', n = sugar ? 380 : 300;
    const g2 = sugar ? new THREE.OctahedronGeometry(.026, 0) : new THREE.PlaneGeometry(.04, .04);
    const m2 = sugar ? new THREE.MeshPhysicalMaterial({ color:'#ffffff', roughness:.08, clearcoat:1, transmission:.3, thickness:.05, ior:1.55 }) : new THREE.MeshPhysicalMaterial({ color:'#ffd24a', metalness:1, roughness:.18, side:THREE.DoubleSide });
    const im = new THREE.InstancedMesh(g2, m2, n), PA = geo.attributes.position, idx = new Uint32Array(n), rot = [];
    for (let i = 0; i < n; i++) { let v; do { v = Math.floor(r() * PA.count); } while (PA.getY(v) < M.height * .06); idx[i] = v; rot.push([r() * 6, r() * 6, r() * 6, .6 + r() * .8]); }
    im.userData.idx = idx; im.userData.rot = rot; im.frustumCulled = false; M.group.add(im); M.coatIM = im; M.disp.push(g2, m2); placeCoat(M);
  }
  // 얼굴 (앞면 곡면 패치)
  const face = o.face || s.face;
  if (face && face !== 'none') {
    const fw = Math.min(1.12, M.halfW * 1.1), fh = fw * .5, cy = M.height * (s.shape === 'drop' ? .36 : s.shape === 'heart' ? .5 : .47);
    const pg = new THREE.PlaneGeometry(fw, fh, 16, 8), pp = pg.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i) + cy, h = hitAt(new THREE.Vector3(x, y, 6), new THREE.Vector3(0, 0, -1)); pp.setXYZ(i, x, y, (h ? h.z : M.halfW) + .012); }
    pg.computeVertexNormals();
    const fm = new THREE.MeshStandardMaterial({ map:faceTex(face), transparent:true, roughness:.45, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4 });
    const fmesh = new THREE.Mesh(pg, fm); fmesh.renderOrder = 3; M.group.add(fmesh); M.disp.push(pg, fm, fm.map); M.face = fmesh; M.F0 = Float32Array.from(pp.array);
  }
  // 꾸미기
  if (s.acc && s.acc !== 'none') { const ag = accGroup(s.acc, s, M.top, mat, M); M.group.add(ag); M.acc = ag; }
  return M;
}
function placeCoat(M) {
  const im = M.coatIM; if (!im) return; const PA = M.body.geometry.attributes.position, NA = M.body.geometry.attributes.normal, d = new THREE.Object3D(), n = new THREE.Vector3();
  im.userData.idx.forEach((v, i) => { const rr = im.userData.rot[i]; n.set(NA.getX(v), NA.getY(v), NA.getZ(v)); d.position.set(PA.getX(v) + n.x * .012, PA.getY(v) + n.y * .012, PA.getZ(v) + n.z * .012); d.lookAt(d.position.x + n.x, d.position.y + n.y, d.position.z + n.z); d.rotateZ(rr[2]); d.scale.setScalar(rr[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.instanceMatrix.needsUpdate = true;
}
function disposeModel(M) {
  if (!M) return;
  M.group.traverse(o => { if (o.geometry && !M.disp.includes(o.geometry)) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!M.disp.includes(m)) m.dispose(); }); } });
  M.disp.forEach(x => x && x.dispose && x.dispose());
  if (M.group.parent) M.group.parent.remove(M.group);
}

/* =========================================================
   말랑 물리: 누른 자리는 쏙, 주변은 불룩 + 전체 눌림(부피 보존) + 질감별 스프링
   ========================================================= */
let cur = null, curKey = '', phys = DEFAULT_PHYS;
const dents = [];          // {c:Vector3, n:Vector3, a, v, t(목표), r, held}
const SQ = { s:0, v:0, t:0 };   // 전체 눌림(+ 눌림 / − 늘어남)
let jitterUntil = 0, crackN = 0, isBroken = false;
function stepPhysics(dt) {
  const P = phys; let active = false;
  const held = dents.some(d => d.held);
  const k = held ? P.fk * .55 : P.k, c = held ? P.fc * .7 : P.c;
  for (let i = dents.length - 1; i >= 0; i--) {
    const d = dents[i], kk = d.held ? P.fk * .5 : P.k * 1.3, cc = d.held ? P.fc * .8 : P.c * 1.6;
    d.v += (kk * (d.t - d.a) - cc * d.v) * dt; d.a += d.v * dt;
    if (!d.held && Math.abs(d.a) < 1.5e-3 && Math.abs(d.v) < 1.2e-2) dents.splice(i, 1); else active = true;
  }
  SQ.t = held ? Math.max(...dents.filter(d => d.held).map(d => d.t)) * .55 : 0;
  SQ.v += (k * (SQ.t - SQ.s) - c * SQ.v) * dt; SQ.s += SQ.v * dt; SQ.s = Math.max(-.3, Math.min(.42, SQ.s));
  if (Math.abs(SQ.s) > 1e-3 || Math.abs(SQ.v) > 8e-3) active = true; else { SQ.s *= .9; }
  return active;
}
function applyDeform(now) {
  const M = cur; if (!M) return;
  const geo = M.body.geometry, P = geo.attributes.position, A = P.array, P0 = M.P0, N0 = M.N0, n = P.count;
  const jit = phys.jit && now < jitterUntil ? .007 : 0;
  if (!dents.length && !jit) { if (M.deformed) { A.set(P0); geo.attributes.normal.array.set(N0); P.needsUpdate = geo.attributes.normal.needsUpdate = true; M.deformed = false; if (M.coatIM) placeCoat(M); if (M.face) { M.face.geometry.attributes.position.array.set(M.F0); M.face.geometry.attributes.position.needsUpdate = true; } } return; }
  if (M.face) {     // 얼굴 패치도 같은 눌림 (패치 노멀은 앞쪽)
    const FA = M.face.geometry.attributes.position, F = FA.array, F0 = M.F0;
    for (let i = 0; i < FA.count; i++) { const x = F0[i*3], y = F0[i*3+1], z = F0[i*3+2]; let dx = 0, dy = 0, dz = 0;
      for (const d of dents) { const ex = x - d.c.x, ey = y - d.c.y, ez = z - d.c.z, q = Math.sqrt(ex*ex + ey*ey + ez*ez) / d.r; if (q > 3.2) continue; const f = Math.exp(-q * q), b = Math.exp(-(((q - 1.75) / .7) ** 2)) * .32; dx += -d.n.x * f * d.a; dy += -d.n.y * f * d.a; dz += -d.n.z * f * d.a + b * d.a; }
      F[i*3] = x + dx; F[i*3+1] = y + dy; F[i*3+2] = z + dz; }
    FA.needsUpdate = true;
  }
  for (let i = 0; i < n; i++) {
    const x = P0[i*3], y = P0[i*3+1], z = P0[i*3+2]; let dx = 0, dy = 0, dz = 0;
    for (const d of dents) {
      const ex = x - d.c.x, ey = y - d.c.y, ez = z - d.c.z, dist = Math.sqrt(ex*ex + ey*ey + ez*ez), q = dist / d.r;
      if (q > 3.2) continue;
      const f = Math.exp(-q * q), b = Math.exp(-(((q - 1.75) / .7) ** 2)) * .32;
      dx += -d.n.x * f * d.a + N0[i*3] * b * d.a; dy += -d.n.y * f * d.a + N0[i*3+1] * b * d.a; dz += -d.n.z * f * d.a + N0[i*3+2] * b * d.a;
    }
    if (jit) { const j = (Math.random() - .5) * jit; dx += N0[i*3] * j; dy += N0[i*3+1] * j; dz += N0[i*3+2] * j; }
    A[i*3] = x + dx; A[i*3+1] = y + dy; A[i*3+2] = z + dz;
  }
  P.needsUpdate = true; geo.computeVertexNormals();
  const NA = geo.attributes.normal.array;   // 구 이음새 노멀 맞추기
  for (const g of M.dup) { let sx = 0, sy = 0, sz = 0; for (const i of g) { sx += NA[i*3]; sy += NA[i*3+1]; sz += NA[i*3+2]; } const l = Math.hypot(sx, sy, sz) || 1; for (const i of g) { NA[i*3] = sx / l; NA[i*3+1] = sy / l; NA[i*3+2] = sz / l; } }
  M.deformed = true; if (M.coatIM) placeCoat(M);
}

/* =========================================================
   보여 주기 · 금 · 썸네일
   ========================================================= */
const sig = (s, o) => JSON.stringify([s.base, s.color, s.shape, s.texture, (s.parts || []).slice(0, 3), s.coat, o.face || s.face, s.acc, o.broken ? 1 : 0]);
function show(s, o = {}) {
  if (o.phys) phys = { ...DEFAULT_PHYS, ...o.phys };
  const k = sig(s, o);
  if (k !== curKey) {
    disposeModel(cur); cur = buildModel(s, o); curKey = k; squash.add(cur.group); dents.length = 0; SQ.s = SQ.v = 0;
    crackN = o.crack || 0; isBroken = !!o.broken; fitCamera(cur);
    popIn = 1;
  } else if ((o.crack || 0) !== crackN) setCrack(o.crack || 0, o.broken);
  wake();
}
function setCrack(n, broken) {
  if (!cur) return;
  if (broken && cur.shell) { burst(cur, 26, '#fffaf0'); cur.shell.visible = false; isBroken = true; wake(); return; }
  if (!cur.crackCC) return;
  const more = n > crackN; crackN = n; drawCracks(cur.crackCC, n, cur.crackA0); cur.crackTex.forEach(t => t.needsUpdate = true);
  if (more) burst(cur, 8, '#ffffff');
  wake();
}
function fitCamera(M) {
  const h = M.top + (M.acc ? .35 : 0), wide = M.acc && M.acc.userData.flap ? 1.25 : 1;
  CAM.look.set(0, TRAY_TOP + h * .5, 0); CAM.view.set(0, TRAY_TOP + h * .5 + .55, 4.6 + h * .9 * wide);
}
/* 반짝 조각 (금 갈 때 · 깨질 때) */
const bursts = [];
function burst(M, n, color) {
  const pos = new Float32Array(n * 3), vel = [], h = M.height;
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * .9 - .1; pos[i*3] = Math.cos(a) * M.halfW * .9; pos[i*3+1] = h * (.4 + Math.random() * .5); pos[i*3+2] = Math.sin(a) * M.halfW * .9; vel.push([Math.cos(a) * (1 + Math.random()), 1.5 + Math.random() * 2, Math.sin(a) * (1 + Math.random())]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size:.09, map:SPRITE, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, color }));
  squash.add(p); bursts.push({ p, vel, t:0 });
}

/* 썸네일 촬영: 썸네일 모델은 레이어 1에만 올려 미리보기(레이어 0)를 건드리지 않고 같은 캔버스에서 찍는다 */
const SNAPL = 1;
[key, rim].forEach(l => l.layers.enable(SNAPL)); scene.children.forEach(o => { if (o.isHemisphereLight) o.layers.enable(SNAPL); });
function snapModel(s, o) {
  const M = buildModel(s, { ...o, lite:true });
  M.group.traverse(x => x.layers.set(SNAPL));
  M.group.traverse(x => { if (x.userData.flap) x.userData.flap.forEach((w, i) => w.rotation.y = (i ? 1 : -1) * -.3); });
  const pivot = new THREE.Group(); pivot.position.y = TRAY_TOP; pivot.rotation.y = -.35; pivot.add(M.group); scene.add(pivot); M.pivot = pivot;
  const h = M.top + (M.acc ? .35 : 0), wide = M.acc && M.acc.userData.flap ? 1.3 : 1;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, TRAY_TOP + h * .5 + .35, (3.9 + h * .95) * wide); cam.lookAt(0, TRAY_TOP + h * .5, 0); cam.layers.set(SNAPL);
  M.cam = cam; return M;
}
function snapShoot(M, size) {
  const cvs = renderer.domElement, pw = cvs.width, ph = cvs.height, pr = renderer.getPixelRatio(), bg = scene.background;
  renderer.setPixelRatio(1); renderer.setSize(size, size, false);      // 미리보기 크기(숨겨져 있어도)와 상관없이 썸네일 크기로
  const out = document.createElement('canvas'); out.width = out.height = size; const og = out.getContext('2d');
  const mask = document.createElement('canvas'); mask.width = mask.height = size; const mg = mask.getContext('2d');
  let url = null;
  try {
    scene.background = new THREE.Color('#fff8fb'); renderer.render(scene, M.cam); og.drawImage(cvs, 0, 0, size, size);
    const hidden = []; M.group.traverse(x => { if (x.isPoints && x.visible) { hidden.push(x); x.visible = false; } });
    scene.background = new THREE.Color('#000'); scene.overrideMaterial = MASKMAT; renderer.render(scene, M.cam); scene.overrideMaterial = null; mg.drawImage(cvs, 0, 0, size, size);
    hidden.forEach(x => x.visible = true);
    const id = og.getImageData(0, 0, size, size), md = mg.getImageData(0, 0, size, size).data;
    let cover = 0; for (let i = 0; i < md.length; i += 4) { id.data[i + 3] = md[i]; if (md[i] > 60) cover++; }
    og.putImageData(id, 0, 0);
    if (cover > size * size * .01) url = out.toDataURL('image/png');   // 거의 빈 그림이면 실패(null) → 저장하지 않음
  } finally {
    scene.overrideMaterial = null; scene.background = bg;
    renderer.setPixelRatio(pr); renderer.setSize(Math.max(1, pw / pr), Math.max(1, ph / pr), false); sizeKey = '';
  }
  return url;
}
function snapFree(M) { scene.remove(M.pivot); disposeModel(M); wake(); }
function snapshot(s, o = {}) { const M = snapModel(s, o); try { return snapShoot(M, o.size || 320); } finally { snapFree(M); } }
/* 썸네일 굽기용: 셰이더를 먼저 백그라운드로 준비(compileAsync)한 뒤 찍어서 화면이 덜 멈춘다. 한 번에 하나씩. */
let snapChain = Promise.resolve();
function snapshotAsync(s, o = {}) {
  const job = snapChain.then(async () => {
    const M = snapModel(s, o);
    try { if (renderer.compileAsync) await renderer.compileAsync(scene, M.cam); return snapShoot(M, o.size || 320); }
    catch (e) { console.warn('snapshot', e); return null; }
    finally { snapFree(M); }
  });
  snapChain = job.catch(() => null); return job;
}
const MASKMAT = new THREE.MeshBasicMaterial({ color:0xffffff });

/* =========================================================
   손으로 만지기: 빈 곳·끌기 = 돌리기(관성), 톡·꾹 = 누른 자리 쏙
   ========================================================= */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ROT = { y:-.35, x:0, vy:0, vx:0 };
let drag = null, popIn = 0;
const ON = { press:null, release:null, rub:null };
function pick(ev) {
  const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); return cur ? ray.intersectObject(cur.body, false)[0] : null;
}
canvas.addEventListener('pointerdown', ev => {
  const h = pick(ev); try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
  drag = { id:ev.pointerId, x:ev.clientX, y:ev.clientY, lx:ev.clientX, ly:ev.clientY, t:performance.now(), mode:h ? 'press' : 'rot', moved:0 };
  if (h) {
    const lp = cur.body.worldToLocal(h.point.clone()), ln = h.face.normal.clone().normalize();
    const d = { c:lp, n:ln, a:0, v:0, t:phys.dep * (cur.height * .55), r:.32 + (phys.dep > .28 ? .1 : 0) + (cur.s.texture === 'fluffy' ? .08 : 0), held:true };
    dents.push(d); if (dents.length > 4) dents.shift(); drag.dent = d; jitterUntil = performance.now() + 260;
    ON.press && ON.press({ hit:true });
  } else { ROT.vy = 0; ROT.vx = 0; canvas.style.cursor = 'grabbing'; }
  wake();
});
canvas.addEventListener('pointermove', ev => {
  if (!drag || ev.pointerId !== drag.id) return;
  const dx = ev.clientX - drag.lx, dy = ev.clientY - drag.ly, now = performance.now(), dt = Math.max(1, now - drag.t);
  drag.moved += Math.abs(dx) + Math.abs(dy); drag.lx = ev.clientX; drag.ly = ev.clientY; drag.t = now;
  if (drag.mode === 'press') {
    if (Math.abs(ev.clientX - drag.x) > 14 || Math.abs(ev.clientY - drag.y) > 14) {     // 꾹 누른 채 크게 끌면 돌리기로 바꿈
      if (drag.dent) { drag.dent.held = false; drag.dent.t = 0; ON.release && ON.release(drag.dent.a / (cur.height * .55)); drag.dent = null; }
      drag.mode = 'rot';
    } else { jitterUntil = now + 120; if (drag.dent) drag.dent.t = phys.dep * cur.height * .62; ON.rub && ON.rub((Math.abs(dx) + Math.abs(dy)) / dt * 16); }
  }
  if (drag.mode === 'rot') { ROT.y += dx * .011; ROT.x = Math.max(-.45, Math.min(.35, ROT.x + dy * .004)); ROT.vy = dx * .011 / dt * 16; ROT.vx = 0; }
  wake();
});
const up = ev => {
  if (!drag || (ev && ev.pointerId !== drag.id)) return;
  if (drag.dent) { drag.dent.held = false; drag.dent.t = 0; ON.release && ON.release(drag.dent.a / (cur.height * .55)); }
  drag = null; canvas.style.cursor = 'grab'; wake();
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => canvas.addEventListener(t, up));

/* =========================================================
   그리기 루프: 움직일 때 60fps, 가만히 있으면 30fps로 숨쉬기만, 안 보이면 멈춤
   ========================================================= */
let raf = 0, last = 0, lastActive = 0, visible = true, sizeKey = '';
function resize() {
  const p = canvas.parentElement; if (!p) return false;
  const w = Math.round(p.clientWidth), h = Math.round(p.clientHeight), k = w + 'x' + h;
  if (w <= 2 || h <= 2) return false;            // 숨겨진 동안은 크기를 건드리지 않는다 (1×1로 줄면 썸네일이 빈 그림이 됨)
  if (k !== sizeKey) { sizeKey = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  return true;
}
function frame(now) {
  raf = 0; if (!visible || document.hidden || !canvas.isConnected) return;
  const dt = Math.min(1 / 30, (now - last) / 1000 || 1 / 60); last = now;
  if (!resize()) { schedule(400); return; }
  let active = stepPhysics(dt) || !!drag || bursts.length > 0 || popIn > .001;
  // 돌리기 관성
  if (!drag) { ROT.vy *= Math.pow(.05, dt); if (Math.abs(ROT.vy) > 1e-4) { ROT.y += ROT.vy; active = true; } }
  root.rotation.y += (ROT.y - root.rotation.y) * Math.min(1, dt * 14); root.rotation.x += (ROT.x - root.rotation.x) * Math.min(1, dt * 10);
  if (!drag) ROT.x *= Math.pow(.2, dt);
  // 카메라 맞추기
  camera.position.lerp(CAM.view, Math.min(1, dt * 6)); camera.lookAt(CAM.look);
  // 전체 눌림 (부피 보존) + 숨쉬기 + 처음 등장 통!
  const t = now / 1000, br = (!dents.length && !drag) ? Math.sin(t * 1.8) * .008 : 0;
  if (popIn > .001) popIn *= Math.pow(.004, dt);
  const sy = 1 - SQ.s - br - popIn * .25, sx = 1 / Math.sqrt(Math.max(.5, sy));
  squash.scale.set(sx, sy, sx);
  contact.scale.setScalar(.75 + (sx - 1) * 1.4 + (cur ? cur.halfW * .25 : 0)); contact.material.opacity = .7 + SQ.s * .5;
  applyDeform(now);
  // 파츠 유영 (투명 베이스일수록 크게)
  if (cur) {
    const fl = TRANS[cur.s.base] ? (cur.s.base === 'water' ? 1.5 : 1.1) : .15;
    cur.parts.forEach((p, i) => { const h = p.userData.home, ph = p.userData.ph; p.position.set(h.x + Math.sin(t * .9 + ph) * .025 * fl - SQ.v * .006 * fl, h.y + Math.sin(t * 1.3 + ph) * .03 * fl - SQ.s * .25 * fl, h.z + Math.cos(t * .8 + ph) * .02 * fl); p.rotation.z += Math.sin(t + ph) * .002 * fl; });
    if (cur.stars) cur.stars.material.opacity = .75 + Math.sin(t * 3) * .25;
    if (cur.acc) { const u = cur.acc.userData; if (u.bob) u.bob.position.y = cur.top + .38 + Math.sin(t * 2) * .03; if (u.flap) u.flap.forEach((w, i) => w.rotation.y = (i ? 1 : -1) * (-.3 - Math.sin(t * (cur.s.acc === 'butterfly' ? 6 : 3)) * .22)); if (u.wand) u.wand.rotation.y = t * 1.5; }
    if (cur.face) cur.face.visible = true;
  }
  // 반짝 조각
  for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.t += dt; const a = b.p.geometry.attributes.position; b.vel.forEach((v, k) => { v[1] -= 6 * dt; a.setXYZ(k, a.getX(k) + v[0] * dt, a.getY(k) + v[1] * dt, a.getZ(k) + v[2] * dt); }); a.needsUpdate = true; b.p.material.opacity = Math.max(0, 1 - b.t / .9); if (b.t > .9) { squash.remove(b.p); b.p.geometry.dispose(); b.p.material.dispose(); bursts.splice(i, 1); } }
  renderer.render(scene, camera);
  if (active) lastActive = now;
  schedule(now - lastActive < 1500 ? 0 : 33);
}
let tm = 0;
function schedule(ms) { if (raf || tm) return; if (ms) tm = setTimeout(() => { tm = 0; raf = requestAnimationFrame(frame); }, ms); else raf = requestAnimationFrame(frame); }
function wake() { if (tm) { clearTimeout(tm); tm = 0; } lastActive = performance.now(); schedule(0); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) wake(); }) : null;
if (io) io.observe(canvas);
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); console.warn('M3D context lost'); window.M3D && (window.M3D.ok = false); document.dispatchEvent(new CustomEvent('m3d-lost')); });

function attach(el) {
  if (!el) return; if (canvas.parentElement !== el) { el.appendChild(canvas); sizeKey = ''; }
  if (io) { io.disconnect(); io.observe(canvas); } visible = true; wake();
}

window.M3D = { ok:true, attach, show, setCrack, snapshot, snapshotAsync, on:ON, canvas, wake, _debug:{ scene, renderer, get cur() { return cur; }, dents, SQ, ROT } };
document.dispatchEvent(new CustomEvent('m3d-ready'));
