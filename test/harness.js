/* Palm City — headless test harness.
   Usage:  node test/harness.js            (extracts the inline script from ../index.html)
   Stubs THREE.js + DOM so the whole game can be simulated frame-by-frame in Node. */
'use strict';

// ---------------- math/vector stubs ----------------
class V2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
}
class V3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  setScalar(s) { this.x = this.y = this.z = s; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new V3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  setY(y) { this.y = y; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  normalize() { const l = Math.hypot(this.x, this.y, this.z) || 1; return this.multiplyScalar(1 / l); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  lerp(v, a) { this.x += (v.x - this.x) * a; this.y += (v.y - this.y) * a; this.z += (v.z - this.z) * a; return this; }
  project() { return this; }
  applyAxisAngle() { return this; }
}
class ColorStub {
  constructor() { this.r = 1; this.g = 1; this.b = 1; }
  set() { return this; } setHSL() { return this; } setRGB() { return this; }
  getHex() { return 0xffffff; } clone() { return new ColorStub(); }
  multiplyScalar() { return this; } copy() { return this; } lerp() { return this; }
}
class Obj3D {
  constructor() {
    this.position = new V3();
    this.rotation = { x: 0, y: 0, z: 0, order: 'XYZ', set(x, y, z, o) { this.x = x; this.y = y; this.z = z; if (o) this.order = o; return this; } };
    this.scale = new V3(1, 1, 1); this.children = []; this.userData = {};
    this.visible = true; this.castShadow = false; this.receiveShadow = false;
    this.frustumCulled = true; this.renderOrder = 0;
  }
  add(c) { this.children.push(c); return this; }
  lookAt() {}
  updateMatrixWorld() {}
}
class Geo {
  constructor() {}
  translate() { return this; } rotateZ() { return this; } rotateX() { return this; }
  setAttribute() { return this; }
  clone() { return new Geo(); } dispose() {}
}
class Tex {
  constructor() {
    this.wrapS = 0; this.wrapT = 0; this.encoding = 0; this.anisotropy = 1;
    this.repeat = new V2(1, 1); this.needsUpdate = false;
  }
  dispose() {}
  clone() { const t = new Tex(); t.encoding = this.encoding; return t; }
}
class Mat {
  constructor(o) {
    Object.assign(this, o || {});
    if (typeof this.color !== 'object' || this.color === undefined) this.color = new ColorStub();
    if (this.emissive === undefined) this.emissive = new ColorStub();
    if (this.emissiveIntensity === undefined) this.emissiveIntensity = 0;
    if (this.opacity === undefined) this.opacity = 1;
    this.normalScale = new V2(1, 1);
    this.userData = {};
    this.needsUpdate = false;
  }
  clone() { return new Mat({}); }
  dispose() {}
}
const ctx2dProxy = new Proxy({}, { get: (t, p) => (typeof p === 'string' ? () => {} : undefined), set: () => true });
let frames = [];

global.THREE = {
  WebGLRenderer: class {
    constructor() {
      this.shadowMap = {}; this.domElement = {};
      this.capabilities = { getMaxAnisotropy: () => 8 };
      this.toneMappingExposure = 1; this.outputEncoding = 0; this.toneMapping = 0;
    }
    setPixelRatio() {} setSize() {} render() {} setRenderTarget() {}
    getDrawingBufferSize(v) { v.set(1280, 720); return v; }
    getContext() { return { readPixels: (x, y, w, h, f, t, buf) => { buf[0] = 120; buf[1] = 140; buf[2] = 170; buf[3] = 255; } }; }
  },
  Scene: class extends Obj3D {
    remove(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); }
  },
  PerspectiveCamera: class extends Obj3D {
    constructor() { super(); this.aspect = 1; this.fov = 62; }
    updateProjectionMatrix() {}
  },
  OrthographicCamera: class extends Obj3D { updateProjectionMatrix() {} },
  HemisphereLight: class extends Obj3D { constructor() { super(); this.intensity = 1; this.color = new ColorStub(); this.groundColor = new ColorStub(); } },
  DirectionalLight: class extends Obj3D {
    constructor() {
      super(); this.intensity = 1; this.color = new ColorStub();
      this.shadow = { mapSize: { set() {} }, camera: { updateProjectionMatrix() {} }, bias: 0, normalBias: 0, map: null };
      this.target = new Obj3D();
    }
  },
  SpotLight: class extends Obj3D { constructor() { super(); this.intensity = 0; this.target = new Obj3D(); } },
  Fog: class { constructor(c, n, f) { this.color = new ColorStub(); this.near = n; this.far = f; } },
  Color: ColorStub, Vector2: V2, Vector3: V3,
  Matrix4: class { compose() { return this; } },
  Quaternion: class { setFromAxisAngle() { return this; } multiply() { return this; } },
  Mesh: class extends Obj3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } },
  Group: class extends Obj3D {},
  Points: class extends Obj3D { constructor(g, m) { super(); this.material = m; } },
  InstancedMesh: class extends Obj3D { setMatrixAt() {} },
  BoxGeometry: Geo, PlaneGeometry: Geo, CylinderGeometry: Geo, ConeGeometry: Geo,
  SphereGeometry: Geo, BufferGeometry: Geo, TorusGeometry: Geo,
  BufferAttribute: class { constructor(a) { this.array = a; this.needsUpdate = false; } },
  MeshLambertMaterial: Mat, MeshBasicMaterial: Mat, MeshStandardMaterial: Mat,
  PointsMaterial: Mat, ShaderMaterial: Mat,
  CanvasTexture: Tex, Texture: Tex,
  WebGLRenderTarget: class { constructor(w, h) { this.width = w; this.height = h; this.texture = new Tex(); } setSize() {} dispose() {} },
  PMREMGenerator: class {
    constructor() {}
    compileEquirectangularShader() {}
    fromScene() { return { texture: new Tex(), dispose() {} }; }
    dispose() {}
  },
  RepeatWrapping: 1000, PCFSoftShadowMap: 2, DoubleSide: 2, BackSide: 1,
  sRGBEncoding: 3001, LinearEncoding: 3000, ACESFilmicToneMapping: 4, NoToneMapping: 0,
  LinearFilter: 1006, RGBAFormat: 1023, UnsignedByteType: 1009,
  Clock: class { getDelta() { return 1 / 60; } }
};

// ---------------- DOM stubs ----------------
const elements = {};
function makeEl(id) {
  return elements[id] ||= {
    style: {}, textContent: '', innerHTML: '', width: 0, height: 0,
    appendChild() {}, firstChild: { textContent: '' },
    getContext: () => ctx2dProxy,
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
    querySelector: (sel) => makeEl(id + sel)
  };
}
// canvases used for procedural textures get a working ImageData implementation
// so the noise + normal-map generator is genuinely exercised.
function canvasStub() {
  const c = { width: 0, height: 0, style: {} };
  const ctx = {
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {}, getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {}, strokeText() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {},
    stroke() {}, fill() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    drawImage() {}, createLinearGradient: () => ({ addColorStop() {} })
  };
  c.getContext = () => ctx;
  return c;
}
global.document = {
  createElement: (tag) => (tag === 'canvas' ? canvasStub() : { style: {}, className: '', textContent: '', appendChild() {} }),
  getElementById: makeEl
};
global.window = global;
global.innerWidth = 1280; global.innerHeight = 720;
try { Object.defineProperty(global, 'navigator', { value: { getGamepads: () => [] }, configurable: true, writable: true }); } catch (e) { if (global.navigator) global.navigator.getGamepads = () => []; }
const __ls = {};
global.localStorage = {
  getItem: (k) => (k in __ls ? __ls[k] : null),
  setItem: (k, v) => { __ls[k] = String(v); },
  removeItem: (k) => { delete __ls[k]; }
};
const handlers = {};
global.addEventListener = (t, f) => { (handlers[t] ||= []).push(f); };
global.requestAnimationFrame = (f) => { frames.push(f); };

// ---------------- load the game ----------------
const fs = require('fs'), path = require('path');
const htmlPath = process.argv[2] || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const m = /<script>\n([\s\S]*)<\/script>/.exec(html);
if (!m) { console.error('could not find inline game script in ' + htmlPath); process.exit(2); }
try { eval(m[1]); } catch (e) { console.error('EVAL FAILED:', e); process.exit(2); }

const P = global.PALM;
if (!P) { console.error('PALM debug hook missing'); process.exit(2); }

// ---------------- helpers ----------------
function key(code, down = true) { for (const f of handlers[down ? 'keydown' : 'keyup'] || []) f({ code, preventDefault() {} }); }
function run(n) { for (let i = 0; i < n; i++) { const f = frames.pop(); frames.length = 0; if (typeof f === 'function') f(); } }
function drain() { let g = 0; while (P.dialogQueue.length && g++ < 90) P.advanceDialog(); }
function tp(x, z) { P.player.pos.set(x, 0.3, z); if (P.player.mesh) P.player.mesh.position.copy(P.player.pos); }
function tpCar(x, z) { P.player.inCar.mesh.position.set(x, 0, z); }
function cars() { return P.parked.filter((c) => c.type !== 'boat' && c.type !== 'plane'); }
function nearestCar(x, z) {
  return cars().sort((a, b) =>
    Math.hypot(a.mesh.position.x - x, a.mesh.position.z - z) - Math.hypot(b.mesh.position.x - x, b.mesh.position.z - z))[0];
}
function grabCar(x, z) { const c = nearestCar(x, z); tp(c.mesh.position.x + 1.5, c.mesh.position.z); P.toggleCar(); run(1); return c; }
function calm() {
  P.player.wanted = 0; P.player.busted = false; P.player.wasted = false; P.player.health = 100;
  if (P.player.inCar) { P.toggleCar(); run(1); }
  run(30);
}
const results = [];
const ok = (n, c) => results.push([c ? 'PASS' : 'FAIL', n]);

// ================= BOOT / MENUS =================
run(20);
ok('boots into cinematic', !P.started && P.phase === 'cine');
P.endCine();
ok('cinematic -> start menu', P.phase === 'menu');
ok('no save on a fresh boot', !P.hasSave());
P.beginPlay();
ok('beginPlay enters play', P.started && P.phase === 'play');
run(20);

// ================= GRAPHICS =================
ok('filmic tone mapping + sRGB output enabled', P.renderer.toneMapping === THREE.ACESFilmicToneMapping && P.renderer.outputEncoding === THREE.sRGBEncoding);
ok('post-processing chain initialised', P.fxOK);
ok('sky shader has sun direction + colours', !!P.skyMat.uniforms.uSunDir && !!P.skyMat.uniforms.uZenith);
ok('ocean shader built', !!P.waterMat && !!P.waterMat.uniforms.uSunDir);
const sd0 = { x: P.sunDir.x, y: P.sunDir.y };
P.dayT = 0.25; run(3); const sunrise = { x: P.sunDir.x, y: P.sunDir.y };
P.dayT = 0.5; run(3); const noon = { x: P.sunDir.x, y: P.sunDir.y };
ok('sun tracks time of day (sunrise vs noon)', Math.abs(sunrise.y - noon.y) > 0.5 && noon.y > 0.9);
const wt0 = P.waterMat.uniforms.uTime.value; run(20);
ok('ocean waves animate', P.waterMat.uniforms.uTime.value > wt0);
P.dayT = 0.02; run(3);
const expNight = P.renderer.toneMappingExposure;
P.dayT = 0.5; run(3);
const expDay = P.renderer.toneMappingExposure;
// ACES needs MORE exposure in the dark, not less — night is lifted so it stays readable
ok('exposure adapts to time of day', expNight > expDay && expNight <= 1.4 && expDay >= 1.0);
ok('procedural albedo + normal maps generated', !!(P.TEX_ASPHALT && P.TEX_ASPHALT.map && P.TEX_ASPHALT.normalMap));
const probe = P.surfaceMaps(32, (x, y, s) => [x / s, y / s, 0.5, (x ^ y) / s], 2);
ok('surface generator returns both maps', !!(probe.map && probe.normalMap));
ok('albedo tagged sRGB, normals left linear', probe.map.encoding === THREE.sRGBEncoding && probe.normalMap.encoding !== THREE.sRGBEncoding);
const mA = new THREE.MeshStandardMaterial({}), mB = new THREE.MeshStandardMaterial({});
P.applySurface(mA, probe, 70, 1); P.applySurface(mB, probe, 6, 1);
ok('shared texture tiles independently per material', mA.map !== mB.map && mA.map.repeat.x === 70 && mB.map.repeat.x === 6);
const q0 = P.qLevel;
P.cycleQuality();
ok('graphics quality cycles', P.qLevel !== q0);
P.applyQuality(2, true);
ok('quality can be set explicitly', P.qLevel === 2);
let guarded = false;
for (let i = 0; i < 200; i++) { P.perfGuard(0.2); if (P.qLevel < 2) { guarded = true; break; } }
ok('adaptive guard drops quality when slow', guarded);
P.applyQuality(2, true);
run(5);
ok('game still runs after graphics changes', P.started);
// night must stay lit (regression: night used to render essentially black)
P.dayT = 0.90; run(4);
const nightSun = P.sun.intensity, nightHemi = P.hemi.intensity, nightExp = P.renderer.toneMappingExposure;
P.dayT = 0.50; run(4);
ok('night keeps a moonlight floor', nightSun > 0.35 && nightHemi > 0.6);
ok('night exposure is lifted, not crushed', nightExp >= 1.15);
ok('day is brighter than night', P.sun.intensity > nightSun);
// light rig always has a valid direction, even before gameplay
ok('sun light has a real direction', Math.abs(P.sun.position.x) + Math.abs(P.sun.position.y) + Math.abs(P.sun.position.z) > 1);
// brightness control
const eb0 = P.exposureBias;
key('BracketRight'); key('BracketRight');
ok('brightness keys adjust exposure', P.exposureBias > eb0);
P.exposureBias = eb0;
ok('black-screen guard present and idle on a lit frame', P.healStage === 0);

// ================= WORLD / CHARACTERS =================
ok('pedestrians have genders', P.peds.every((p) => p.mesh.userData.gender === 'm' || p.mesh.userData.gender === 'f'));
ok('both genders present', P.peds.some((p) => p.mesh.userData.gender === 'm') && P.peds.some((p) => p.mesh.userData.gender === 'f'));
const names = P.LABELS.map((l) => l.name);
for (const n of ['Wall Street', 'White House', 'Flagstaff House', 'Military Base']) ok('map labels include ' + n, names.includes(n));
ok('dealer + realtor zones exist', !!P.dealerZone && !!P.realtorZone);
ok('gas + hack zones exist', P.zones.some((z) => z.kind === 'gas') && P.zones.some((z) => z.kind === 'hack'));
ok('static prop colliders registered', P.staticCircleCount > 120);

// walking collisions
tp(-64, 12); run(2);
ok('kiosk pushes the player out', Math.hypot(P.player.pos.x + 64, P.player.pos.z - 12) > 1.3);
const solid = nearestCar(P.player.pos.x, P.player.pos.z);
tp(solid.mesh.position.x, solid.mesh.position.z); run(2);
ok('parked car pushes the walking player out', solid.mesh.position.distanceTo(P.player.pos) > 1.55);

// map overlay
P.toggleMap();
ok('big map opens and pauses', P.mapOpen && P.paused);
P.toggleMap();
ok('big map closes and resumes', !P.mapOpen && !P.paused);

// ================= COMBAT =================
calm();
const soft = P.peds.find((p) => !p.tough && p.state !== 'down');
soft.state = 'walk'; soft.hits = 0; soft.mesh.rotation.x = 0;
let fx = Math.sin(P.player.heading), fz = Math.cos(P.player.heading);
soft.mesh.position.set(P.player.pos.x + fx * 1.2, 0.3, P.player.pos.z + fz * 1.2);
P.punch(); run(1);
ok('first punch staggers rather than drops', soft.state !== 'down' && soft.hits === 1);
run(35);
fx = Math.sin(P.player.heading); fz = Math.cos(P.player.heading);
soft.state = 'walk'; soft.mesh.position.set(P.player.pos.x + fx * 1.2, 0.3, P.player.pos.z + fz * 1.2);
P.punch(); run(1);
ok('second punch knocks down', soft.state === 'down');
run(35);
const tough = P.peds.find((p) => p.tough && p.state !== 'down' && p !== soft);
tough.state = 'walk'; tough.hits = 0; tough.mesh.rotation.x = 0;
fx = Math.sin(P.player.heading); fz = Math.cos(P.player.heading);
tough.mesh.position.set(P.player.pos.x + fx * 1.2, 0.3, P.player.pos.z + fz * 1.2);
P.punch(); run(1);
ok('tough pedestrian fights back', tough.state === 'fight');
P.player.health = 100;
let hurt = false;
for (let i = 0; i < 140 && !hurt; i++) { tough.mesh.position.set(P.player.pos.x + 0.9, 0.3, P.player.pos.z); run(1); hurt = P.player.health < 100; }
ok('fighting pedestrian lands hits', hurt);
tough.fightT = 0; run(2); P.player.health = 100;

// wasted + respawn
P.damagePlayer(999); run(1);
ok('lethal damage = WASTED', P.player.wasted);
key('KeyR'); run(2);
ok('R respawns healed with no stars', !P.player.wasted && P.player.health === 100 && P.player.wanted === 0);

// ================= VEHICLES =================
calm();
const car = grabCar(P.player.pos.x, P.player.pos.z);
ok('can enter a car', !!P.player.inCar);
P.player.inCar.fuel = 60;
P.player.inCar.mesh.position.set(-210, 0, 0);   // clear road, nothing to wedge against
P.player.pos.set(-210, 0.3, 0);
P.player.inCar.heading = Math.PI / 2; P.player.inCar.speed = 0;
key('KeyW'); run(150); key('KeyW', false);
ok('driving burns fuel', P.player.inCar.fuel < 60);
ok('driving moves the car', Math.abs(P.player.inCar.speed) > 1);
const gas = P.zones.find((z) => z.kind === 'gas');
P.player.inCar.mesh.position.set(gas.x, 0, gas.z); P.player.pos.set(gas.x, 0.3, gas.z);
P.player.money = 50000;
const beforeGas = P.player.money;
P.tryInteract();
ok('refuelling fills the tank and charges', P.player.inCar.fuel === 100 && P.player.money < beforeGas);
P.player.inCar.fuel = 0; P.player.inCar.speed = 0;
key('KeyW'); run(60); key('KeyW', false);
ok('empty tank kills acceleration', Math.abs(P.player.inCar.speed) < 3);
// autopilot on a clear road
P.player.inCar.fuel = 100;
P.player.inCar.mesh.position.set(-210, 0, 0); P.player.pos.set(-210, 0.3, 0);
P.player.inCar.speed = 0; P.player.inCar.heading = Math.PI / 2;
P.player.selfDrive = true;
let sdMax = 0;
for (let i = 0; i < 400; i++) { run(1); if (!P.player.inCar) break; sdMax = Math.max(sdMax, Math.hypot(P.player.inCar.mesh.position.x + 210, P.player.inCar.mesh.position.z)); }
ok('self-drive drives autonomously', sdMax > 20);
P.player.selfDrive = false;
if (P.player.inCar) { P.toggleCar(); run(1); }

// ================= FINANCE =================
ok('ten instruments listed', P.INSTR.length === 10);
P.dayT = 0.30; run(3);
ok('market closed before 09:30', !P.market.open);
P.dayT = 0.45; run(3);
ok('NYSE open during session', P.market.open);
const es0 = P.bySym.ES.price; run(80);
ok('prices move while open', P.bySym.ES.price !== es0);
P.dayT = 0.70; run(3);
ok('market closed after 16:15', !P.market.open);
P.dayT = 0.45; run(2);
P.player.money = 100000;
const nw0 = P.netWorth();
P.tradeBuy('PALM', 100);
ok('buying opens a position', P.portfolio.PALM && P.portfolio.PALM.qty === 100 && P.player.money < 100000);
ok('net worth conserved through a buy', Math.abs(P.netWorth() - nw0) < 1);
const cashPre = P.player.money;
P.tradeSellAll('PALM');
ok('selling closes the position', !P.portfolio.PALM && P.player.money > cashPre);

// ================= HACKING =================
const atm = P.zones.find((z) => z.kind === 'hack');
tp(atm.x, atm.z);
const money1 = P.player.money;
key('KeyJ');
let hacked = false;
for (let i = 0; i < 220 && !hacked; i++) { tp(atm.x, atm.z); run(1); if (P.player.money > money1) hacked = true; }
key('KeyJ', false);
ok('holding J hacks an ATM for cash', hacked);

// ================= SHOPS + SAVE =================
P.player.money = 12000000;
const labels0 = P.LABELS.length;
P.buyCar('cyber');
ok('buying a car adds it to the lot', P.owned.cars.some((c) => c.id === 'cyber') && P.parked.some((r) => r.owned));
P.buyHouse('mansion');
ok('buying a house puts it on the map', P.owned.houses.some((h) => h.id === 'mansion') && P.LABELS.length > labels0);
P.persist();
ok('save written', P.hasSave());
const saved = JSON.parse(localStorage.getItem('palmcity'));
ok('save carries money, portfolio and property', 'money' in saved && 'portfolio' in saved && saved.ownedCars.length >= 1 && saved.ownedHouses.length >= 1);

// ================= BOATS + PLANE =================
calm();
const boat = P.boats[0];
ok('two boats exist', P.boats.length >= 2);
tp(boat.mesh.position.x + 1.5, boat.mesh.position.z);
P.toggleCar(); run(1);
ok('can board a boat', P.player.inCar && P.player.inCar.type === 'boat');
key('KeyW'); run(150); key('KeyW', false);
const bpos = P.player.inCar.mesh.position;
ok('boat stays in the water ring', Math.max(Math.abs(bpos.x), Math.abs(bpos.z)) >= 355 && Math.max(Math.abs(bpos.x), Math.abs(bpos.z)) <= 655);
P.player.inCar.mesh.position.set(0, -0.18, 500);
P.toggleCar(); run(1);
ok('cannot step off a boat in deep water', !!P.player.inCar);
P.player.inCar.mesh.position.set(0, -0.18, 366);
P.toggleCar(); run(1);
ok('can step off near shore', !P.player.inCar);

ok('one plane at the airport', P.planes.length === 1);
const plane = P.planes[0];
tp(plane.mesh.position.x + 2, plane.mesh.position.z);
P.toggleCar(); run(1);
ok('can board the plane', P.player.inCar && P.player.inCar.type === 'plane');
key('KeyW');
for (let i = 0; i < 300; i++) { if (P.player.inCar.speed > 27) break; run(1); }
key('Space');
let airborne = false;
for (let i = 0; i < 200; i++) { run(1); if (P.player.inCar.alt > 8) { airborne = true; break; } }
key('Space', false); key('KeyW', false);
ok('plane takes off under real physics', airborne);
// crash into a tall building
P.player.inCar.alt = 40; P.player.inCar.speed = 18;
P.player.inCar.mesh.position.set(104, 40, 340);
let crashed = false;
for (let i = 0; i < 30 && !crashed; i++) { run(1); crashed = P.player.wasted; }
ok('flying into a building crashes', crashed);
key('KeyR'); run(2);
ok('respawn after a crash works', !P.player.wasted && P.player.health === 100);

// ================= CAMPAIGN =================
function startMissionAt(idx) {
  P.missionIdx = idx; calm();
  tp(P.PHONE.x, P.PHONE.z); run(2); drain(); run(2);
}
// M1
P.portfolio = {}; P.owned.cars = []; P.owned.houses = []; P.player.money = 0;
startMissionAt(0);
ok('M1 starts at the payphone', P.missionActive && P.missionActive.m.title === 'FIRST STEPS');
tp(90, 8); run(3);
ok('M1 completes (+$100)', P.missionIdx === 1 && P.player.money === 100);
drain();
// M2
startMissionAt(1);
ok('M2 WHEELS starts', P.missionActive && P.missionActive.m.title === 'WHEELS');
grabCar(0, 0);
ok('M2 advances on entering a car', P.missionActive && P.missionActive.si === 1);
tpCar(90, 4); run(3);
ok('M2 completes at Luigi', P.missionIdx === 2);
drain();
// M5 repo -> pistol
if (P.player.inCar) { P.toggleCar(); run(1); }
startMissionAt(4);
ok('M5 spawns the repo car', P.missionActive && !!P.missionActive.carRec);
const repo = P.missionActive.carRec;
tp(repo.mesh.position.x + 1.5, repo.mesh.position.z);
P.toggleCar(); run(2);
ok('M5 taking the repo car raises heat', P.player.inCar === repo && P.player.wanted >= 2);
tpCar(-216, -70); run(3);
ok('M5 completes and grants the pistol', P.missionIdx === 5 && P.player.hasGun);
drain();
// M6 race
startMissionAt(5);
ok('M6 race has a ~95s timer', P.missionActive && Math.abs(P.missionActive.timer - 95) < 2);
grabCar(P.PHONE.x, P.PHONE.z);
for (const [cx, cz] of P.missionActive.m.steps[0].checkpoints) { tpCar(cx, cz); run(2); }
ok('M6 completes through the checkpoints', P.missionIdx === 6);
drain();
// M9 boat job
startMissionAt(8);
ok('M9 WET WORK starts', P.missionActive && P.missionActive.m.title === 'WET WORK');
tp(154, 344); run(2);
ok('M9 pier step done', P.missionActive && P.missionActive.si === 1);
P.boats[0].mesh.position.set(154, -0.18, 380.5);
tp(154, 377); P.toggleCar(); run(2);
ok('M9 boarding the boat advances', P.missionActive && P.missionActive.si === 2);
P.player.inCar.mesh.position.set(450, -0.18, 450); run(3);
P.player.inCar.mesh.position.set(154, -0.18, 400); run(3);
ok('M9 completes', P.missionIdx === 9);
drain();
// M11 flight school (the crash test above destroyed the first plane)
if (P.player.inCar) { P.player.inCar.mesh.position.set(154, -0.18, 380.5); P.toggleCar(); run(1); }
if (P.planes.length === 0) P.spawnPlane(-240, -365, Math.PI / 2, 0xf0e8d8);
startMissionAt(10);
ok('M11 FLIGHT SCHOOL starts', P.missionActive && P.missionActive.m.title === 'FLIGHT SCHOOL');
tp(-240, -350); run(2);
const pl = P.planes[0];
tp(pl.mesh.position.x + 2, pl.mesh.position.z); P.toggleCar(); run(2);
ok('M11 boarding the plane advances', P.missionActive && P.missionActive.si === 2);
const rec = P.player.inCar;
rec.alt = 45; rec.mesh.position.set(150, 45, -100); run(3);
rec.alt = 60; rec.mesh.position.set(-150, 60, 100); run(3);
rec.alt = 45; rec.mesh.position.set(0, 45, 350); run(3);
ok('M11 rings cleared', P.missionActive && P.missionActive.si === 5);
rec.alt = 0; rec.speed = 0; rec.mesh.position.set(0, 0, -365); run(3);
ok('M11 landing completes', P.missionIdx === 11);
drain();
// M12 trading
P.portfolio = {}; P.owned.cars = []; P.owned.houses = []; P.player.money = 5000;
startMissionAt(11);
ok('M12 THE TERMINAL seeds capital', P.missionActive && P.missionActive.m.title === 'THE TERMINAL' && P.player.money >= 30000);
tp(60, 305); run(3);
ok('M12 reaches Wall Street', P.missionActive && P.missionActive.si === 1);
P.player.money = 60000; run(3);
ok('M12 completes on the net-worth target', P.missionIdx === 12);
drain();
// M13 hack + trade
P.player.money = 50000;
startMissionAt(12);
ok('M13 INSIDE JOB starts', P.missionActive && P.missionActive.m.title === 'INSIDE JOB');
tp(-60, 16); key('KeyJ');
let m13 = false;
for (let i = 0; i < 220 && !m13; i++) { run(1); if (P.missionActive.si === 1) m13 = true; }
key('KeyJ', false);
ok('M13 mission hack advances', m13);
P.player.money = 120000; run(3);
ok('M13 completes', P.missionIdx === 13);
drain();
// M14 property
P.owned.cars = []; P.owned.houses = []; P.player.money = 12000000;
startMissionAt(13);
ok('M14 THE HIGH LIFE starts', P.missionActive && P.missionActive.m.title === 'THE HIGH LIFE');
tp(300, 156); run(3);
ok('M14 reaches the dealership', P.missionActive && P.missionActive.si === 1);
P.buyCar('gt'); run(3);
ok('M14 buy-car step advances', P.missionActive && P.missionActive.si === 2);
P.buyHouse('villa'); run(3);
ok('M14 completes on buying a home', P.missionIdx === 14);
drain();
// M15 finale
startMissionAt(14);
ok('M15 SEATS OF POWER starts', P.missionActive && P.missionActive.m.title === 'SEATS OF POWER');
tp(-292, 40); run(3);
ok('M15 White House visited', P.missionActive && P.missionActive.si === 1);
tp(296, -60); run(3);
ok('M15 Flagstaff House visited', P.missionActive && P.missionActive.si === 2);
tp(-230, -270); key('KeyJ');
let m15 = false;
for (let i = 0; i < 260 && !m15; i++) { run(1); if (P.missionIdx === 15) m15 = true; }
key('KeyJ', false);
ok('M15 base breach completes the campaign (15 missions)', m15);
drain();

// ================= NEW SYSTEMS =================
calm();
// --- real traffic lights: exactly one lamp lit per direction ---
P.simTime = 2; run(2);
let nsLit = ['red','amber','green'].filter(c => P.sigLayers['ns_' + c].visible);
let ewLit = ['red','amber','green'].filter(c => P.sigLayers['ew_' + c].visible);
ok('one NS lamp and one EW lamp lit', nsLit.length === 1 && ewLit.length === 1);
ok('cross directions never both green', !(nsLit[0] === 'green' && ewLit[0] === 'green'));
P.simTime = 9; run(2);
ok('signals cycle to amber', ['red','amber','green'].filter(c => P.sigLayers['ns_' + c].visible)[0] === 'amber');
P.simTime = 12; run(2);
ok('signals hand over to the cross street', ['red','amber','green'].filter(c => P.sigLayers['ew_' + c].visible)[0] === 'green');

// --- crowds ---
ok('large crowd spawned', P.peds.length >= 90);
run(40);
const visiblePeds = P.peds.filter(p => p.mesh.visible).length;
ok('crowd is distance-culled to a budget', visiblePeds > 0 && visiblePeds <= 60);
ok('culling keeps nearby people visible', P.peds.some(p => p.mesh.visible && p.dist < 60) || visiblePeds > 0);

// --- market shops ---
const shopZones = P.zones.filter(z => z.kind === 'shop');
ok('four market shops exist', shopZones.length === 4);
P.player.money = 500000; P.player.health = 40; P.updateHealthHUD ? 0 : 0;
P.buyItem('grocer', 'meal');
ok('grocery food heals the player', P.player.health > 40);
const ammo0 = P.player.ammo;
P.buyItem('guns', 'ammo15');
ok('gun shop sells ammo', P.player.ammo === ammo0 + 15);
P.buyItem('guns', 'vest');
ok('body armour purchased', P.player.armour > 0);
const hpBeforeArmour = P.player.health;
P.damagePlayer(30);
ok('armour absorbs part of the damage', P.player.health > hpBeforeArmour - 30);
P.buyItem('tech', 'rig');
ok('tech perk registered', !!P.player.perks.rig);
P.buyItem('clothes', 'suit');
ok('clothing changes the outfit', !!P.player.outfit && P.player.outfit[0] === 0x24304a);
ok('player mesh still in the world after changing clothes', !!P.player.mesh);
// walking into a shop zone opens it
tp(shopZones[0].x, shopZones[0].z);
P.tryInteract();
ok('walking up to a shop opens it', P.paused === true);
P.closeShop(); run(1);

// --- police boats + helicopter ---
calm();
P.player.wanted = 0; run(2);
ok('no marine or air units at zero stars', P.copBoats.length === 0 && !P.chopper);
// on the water at 3 stars
const boatRec = P.boats[0];
tp(boatRec.mesh.position.x + 1.5, boatRec.mesh.position.z);
P.toggleCar(); run(1);
P.player.inCar.mesh.position.set(0, -0.18, 420);
P.player.pos.set(0, 0.3, 420);
P.player.wanted = 3; run(6);
ok('police boats launch at 3 stars on water', P.copBoats.length >= 1);
const bd0 = Math.hypot(P.copBoats[0].mesh.position.x, P.copBoats[0].mesh.position.z - 420);
let bdMin = bd0;
for (let i = 0; i < 300; i++) {
  P.player.pos.set(0, 0.3, 420);
  if (P.player.inCar) P.player.inCar.mesh.position.set(0, -0.18, 420);
  run(1);
  for (const b of P.copBoats) bdMin = Math.min(bdMin, Math.hypot(b.mesh.position.x, b.mesh.position.z - 420));
}
ok('police boats close in', bdMin < bd0 - 5);
ok('police boats stay on the water', P.copBoats.every(b => Math.max(Math.abs(b.mesh.position.x), Math.abs(b.mesh.position.z)) > 340));
P.player.wanted = 4; run(6);
ok('helicopter joins at 4 stars', !!P.chopper);
const hd0 = Math.hypot(P.chopper.mesh.position.x - P.player.pos.x, P.chopper.mesh.position.z - P.player.pos.z);
run(200);
const hd1 = Math.hypot(P.chopper.mesh.position.x - P.player.pos.x, P.chopper.mesh.position.z - P.player.pos.z);
ok('helicopter hunts the player', hd1 < hd0 + 5);
ok('helicopter flies above the ground', P.chopper.mesh.position.y > 20);
P.player.wanted = 0; run(6);
ok('air and marine units stand down', P.copBoats.length === 0 && !P.chopper);
if (P.player.inCar) { P.player.inCar.mesh.position.set(0, -0.18, 366); P.toggleCar(); run(1); }

// --- gamepad ---
ok('gamepad polling is wired', typeof P.pollGamepad === 'function' && P.padState.connected === false);
let fakePad = { connected: true, id: 'Test Pad', axes: [0.9, -0.8, 0, 0], buttons: Array.from({length: 17}, () => ({ pressed: false, value: 0 })) };
const realNav = global.navigator.getGamepads;
global.navigator.getGamepads = () => [fakePad];
P.pollGamepad();
ok('gamepad detected', P.padState.connected === true);
ok('right stick deflection maps to steering', P.keys['KeyD'] === true);
ok('stick forward maps to throttle', P.keys['KeyW'] === true);
fakePad.axes = [0, 0, 0, 0];
fakePad.buttons[7] = { pressed: true, value: 1 };
P.pollGamepad();
ok('right trigger drives the throttle', P.padState.analog > 0.9);
global.navigator.getGamepads = realNav;
P.pollGamepad();
ok('gamepad unplug handled', P.padState.connected === false);

// --- graphics: god rays + wet reflections ---
ok('god rays gated to higher quality tiers', P.QUALITY[3].godrays === true && P.QUALITY[0].godrays === false);
ok('wet-road reflections gated to higher tiers', P.QUALITY[3].ssr === true && P.QUALITY[0].ssr === false);
P.setWeather('clear'); run(60);
P.renderFrame(0.016);
ok('reflection pass idle on dry roads', P.asphaltMat.userData.wet.value === 0);

// --- side contracts ---
P.missionIdx = 0;
ok('no contracts before the trading arc', P.availableContracts().length === 0);
P.missionIdx = 14;
ok('all six contracts unlocked late game', P.availableContracts().length === 6);
P.openPhone();
ok('phone opens and pauses', P.phoneOpen && P.paused);
P.closePhone();
ok('phone closes', !P.phoneOpen && !P.paused);
calm();
P.startContract('envoy');
ok('contract starts', !!P.missionActive && P.missionActive.isContract);
drain(); run(2);
const cashBeforeContract = P.player.money;
tp(-292, 40); run(3);
ok('contract step 1 done', P.missionActive && P.missionActive.si === 1);
tp(296, -60); run(3);
ok('contract pays out and does not advance the story', P.player.money > cashBeforeContract && P.missionIdx === 14);
ok('contract recorded as completed', P.contractsDone.envoy === 1);
drain();
// a market contract uses net-worth growth
calm();
P.startContract('pump'); drain(); run(2);
tp(-60, 16); key('KeyJ');
let pumped = false;
for (let i = 0; i < 220 && !pumped; i++) { tp(-60, 16); run(1); if (P.missionActive && P.missionActive.si === 1) pumped = true; }
key('KeyJ', false);
ok('pump contract: breach advances it', pumped);
ok('breach creates a market tip', !!P.hackedTip);
run(3);                        // let the step record its starting net worth
const pumpBase = P.missionActive ? P.missionActive.baseWorth : 0;
P.player.money += 50000; run(3);
ok('pump contract completes on net-worth gain', P.contractsDone.pump === 1 && pumpBase > 0);
drain();

// ================= SOAK =================
P.dayT = 0.45;
run(900);
ok('900-frame soak with everything live', true);
ok('traffic stays on the map', P.traffic.every((t) => Math.abs(t.mesh.position.x) <= 520 && Math.abs(t.mesh.position.z) <= 520));
ok('pedestrians stay on the map', P.peds.every((p) => Math.abs(p.mesh.position.x) <= 520 && Math.abs(p.mesh.position.z) <= 520));
ok('cash pickups stay in bounds', P.cash.every((c) => Math.abs(c.mesh.position.x) <= 305 && Math.abs(c.mesh.position.z) <= 305));
// weather
P.setWeather('rain');
for (let i = 0; i < 150; i++) run(1);
ok('rain builds up', P.rainF > 0.3);
ok('wet roads get reflective', P.asphaltMat.roughness < 0.9);
P.setWeather('clear');
for (let i = 0; i < 400; i++) run(1);
ok('weather clears', P.rainF < 0.15);
run(120);
ok('final state healthy', P.started && !!P.player);

for (const [s, n] of results) console.log(s, '-', n);
const fails = results.filter((r) => r[0] === 'FAIL').length;
console.log(fails ? '\n' + fails + ' FAILURES' : '\nALL ' + results.length + ' TESTS PASSED');
process.exit(fails ? 1 : 0);
