// 核心状态、季节、天气、昼夜曲线、视角预设与居民作息纯逻辑模块
// 无 DOM/WebGL 依赖，便于自动化校验与二期单品管理台复用

export const BOX_SIZE = {
  width: 10,
  depth: 10,
  height: 8.4,
  halfW: 5,
  halfD: 5,
  waterY: 1.06,
  baseTopY: 0,
  deskY: -0.84,
};

export const SEASONS = {
  spring: {
    id: 'spring',
    label: '春',
    grassColor: '#4f7d49',
    foliageColor: '#3a6c44',
    snowAmount: 0.0,
    iceOpacity: 0.0,
    flowerIntensity: 1.0,
    tintAmbient: '#cfe2d8',
  },
  summer: {
    id: 'summer',
    label: '夏',
    grassColor: '#3f753a',
    foliageColor: '#295d36',
    snowAmount: 0.0,
    iceOpacity: 0.0,
    flowerIntensity: 0.85,
    tintAmbient: '#d6e8f2',
  },
  autumn: {
    id: 'autumn',
    label: '秋',
    grassColor: '#8d733d',
    foliageColor: '#99532b',
    snowAmount: 0.0,
    iceOpacity: 0.0,
    flowerIntensity: 0.4,
    tintAmbient: '#e8d0b3',
  },
  winter: {
    id: 'winter',
    label: '冬',
    grassColor: '#cfdbe6',
    foliageColor: '#38554f',
    snowAmount: 1.0,
    iceOpacity: 0.72,
    flowerIntensity: 0.05,
    tintAmbient: '#b8cde0',
  },
};

export const WEATHERS = {
  clear: {
    id: 'clear',
    label: '晴朗',
    windStrength: 0.25,
    rainIntensity: 0,
    snowIntensity: 0,
    fogDensity: 0.008,
    seaFogOpacity: 0.22,
    lightDim: 1.0,
  },
  windy: {
    id: 'windy',
    label: '大风',
    windStrength: 1.55,
    rainIntensity: 0,
    snowIntensity: 0.15,
    fogDensity: 0.012,
    seaFogOpacity: 0.34,
    lightDim: 0.92,
  },
  drizzle: {
    id: 'drizzle',
    label: '细雨',
    windStrength: 0.45,
    rainIntensity: 0.38,
    snowIntensity: 0,
    fogDensity: 0.017,
    seaFogOpacity: 0.42,
    lightDim: 0.82,
  },
  rain: {
    id: 'rain',
    label: '降雨',
    windStrength: 0.95,
    rainIntensity: 1.0,
    snowIntensity: 0,
    fogDensity: 0.024,
    seaFogOpacity: 0.52,
    lightDim: 0.7,
  },
  blizzard: {
    id: 'blizzard',
    label: '暴雪',
    windStrength: 1.35,
    rainIntensity: 0,
    snowIntensity: 1.0,
    fogDensity: 0.025,
    seaFogOpacity: 0.65,
    lightDim: 0.78,
  },
  icefog: {
    id: 'icefog',
    label: '冰雾',
    windStrength: 0.35,
    rainIntensity: 0,
    snowIntensity: 0.28,
    fogDensity: 0.028,
    seaFogOpacity: 0.85,
    lightDim: 0.84,
  },
  fog: {
    id: 'fog',
    label: '雾天',
    windStrength: 0.2,
    rainIntensity: 0,
    snowIntensity: 0,
    fogDensity: 0.036,
    seaFogOpacity: 0.95,
    lightDim: 0.76,
  },
};

export const FESTIVALS = {
  normal: { id: 'normal', label: '节日装扮 · 日常' },
  christmas: { id: 'christmas', label: '节日装扮 · 圣诞夜' },
  midsummer: { id: 'midsummer', label: '节日装扮 · 仲夏灯节' },
};

export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: '全览',
    pos: [-2.4, 5.8, 17.6],
    target: [0.2, 2.7, -0.2],
  },
  lighthouse: {
    id: 'lighthouse',
    label: '灯塔与海湾',
    pos: [7.6, 5.3, 8.9],
    target: [2.2, 3.2, -0.1],
  },
  plaza: {
    id: 'plaza',
    label: '小镇广场',
    pos: [-0.8, 4.4, 6.2],
    target: [-0.4, 2.6, -1.1],
  },
  pedestrians: {
    id: 'pedestrians',
    label: '街上行人',
    pos: [-2.6, 3.7, 3.8],
    target: [-0.3, 2.3, -0.7],
  },
  baySection: {
    id: 'baySection',
    label: '海湾截面',
    pos: [4.2, 2.0, 9.8],
    target: [1.6, 0.75, 2.4],
  },
  windySlope: {
    id: 'windySlope',
    label: '风吹草坡',
    pos: [-8.4, 4.6, 5.8],
    target: [-2.4, 2.5, -0.4],
  },
};

export const CLOSEUP_PRESETS = {
  none: { id: 'none', label: '近景漫游' },
  lighthouseDeck: {
    id: 'lighthouseDeck',
    label: '灯塔观测台',
    pos: [5.4, 6.2, 2.2],
    target: [2.75, 5.3, -0.65],
  },
  cafe: {
    id: 'cafe',
    label: '红棚面包咖啡馆',
    pos: [-0.2, 3.55, 2.9],
    target: [-0.25, 2.55, -0.9],
  },
  dock: {
    id: 'dock',
    label: '海湾栈桥与帆船',
    pos: [1.4, 2.6, 6.3],
    target: [0.8, 1.35, 2.0],
  },
  floatingBridge: {
    id: 'floatingBridge',
    label: '浮空岛木吊桥',
    pos: [-0.6, 7.2, 6.8],
    target: [-1.1, 6.1, -1.5],
  },
  teaCup: {
    id: 'teaCup',
    label: '书桌热茶与古书',
    pos: [-7.2, 3.6, 10.6],
    target: [-8.2, 1.0, 1.4],
  },
};

// 关键时刻光影色板（周期插值 0..24）
const DAYLIGHT_KEYFRAMES = [
  {
    hour: 0,
    skyTop: [10, 18, 36],
    skyBottom: [24, 37, 62],
    fogColor: [18, 28, 48],
    keyColor: [148, 178, 232],
    keyIntensity: 0.78,
    hemiSky: [62, 92, 148],
    hemiGround: [22, 20, 26],
    hemiIntensity: 0.58,
    nightFactor: 1.0,
    sunElevation: -28,
    moonElevation: 48,
    bloomStrength: 0.44,
    exposure: 1.05,
  },
  {
    hour: 5.5,
    skyTop: [24, 38, 68],
    skyBottom: [115, 92, 110],
    fogColor: [44, 48, 72],
    keyColor: [232, 168, 142],
    keyIntensity: 1.15,
    hemiSky: [130, 134, 170],
    hemiGround: [42, 36, 38],
    hemiIntensity: 0.68,
    nightFactor: 0.68,
    sunElevation: 8,
    moonElevation: 12,
    bloomStrength: 0.34,
    exposure: 1.08,
  },
  {
    hour: 8.5,
    skyTop: [96, 152, 212],
    skyBottom: [212, 224, 234],
    fogColor: [172, 194, 212],
    keyColor: [255, 240, 214],
    keyIntensity: 2.35,
    hemiSky: [195, 220, 245],
    hemiGround: [94, 82, 68],
    hemiIntensity: 0.96,
    nightFactor: 0.06,
    sunElevation: 38,
    moonElevation: -20,
    bloomStrength: 0.16,
    exposure: 1.12,
  },
  {
    hour: 12.5,
    skyTop: [82, 146, 214],
    skyBottom: [216, 232, 244],
    fogColor: [186, 208, 226],
    keyColor: [255, 248, 234],
    keyIntensity: 2.65,
    hemiSky: [212, 232, 250],
    hemiGround: [108, 96, 82],
    hemiIntensity: 1.08,
    nightFactor: 0.0,
    sunElevation: 62,
    moonElevation: -40,
    bloomStrength: 0.13,
    exposure: 1.14,
  },
  {
    hour: 16.5,
    skyTop: [68, 98, 148],
    skyBottom: [236, 170, 122],
    fogColor: [138, 120, 128],
    keyColor: [255, 196, 138],
    keyIntensity: 1.85,
    hemiSky: [176, 162, 184],
    hemiGround: [74, 58, 48],
    hemiIntensity: 0.8,
    nightFactor: 0.34,
    sunElevation: 18,
    moonElevation: 4,
    bloomStrength: 0.28,
    exposure: 1.09,
  },
  {
    hour: 18.0, // 视频 17:59 标志性暮蓝黄金仙境时刻
    skyTop: [22, 34, 64],
    skyBottom: [72, 76, 112],
    fogColor: [32, 42, 68],
    keyColor: [176, 192, 236],
    keyIntensity: 1.12,
    hemiSky: [92, 116, 168],
    hemiGround: [34, 28, 30],
    hemiIntensity: 0.68,
    nightFactor: 0.92,
    sunElevation: -2,
    moonElevation: 32,
    bloomStrength: 0.42,
    exposure: 1.08,
  },
  {
    hour: 21.0,
    skyTop: [12, 20, 40],
    skyBottom: [28, 42, 70],
    fogColor: [20, 30, 52],
    keyColor: [152, 182, 236],
    keyIntensity: 0.86,
    hemiSky: [68, 98, 152],
    hemiGround: [24, 21, 28],
    hemiIntensity: 0.6,
    nightFactor: 1.0,
    sunElevation: -24,
    moonElevation: 52,
    bloomStrength: 0.45,
    exposure: 1.06,
  },
  {
    hour: 24.0,
    skyTop: [10, 18, 36],
    skyBottom: [24, 37, 62],
    fogColor: [18, 28, 48],
    keyColor: [148, 178, 232],
    keyIntensity: 0.78,
    hemiSky: [62, 92, 148],
    hemiGround: [22, 20, 26],
    hemiIntensity: 0.58,
    nightFactor: 1.0,
    sunElevation: -28,
    moonElevation: 48,
    bloomStrength: 0.44,
    exposure: 1.05,
  },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

export function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function normalizeHour(hour) {
  const h = Number.isFinite(hour) ? hour % 24 : 0;
  return h < 0 ? h + 24 : h;
}

export function formatHour(hour) {
  const norm = normalizeHour(hour);
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function sampleDaylightCurve(hour) {
  const h = normalizeHour(hour);
  let k0 = DAYLIGHT_KEYFRAMES[0];
  let k1 = DAYLIGHT_KEYFRAMES[DAYLIGHT_KEYFRAMES.length - 1];
  for (let i = 0; i < DAYLIGHT_KEYFRAMES.length - 1; i++) {
    if (h >= DAYLIGHT_KEYFRAMES[i].hour && h <= DAYLIGHT_KEYFRAMES[i + 1].hour) {
      k0 = DAYLIGHT_KEYFRAMES[i];
      k1 = DAYLIGHT_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.hour - k0.hour);
  const rawT = (h - k0.hour) / span;
  const t = rawT * rawT * (3 - 2 * rawT); // smoothstep

  return {
    hour: h,
    skyTop: lerpRgb(k0.skyTop, k1.skyTop, t),
    skyBottom: lerpRgb(k0.skyBottom, k1.skyBottom, t),
    fogColor: lerpRgb(k0.fogColor, k1.fogColor, t),
    keyColor: lerpRgb(k0.keyColor, k1.keyColor, t),
    keyIntensity: lerp(k0.keyIntensity, k1.keyIntensity, t),
    hemiSky: lerpRgb(k0.hemiSky, k1.hemiSky, t),
    hemiGround: lerpRgb(k0.hemiGround, k1.hemiGround, t),
    hemiIntensity: lerp(k0.hemiIntensity, k1.hemiIntensity, t),
    nightFactor: lerp(k0.nightFactor, k1.nightFactor, t),
    sunElevation: lerp(k0.sunElevation, k1.sunElevation, t),
    moonElevation: lerp(k0.moonElevation, k1.moonElevation, t),
    bloomStrength: lerp(k0.bloomStrength, k1.bloomStrength, t),
    exposure: lerp(k0.exposure, k1.exposure, t),
  };
}

// 广场与小镇路径节点（世界坐标 X, Z）
export const WAYPOINTS = {
  blueHouseDoor: { x: -2.05, z: -0.05, label: '蓝色渔人小屋' },
  bakeryDoor: { x: -0.25, z: -0.25, label: '红棚面包咖啡馆' },
  yellowHouseDoor: { x: 1.05, z: -0.15, label: '明黄双层小屋' },
  creamHouseDoor: { x: -1.45, z: -1.45, label: '米白高屋' },
  dockCottageDoor: { x: -1.35, z: 1.45, label: '码头小渔屋' },
  plazaCenter: { x: -0.3, z: 0.35, label: '小镇中心广场' },
  plazaEast: { x: 0.9, z: 0.45, label: '广场东侧石阶' },
  plazaWest: { x: -1.65, z: 0.55, label: '广场花坛前' },
  gardenPlot: { x: -3.25, z: 0.45, label: '西坡菜地围栏' },
  pasture: { x: -3.1, z: -1.8, label: '北坡牧场草坪' },
  lighthousePath: { x: 2.15, z: -0.15, label: '灯塔石阶步道' },
  dockMid: { x: 0.25, z: 2.25, label: '海湾木栈桥' },
};

export const RESIDENTS_CONFIG = [
  {
    id: 'nora',
    name: '诺拉',
    coatColor: '#3e6f9e',
    hatColor: '#d9c5a0',
    homeName: '蓝色渔人小屋',
    homeKey: 'blueHouseDoor',
    schedule: [
      { from: 0, to: 7, target: 'blueHouseDoor', action: '在蓝色渔人小屋休息' },
      { from: 7, to: 10, target: 'dockMid', action: '去海湾栈桥整理渔网' },
      { from: 10, to: 13.5, target: 'bakeryDoor', action: '去红棚面包房喝热茶' },
      { from: 13.5, to: 17.5, target: 'plazaCenter', action: '在小镇广场散步闲聊' },
      { from: 17.5, to: 21, target: 'blueHouseDoor', action: '去蓝色渔人小屋' },
      { from: 21, to: 24, target: 'blueHouseDoor', action: '在家点亮暖黄窗灯' },
    ],
  },
  {
    id: 'oliver',
    name: '奥利弗',
    coatColor: '#b4483a',
    hatColor: '#5c3c2e',
    homeName: '红棚面包咖啡馆',
    homeKey: 'bakeryDoor',
    schedule: [
      { from: 0, to: 6.5, target: 'bakeryDoor', action: '在面包房准备清晨面团' },
      { from: 6.5, to: 12, target: 'bakeryDoor', action: '在红棚咖啡馆照看柜台' },
      { from: 12, to: 15, target: 'gardenPlot', action: '去西坡菜地采摘香草' },
      { from: 15, to: 19, target: 'plazaCenter', action: '在广场招待海港邻居' },
      { from: 19, to: 24, target: 'bakeryDoor', action: '回红棚面包咖啡馆' },
    ],
  },
  {
    id: 'eileen',
    name: '艾琳',
    coatColor: '#d6a43e',
    hatColor: '#7a4b32',
    homeName: '明黄双层小屋',
    homeKey: 'yellowHouseDoor',
    schedule: [
      { from: 0, to: 8, target: 'yellowHouseDoor', action: '在明黄小屋安睡' },
      { from: 8, to: 12.5, target: 'pasture', action: '去北坡照看绵羊与奶牛' },
      { from: 12.5, to: 16.5, target: 'plazaEast', action: '在广场石阶写生画画' },
      { from: 16.5, to: 20, target: 'dockMid', action: '去木栈桥看海湾日落' },
      { from: 20, to: 24, target: 'yellowHouseDoor', action: '回明黄双层小屋' },
    ],
  },
  {
    id: 'thomas',
    name: '托马斯',
    coatColor: '#4c7b5a',
    hatColor: '#3a4652',
    homeName: '米白高屋',
    homeKey: 'creamHouseDoor',
    schedule: [
      { from: 0, to: 7.5, target: 'creamHouseDoor', action: '在米白高屋休息' },
      { from: 7.5, to: 11.5, target: 'gardenPlot', action: '照料西坡木栅栏菜地' },
      { from: 11.5, to: 15.5, target: 'plazaWest', action: '在广场花坛修剪枝叶' },
      { from: 15.5, to: 19.5, target: 'bakeryDoor', action: '去咖啡馆买黑麦面包' },
      { from: 19.5, to: 24, target: 'creamHouseDoor', action: '回米白高屋读航海书' },
    ],
  },
  {
    id: 'lily',
    name: '莉莉',
    coatColor: '#8d5789',
    hatColor: '#e8d8c0',
    homeName: '码头小渔屋',
    homeKey: 'dockCottageDoor',
    schedule: [
      { from: 0, to: 8, target: 'dockCottageDoor', action: '在码头小渔屋听浪' },
      { from: 8, to: 13, target: 'dockMid', action: '在海湾栈桥检查帆船缆绳' },
      { from: 13, to: 17, target: 'plazaCenter', action: '去广场买花束装点窗台' },
      { from: 17, to: 20.5, target: 'plazaWest', action: '在广场欣赏串灯亮起' },
      { from: 20.5, to: 24, target: 'dockCottageDoor', action: '回码头小渔屋' },
    ],
  },
  {
    id: 'marcus',
    name: '马库斯',
    coatColor: '#2c415c',
    hatColor: '#c95c38',
    homeName: '岛礁红白灯塔',
    homeKey: 'lighthousePath',
    schedule: [
      { from: 0, to: 6, target: 'lighthousePath', action: '值守岛礁灯塔夜班光束' },
      { from: 6, to: 11, target: 'bakeryDoor', action: '下山去咖啡馆买热咖啡' },
      { from: 11, to: 16, target: 'plazaEast', action: '在东石阶远眺海湾潮汐' },
      { from: 16, to: 24, target: 'lighthousePath', action: '登上红白灯塔点亮透镜' },
    ],
  },
];

export function getResidentScheduleAt(resident, hour) {
  const h = normalizeHour(hour);
  const slot =
    resident.schedule.find((s) => h >= s.from && h < s.to) ||
    resident.schedule[resident.schedule.length - 1];
  const wp = WAYPOINTS[slot.target] || WAYPOINTS.plazaCenter;
  return {
    targetKey: slot.target,
    targetPos: wp,
    action: slot.action,
    homeBadge: `自己的房子 · ${resident.homeName}`,
  };
}
