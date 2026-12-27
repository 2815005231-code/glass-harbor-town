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
    fogDensity: 0.0022,
    seaFogOpacity: 0.2,
    lightDim: 1.0,
  },
  windy: {
    id: 'windy',
    label: '大风',
    windStrength: 1.55,
    rainIntensity: 0,
    snowIntensity: 0.15,
    fogDensity: 0.004,
    seaFogOpacity: 0.32,
    lightDim: 0.92,
  },
  drizzle: {
    id: 'drizzle',
    label: '细雨',
    windStrength: 0.45,
    rainIntensity: 0.38,
    snowIntensity: 0,
    fogDensity: 0.007,
    seaFogOpacity: 0.42,
    lightDim: 0.84,
  },
  rain: {
    id: 'rain',
    label: '降雨',
    windStrength: 0.95,
    rainIntensity: 1.0,
    snowIntensity: 0,
    fogDensity: 0.011,
    seaFogOpacity: 0.54,
    lightDim: 0.72,
  },
  blizzard: {
    id: 'blizzard',
    label: '暴雪',
    windStrength: 1.35,
    rainIntensity: 0,
    snowIntensity: 1.0,
    fogDensity: 0.012,
    seaFogOpacity: 0.65,
    lightDim: 0.82,
  },
  icefog: {
    id: 'icefog',
    label: '冰雾',
    windStrength: 0.35,
    rainIntensity: 0,
    snowIntensity: 0.28,
    fogDensity: 0.015,
    seaFogOpacity: 0.88,
    lightDim: 0.85,
  },
  fog: {
    id: 'fog',
    label: '雾天',
    windStrength: 0.2,
    rainIntensity: 0,
    snowIntensity: 0,
    fogDensity: 0.02,
    seaFogOpacity: 0.96,
    lightDim: 0.78,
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
    pos: [-1.4, 6.2, 23.4],
    target: [0.0, 2.5, -0.4],
  },
  lighthouse: {
    id: 'lighthouse',
    label: '灯塔与海湾',
    pos: [10.8, 7.6, 13.0],
    target: [1.5, 3.6, -0.3],
  },
  plaza: {
    id: 'plaza',
    label: '小镇广场',
    pos: [-0.35, 5.1, 5.8],
    target: [-0.25, 2.45, -0.85],
  },
  pedestrians: {
    id: 'pedestrians',
    label: '街上行人',
    pos: [-2.4, 4.1, 4.5],
    target: [-0.3, 2.35, -0.65],
  },
  baySection: {
    id: 'baySection',
    label: '海湾截面',
    pos: [4.2, 2.25, 10.4],
    target: [1.55, 0.95, 2.35],
  },
  windySlope: {
    id: 'windySlope',
    label: '风吹草坡',
    pos: [-8.8, 4.9, 6.2],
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
  underground: {
    id: 'underground',
    label: '地下洞穴世界',
    pos: [0.4, 2.85, -13.6],
    target: [0.0, 1.42, -4.5],
  },
  skyCastle: {
    id: 'skyCastle',
    label: '窗外天空之城',
    pos: [-5.1, 6.9, -9.8],
    target: [-6.8, 6.7, -18.4],
  },
};

export const LAYER_GROUPS = [
  { id: 'floatingIslands', label: '天空浮空岛与吊桥', defaultVisible: true },
  { id: 'townBuildings', label: '城镇建筑与地标', defaultVisible: true },
  { id: 'livingEcology', label: '植被与生物居民', defaultVisible: true },
  { id: 'underground', label: '地下洞穴世界', defaultVisible: false },
  { id: 'deskVista', label: '书桌与窗外外景', defaultVisible: true },
];

export const WORKBENCH_CATALOG = [
  {
    id: 'lighthouse',
    name: '岛礁红白灯塔',
    desc: '红白条纹塔身、石砌基座、黄铜舷窗门与旋转聚光灯束',
  },
  {
    id: 'housesPlaza',
    name: '北欧彩色小屋群与广场',
    desc: '8 栋高低错落的横木板小屋、条纹遮阳棚、路灯与串灯',
  },
  {
    id: 'dockFlora',
    name: '栈桥、帆船与生态',
    desc: '双木栈桥、双三角帆船、松树林、牛羊与盘旋白海鸥',
  },
  {
    id: 'terrainBay',
    name: '五层地质与海湾地形',
    desc: '波浪沉积岩剖面、乱石海蚀洞、透明海水与水下珊瑚鱼群',
  },
  {
    id: 'glassBox',
    name: '无框玻璃方盒与白云',
    desc: '物理级透明玻璃罩、双层黑檀木底座、星盘绒布垫与浮云',
  },
  {
    id: 'floatingIslands',
    name: '浮空岛群与灯串吊桥',
    desc: '3 座倒锥形悬岩浮岛、迷你木屋与 2 条悬索灯串吊桥',
  },
  {
    id: 'windmill',
    name: '悬崖风车磨坊',
    desc: '石砌八角底座、红墙塔楼、蓝顶与四叶木质格栅风车翼',
  },
  {
    id: 'underground',
    name: '地下洞穴剖面世界',
    desc: '复式大熔炉工坊、木箱楼梯间、地窖与幽蓝水晶炼金书房',
  },
  {
    id: 'skyCastle',
    name: '云端天空之城',
    desc: '多层浮空岩石岛、底部蓝水晶、天文观测圆顶与尖顶红旗',
  },
];

// 关键时刻光影色板（周期插值 0..24）
const DAYLIGHT_KEYFRAMES = [
  {
    hour: 0,
    skyTop: [8, 14, 30],
    skyBottom: [20, 32, 56],
    fogColor: [12, 20, 36],
    keyColor: [128, 162, 224],
    keyIntensity: 0.65,
    hemiSky: [46, 72, 124],
    hemiGround: [16, 14, 20],
    hemiIntensity: 0.34,
    nightFactor: 1.0,
    sunElevation: -28,
    moonElevation: 48,
    bloomStrength: 0.26,
    exposure: 0.96,
  },
  {
    hour: 5.5,
    skyTop: [22, 36, 66],
    skyBottom: [112, 86, 108],
    fogColor: [34, 40, 62],
    keyColor: [236, 166, 134],
    keyIntensity: 1.15,
    hemiSky: [110, 118, 158],
    hemiGround: [34, 28, 32],
    hemiIntensity: 0.52,
    nightFactor: 0.68,
    sunElevation: 8,
    moonElevation: 12,
    bloomStrength: 0.22,
    exposure: 1.0,
  },
  {
    hour: 8.5,
    skyTop: [82, 140, 206],
    skyBottom: [198, 214, 228],
    fogColor: [154, 178, 200],
    keyColor: [255, 240, 214],
    keyIntensity: 2.2,
    hemiSky: [185, 212, 240],
    hemiGround: [84, 72, 58],
    hemiIntensity: 0.8,
    nightFactor: 0.06,
    sunElevation: 38,
    moonElevation: -20,
    bloomStrength: 0.14,
    exposure: 1.02,
  },
  {
    hour: 12.5,
    skyTop: [68, 134, 208],
    skyBottom: [204, 224, 240],
    fogColor: [168, 194, 216],
    keyColor: [255, 248, 232],
    keyIntensity: 2.45,
    hemiSky: [200, 224, 246],
    hemiGround: [92, 82, 68],
    hemiIntensity: 0.88,
    nightFactor: 0.0,
    sunElevation: 62,
    moonElevation: -40,
    bloomStrength: 0.12,
    exposure: 1.04,
  },
  {
    hour: 16.5,
    skyTop: [52, 82, 134],
    skyBottom: [218, 150, 108],
    fogColor: [112, 98, 112],
    keyColor: [255, 188, 130],
    keyIntensity: 1.68,
    hemiSky: [152, 142, 168],
    hemiGround: [62, 48, 40],
    hemiIntensity: 0.62,
    nightFactor: 0.38,
    sunElevation: 18,
    moonElevation: 4,
    bloomStrength: 0.22,
    exposure: 1.0,
  },
  {
    hour: 18.0, // 视频 17:59 标志性深蓝月夜冷暖碰撞时刻
    skyTop: [14, 24, 48],
    skyBottom: [42, 54, 86],
    fogColor: [18, 26, 46],
    keyColor: [146, 174, 228],
    keyIntensity: 0.85,
    hemiSky: [64, 88, 138],
    hemiGround: [22, 18, 22],
    hemiIntensity: 0.4,
    nightFactor: 0.94,
    sunElevation: -2,
    moonElevation: 36,
    bloomStrength: 0.26,
    exposure: 0.98,
  },
  {
    hour: 21.0,
    skyTop: [9, 16, 34],
    skyBottom: [22, 35, 62],
    fogColor: [13, 21, 38],
    keyColor: [134, 166, 226],
    keyIntensity: 0.7,
    hemiSky: [50, 76, 128],
    hemiGround: [18, 15, 22],
    hemiIntensity: 0.36,
    nightFactor: 1.0,
    sunElevation: -24,
    moonElevation: 52,
    bloomStrength: 0.27,
    exposure: 0.96,
  },
  {
    hour: 24.0,
    skyTop: [8, 14, 30],
    skyBottom: [20, 32, 56],
    fogColor: [12, 20, 36],
    keyColor: [128, 162, 224],
    keyIntensity: 0.65,
    hemiSky: [46, 72, 124],
    hemiGround: [16, 14, 20],
    hemiIntensity: 0.34,
    nightFactor: 1.0,
    sunElevation: -28,
    moonElevation: 48,
    bloomStrength: 0.26,
    exposure: 0.96,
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

// 街面防穿模步行路网（覆盖广场、面包房橱窗、花坛、木阶梯与双木栈桥）
export const STROLL_GRAPH = {
  plazaWest: { x: -1.22, z: 0.42, label: '蓝色小屋与花坛前', neighbors: ['plazaBakery', 'plazaCenter', 'gardenEdge'] },
  plazaBakery: { x: -0.32, z: -0.1, label: '红棚面包房橱窗前', neighbors: ['plazaWest', 'plazaCenter', 'plazaEast'] },
  plazaCenter: { x: -0.18, z: 0.42, label: '小镇中心石板广场', neighbors: ['plazaWest', 'plazaBakery', 'plazaEast', 'stairTop'] },
  plazaEast: { x: 0.62, z: 0.44, label: '广场东侧街灯旁', neighbors: ['plazaBakery', 'plazaCenter', 'plazaSouthEast', 'lighthouseStep'] },
  plazaSouthEast: { x: 1.18, z: 0.62, label: '东侧海湾观景角', neighbors: ['plazaEast', 'stairTop'] },
  stairTop: { x: -0.08, z: 0.78, label: '木阶梯顶口', neighbors: ['plazaCenter', 'plazaSouthEast', 'stairMid'] },
  stairMid: { x: -0.08, z: 1.42, label: '海湾木阶梯中段', neighbors: ['stairTop', 'stairBottom'] },
  stairBottom: { x: -0.08, z: 2.1, label: '海湾木栈桥入口', neighbors: ['stairMid', 'dockEast', 'dockTip'] },
  dockEast: { x: 1.25, z: 2.18, label: '主木栈桥赏船处', neighbors: ['stairBottom'] },
  dockTip: { x: 0.14, z: 2.95, label: '前伸木栈桥观海端', neighbors: ['stairBottom'] },
  gardenEdge: { x: -2.45, z: 0.56, label: '西坡菜地木栅栏边', neighbors: ['plazaWest'] },
  lighthouseStep: { x: 1.78, z: 0.14, label: '灯塔石阶步道口', neighbors: ['plazaEast'] },
};

export function pickNextStrollNode(currentNodeId, prevNodeId = null, preferredNodes = [], randFn = Math.random) {
  const cur = STROLL_GRAPH[currentNodeId] || STROLL_GRAPH.plazaCenter;
  const neighbors = cur.neighbors || ['plazaCenter'];
  if (neighbors.length === 1) return neighbors[0];

  const candidates = neighbors.filter((id) => id !== prevNodeId);
  const pool = candidates.length > 0 ? candidates : neighbors;

  const weighted = [];
  pool.forEach((id) => {
    const weight = preferredNodes.includes(id) ? 2 : 1;
    for (let i = 0; i < weight; i++) weighted.push(id);
  });

  const idx = Math.floor(Math.max(0, Math.min(0.999999, randFn())) * weighted.length);
  return weighted[idx] || pool[0];
}

export const RESIDENTS_CONFIG = [
  {
    id: 'nora',
    name: '诺拉',
    coatColor: '#3e6f9e',
    hatColor: '#d9c5a0',
    homeName: '蓝色渔人小屋',
    homeKey: 'blueHouseDoor',
    startNode: 'plazaWest',
    favNodes: ['plazaWest', 'plazaBakery', 'dockEast'],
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
    startNode: 'plazaBakery',
    favNodes: ['plazaBakery', 'plazaCenter', 'gardenEdge'],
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
    startNode: 'plazaEast',
    favNodes: ['plazaEast', 'plazaSouthEast', 'dockTip'],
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
    startNode: 'gardenEdge',
    favNodes: ['gardenEdge', 'plazaWest', 'plazaBakery'],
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
    startNode: 'dockEast',
    favNodes: ['dockEast', 'dockTip', 'plazaCenter'],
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
    startNode: 'lighthouseStep',
    favNodes: ['lighthouseStep', 'plazaEast', 'plazaBakery'],
    schedule: [
      { from: 0, to: 6, target: 'lighthousePath', action: '值守岛礁灯塔夜班光束' },
      { from: 6, to: 11, target: 'bakeryDoor', action: '下山去咖啡馆买热咖啡' },
      { from: 11, to: 16, target: 'plazaEast', action: '在东石阶远眺海湾潮汐' },
      { from: 16, to: 24, target: 'lighthousePath', action: '登上红白灯塔点亮透镜' },
    ],
  },
  {
    id: 'felix',
    name: '菲利克斯',
    coatColor: '#c47a44',
    hatColor: '#2d5446',
    homeName: '海崖灰蓝木屋',
    homeKey: 'plazaEast',
    startNode: 'plazaCenter',
    favNodes: ['plazaCenter', 'plazaBakery', 'plazaEast', 'dockEast'],
    schedule: [
      { from: 0, to: 7, target: 'plazaEast', action: '在海崖灰蓝木屋休息' },
      { from: 7, to: 12, target: 'plazaBakery', action: '在面包房橱窗外逛街' },
      { from: 12, to: 17, target: 'plazaCenter', action: '在中心广场漫步闲逛' },
      { from: 17, to: 24, target: 'dockMid', action: '沿广场与栈桥夜游散步' },
    ],
  },
  {
    id: 'sofia',
    name: '索菲亚',
    coatColor: '#c95b6e',
    hatColor: '#f0e8da',
    homeName: '后坡赤陶小屋',
    homeKey: 'plazaBakery',
    startNode: 'stairBottom',
    favNodes: ['plazaBakery', 'plazaWest', 'plazaCenter', 'dockTip'],
    schedule: [
      { from: 0, to: 7.5, target: 'plazaBakery', action: '在后坡赤陶小屋休息' },
      { from: 7.5, to: 13, target: 'dockMid', action: '走下木阶梯去栈桥吹海风' },
      { from: 13, to: 18, target: 'plazaWest', action: '在花坛与咖啡馆间逛街' },
      { from: 18, to: 24, target: 'plazaCenter', action: '在串灯广场悠闲散步' },
    ],
  },
  {
    id: 'lucas',
    name: '卢卡斯',
    coatColor: '#2f807d',
    hatColor: '#e3b24a',
    homeName: '广场暖黄平房',
    homeKey: 'plazaEast',
    startNode: 'plazaSouthEast',
    favNodes: ['plazaSouthEast', 'plazaCenter', 'stairMid', 'dockEast'],
    schedule: [
      { from: 0, to: 8, target: 'plazaEast', action: '在暖黄平房安睡' },
      { from: 8, to: 13.5, target: 'plazaCenter', action: '在广场东角晒太阳逛街' },
      { from: 13.5, to: 19, target: 'dockMid', action: '在木阶梯与栈桥间漫步' },
      { from: 19, to: 24, target: 'plazaEast', action: '在路灯下散步看帆船' },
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
