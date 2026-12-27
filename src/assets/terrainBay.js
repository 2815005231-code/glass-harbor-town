// 地形高度场、无缝四壁地质剖面、海蚀洞、透视海湾水体、水下珊瑚海草鱼群与广场长阶梯
import * as THREE from 'three';
import { BOX_SIZE } from '../systems/stateConfig.js';
import { UNDERGROUND_CHAMBERS } from './underground.js';

const HALF = BOX_SIZE.halfW - 0.04; // 4.96 严格内嵌于玻璃盒中

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// 统一地形高度函数（所有建筑、树、动物、居民均以此精准贴地）
export function getTerrainHeight(x, z) {
  // 1. 基础缓坡：后方略高，前方略低
  let h = 2.28 - z * 0.055 - x * 0.02;

  // 2. 轻微自然有机起伏
  h +=
    Math.sin(x * 0.62 + 0.5) * Math.cos(z * 0.58 - 0.2) * 0.14 +
    Math.sin(x * 1.35 - z * 1.1) * 0.05;

  // 3. 中央小镇广场平滑台地（x: -2.5..1.6, z: -2.4..0.85 -> 平整在 ~2.18）
  const plazaDx = Math.max(0, Math.abs(x + 0.45) - 1.85);
  const plazaDz = Math.max(0, Math.abs(z + 0.75) - 1.35);
  const plazaDist = Math.hypot(plazaDx, plazaDz);
  const plazaWeight = 1 - smoothstep(0.0, 1.35, plazaDist);
  h = h * (1 - plazaWeight) + 2.18 * plazaWeight;

  // 4. 右后灯塔海崖高台（围绕 x: 3.0, z: -1.1 -> 高耸至 ~2.96）
  const cliffDx = (x - 3.35) / 2.25;
  const cliffDz = (z + 1.15) / 2.65;
  const cliffDist = Math.hypot(cliffDx, cliffDz);
  const cliffLift = (1 - smoothstep(0.45, 1.25, cliffDist)) * 0.88;
  h += cliffLift;

  // 灯塔基座局部削平（x=2.75, z=-0.65 -> Y = 2.96）
  const lhDist = Math.hypot(x - 2.75, z + 0.65);
  const lhFlat = 1 - smoothstep(0.7, 1.35, lhDist);
  h = h * (1 - lhFlat) + 2.96 * lhFlat;

  // 风车基座局部削平（x=3.95, z=-2.55 -> Y = 2.86）
  const wmDist = Math.hypot(x - 3.95, z + 2.55);
  const wmFlat = 1 - smoothstep(0.55, 1.15, wmDist);
  h = h * (1 - wmFlat) + 2.86 * wmFlat;

  // 5. 左后与左前草坡隆起
  const westHill = (1 - smoothstep(0.5, 3.6, Math.hypot(x + 3.6, z + 2.6))) * 0.62;
  const swSlope = (1 - smoothstep(0.8, 3.2, Math.hypot(x + 3.4, z - 2.6))) * 0.25;
  h += westHill + swSlope;

  // 6. 前中至前右海湾深槽（核心 U 型海湾，紧靠 z=+4.96 和 x=+4.96）
  // 湾心在 (1.55, 3.35)，右侧延伸至 x=+5，前侧延伸至 z=+5
  const bayCenterDist = Math.hypot((x - 1.65) * 0.68, (z - 3.55) * 0.82);
  const bayCornerDist = Math.hypot((x - 4.4) * 0.72, (z - 4.1) * 0.72);
  const bayMain = 1 - smoothstep(1.25, 2.55, bayCenterDist);
  const bayCorner = 1 - smoothstep(1.3, 2.7, bayCornerDist);
  // 向码头阶梯口略微内凹
  const coveDist = Math.hypot((x - 0.1) * 0.85, (z - 2.55) * 0.95);
  const bayCove = (1 - smoothstep(0.75, 1.75, coveDist)) * 0.92;

  const bayDepthFactor = Math.min(1, Math.max(bayMain, bayCorner, bayCove));
  const seaBedY = 0.28 + Math.sin(x * 1.4 + z * 1.1) * 0.06;
  h = h * (1 - bayDepthFactor) + seaBedY * bayDepthFactor;

  return Math.max(0.2, h);
}

// 判定某点是否处于鹅卵石广场区
export function isPlazaArea(x, z) {
  return x > -2.35 && x < 1.55 && z > -2.0 && z < 0.78;
}

export function createTerrainBay(textures) {
  const group = new THREE.Group();
  group.name = 'terrainBay';

  const waterY = BOX_SIZE.waterY;

  // ========== 1. 高密度顶面地形网格（带动态季节顶点色混合） ==========
  const seg = 92;
  const topGeo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, seg, seg);
  topGeo.rotateX(-Math.PI / 2);

  const posAttr = topGeo.attributes.position;
  const baseColors = new Float32Array(posAttr.count * 3);
  const vertexMeta = []; // 记录每个顶点的地貌类型（grass/cliff/sand/plaza）方便实时换季积雪

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    posAttr.setY(i, vy);
  }
  topGeo.computeVertexNormals();
  const normAttr = topGeo.attributes.normal;

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const ny = normAttr.getY(i);

    let type = 'grass';
    if (vy < waterY + 0.12) {
      type = 'seabed';
    } else if (ny < 0.74 || (vx > 1.7 && vz > 0.35 && vy < 2.85)) {
      type = 'cliff';
    } else if (isPlazaArea(vx, vz) && vy > 1.95) {
      type = 'plaza';
    }
    vertexMeta.push({ type, y: vy, ny });
  }

  topGeo.setAttribute('color', new THREE.BufferAttribute(baseColors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: textures.cliffRock.bumpMap,
    bumpScale: 0.11,
    roughness: 0.9,
    metalness: 0.03,
  });
  const terrainMesh = new THREE.Mesh(topGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  group.add(terrainMesh);

  // 广场精致鹅卵石石板覆盖层（略高于地形，展现细腻石板砖质感）
  const plazaGeo = new THREE.PlaneGeometry(3.85, 2.75, 24, 18);
  plazaGeo.rotateX(-Math.PI / 2);
  const pPos = plazaGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i) - 0.35;
    const pz = pPos.getZ(i) - 0.55;
    pPos.setY(i, getTerrainHeight(px, pz) + 0.025);
  }
  plazaGeo.computeVertexNormals();
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.cobblestone.map,
    bumpMap: textures.cobblestone.bumpMap,
    bumpScale: 0.06,
    roughness: 0.82,
    metalness: 0.05,
  });
  const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
  plazaMesh.position.set(-0.35, 0, -0.55);
  plazaMesh.receiveShadow = true;
  group.add(plazaMesh);

  // ========== 2. 四周严丝合缝的地质沉积剖面裙边墙 ==========
  function buildStrataWall(isXFixed, fixedVal, reverseWinding) {
    const steps = seg;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const coord = -HALF + u * (HALF * 2);
      const wx = isXFixed ? fixedVal : coord;
      const wz = isXFixed ? coord : fixedVal;
      const topY = getTerrainHeight(wx, wz);

      // 顶边点 (y = topY -> 贴图顶部 v=1.0 深棕腐殖土), 底边点 (y = 0 -> 贴图底部 v=0.0 深蓝基岩)
      positions.push(wx, topY, wz);
      uvs.push(u, 1.0);

      positions.push(wx, 0, wz);
      uvs.push(u, 0.0);
    }

    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (reverseWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  const strataMat = new THREE.MeshStandardMaterial({
    map: textures.soilStrata.map,
    bumpMap: textures.soilStrata.bumpMap,
    bumpScale: 0.075,
    roughness: 0.92,
    metalness: 0.04,
  });

  const frontWall = new THREE.Mesh(buildStrataWall(false, HALF, false), strataMat);
  const backWall = new THREE.Mesh(buildStrataWall(false, -HALF, true), strataMat);
  const rightWall = new THREE.Mesh(buildStrataWall(true, HALF, true), strataMat);
  const leftWall = new THREE.Mesh(buildStrataWall(true, -HALF, false), strataMat);
  [frontWall, backWall, rightWall, leftWall].forEach((w) => {
    w.receiveShadow = true;
    w.castShadow = true;
    group.add(w);
  });

  // 背面地质剖面洞穴镂空墙（点击“显示地下”时无缝替换实心 backWall）
  const backCutoutShape = new THREE.Shape();
  backCutoutShape.moveTo(-HALF, 0);
  backCutoutShape.lineTo(HALF, 0);
  for (let i = seg; i >= 0; i--) {
    const wx = -HALF + (i / seg) * (HALF * 2);
    backCutoutShape.lineTo(wx, getTerrainHeight(wx, -HALF));
  }
  backCutoutShape.closePath();

  UNDERGROUND_CHAMBERS.forEach((c) => {
    const hole = new THREE.Path();
    const r = Math.min(c.archR, (c.x1 - c.x0) * 0.48, (c.y1 - c.y0) * 0.48);
    // 顺时针圆顶拱形洞口路径
    hole.moveTo(c.x0, c.y0);
    hole.lineTo(c.x0, c.y1 - r);
    hole.absarc(c.x0 + r, c.y1 - r, r, Math.PI, Math.PI * 0.5, true);
    hole.lineTo(c.x1 - r, c.y1);
    hole.absarc(c.x1 - r, c.y1 - r, r, Math.PI * 0.5, 0, true);
    hole.lineTo(c.x1, c.y0);
    hole.closePath();
    backCutoutShape.holes.push(hole);
  });

  const cutoutGeo = new THREE.ShapeGeometry(backCutoutShape, 12);
  const cPos = cutoutGeo.attributes.position;
  const cUv = cutoutGeo.attributes.uv;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const topY = Math.max(0.01, getTerrainHeight(vx, -HALF));
    cUv.setXY(i, (vx + HALF) / (HALF * 2), Math.max(0, Math.min(1, vy / topY)));
  }
  cutoutGeo.computeVertexNormals();

  const strataCutoutMat = strataMat.clone();
  strataCutoutMat.side = THREE.DoubleSide;
  const backWallCutout = new THREE.Mesh(cutoutGeo, strataCutoutMat);
  backWallCutout.position.z = -HALF;
  backWallCutout.receiveShadow = true;
  backWallCutout.visible = false;
  group.add(backWallCutout);

  // 底部封板防止底部透光
  const bottomCap = new THREE.Mesh(
    new THREE.PlaneGeometry(HALF * 2, HALF * 2),
    new THREE.MeshStandardMaterial({ color: '#1b2028', roughness: 0.95 })
  );
  bottomCap.rotation.x = Math.PI / 2;
  bottomCap.position.y = 0.01;
  group.add(bottomCap);

  // ========== 3. 灯塔悬崖棱角礁石堆叠 + 拱形海蚀洞 + 发光水晶 ==========
  const caveGroup = new THREE.Group();
  caveGroup.position.set(2.85, waterY - 0.08, 1.38);
  caveGroup.rotation.y = -0.35;

  const caveRockMat = new THREE.MeshStandardMaterial({
    map: textures.cliffRock.map,
    bumpMap: textures.cliffRock.bumpMap,
    bumpScale: 0.12,
    color: '#5c6673',
    roughness: 0.92,
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.24, 7, 14, Math.PI), caveRockMat);
  arch.castShadow = true;
  arch.receiveShadow = true;
  const caveDark = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 16, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: '#0a0f16' })
  );
  caveDark.position.z = -0.05;

  // 环绕海蚀洞的错落棱角岩石块（彻底消除光滑半圆环塑料感）
  const archBoulders = [
    [-0.72, 0.16, 0.08, 0.34, 1.1, 0.85, 0.9],
    [-0.58, 0.56, 0.04, 0.3, 1.1, 0.78, 0.85],
    [-0.18, 0.82, 0.02, 0.32, 1.35, 0.7, 0.9],
    [0.24, 0.8, 0.05, 0.3, 1.25, 0.72, 0.9],
    [0.62, 0.52, 0.06, 0.32, 1.05, 0.82, 0.88],
    [0.74, 0.14, 0.1, 0.36, 1.15, 0.85, 0.9],
  ];
  archBoulders.forEach(([bx, by, bz, r, sx, sy, sz], i) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), caveRockMat);
    b.position.set(bx, by, bz);
    b.scale.set(sx, sy, sz);
    b.rotation.set(i * 0.5, i * 0.9, i * 0.3);
    b.castShadow = true;
    b.receiveShadow = true;
    caveGroup.add(b);
  });

  // 洞顶神秘粉紫微光小晶簇
  const crystalMat = new THREE.MeshStandardMaterial({
    color: '#ff96d2',
    emissive: '#f052aa',
    emissiveIntensity: 1.35,
    roughness: 0.22,
  });
  const crystal1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), crystalMat);
  crystal1.scale.set(0.6, 1.5, 0.6);
  crystal1.position.set(0.05, 0.54, 0.12);
  const crystal2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), crystalMat);
  crystal2.scale.set(0.6, 1.3, 0.6);
  crystal2.position.set(-0.08, 0.5, 0.15);
  crystal2.rotation.z = 0.35;
  const caveGlow = new THREE.PointLight('#ff7ac8', 1.1, 2.4, 2);
  caveGlow.position.set(0, 0.45, 0.35);

  caveGroup.add(arch, caveDark, crystal1, crystal2, caveGlow);
  group.add(caveGroup);

  // 灯塔悬崖与水岸周围的立体嶙峋礁石块群（紧密嵌合崖坡）
  const cliffBoulders = [
    [1.68, 1.72, 0.78, 0.38],
    [2.12, 2.08, 0.62, 0.42],
    [3.52, 1.98, 1.18, 0.42],
    [4.08, 1.72, 1.52, 0.4],
    [4.42, 1.38, 1.94, 0.38],
    [3.88, 1.24, 2.12, 0.34],
    [1.92, 1.32, 1.22, 0.34],
    [-1.42, 1.52, 2.24, 0.34],
    [-1.08, 1.22, 2.86, 0.3],
    [-0.78, 1.12, 3.65, 0.28],
    [2.65, 2.25, 0.52, 0.38],
    [3.38, 2.28, 0.62, 0.38],
  ];
  cliffBoulders.forEach(([bx, by, bz, r], i) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), caveRockMat);
    b.position.set(bx, by, bz);
    b.scale.set(1.25, 0.82, 1.05);
    b.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    b.castShadow = true;
    b.receiveShadow = true;
    group.add(b);
  });

  // ========== 4. 透视海湾水体（动态波浪顶面 + 玻璃侧面水体剖面 + 冬日浮冰） ==========
  const waterTopGeo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, 64, 64);
  waterTopGeo.rotateX(-Math.PI / 2);
  const wPos = waterTopGeo.attributes.position;
  // 把非海湾陆地区域的水面压到地下，避免水穿模出陆地
  const wOriginals = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    const wx = wPos.getX(i);
    const wz = wPos.getZ(i);
    const groundY = getTerrainHeight(wx, wz);
    const isWater = groundY < waterY + 0.08;
    const y = isWater ? waterY : Math.min(waterY - 0.35, groundY - 0.15);
    wPos.setY(i, y);
    wOriginals[i] = isWater ? 1 : 0;
  }
  waterTopGeo.computeVertexNormals();

  const waterTopMat = new THREE.MeshPhysicalMaterial({
    color: '#256c8e',
    emissive: '#0a2234',
    emissiveIntensity: 0.26,
    bumpMap: textures.waterBump,
    bumpScale: 0.045,
    roughness: 0.22,
    metalness: 0.06,
    transparent: true,
    opacity: 0.66,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
    depthWrite: false,
  });
  const waterSurface = new THREE.Mesh(waterTopGeo, waterTopMat);
  waterSurface.renderOrder = 3;
  waterSurface.receiveShadow = true;
  group.add(waterSurface);

  // 海湾前侧与右侧玻璃水体剖面（让侧面透视海底世界）
  function buildWaterSideWall(isXFixed, fixedVal, reverseWinding) {
    const steps = 64;
    const positions = [];
    const indices = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const c = -HALF + u * (HALF * 2);
      const wx = isXFixed ? fixedVal : c;
      const wz = isXFixed ? c : fixedVal;
      const bedY = getTerrainHeight(wx, wz);
      const topY = Math.max(bedY, waterY);
      positions.push(wx, topY, wz);
      positions.push(wx, Math.min(bedY, waterY), wz);
    }
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (reverseWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  const waterSideMat = new THREE.MeshPhysicalMaterial({
    color: '#2e7c9e',
    transparent: true,
    opacity: 0.34,
    roughness: 0.1,
    metalness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const waterFrontSide = new THREE.Mesh(buildWaterSideWall(false, HALF + 0.008, false), waterSideMat);
  const waterRightSide = new THREE.Mesh(buildWaterSideWall(true, HALF + 0.008, true), waterSideMat);
  waterFrontSide.renderOrder = 4;
  waterRightSide.renderOrder = 4;
  group.add(waterFrontSide, waterRightSide);

  // 冬季浮冰块群（冬季显现并随水轻浮）
  const iceFloesGroup = new THREE.Group();
  const iceMat = new THREE.MeshStandardMaterial({
    color: '#d8ebf8',
    roughness: 0.32,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
  });
  const iceDefs = [
    [1.4, 3.8, 0.72, 0.45],
    [2.85, 3.25, 0.85, 0.56],
    [3.8, 4.15, 0.65, 0.48],
    [0.5, 4.3, 0.58, 0.38],
    [3.35, 2.35, 0.52, 0.34],
    [2.1, 4.45, 0.48, 0.35],
  ];
  const iceFloes = iceDefs.map(([ix, iz, sx, sz], idx) => {
    const floe = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.07, 7), iceMat);
    floe.scale.set(sx, 1, sz);
    floe.position.set(ix, waterY + 0.015, iz);
    floe.rotation.y = idx * 1.1;
    floe.userData = { baseY: waterY + 0.015, phase: idx * 1.3 };
    iceFloesGroup.add(floe);
    return floe;
  });
  group.add(iceFloesGroup);

  // ========== 5. 水下海底世界（珊瑚、摇曳海草、礁石与游动鱼群） ==========
  const underwaterGroup = new THREE.Group();

  // 礁石与水底鹅卵石
  const reefMat = new THREE.MeshStandardMaterial({ color: '#455460', roughness: 0.92 });
  const reefSpots = [
    [0.3, 3.7, 0.34],
    [1.45, 4.35, 0.28],
    [2.6, 3.95, 0.36],
    [3.9, 3.6, 0.32],
    [4.2, 4.45, 0.26],
    [2.2, 2.7, 0.25],
    [3.4, 2.15, 0.3],
    [0.9, 4.5, 0.22],
  ];
  reefSpots.forEach(([rx, rz, r], i) => {
    const ry = getTerrainHeight(rx, rz);
    if (ry < waterY - 0.15) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), reefMat);
      rock.position.set(rx, ry + r * 0.35, rz);
      rock.scale.set(1.25, 0.65, 1.0);
      rock.rotation.y = i * 0.8;
      underwaterGroup.add(rock);
    }
  });

  // 缤纷微型珊瑚簇
  const coralColors = ['#e87461', '#f0a85b', '#d96ba4', '#66c2b0'];
  for (let i = 0; i < 16; i++) {
    const cx = 0.25 + (i % 4) * 1.12 + Math.sin(i * 3.1) * 0.25;
    const cz = 2.6 + Math.floor(i / 4) * 0.56 + Math.cos(i * 2.4) * 0.18;
    const cy = getTerrainHeight(cx, cz);
    if (cy < waterY - 0.25) {
      const cMat = new THREE.MeshStandardMaterial({
        color: coralColors[i % coralColors.length],
        emissive: coralColors[i % coralColors.length],
        emissiveIntensity: 0.18,
        roughness: 0.72,
      });
      const coral = new THREE.Group();
      for (let b = 0; b < 4; b++) {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.2 + b * 0.04, 6), cMat);
        branch.position.set((b - 1.5) * 0.045, 0.1, Math.sin(b) * 0.04);
        branch.rotation.z = (b - 1.5) * 0.28;
        coral.add(branch);
      }
      coral.position.set(cx, cy + 0.02, cz);
      underwaterGroup.add(coral);
    }
  }

  // 摇曳海草群
  const seaweeds = [];
  const kelpMat = new THREE.MeshStandardMaterial({
    color: '#2e8b66',
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 28; i++) {
    const kx = 0.15 + ((i * 1.37) % 4.35);
    const kz = 2.55 + ((i * 0.83) % 2.1);
    const ky = getTerrainHeight(kx, kz);
    if (ky < waterY - 0.3) {
      const h = 0.24 + (i % 4) * 0.09;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.045, h, 4), kelpMat);
      blade.position.set(kx, ky + h * 0.45, kz);
      blade.userData = { phase: i * 0.7 };
      underwaterGroup.add(blade);
      seaweeds.push(blade);
    }
  }

  // 游动小鱼群（10 条亮橘/银蓝热带海湾小鱼，从侧面玻璃剖面看超治愈！）
  const fishList = [];
  const fishColors = ['#ff8c42', '#ffd166', '#72d6ff', '#ff6b6b'];
  for (let i = 0; i < 10; i++) {
    const fish = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({
      color: fishColors[i % fishColors.length],
      emissive: fishColors[i % fishColors.length],
      emissiveIntensity: 0.28,
      roughness: 0.35,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), fMat);
    body.scale.set(1.65, 0.72, 0.52);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 4), fMat);
    tail.rotation.z = -Math.PI / 2;
    tail.position.x = -0.11;
    fish.add(body, tail);
    fish.userData = {
      cx: 1.9 + (i % 3) * 0.85,
      cz: 3.45 + Math.floor(i / 3) * 0.35,
      rx: 0.55 + (i % 4) * 0.22,
      rz: 0.35 + (i % 3) * 0.16,
      y: 0.56 + (i % 4) * 0.09,
      speed: 0.55 + (i % 5) * 0.12,
      phase: i * 1.15,
      tail,
    };
    underwaterGroup.add(fish);
    fishList.push(fish);
  }
  group.add(underwaterGroup);

  // ========== 6. 连接中央广场与海湾栈桥的木质长阶梯 ==========
  const stairsGroup = new THREE.Group();
  const woodStairMat = new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 0.86 });
  const postLightMat = new THREE.MeshStandardMaterial({
    color: '#ffe8b8',
    emissive: '#ffae4a',
    emissiveIntensity: 1.6,
  });

  const stepCount = 13;
  const startZ = 0.78;
  const endZ = 2.02;
  const startY = 2.16;
  const endY = 1.24;
  for (let s = 0; s < stepCount; s++) {
    const t = s / (stepCount - 1);
    const sz = startZ + (endZ - startZ) * t;
    const sy = startY + (endY - startY) * t;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.15), woodStairMat);
    tread.position.set(-0.08, sy, sz);
    tread.castShadow = true;
    tread.receiveShadow = true;
    stairsGroup.add(tread);

    // 两侧立柱与暖光小柱灯
    if (s % 4 === 0) {
      [-0.4, 0.24].forEach((ox) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), woodStairMat);
        post.position.set(ox, sy + 0.14, sz);
        stairsGroup.add(post);
        if (s === 0 || s === 8 || s === 12) {
          const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.075), postLightMat);
          lantern.position.set(ox, sy + 0.3, sz);
          stairsGroup.add(lantern);
        }
      });
    }
  }
  // 两侧扶手斜梁
  const railLen = Math.hypot(endZ - startZ, startY - endY) + 0.1;
  const railAngle = Math.atan2(startY - endY, endZ - startZ);
  [-0.4, 0.24].forEach((ox) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, railLen), woodStairMat);
    rail.position.set(ox, (startY + endY) * 0.5 + 0.24, (startZ + endZ) * 0.5);
    rail.rotation.x = railAngle;
    stairsGroup.add(rail);
  });
  group.add(stairsGroup);

  // ========== 季节顶点色刷新函数 ==========
  const colGrass = new THREE.Color();
  const colSnow = new THREE.Color('#dbe6f0');
  const colCliff = new THREE.Color('#5a636e');
  const colSeabed = new THREE.Color('#78725f');
  const colPlaza = new THREE.Color('#736b61');
  const tmpCol = new THREE.Color();

  function applySeasonColors(seasonCfg, snowAmount) {
    colGrass.set(seasonCfg.grassColor);
    const colAttr = topGeo.attributes.color;
    for (let i = 0; i < vertexMeta.length; i++) {
      const m = vertexMeta[i];
      if (m.type === 'seabed') {
        tmpCol.copy(colSeabed);
      } else if (m.type === 'cliff') {
        tmpCol.copy(colCliff).lerp(colSnow, snowAmount * 0.42 * Math.max(0, m.ny - 0.35));
      } else if (m.type === 'plaza') {
        tmpCol.copy(colPlaza).lerp(colSnow, snowAmount * 0.55);
      } else {
        tmpCol.copy(colGrass).lerp(colSnow, snowAmount * 0.88);
      }
      colAttr.setXYZ(i, tmpCol.r, tmpCol.g, tmpCol.b);
    }
    colAttr.needsUpdate = true;

    // 鹅卵石广场冬日略覆微霜
    plazaMat.color.set('#ffffff').lerp(colSnow, snowAmount * 0.48);

    // 浮冰显隐
    iceFloesGroup.visible = seasonCfg.iceOpacity > 0.05;
    iceMat.opacity = seasonCfg.iceOpacity;
  }

  return {
    group,
    applySeason: applySeasonColors,
    setUndergroundCutout(enabled) {
      const show = Boolean(enabled);
      backWall.visible = !show;
      backWallCutout.visible = show;
    },
    update(dt, state) {
      const t = state.elapsed;
      const wind = state.weather.windStrength;

      // 水面纹理流动与细微波浪起伏
      textures.waterBump.offset.x = (t * 0.045) % 1;
      textures.waterBump.offset.y = (t * 0.032) % 1;

      const wp = waterTopGeo.attributes.position;
      for (let i = 0; i < wp.count; i++) {
        if (wOriginals[i] > 0.5) {
          const x = wp.getX(i);
          const z = wp.getZ(i);
          const wave =
            Math.sin(x * 2.4 + t * (1.8 + wind)) * 0.018 +
            Math.cos(z * 2.9 - t * (1.5 + wind * 0.8)) * 0.015;
          wp.setY(i, waterY + wave * (0.7 + wind * 0.5));
        }
      }
      wp.needsUpdate = true;

      // 浮冰随波晃动
      if (iceFloesGroup.visible) {
        iceFloes.forEach((f) => {
          f.position.y = f.userData.baseY + Math.sin(t * 1.6 + f.userData.phase) * 0.016;
          f.rotation.z = Math.sin(t * 1.2 + f.userData.phase) * 0.035;
        });
      }

      // 海草摇曳
      seaweeds.forEach((b) => {
        b.rotation.z = Math.sin(t * 2.1 + b.userData.phase) * 0.22;
        b.rotation.x = Math.cos(t * 1.6 + b.userData.phase) * 0.14;
      });

      // 水下鱼群绕行游动
      fishList.forEach((fish) => {
        const d = fish.userData;
        const ang = t * d.speed + d.phase;
        const nx = d.cx + Math.cos(ang) * d.rx;
        const nz = d.cz + Math.sin(ang) * d.rz;
        const dx = -Math.sin(ang) * d.rx;
        const dz = Math.cos(ang) * d.rz;
        fish.position.set(nx, d.y + Math.sin(ang * 2.2) * 0.035, nz);
        fish.rotation.y = Math.atan2(-dz, dx);
        d.tail.rotation.y = Math.sin(t * 14 + d.phase) * 0.35;
      });

      // 柱灯夜色亮度（柔和暖金不过曝）
      postLightMat.emissiveIntensity = 0.2 + state.daylight.nightFactor * 1.15;
      caveGlow.intensity = 0.55 + state.daylight.nightFactor * 0.95 + Math.sin(t * 2.5) * 0.15;
    },
  };
}
