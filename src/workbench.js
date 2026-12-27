// 《单品精修管理台》独立展台入口：与主场景 100% 共用同一套 src/assets/*.js 模型工厂
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import {
  SEASONS,
  WEATHERS,
  WORKBENCH_CATALOG,
  sampleDaylightCurve,
} from './systems/stateConfig.js';
import { createProceduralTextures } from './textures/proceduralTextures.js';
import { upgradeToRealPbrTextures } from './textures/realPbrLoader.js';
import { createLighthouse } from './assets/lighthouse.js';
import { createHousesPlaza } from './assets/housesPlaza.js';
import { createDockBoats } from './assets/dockBoats.js';
import { createFloraFauna } from './assets/floraFauna.js';
import { createTerrainBay } from './assets/terrainBay.js';
import { createGlassBox } from './assets/glassBox.js';
import { createFloatingIslands } from './assets/floatingIslands.js';
import { createWindmill } from './assets/windmill.js';
import { createUnderground } from './assets/underground.js';
import { createSkyCastle } from './assets/skyCastle.js';

const host = document.getElementById('wb-canvas-host');
const assetListEl = document.getElementById('wb-asset-list');
const sizeReadoutEl = document.getElementById('wb-size-readout');
const btnNight = document.getElementById('wb-btn-night');
const btnRotate = document.getElementById('wb-btn-rotate');
const btnGrid = document.getElementById('wb-btn-grid');
const btnDims = document.getElementById('wb-btn-dims');

// 1. 渲染器、场景、相机、轨道控制器
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#232b38');

const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
let nightEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
let dayEnvTex = nightEnvTex;
scene.environment = nightEnvTex;
scene.environmentIntensity = 0.34;

const hdrLoader = new HDRLoader();
Promise.all([
  hdrLoader.loadAsync('./pbr/hdri/lakeside_night_1k.hdr'),
  hdrLoader.loadAsync('./pbr/hdri/lakeside_sunrise_1k.hdr'),
])
  .then(([nHdr, dHdr]) => {
    nightEnvTex = pmrem.fromEquirectangular(nHdr).texture;
    dayEnvTex = pmrem.fromEquirectangular(dHdr).texture;
    nHdr.dispose();
    dHdr.dispose();
    pmrem.dispose();
    scene.environment = wbState.nightMode ? nightEnvTex : dayEnvTex;
  })
  .catch(() => {
    pmrem.dispose();
  });

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 120);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.autoRotateSpeed = 1.25;
controls.minDistance = 1.6;
controls.maxDistance = 36;

// 2. 展台布光（日/夜切换）
const keyLight = new THREE.DirectionalLight('#dfeaff', 1.4);
keyLight.position.set(8, 12, 9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
scene.add(keyLight);

const hemiLight = new THREE.HemisphereLight('#90acd8', '#2a262c', 0.65);
scene.add(hemiLight);

const rimLight = new THREE.DirectionalLight('#86a8db', 0.45);
rimLight.position.set(-8, 6, -9);
scene.add(rimLight);

// 参考网格与尺寸标组
const grid = new THREE.GridHelper(18, 18, '#55657d', '#3a4455');
grid.position.y = -0.002;
scene.add(grid);

const dimsGroup = new THREE.Group();
scene.add(dimsGroup);

const textures = createProceduralTextures();

// 3. 展台共享状态
const wbState = {
  nightMode: true,
  autoRotate: false,
  showGrid: true,
  showDims: true,
  activeId: 'lighthouse',
  elapsed: 0,
  hour: 20.5,
  season: 'winter',
  weather: WEATHERS.clear,
  seaFog: true,
  daylight: sampleDaylightCurve(20.5),
};

function syncLightingMode() {
  if (wbState.nightMode) {
    scene.background.set('#1e2633');
    keyLight.color.set('#b8ccf2');
    keyLight.intensity = 1.05;
    hemiLight.intensity = 0.48;
    scene.environment = nightEnvTex;
    scene.environmentIntensity = 0.38;
    wbState.hour = 20.5;
  } else {
    scene.background.set('#444e5c');
    keyLight.color.set('#fff3de');
    keyLight.intensity = 2.15;
    hemiLight.intensity = 0.92;
    scene.environment = dayEnvTex;
    scene.environmentIntensity = 0.62;
    wbState.hour = 11.5;
  }
  wbState.daylight = sampleDaylightCurve(wbState.hour);
}

// 4. 计算实体包围盒（过滤掉极长的灯塔光锥、透明粒子等非实体辅助对象）
function computeSolidBounds(root) {
  const box = new THREE.Box3();
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.visible) return;
    if (obj.renderOrder >= 8) return; // 跳过光锥与玻璃高光柱
    if (obj.material && obj.material.isShaderMaterial) return;
    const g = obj.geometry;
    if (!g) return;
    if (!g.boundingBox) g.computeBoundingBox();
    const tmp = g.boundingBox.clone();
    tmp.applyMatrix4(obj.matrixWorld);
    box.union(tmp);
  });
  if (box.isEmpty()) {
    box.setFromObject(root);
  }
  return box;
}

function rebuildDimensionGuides(box) {
  dimsGroup.clear();
  if (box.isEmpty()) return;

  const helper = new THREE.Box3Helper(box, new THREE.Color('#f0be67'));
  if (helper.material) {
    helper.material.transparent = true;
    helper.material.opacity = 0.65;
  }
  dimsGroup.add(helper);

  const size = new THREE.Vector3();
  box.getSize(size);
  const { min, max } = box;

  // 底边宽（X 蓝）、深（Z 绿）、竖边高（Y 金）高亮轴线
  const makeLine = (p0, p1, colorHex) => {
    const geo = new THREE.BufferGeometry().setFromPoints([p0, p1]);
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: colorHex }));
  };
  dimsGroup.add(
    makeLine(new THREE.Vector3(min.x, min.y, max.z + 0.08), new THREE.Vector3(max.x, min.y, max.z + 0.08), '#68b8ff'),
    makeLine(new THREE.Vector3(max.x + 0.08, min.y, min.z), new THREE.Vector3(max.x + 0.08, min.y, max.z), '#6dd9a0'),
    makeLine(new THREE.Vector3(max.x + 0.08, min.y, max.z + 0.08), new THREE.Vector3(max.x + 0.08, max.y, max.z + 0.08), '#f0be67')
  );

  sizeReadoutEl.textContent = `尺寸: 宽 ${size.x.toFixed(2)}m × 深 ${size.z.toFixed(2)}m × 高 ${size.y.toFixed(2)}m`;
}

// 5. 资产工厂表（100% 复用主场景模块）
let currentWrapper = null;
let currentUpdaters = [];

function instantiateAsset(id) {
  const wrapper = new THREE.Group();
  const updaters = [];

  if (id === 'lighthouse') {
    const lh = createLighthouse(textures);
    lh.applySeason(SEASONS.summer, 0);
    wrapper.add(lh.group);
    updaters.push((dt, st) => lh.update(dt, st));
  } else if (id === 'housesPlaza') {
    const hp = createHousesPlaza(textures);
    hp.applySeason(SEASONS.summer, 0);
    wrapper.add(hp.group);
    updaters.push((dt, st) => hp.update(dt, st));
  } else if (id === 'dockFlora') {
    const db = createDockBoats();
    const ff = createFloraFauna(textures);
    ff.applySeason(SEASONS.summer, 0);
    wrapper.add(db.group, ff.group);
    updaters.push((dt, st) => {
      db.update(dt, st);
      ff.update(dt, st);
    });
  } else if (id === 'terrainBay') {
    const tb = createTerrainBay(textures);
    tb.applySeason(SEASONS.summer, 0);
    wrapper.add(tb.group);
    updaters.push((dt, st) => tb.update(dt, st));
  } else if (id === 'glassBox') {
    const gb = createGlassBox(textures);
    wrapper.add(gb.group);
    updaters.push((dt, st) => gb.update(dt, st));
  } else if (id === 'floatingIslands') {
    const fi = createFloatingIslands(textures);
    fi.applySeason(SEASONS.summer, 0);
    wrapper.add(fi.group);
    updaters.push((dt, st) => fi.update(dt, st));
  } else if (id === 'windmill') {
    const wm = createWindmill(textures);
    wm.applySeason(SEASONS.summer, 0);
    wrapper.add(wm.group);
    updaters.push((dt, st) => wm.update(dt, st));
  } else if (id === 'underground') {
    const ug = createUnderground(textures);
    ug.setVisible(true);
    wrapper.add(ug.group);
    updaters.push((dt, st) => ug.update(dt, st));
  } else if (id === 'skyCastle') {
    const sc = createSkyCastle(textures);
    sc.group.position.set(0, 0, 0);
    wrapper.add(sc.group);
    updaters.push((dt, st) => sc.update(dt, st));
  }

  return { wrapper, updaters };
}

function selectAsset(id) {
  wbState.activeId = id;
  if (currentWrapper) {
    scene.remove(currentWrapper);
    currentWrapper = null;
  }

  const { wrapper, updaters } = instantiateAsset(id);
  scene.add(wrapper);

  // 自动将模型 X/Z 居中到原点，底面 min.y 贴齐参考网格 y = 0
  const rawBox = computeSolidBounds(wrapper);
  const center = new THREE.Vector3();
  rawBox.getCenter(center);
  wrapper.position.set(-center.x, -rawBox.min.y, -center.z);

  const centeredBox = computeSolidBounds(wrapper);
  const size = new THREE.Vector3();
  centeredBox.getSize(size);
  const target = new THREE.Vector3(0, size.y * 0.48, 0);
  const radius = Math.max(size.x, size.y, size.z, 1.8);

  // 地下洞穴横向极宽，从背面 -Z 略退后并微微偏置目标避开左侧面板
  if (id === 'underground') {
    camera.position.set(1.2, size.y * 0.95 + 1.4, -radius * 1.62);
    controls.target.set(0.85, size.y * 0.48, 0);
  } else {
    camera.position.set(radius * 1.05, size.y * 0.72 + 1.1, radius * 1.48);
    controls.target.copy(target);
  }
  controls.update();

  currentWrapper = wrapper;
  currentUpdaters = updaters;

  rebuildDimensionGuides(centeredBox);
  dimsGroup.visible = wbState.showDims;

  // 高亮左侧选中卡片
  document.querySelectorAll('.wb-asset-btn').forEach((btn) => {
    const active = btn.dataset.id === id;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

// 6. 构建左侧单品列表
WORKBENCH_CATALOG.forEach((item) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.role = 'option';
  btn.className = 'wb-asset-btn';
  btn.dataset.id = item.id;

  const nameSpan = document.createElement('span');
  nameSpan.className = 'wb-asset-name';
  nameSpan.textContent = item.name;

  const descSpan = document.createElement('span');
  descSpan.className = 'wb-asset-desc';
  descSpan.textContent = item.desc;

  btn.append(nameSpan, descSpan);
  btn.addEventListener('click', () => selectAsset(item.id));
  assetListEl.appendChild(btn);
});

// 7. 绑定 4 个工具开关
btnNight.addEventListener('click', () => {
  wbState.nightMode = !wbState.nightMode;
  btnNight.classList.toggle('is-active', wbState.nightMode);
  btnNight.setAttribute('aria-pressed', String(wbState.nightMode));
  syncLightingMode();
});

btnRotate.addEventListener('click', () => {
  wbState.autoRotate = !wbState.autoRotate;
  controls.autoRotate = wbState.autoRotate;
  btnRotate.classList.toggle('is-active', wbState.autoRotate);
  btnRotate.setAttribute('aria-pressed', String(wbState.autoRotate));
});

btnGrid.addEventListener('click', () => {
  wbState.showGrid = !wbState.showGrid;
  grid.visible = wbState.showGrid;
  btnGrid.classList.toggle('is-active', wbState.showGrid);
  btnGrid.setAttribute('aria-pressed', String(wbState.showGrid));
});

btnDims.addEventListener('click', () => {
  wbState.showDims = !wbState.showDims;
  dimsGroup.visible = wbState.showDims;
  btnDims.classList.toggle('is-active', wbState.showDims);
  btnDims.setAttribute('aria-pressed', String(wbState.showDims));
});

// 窗口尺寸自适应
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 暴露调试入口
window.__WORKBENCH__ = { selectAsset, state: wbState };

// 初始化默认展示「岛礁红白灯塔」并异步热升级实拍 PBR
syncLightingMode();
selectAsset('lighthouse');
upgradeToRealPbrTextures(textures);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  wbState.elapsed += dt;
  currentUpdaters.forEach((fn) => fn(dt, wbState));
  controls.update();
  renderer.render(scene, camera);
}

animate();
