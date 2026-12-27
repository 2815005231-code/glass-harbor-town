// 分层积雪松树（含圣诞彩球灯）、风吹实例化草丛野花、西坡木围栏农田菜畦、盘旋白海鸥与牧场牛羊
import * as THREE from 'three';
import { BOX_SIZE } from '../systems/stateConfig.js';
import { getTerrainHeight, isPlazaArea } from './terrainBay.js';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 雕塑感冷杉松树枝冠几何体（星形凸出枝条 + 枝梢微下垂，告别光秃圆锥）
function createPineTierGeometry(radius, height, branches, seed) {
  const geo = new THREE.ConeGeometry(radius, height, branches * 3, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.001) continue;
    const ang = Math.atan2(z, x);
    const normH = 0.5 - y / height; // 0 在顶尖 -> 1 在底裙
    const star = Math.cos(ang * branches + seed) * 0.24 + Math.sin(ang * (branches * 2) - seed) * 0.06;
    const flare = 1 + star * normH;
    const droop = -normH * normH * (0.045 + Math.max(0, star) * 0.09);
    pos.setXYZ(i, x * flare, y + droop, z * flare);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createFloraFauna(textures) {
  const group = new THREE.Group();
  group.name = 'floraFauna';

  const rand = seededRand(909);

  // ========== 1. 雕塑级分层北欧冷杉松树群（含冬季覆雪枝冠 & 圣诞发光彩球灯） ==========
  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#5a3d2a',
    map: textures && textures.treeBark ? textures.treeBark.map : null,
    normalMap: textures && textures.treeBark ? textures.treeBark.normalMap : null,
    roughnessMap: textures && textures.treeBark ? textures.treeBark.roughnessMap : null,
    roughness: textures && textures.treeBark ? 1.0 : 0.9,
  });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#275438', roughness: 0.88, metalness: 0.02 });
  const pineSnowMat = new THREE.MeshStandardMaterial({ color: '#e6eff8', roughness: 0.92, metalness: 0.0 });

  const treeInstances = [];
  const treeSnowMeshes = [];
  const treeChristmasOrbs = [];

  const treeCoords = [
    [-3.75, 2.35, 1.18],
    [-4.15, 0.42, 1.32],
    [-3.85, -1.65, 1.42],
    [-3.25, -3.25, 1.25],
    [-1.75, -3.55, 1.15],
    [-0.15, -3.72, 1.08],
    [1.45, -3.35, 1.22],
    [2.75, -3.42, 1.16],
    [3.85, -3.85, 0.98],
    [-2.72, 3.28, 0.95],
    [-4.25, -2.95, 1.08],
    [3.92, -0.95, 0.85],
    [-2.58, -1.45, 0.86],
  ];

  const orbColors = ['#ffd972', '#8ce0ff', '#ff7b7b', '#fff5d6'];

  treeCoords.forEach(([tx, tz, sc], idx) => {
    const ty = getTerrainHeight(tx, tz);
    if (ty < BOX_SIZE.waterY + 0.3) return;

    const tree = new THREE.Group();
    tree.position.set(tx, ty - 0.04, tz);
    tree.userData = { phase: idx * 0.9 };

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.095, 0.42 * sc, 9), trunkMat);
    trunk.position.y = 0.21 * sc;
    trunk.castShadow = true;
    tree.add(trunk);

    const tierCount = 6;
    for (let tier = 0; tier < tierCount; tier++) {
      const frac = tier / (tierCount - 1);
      const r = (0.45 - frac * 0.29) * sc;
      const h = (0.38 - frac * 0.1) * sc;
      const y = (0.34 + tier * 0.195) * sc;
      const branches = tier < 3 ? 7 : 6;

      const cone = new THREE.Mesh(createPineTierGeometry(r, h, branches, idx * 1.3 + tier * 0.8), pineMat);
      cone.position.y = y;
      cone.rotation.y = tier * 0.72 + idx * 0.4;
      cone.castShadow = true;
      cone.receiveShadow = true;
      tree.add(cone);

      // 贴合枝条轮廓的冬雪覆冠
      const snowCone = new THREE.Mesh(
        createPineTierGeometry(r * 0.95, h * 0.56, branches, idx * 1.3 + tier * 0.8),
        pineSnowMat
      );
      snowCone.position.y = y + h * 0.24;
      snowCone.rotation.y = cone.rotation.y;
      snowCone.visible = false;
      tree.add(snowCone);
      treeSnowMeshes.push(snowCone);
    }

    // 圣诞松树发光灯球（平时隐藏，圣诞夜点亮）
    const orbGroup = new THREE.Group();
    orbGroup.visible = false;
    for (let o = 0; o < 7; o++) {
      const u = o / 7;
      const a = o * 2.2 + idx;
      const rad = (1 - u * 0.68) * 0.38 * sc;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 7, 6),
        new THREE.MeshStandardMaterial({
          color: orbColors[(o + idx) % orbColors.length],
          emissive: orbColors[(o + idx) % orbColors.length],
          emissiveIntensity: 2.6,
        })
      );
      orb.position.set(Math.cos(a) * rad, (0.34 + u * 0.92) * sc, Math.sin(a) * rad);
      orbGroup.add(orb);
    }
    tree.add(orbGroup);
    treeChristmasOrbs.push(orbGroup);

    group.add(tree);
    treeInstances.push(tree);
  });

  // ========== 2. InstancedMesh 风吹草坡草叶与野花（加密至 920 株茂密草坪） ==========
  const grassBladeCount = 920;
  const grassGeo = new THREE.ConeGeometry(0.024, 0.16, 3);
  grassGeo.translate(0, 0.08, 0);
  const grassMat = new THREE.MeshStandardMaterial({ color: '#4d7f46', roughness: 0.9 });
  const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassBladeCount);
  const grassMeta = [];

  let gCount = 0;
  for (let tries = 0; tries < 2200 && gCount < grassBladeCount; tries++) {
    const gx = -4.68 + rand() * 9.3;
    const gz = -4.68 + rand() * 9.3;
    const gy = getTerrainHeight(gx, gz);
    if (gy < BOX_SIZE.waterY + 0.55) continue;
    if (isPlazaArea(gx, gz)) continue;
    // 避开灯塔与风车圆台
    if (Math.hypot(gx - 2.75, gz + 0.65) < 1.15) continue;
    if (Math.hypot(gx - 3.92, gz + 2.55) < 0.9) continue;
    // 避开菜地范围
    if (gx > -3.8 && gx < -2.65 && gz > 0.15 && gz < 1.45) continue;

    grassMeta.push({
      x: gx,
      y: gy - 0.02,
      z: gz,
      rotY: rand() * Math.PI * 2,
      scaleY: 0.75 + rand() * 0.85,
      phase: gx * 1.3 + gz * 0.9,
    });
    gCount++;
  }
  grassMesh.count = gCount;
  grassMesh.receiveShadow = true;
  group.add(grassMesh);

  // 草坡点缀彩色野花（春夏盛开，冬日消隐）
  const flowerCount = 95;
  const flowerGeo = new THREE.DodecahedronGeometry(0.032, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 });
  const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const flowerPalette = [
    new THREE.Color('#f7df79'),
    new THREE.Color('#f2a5b6'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#a7c7f5'),
  ];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < flowerCount; i++) {
    const src = grassMeta[(i * 5) % Math.max(1, grassMeta.length)];
    if (!src) continue;
    dummy.position.set(src.x + 0.04, src.y + 0.11, src.z);
    dummy.scale.setScalar(0.8 + rand() * 0.6);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
    flowerMesh.setColorAt(i, flowerPalette[i % flowerPalette.length]);
  }
  flowerMesh.instanceMatrix.needsUpdate = true;
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  group.add(flowerMesh);

  // ========== 3. 西坡木围栏农田菜畦（还原 final_step_60.png 左下方菜地与小木牌） ==========
  const gardenGroup = new THREE.Group();
  const fenceMat = new THREE.MeshStandardMaterial({ color: '#5c3f2a', roughness: 0.88 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#453022', roughness: 0.96 });
  const cropMat = new THREE.MeshStandardMaterial({ color: '#4c8244', roughness: 0.85 });

  [
    [-3.25, 0.55],
    [-3.32, 1.18],
  ].forEach(([cx, cz]) => {
    const cy = getTerrainHeight(cx, cz);
    const plot = new THREE.Group();
    plot.position.set(cx, cy + 0.01, cz);
    plot.rotation.y = 0.22;

    const soil = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.46), soilMat);
    soil.receiveShadow = true;
    plot.add(soil);

    // 三排小菜垄与菜苗
    for (let r = -1; r <= 1; r++) {
      for (let c = -2; c <= 2; c++) {
        const sprout = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), cropMat);
        sprout.position.set(c * 0.12, 0.05, r * 0.13);
        sprout.scale.set(1, 0.75, 1);
        plot.add(sprout);
      }
    }

    // 四周矮木栅栏
    const corners = [
      [-0.4, -0.27],
      [0.4, -0.27],
      [0.4, 0.27],
      [-0.4, 0.27],
    ];
    corners.forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), fenceMat);
      post.position.set(px, 0.1, pz);
      plot.add(post);
    });
    const railF = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.025, 0.025), fenceMat);
    railF.position.set(0, 0.15, 0.27);
    const railB = railF.clone();
    railB.position.z = -0.27;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.56), fenceMat);
    railL.position.set(-0.4, 0.15, 0);
    const railR = railL.clone();
    railR.position.x = 0.4;
    plot.add(railF, railB, railL, railR);

    gardenGroup.add(plot);
  });
  group.add(gardenGroup);

  // ========== 4. 草坡绵羊与黑白花奶牛（对照视频 00:24 草坡动物） ==========
  const animals = [];
  const woolMat = new THREE.MeshStandardMaterial({ color: '#ece9e2', roughness: 0.94 });
  const darkFaceMat = new THREE.MeshStandardMaterial({ color: '#2b2928', roughness: 0.8 });

  function makeSheep(x, z, rotY) {
    const sheep = new THREE.Group();
    const y = getTerrainHeight(x, z);
    sheep.position.set(x, y, z);
    sheep.rotation.y = rotY;

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), woolMat);
    body.scale.set(1.25, 0.9, 0.9);
    body.position.y = 0.14;
    body.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), darkFaceMat);
    head.position.set(0.13, 0.16, 0);

    [
      [-0.06, -0.04],
      [-0.06, 0.04],
      [0.06, -0.04],
      [0.06, 0.04],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.1, 5), darkFaceMat);
      leg.position.set(lx, 0.05, lz);
      sheep.add(leg);
    });

    sheep.add(body, head);
    sheep.userData = { head, baseHeadY: 0.16, phase: x * 2.1 + z };
    group.add(sheep);
    animals.push(sheep);
  }

  function makeCow(x, z, rotY) {
    const cow = new THREE.Group();
    const y = getTerrainHeight(x, z);
    cow.position.set(x, y, z);
    cow.rotation.y = rotY;

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.16), woolMat);
    body.position.y = 0.2;
    body.castShadow = true;
    // 黑白奶牛花斑
    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.168), darkFaceMat);
    spot1.position.set(-0.04, 0.22, 0);
    const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.168), darkFaceMat);
    spot2.position.set(0.08, 0.18, 0);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.1), darkFaceMat);
    head.position.set(0.2, 0.23, 0);
    [
      [-0.11, -0.05],
      [-0.11, 0.05],
      [0.11, -0.05],
      [0.11, 0.05],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.14, 6), darkFaceMat);
      leg.position.set(lx, 0.07, lz);
      cow.add(leg);
    });
    cow.add(body, spot1, spot2, head);
    cow.userData = { head, baseHeadY: 0.23, phase: x * 1.4 };
    group.add(cow);
    animals.push(cow);
  }

  makeSheep(-2.75, -2.28, 0.8);
  makeSheep(-2.35, -2.55, -1.2);
  makeSheep(-3.28, 2.05, 0.35);
  makeCow(0.42, -2.95, -0.5);
  makeCow(-3.08, -1.82, 0.9);

  // ========== 5. 空中盘旋展翅的白海鸥群（5 只） ==========
  const gulls = [];
  const gullWhiteMat = new THREE.MeshStandardMaterial({ color: '#f3f6fa', roughness: 0.65 });
  const gullTipMat = new THREE.MeshStandardMaterial({ color: '#3b4554', roughness: 0.7 });

  for (let i = 0; i < 5; i++) {
    const gull = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), gullWhiteMat);
    body.rotation.x = Math.PI / 2;

    const leftWingPivot = new THREE.Group();
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.07), gullWhiteMat);
    leftWing.position.x = -0.11;
    const leftTip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.05), gullTipMat);
    leftTip.position.x = -0.24;
    leftWingPivot.add(leftWing, leftTip);

    const rightWingPivot = new THREE.Group();
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.07), gullWhiteMat);
    rightWing.position.x = 0.11;
    const rightTip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.05), gullTipMat);
    rightTip.position.x = 0.24;
    rightWingPivot.add(rightWing, rightTip);

    gull.add(body, leftWingPivot, rightWingPivot);
    gull.userData = {
      leftWingPivot,
      rightWingPivot,
      cx: 0.6 + (i % 2) * 1.2,
      cz: 0.4 - (i % 3) * 0.9,
      rx: 1.7 + (i % 3) * 0.65,
      rz: 1.4 + (i % 2) * 0.75,
      y: 4.55 + i * 0.42,
      speed: 0.42 + (i % 4) * 0.08,
      phase: i * 1.4,
    };
    group.add(gull);
    gulls.push(gull);
  }

  return {
    group,
    applySeason(seasonCfg, snowAmount) {
      pineMat.color.set(seasonCfg.foliageColor);
      grassMat.color.set(seasonCfg.grassColor).lerp(new THREE.Color('#dde8f2'), snowAmount * 0.78);
      const showSnow = snowAmount > 0.15;
      treeSnowMeshes.forEach((s) => {
        s.visible = showSnow;
      });
      flowerMesh.visible = seasonCfg.flowerIntensity > 0.15;
    },
    setFestival(festivalId) {
      const isXmas = festivalId === 'christmas';
      treeChristmasOrbs.forEach((g) => {
        g.visible = isXmas;
      });
    },
    update(dt, state) {
      const t = state.elapsed;
      const wind = state.weather.windStrength;

      // 1. 风吹草坡实例化草叶摇曳（麦浪感！）
      for (let i = 0; i < grassMeta.length; i++) {
        const m = grassMeta[i];
        const bend = Math.sin(t * (2.2 + wind * 2.4) + m.phase) * (0.1 + wind * 0.34) + wind * 0.14;
        dummy.position.set(m.x, m.y, m.z);
        dummy.rotation.set(bend * 0.6, m.rotY, bend);
        dummy.scale.set(1, m.scaleY, 1);
        dummy.updateMatrix();
        grassMesh.setMatrixAt(i, dummy.matrix);
      }
      grassMesh.instanceMatrix.needsUpdate = true;

      // 2. 松树随风轻微摇晃
      treeInstances.forEach((tr) => {
        const sway = Math.sin(t * (1.4 + wind * 1.2) + tr.userData.phase) * (0.015 + wind * 0.032);
        tr.rotation.z = sway;
      });

      // 3. 牛羊低头吃草抬头张望
      animals.forEach((a) => {
        const d = a.userData;
        const graze = Math.max(0, Math.sin(t * 0.7 + d.phase));
        d.head.position.y = d.baseHeadY - graze * 0.055;
      });

      // 4. 海鸥展翅滑翔盘旋
      gulls.forEach((g) => {
        const d = g.userData;
        const ang = t * d.speed + d.phase;
        const x = d.cx + Math.cos(ang) * d.rx;
        const z = d.cz + Math.sin(ang) * d.rz;
        const dx = -Math.sin(ang) * d.rx;
        const dz = Math.cos(ang) * d.rz;
        g.position.set(x, d.y + Math.sin(ang * 2) * 0.16, z);
        g.rotation.y = Math.atan2(dx, dz);
        const flap = Math.sin(t * 7.5 + d.phase * 3) * 0.46;
        d.leftWingPivot.rotation.z = -flap;
        d.rightWingPivot.rotation.z = flap;
      });
    },
  };
}
