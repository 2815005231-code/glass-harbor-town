// 背面隐藏地下洞穴剖面世界（单一洞口数据源，与 terrainBay.js 镂空墙严丝合缝）
import * as THREE from 'three';

export const UNDERGROUND_CHAMBERS = [
  { id: 'upperLeft', name: '左上拱门小室', x0: -4.22, x1: -3.62, y0: 1.56, y1: 2.06, archR: 0.24 },
  { id: 'storage', name: '储藏与楼梯间', x0: -4.22, x1: -2.76, y0: 0.9, y1: 1.44, archR: 0.14 },
  { id: 'forgeHall', name: '复式大熔炉工坊', x0: -2.48, x1: -0.04, y0: 0.86, y1: 2.06, archR: 0.34 },
  { id: 'cellarA', name: '左拱地窖回廊', x0: 0.22, x1: 1.24, y0: 0.88, y1: 1.44, archR: 0.22 },
  { id: 'cellarB', name: '右拱地窖回廊', x0: 1.46, x1: 2.38, y0: 0.88, y1: 1.44, archR: 0.22 },
  { id: 'crystalStudy', name: '幽蓝水晶炼金书房', x0: 2.64, x1: 4.26, y0: 0.86, y1: 1.86, archR: 0.22 },
];

export function createUnderground(textures) {
  const group = new THREE.Group();
  group.name = 'underground';
  group.visible = false; // 主场景默认隐藏，点击“显示地下”后展开

  const wallFrontZ = -4.92; // 紧贴背面地质墙内侧
  const depth = 1.28;

  // 共享材质
  const rockBackMat = new THREE.MeshStandardMaterial({
    map: textures.cliffRock.map,
    bumpMap: textures.cliffRock.bumpMap,
    bumpScale: 0.08,
    color: '#343b45',
    roughness: 0.94,
  });
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: '#4d321f', roughness: 0.86 });
  const woodWarmMat = new THREE.MeshStandardMaterial({ color: '#785032', roughness: 0.8 });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMasonry.map,
    bumpMap: textures.stoneMasonry.bumpMap,
    bumpScale: 0.05,
    color: '#6b635b',
    roughness: 0.9,
  });
  const brickMat = new THREE.MeshStandardMaterial({ color: '#844632', roughness: 0.88 });
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffaa44',
    emissiveIntensity: 2.1,
    roughness: 0.25,
  });
  const fireMat = new THREE.MeshStandardMaterial({
    color: '#ffdfa0',
    emissive: '#ff6f1f',
    emissiveIntensity: 2.8,
    roughness: 0.2,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: '#6ce0ff',
    emissive: '#1fa2f0',
    emissiveIntensity: 2.1,
    roughness: 0.16,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88,
  });

  // 构造单个洞室的深岩内壳（背墙、地板、顶板、左右侧壁），从 -Z 朝 +Z 看进去
  function buildChamberShell(c) {
    const w = c.x1 - c.x0;
    const h = c.y1 - c.y0;
    const cx = (c.x0 + c.x1) * 0.5;
    const cy = (c.y0 + c.y1) * 0.5;
    const zBack = wallFrontZ + depth;
    const zMid = wallFrontZ + depth * 0.5;

    const shell = new THREE.Group();

    // 背墙
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.12), rockBackMat);
    back.position.set(cx, cy, zBack);
    back.receiveShadow = true;

    // 地板（深色石木地坪）
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.08, depth + 0.08), woodDarkMat);
    floor.position.set(cx, c.y0 + 0.02, zMid);
    floor.receiveShadow = true;

    // 顶板（防止顶部漏光）
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.08, depth + 0.08), rockBackMat);
    ceil.position.set(cx, c.y1 - 0.01, zMid);

    // 左右侧壁
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.1, h + 0.12, depth + 0.08), rockBackMat);
    sideL.position.set(c.x0 - 0.02, cy, zMid);
    const sideR = sideL.clone();
    sideR.position.x = c.x1 + 0.02;

    shell.add(back, floor, ceil, sideL, sideR);

    // 洞口内侧深木承重门框梁柱（还原手工剖面微缩模型质感）
    const pillarGeo = new THREE.BoxGeometry(0.055, h * 0.78, 0.06);
    const pL = new THREE.Mesh(pillarGeo, woodDarkMat);
    pL.position.set(c.x0 + 0.03, c.y0 + h * 0.39, wallFrontZ + 0.05);
    const pR = pL.clone();
    pR.position.x = c.x1 - 0.03;
    shell.add(pL, pR);

    group.add(shell);
    return { w, h, cx, cy, zBack, zMid, y0: c.y0, y1: c.y1, x0: c.x0, x1: c.x1 };
  }

  function addLantern(x, y, z, intensity = 0.0) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), lanternBulbMat);
    lamp.position.set(x, y, z);
    group.add(lamp);
    if (intensity > 0) {
      const pl = new THREE.PointLight('#ffaa55', intensity, 2.8, 2);
      pl.position.set(x, y - 0.04, z);
      group.add(pl);
      return pl;
    }
    return null;
  }

  const chMap = Object.fromEntries(UNDERGROUND_CHAMBERS.map((c) => [c.id, buildChamberShell(c)]));

  // ========== 1. 左上拱门小室：深木门洞 + 石阶 + 壁挂暖灯 ==========
  {
    const c = chMap.upperLeft;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.04), woodWarmMat);
    door.position.set(c.cx, c.y0 + 0.2, c.zBack - 0.08);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.03), woodDarkMat);
    frame.position.set(c.cx, c.y0 + 0.21, c.zBack - 0.06);
    addLantern(c.cx - 0.14, c.y0 + 0.34, wallFrontZ + 0.48, 1.1);
    group.add(frame, door);
  }

  // ========== 2. 左下储藏与楼梯间：堆叠木箱 + 橡木桶 + 斜向木梯 ==========
  {
    const c = chMap.storage;
    // 堆叠储物木箱
    [
      [c.x0 + 0.34, c.y0 + 0.16, c.zBack - 0.32, 0.22],
      [c.x0 + 0.56, c.y0 + 0.14, c.zBack - 0.28, 0.18],
      [c.x0 + 0.38, c.y0 + 0.36, c.zBack - 0.34, 0.16],
    ].forEach(([bx, by, bz, s], i) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), i % 2 === 0 ? woodWarmMat : woodDarkMat);
      box.position.set(bx, by, bz);
      box.rotation.y = i * 0.22;
      group.add(box);
    });
    // 橡木酒桶
    for (let i = 0; i < 2; i++) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.2, 10), woodWarmMat);
      barrel.position.set(c.x0 + 0.92 + i * 0.19, c.y0 + 0.15, c.zBack - 0.26);
      group.add(barrel);
    }
    // 斜向连接上层的木楼梯
    for (let s = 0; s < 5; s++) {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.12), woodWarmMat);
      tread.position.set(c.x1 - 0.28, c.y0 + 0.1 + s * 0.085, c.zMid - 0.16 + s * 0.09);
      group.add(tread);
    }
    addLantern(c.cx, c.y1 - 0.14, wallFrontZ + 0.45, 1.4);
  }

  // ========== 3. 中左复式大熔炉工坊主厅（核心视觉亮点） ==========
  let forgeLight = null;
  let forgeCore = null;
  {
    const c = chMap.forgeHall;
    const loftY = c.y0 + 0.56;

    // 二层木质阁楼地板（右侧略留空让大熔炉烟囱耸起）
    const loftW = c.w * 0.68;
    const loftFloor = new THREE.Mesh(new THREE.BoxGeometry(loftW, 0.06, depth - 0.1), woodWarmMat);
    loftFloor.position.set(c.x0 + loftW * 0.5 + 0.06, loftY, c.zMid + 0.04);
    group.add(loftFloor);

    // 阁楼前缘护栏与立柱
    const rail = new THREE.Mesh(new THREE.BoxGeometry(loftW, 0.03, 0.03), woodDarkMat);
    rail.position.set(c.x0 + loftW * 0.5 + 0.06, loftY + 0.18, wallFrontZ + 0.14);
    group.add(rail);
    for (let p = 0; p < 5; p++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.03), woodDarkMat);
      post.position.set(c.x0 + 0.16 + p * 0.36, loftY + 0.09, wallFrontZ + 0.14);
      group.add(post);
    }

    // 左侧上下层连通木梯
    const ladder = new THREE.Group();
    [-0.08, 0.08].forEach((ox) => {
      const railSide = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.66, 0.025), woodDarkMat);
      railSide.position.set(ox, 0.33, 0);
      ladder.add(railSide);
    });
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.02), woodWarmMat);
      rung.position.set(0, 0.12 + r * 0.11, 0);
      ladder.add(rung);
    }
    ladder.position.set(c.x0 + 0.24, c.y0 + 0.06, wallFrontZ + 0.26);
    ladder.rotation.x = 0.24;
    group.add(ladder);

    // 二楼满排木书架 + 彩色小书与药瓶
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.16), woodDarkMat);
    shelf.position.set(c.cx + 0.02, loftY + 0.25, c.zBack - 0.14);
    group.add(shelf);
    const bookCols = ['#b84c3e', '#3e6f9e', '#d6a43e', '#4c7b5a', '#8d5789'];
    for (let r = 0; r < 2; r++) {
      for (let b = 0; b < 7; b++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.12, 0.09),
          new THREE.MeshStandardMaterial({ color: bookCols[(r * 3 + b) % bookCols.length], roughness: 0.78 })
        );
        bk.position.set(c.cx - 0.24 + b * 0.08, loftY + 0.16 + r * 0.16, c.zBack - 0.16);
        group.add(bk);
      }
    }
    // 二楼书桌
    const desk2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.24), woodWarmMat);
    desk2.position.set(c.x0 + 0.62, loftY + 0.2, wallFrontZ + 0.56);
    group.add(desk2);

    // 一楼长工作台与双凳
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.28), woodWarmMat);
    bench.position.set(c.x0 + 0.88, c.y0 + 0.24, c.zMid);
    [-0.36, 0.36].forEach((ox) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.22), woodDarkMat);
      leg.position.set(c.x0 + 0.88 + ox, c.y0 + 0.12, c.zMid);
      group.add(leg);
    });
    group.add(bench);

    // 右侧圆顶砖砌发光大熔炉（主厅灵魂焦点）
    const fx = c.x1 - 0.44;
    const fz = c.zBack - 0.4;
    const kilnBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.36, 12), brickMat);
    kilnBase.position.set(fx, c.y0 + 0.24, fz);
    const kilnDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), brickMat);
    kilnDome.position.set(fx, c.y0 + 0.41, fz);
    const kilnChimney = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.58, 10), stoneMat);
    kilnChimney.position.set(fx, c.y0 + 0.85, fz);

    // 朝向 -Z 观者的炉膛橙红火焰核心
    forgeCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), fireMat);
    forgeCore.scale.set(1.25, 0.85, 0.65);
    forgeCore.position.set(fx, c.y0 + 0.24, fz - 0.22);
    forgeLight = new THREE.PointLight('#ff8438', 3.4, 4.2, 1.6);
    forgeLight.position.set(fx, c.y0 + 0.34, fz - 0.38);

    group.add(kilnBase, kilnDome, kilnChimney, forgeCore, forgeLight);
    addLantern(c.x0 + 0.88, loftY + 0.38, wallFrontZ + 0.52, 1.6);
    addLantern(c.x0 + 0.72, loftY - 0.14, wallFrontZ + 0.55, 1.4);
  }

  // ========== 4. 中右双拱地窖回廊：木梁 + 酒桶 + 吊灯 ==========
  [chMap.cellarA, chMap.cellarB].forEach((c, idx) => {
    for (let b = 0; b < 3; b++) {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.075, 0.22, 10),
        b % 2 === 0 ? woodWarmMat : woodDarkMat
      );
      barrel.position.set(c.x0 + 0.22 + b * 0.24, c.y0 + 0.16, c.zBack - 0.28);
      group.add(barrel);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(c.w - 0.08, 0.045, 0.06), woodDarkMat);
    beam.position.set(c.cx, c.y1 - 0.16, wallFrontZ + 0.22);
    group.add(beam);
    addLantern(c.cx, c.y1 - 0.2, wallFrontZ + 0.45, idx === 0 ? 1.0 : 0.8);
  });

  // ========== 5. 最右幽蓝水晶矿脉炼金书房（冷暖碰撞第二高潮） ==========
  let crystalLight = null;
  let studyWarmLight = null;
  {
    const c = chMap.crystalStudy;
    // 左侧发光幽蓝水晶矿簇（朝 -Z 看是偏右侧或左侧，按世界 x>0 分布）
    const clusterCenter = new THREE.Vector3(c.x1 - 0.45, c.y0 + 0.08, c.zBack - 0.38);
    const crystalSpecs = [
      [0, 0.28, 0, 0.075, 0.56, 0.08, 0.12],
      [-0.14, 0.2, 0.08, 0.06, 0.4, -0.28, 0.15],
      [0.14, 0.22, -0.04, 0.065, 0.44, 0.3, -0.14],
      [-0.08, 0.14, -0.12, 0.05, 0.3, -0.18, -0.28],
      [0.09, 0.16, 0.12, 0.052, 0.34, 0.22, 0.25],
      [-0.22, 0.12, -0.02, 0.045, 0.26, -0.45, 0.1],
      [0.22, 0.12, 0.05, 0.044, 0.24, 0.48, -0.1],
    ];
    crystalSpecs.forEach(([ox, oy, oz, r, h, rz, rx]) => {
      const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.01, r, h, 6), crystalMat);
      shard.position.set(clusterCenter.x + ox, clusterCenter.y + oy, clusterCenter.z + oz);
      shard.rotation.set(rx, 0.3, rz);
      group.add(shard);
    });
    // 荧光蓝小蘑菇
    for (let m = 0; m < 4; m++) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), crystalMat);
      cap.scale.set(1.2, 0.6, 1.2);
      cap.position.set(clusterCenter.x - 0.3 + m * 0.18, c.y0 + 0.12, wallFrontZ + 0.36 + (m % 2) * 0.16);
      group.add(cap);
    }
    crystalLight = new THREE.PointLight('#4cc9ff', 2.8, 3.6, 1.6);
    crystalLight.position.set(clusterCenter.x, c.y0 + 0.42, wallFrontZ + 0.48);
    group.add(crystalLight);

    // 右侧（x0 端）砖砌暖光壁炉与炼金书桌
    const stoveX = c.x0 + 0.36;
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.3), stoneMat);
    stove.position.set(stoveX, c.y0 + 0.32, c.zBack - 0.24);
    const hearth = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), fireMat);
    hearth.position.set(stoveX, c.y0 + 0.2, c.zBack - 0.38);
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.26), woodWarmMat);
    table.position.set(c.cx - 0.04, c.y0 + 0.24, wallFrontZ + 0.56);
    const bottle1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.038, 0.11, 8),
      new THREE.MeshStandardMaterial({ color: '#7be0ff', emissive: '#22a6f2', emissiveIntensity: 0.9 })
    );
    bottle1.position.set(c.cx - 0.14, c.y0 + 0.32, wallFrontZ + 0.56);
    const bottle2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, 0.09, 8),
      new THREE.MeshStandardMaterial({ color: '#ffad5c', emissive: '#ff7b24', emissiveIntensity: 0.9 })
    );
    bottle2.position.set(c.cx + 0.04, c.y0 + 0.31, wallFrontZ + 0.54);

    studyWarmLight = new THREE.PointLight('#ff9c48', 2.6, 3.4, 1.7);
    studyWarmLight.position.set(stoveX + 0.12, c.y0 + 0.36, wallFrontZ + 0.48);

    group.add(stove, hearth, table, bottle1, bottle2, studyWarmLight);
  }

  return {
    group,
    setVisible(v) {
      group.visible = Boolean(v);
    },
    update(_dt, state) {
      if (!group.visible) return;
      const t = state.elapsed;
      const flicker = 0.88 + Math.sin(t * 7.2) * 0.08 + Math.cos(t * 11.4) * 0.05;
      fireMat.emissiveIntensity = 2.4 * flicker;
      if (forgeLight) forgeLight.intensity = 3.2 * flicker;
      if (forgeCore) forgeCore.scale.set(1.22 + Math.sin(t * 9) * 0.08, 0.82 + Math.cos(t * 7) * 0.08, 0.65);

      const pulse = 0.86 + Math.sin(t * 2.1) * 0.18;
      crystalMat.emissiveIntensity = 1.95 * pulse;
      if (crystalLight) crystalLight.intensity = 2.7 * pulse;
      if (studyWarmLight) studyWarmLight.intensity = 2.5 * flicker;
    },
  };
}
