// 天空浮空岛群（3 座倒锥形悬岩浮岛 + 迷你北欧小屋 + 松树 + 2 条带灯串的悬索木吊桥）
import * as THREE from 'three';

export function createFloatingIslands(textures) {
  const group = new THREE.Group();
  group.name = 'floatingIslands';

  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.cliffRock.map,
    bumpMap: textures.cliffRock.bumpMap,
    bumpScale: 0.08,
    color: '#5a636d',
    roughness: 0.9,
  });
  const grassTopMat = new THREE.MeshStandardMaterial({
    color: '#467343',
    roughness: 0.88,
  });
  const snowTopMat = new THREE.MeshStandardMaterial({
    color: '#e6f0f8',
    roughness: 0.9,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4932', roughness: 0.84 });
  const ropeMat = new THREE.LineBasicMaterial({ color: '#473628' });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff2cc',
    emissive: '#ffbc54',
    emissiveIntensity: 2.3,
    roughness: 0.2,
  });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff2cc',
    emissive: '#ffb84d',
    emissiveIntensity: 1.9,
  });

  const snowLayers = [];
  const pineLeafMats = [];

  function makeMiniPine(scale = 1) {
    const p = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.16, 6), woodMat);
    trunk.position.y = 0.08;
    const fMat = new THREE.MeshStandardMaterial({ color: '#2b593a', roughness: 0.85 });
    pineLeafMats.push(fMat);
    for (let t = 0; t < 3; t++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.16 - t * 0.035, 0.24 - t * 0.02, 7),
        fMat
      );
      cone.position.y = 0.22 + t * 0.14;
      cone.castShadow = true;
      p.add(cone);
    }
    p.add(trunk);
    p.scale.setScalar(scale);
    return p;
  }

  function createIsland({ x, y, z, radius, depth, hasHouse, hasGate, treesCount }) {
    const island = new THREE.Group();
    island.position.set(x, y, z);
    island.userData = { baseY: y, phase: x * 1.1 + z * 0.7 };

    // 倒锥形悬岩体（做一点不规则切割感）
    const rockGeo = new THREE.ConeGeometry(radius, depth, 7, 3);
    rockGeo.rotateX(Math.PI);
    const pos = rockGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      if (vy < depth * 0.45) {
        const wobble = 1 + Math.sin(vx * 5 + vz * 4 + vy * 3) * 0.14;
        pos.setX(i, vx * wobble);
        pos.setZ(i, vz * wobble);
      }
    }
    rockGeo.computeVertexNormals();
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.y = -depth * 0.5;
    rock.castShadow = true;
    rock.receiveShadow = true;
    island.add(rock);

    // 岛顶草皮盖 + 冬雪层
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.03, radius * 0.94, 0.16, 8), grassTopMat);
    cap.position.y = 0.06;
    cap.receiveShadow = true;
    island.add(cap);

    const snowCap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.04, radius * 0.98, 0.09, 8), snowTopMat);
    snowCap.position.y = 0.12;
    snowCap.visible = false;
    island.add(snowCap);
    snowLayers.push(snowCap);

    // 环岛边缘小串灯
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), bulbMat);
      b.position.set(Math.cos(a) * radius * 0.96, -0.04, Math.sin(a) * radius * 0.96);
      island.add(b);
    }

    // 迷你北欧小屋（主浮岛标志建筑）
    if (hasHouse) {
      const cabin = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.42, 0.52),
        new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.78 })
      );
      body.position.y = 0.34;
      body.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 0.38, 4),
        new THREE.MeshStandardMaterial({ color: '#6b3528', roughness: 0.78 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.72;
      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.3, 4), snowTopMat);
      roofSnow.rotation.y = Math.PI / 4;
      roofSnow.position.y = 0.78;
      roofSnow.visible = false;
      snowLayers.push(roofSnow);

      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.14), winGlowMat);
      win.position.set(0, 0.34, 0.265);
      const win2 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.13), winGlowMat);
      win2.position.set(0.285, 0.34, 0);
      win2.rotation.y = Math.PI / 2;

      cabin.add(body, roof, roofSnow, win, win2);
      cabin.position.set(-0.08, 0, -0.05);
      island.add(cabin);
    }

    // 吊桥入口木门架（对照视频 00:10 & 08:26 浮空岛木架！）
    if (hasGate) {
      const gate = new THREE.Group();
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), woodMat);
      pL.position.set(0, 0.32, -0.14);
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), woodMat);
      pR.position.set(0, 0.32, 0.14);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.4), woodMat);
      beam.position.set(0, 0.52, 0);
      gate.add(pL, pR, beam);
      gate.position.set(radius * 0.72, 0, 0);
      island.add(gate);
    }

    // 岛上迷你松树
    for (let t = 0; t < treesCount; t++) {
      const ang = (t / Math.max(1, treesCount)) * Math.PI * 2 + 0.9;
      const r = hasHouse ? radius * 0.62 : radius * 0.35;
      const pine = makeMiniPine(0.75 + (t % 2) * 0.24);
      pine.position.set(Math.cos(ang) * r, 0.12, Math.sin(ang) * r);
      island.add(pine);
    }

    group.add(island);
    return island;
  }

  // 三座浮空岛（与视频 00:01 / 00:10 / 08:26 构图 1:1 对齐：左小岛、中主岛、右高岛）
  const leftIsland = createIsland({
    x: -3.25,
    y: 6.22,
    z: -1.45,
    radius: 0.58,
    depth: 1.05,
    hasHouse: false,
    hasGate: false,
    treesCount: 2,
  });

  const mainIsland = createIsland({
    x: -1.68,
    y: 5.88,
    z: -1.85,
    radius: 0.95,
    depth: 1.58,
    hasHouse: true,
    hasGate: true,
    treesCount: 3,
  });

  const rightIsland = createIsland({
    x: 1.48,
    y: 6.45,
    z: -2.05,
    radius: 0.68,
    depth: 1.18,
    hasHouse: false,
    hasGate: false,
    treesCount: 2,
  });

  // 悬链线木板吊桥构造器（带双绳索、木踏板与悬挂暖光灯串）
  function createSuspensionBridge(pStart, pEnd, sag = 0.42, planks = 14) {
    const bGroup = new THREE.Group();
    const mid = pStart.clone().lerp(pEnd, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(pStart, mid, pEnd);

    // 左右两条主悬索 + 扶手绳
    [-0.1, 0.1].forEach((oz) => {
      const pts = curve.getPoints(18).map((p) => new THREE.Vector3(p.x, p.y, p.z + oz));
      const railPts = curve.getPoints(18).map((p) => new THREE.Vector3(p.x, p.y + 0.16, p.z + oz));
      bGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ropeMat));
      bGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(railPts), ropeMat));
    });

    // 逐片吊桥木踏板与灯串灯泡
    for (let i = 1; i < planks; i++) {
      const u = i / planks;
      const pt = curve.getPoint(u);
      const tang = curve.getTangent(u);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.24), woodMat);
      plank.position.copy(pt);
      plank.rotation.y = Math.atan2(-tang.z, tang.x);
      plank.rotation.z = Math.atan2(tang.y, Math.hypot(tang.x, tang.z));
      bGroup.add(plank);

      if (i % 2 === 0) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), bulbMat);
        bulb.position.set(pt.x, pt.y + 0.17, pt.z + 0.11);
        bGroup.add(bulb);
      }
    }

    group.add(bGroup);
    return bGroup;
  }

  // 左岛 <-> 主岛短吊桥；主岛 <-> 右岛长吊桥（还原视频跨空长吊桥！）
  const bridge1 = createSuspensionBridge(
    new THREE.Vector3(-2.72, 6.26, -1.52),
    new THREE.Vector3(-2.45, 6.02, -1.78),
    0.16,
    7
  );
  const bridge2 = createSuspensionBridge(
    new THREE.Vector3(-0.92, 6.04, -1.86),
    new THREE.Vector3(0.92, 6.46, -2.02),
    0.46,
    18
  );

  // 主浮岛暖光微点光源
  const islandLight = new THREE.PointLight('#ffbe66', 2.8, 4.8, 2);
  islandLight.position.set(-1.55, 6.3, -1.5);
  group.add(islandLight);

  const islands = [leftIsland, mainIsland, rightIsland];

  return {
    group,
    applySeason(seasonCfg, snowAmount) {
      grassTopMat.color.set(seasonCfg.grassColor).lerp(new THREE.Color('#dce6f0'), snowAmount * 0.8);
      pineLeafMats.forEach((m) => m.color.set(seasonCfg.foliageColor));
      const showSnow = snowAmount > 0.15;
      snowLayers.forEach((s) => {
        s.visible = showSnow;
      });
    },
    update(dt, state) {
      const t = state.elapsed;
      const night = state.daylight.nightFactor;

      // 浮空岛呼吸感轻缓上下悬浮
      islands.forEach((isl) => {
        isl.position.y = isl.userData.baseY + Math.sin(t * 0.85 + isl.userData.phase) * 0.045;
      });
      bridge1.position.y = Math.sin(t * 0.85 + 0.6) * 0.03;
      bridge2.position.y = Math.sin(t * 0.85 + 1.2) * 0.035;

      bulbMat.emissiveIntensity = 0.35 + night * 2.3;
      winGlowMat.emissiveIntensity = 0.2 + night * 1.9;
      islandLight.intensity = 0.25 + night * 3.0;
    },
  };
}
