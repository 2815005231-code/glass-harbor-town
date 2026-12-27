// 《玻璃方盒 · 月夜仙境海港》主场景装配入口
import * as THREE from 'three';
import {
  SEASONS,
  WEATHERS,
  sampleDaylightCurve,
  normalizeHour,
  formatHour,
} from './systems/stateConfig.js';
import { createProceduralTextures } from './textures/proceduralTextures.js';
import { upgradeToRealPbrTextures } from './textures/realPbrLoader.js';
import { createGlassBox } from './assets/glassBox.js';
import { createDeskEnvironment } from './assets/deskEnvironment.js';
import { createTerrainBay } from './assets/terrainBay.js';
import { createLighthouse } from './assets/lighthouse.js';
import { createWindmill } from './assets/windmill.js';
import { createHousesPlaza } from './assets/housesPlaza.js';
import { createDockBoats } from './assets/dockBoats.js';
import { createFloatingIslands } from './assets/floatingIslands.js';
import { createFloraFauna } from './assets/floraFauna.js';
import { createUnderground } from './assets/underground.js';
import { createSkyCastle } from './assets/skyCastle.js';
import { createLivingWorld } from './systems/livingWorld.js';
import { createTimeLighting } from './systems/timeLighting.js';
import { createWeatherSeasons } from './systems/weatherSeasons.js';
import { createCameraInteraction } from './systems/cameraInteraction.js';
import { createAudioEngine } from './systems/audioEngine.js';
import { createHud } from './ui/hud.js';

const host = document.getElementById('canvas-host');

// 1. WebGLRenderer & Scene & Camera
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 140);

// 2. 全局运行状态（默认：视频经典 17:59 暮蓝冬夜晴朗状态）
const state = {
  hour: 17.98,
  autoTime: true,
  timeSpeed: 0.08, // 每秒推进约 5 分钟，平缓优雅
  season: 'winter',
  weatherId: 'clear',
  weather: WEATHERS.clear,
  festival: 'normal',
  seaFog: true,
  glassVisible: true,
  windowBeamsVisible: true,
  undergroundVisible: false,
  layers: {
    floatingIslands: true,
    townBuildings: true,
    livingEcology: true,
    underground: false,
    deskVista: true,
  },
  elapsed: 0,
  daylight: sampleDaylightCurve(17.98),
};

// 3. 贴图工坊 & 九大 3D 资产模块装配
const textures = createProceduralTextures();

const deskEnv = createDeskEnvironment(textures);
const glassBox = createGlassBox(textures);
const terrainBay = createTerrainBay(textures);
const lighthouse = createLighthouse(textures);
const windmill = createWindmill(textures);
const housesPlaza = createHousesPlaza(textures);
const dockBoats = createDockBoats();
const floatingIslands = createFloatingIslands(textures);
const floraFauna = createFloraFauna(textures);
const underground = createUnderground(textures);
const skyCastle = createSkyCastle(textures);

let hudRef = null;
const livingWorld = createLivingWorld({
  onLog(msg) {
    if (hudRef) hudRef.pushLog(msg);
  },
});

const weatherSeasons = createWeatherSeasons(textures);

scene.add(
  deskEnv.group,
  skyCastle.group,
  terrainBay.group,
  underground.group,
  lighthouse.group,
  windmill.group,
  housesPlaza.group,
  dockBoats.group,
  floatingIslands.group,
  floraFauna.group,
  livingWorld.group,
  weatherSeasons.group,
  glassBox.group
);

const seasonAssets = [terrainBay, lighthouse, windmill, housesPlaza, floatingIslands, floraFauna];
const allInteractables = [
  ...lighthouse.interactables,
  ...windmill.interactables,
  ...housesPlaza.interactables,
  ...livingWorld.interactables,
];

// 4. 光影后期、音频合成与相机交互系统
const lighting = createTimeLighting({ renderer, scene, camera });
const audio = createAudioEngine();

const camSystem = createCameraInteraction({
  camera,
  domElement: renderer.domElement,
  interactables: allInteractables,
  onDoorToggle(label, isOpen) {
    audio.playDoorClick(isOpen);
    if (hudRef) {
      hudRef.showToast(`${label}已${isOpen ? '打开' : '合上'}`);
      hudRef.pushLog(`${formatHour(state.hour)} · 手动${isOpen ? '推开了' : '关上了'}${label}`);
    }
  },
  onFocusHint(msg) {
    if (hudRef) hudRef.showToast(msg);
  },
  onResidentSelect(res) {
    if (hudRef) hudRef.setTrackedResident(res);
  },
  onKeyboardToggle(active) {
    if (hudRef) hudRef.setKeyboardBadge(active);
  },
});

function syncEnvironmentState() {
  const { weatherCfg } = weatherSeasons.applyAll({
    seasonId: state.season,
    weatherId: state.weatherId,
    seaFog: state.seaFog,
    assets: seasonAssets,
  });
  state.weather = weatherCfg;
  housesPlaza.setFestival(state.festival);
  floraFauna.setFestival(state.festival);
}

function applyLayerVisibility(layerId, visible) {
  const show = Boolean(visible);
  state.layers[layerId] = show;
  if (layerId === 'floatingIslands') {
    floatingIslands.group.visible = show;
  } else if (layerId === 'townBuildings') {
    lighthouse.group.visible = show;
    windmill.group.visible = show;
    housesPlaza.group.visible = show;
    dockBoats.group.visible = show;
  } else if (layerId === 'livingEcology') {
    floraFauna.group.visible = show;
    livingWorld.group.visible = show;
  } else if (layerId === 'underground') {
    state.undergroundVisible = show;
    underground.setVisible(show);
    terrainBay.setUndergroundCutout(show);
  } else if (layerId === 'deskVista') {
    deskEnv.group.visible = show;
    skyCastle.group.visible = show;
  }
}

// 5. 绑定 1:1 磨砂玻璃 HUD
hudRef = createHud({
  state,
  residents: livingWorld.residents,
  actions: {
    toggleMusic: () => audio.setMusicEnabled(!audio.isMusicEnabled()),
    setTrackMode: (m) => audio.setTrackMode(m),
    nextTrack: () => audio.nextTrack(),
    setVolume: (v) => audio.setVolume(v),
    toggleSfx: () => audio.setSfxEnabled(!audio.isSfxEnabled()),
    setFestival(id) {
      state.festival = id;
      syncEnvironmentState();
    },
    setSeason(id) {
      state.season = id;
      syncEnvironmentState();
    },
    setWeather(id) {
      state.weatherId = id;
      syncEnvironmentState();
    },
    toggleKeyboardRoam() {
      camSystem.setKeyboardRoam(!camSystem.isKeyboardRoam());
    },
    setHour(h, keepAuto = false) {
      state.hour = normalizeHour(h);
      if (!keepAuto) {
        state.autoTime = false;
        const autoBtn = document.getElementById('btn-auto-time');
        if (autoBtn) {
          autoBtn.textContent = '⏱ 时间流动: 关';
          autoBtn.setAttribute('aria-pressed', 'false');
          autoBtn.classList.remove('is-active-gold');
        }
      }
      state.daylight = sampleDaylightCurve(state.hour);
    },
    toggleAutoTime() {
      state.autoTime = !state.autoTime;
      return state.autoTime;
    },
    toggleWindowBeams() {
      state.windowBeamsVisible = !state.windowBeamsVisible;
      deskEnv.setWindowBeamsVisible(state.windowBeamsVisible);
      return state.windowBeamsVisible;
    },
    toggleSeaFog() {
      state.seaFog = !state.seaFog;
      syncEnvironmentState();
      return state.seaFog;
    },
    applyCameraPreset(id) {
      camSystem.applyPreset(id);
    },
    toggleAutoOrbit() {
      const next = !camSystem.isAutoOrbit();
      camSystem.setAutoOrbit(next);
      return next;
    },
    toggleDof() {
      const next = !lighting.isDofEnabled();
      lighting.setDofEnabled(next);
      return next;
    },
    toggleGlassCover() {
      state.glassVisible = !state.glassVisible;
      glassBox.setGlassVisible(state.glassVisible);
      return state.glassVisible;
    },
    setUnderground(visible, moveCamera = true) {
      applyLayerVisibility('underground', visible);
      if (visible && moveCamera) {
        camSystem.applyPreset('underground');
      } else if (!visible && moveCamera) {
        camSystem.applyPreset('overview');
      }
    },
    setLayer(layerId, visible) {
      applyLayerVisibility(layerId, visible);
    },
    followResident(r) {
      camSystem.followResident(r);
    },
    clearFollow() {
      camSystem.clearFollow();
    },
  },
});

// 初始同步一次季节与天气，写入初始日志
syncEnvironmentState();
hudRef.pushLog('17:59 · 欢迎来到《玻璃方盒 · 月夜仙境海港》');
hudRef.pushLog('17:59 · 红白灯塔已点亮，正在缓缓巡照海湾与浮空岛');
hudRef.pushLog('17:59 · 诺拉正沿着石板广场步行回蓝色渔人小屋');

// 窗口尺寸自适应
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  lighting.resize(w, h);
});

// 暴露轻量调试状态句柄，方便实机验收
window.__HARBOR__ = {
  state,
  setView: (id) => camSystem.applyPreset(id),
  setSeason: (s) => {
    state.season = s;
    syncEnvironmentState();
  },
  setWeather: (w) => {
    state.weatherId = w;
    syncEnvironmentState();
  },
  setFestival: (f) => {
    state.festival = f;
    syncEnvironmentState();
  },
  setHour: (h) => {
    state.hour = normalizeHour(h);
    state.autoTime = false;
    state.daylight = sampleDaylightCurve(state.hour);
  },
  followNora: () => {
    const nora = livingWorld.getResidentById('nora');
    if (nora) camSystem.followResident(nora);
  },
  setUnderground: (v, moveCam = true) => {
    applyLayerVisibility('underground', v);
    if (hudRef) hudRef.setUndergroundUi(Boolean(v));
    if (moveCam) camSystem.applyPreset(v ? 'underground' : 'overview');
  },
  setLayer: (key, v) => {
    applyLayerVisibility(key, v);
    if (hudRef) hudRef.setLayerUi(key, v);
  },
  getResidentPositions: () => livingWorld.getResidentPositions(),
  pbrReady: false,
};

// 异步热升级 7 套 Poly Haven CC0 实拍扫描 PBR 照片材质（零闪屏兜底）
upgradeToRealPbrTextures(textures).then((res) => {
  window.__HARBOR__.pbrReady = res.loadedCount > 0;
  if (hudRef && res.loadedCount > 0) {
    hudRef.pushLog(`17:59 · 已加载 ${res.loadedCount} 套实拍扫描 PBR 材质与真实 HDRI 环境光`);
  }
});

// 6. 主渲染循环
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  state.elapsed += dt;

  if (state.autoTime) {
    state.hour = normalizeHour(state.hour + dt * state.timeSpeed);
  }
  state.daylight = sampleDaylightCurve(state.hour);

  deskEnv.update(dt, state);
  skyCastle.update(dt, state);
  glassBox.update(dt, state);
  terrainBay.update(dt, state);
  underground.update(dt, state);
  lighthouse.update(dt, state);
  windmill.update(dt, state);
  housesPlaza.update(dt, state);
  dockBoats.update(dt, state);
  floatingIslands.update(dt, state);
  floraFauna.update(dt, state);
  livingWorld.update(dt, state);
  weatherSeasons.update(dt, state);
  camSystem.update(dt);
  lighting.update(state, camSystem.controls.target);
  audio.update(state);
  hudRef.update(state, camSystem.getFollowedResident());

  lighting.render();
}

animate();
