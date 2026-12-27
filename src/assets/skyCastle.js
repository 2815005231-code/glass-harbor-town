// 窗外云端《天空之城》（还原视频 09:28 多层浮空岩石岛、底部蓝水晶、天文圆顶城堡与尖顶红旗）
import * as THREE from 'three';

export function createSkyCastle(textures) {
  const group = new THREE.Group();
  group.name = 'skyCastle';

  // 默认置于落地窗外左上方，从主场景窗口清晰眺望
  const basePos = new THREE.Vector3(-6.8, 6.2, -18.4);
  group.position.copy(basePos);

  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.cliffRock.map,
    bumpMap: textures.cliffRock.bumpMap,
    bumpScale: 0.06,
    color: '#6b7280',
    roughness: 0.88,
    fog: false,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMasonry.map,
    bumpMap: textures.stoneMasonry.bumpMap,
    bumpScale: 0.05,
    color: '#c8bfb0',
    roughness: 0.78,
    fog: false,
  });
  const roofBlueMat = new THREE.MeshStandardMaterial({
    color: '#2d4b75',
    roughness: 0.55,
    metalness: 0.2,
    fog: false,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    color: '#3f6a46',
    roughness: 0.88,
    fog: false,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8ad56',
    roughness: 0.28,
    metalness: 0.82,
    fog: false,
  });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffeec2',
    emissive: '#ffba52',
    emissiveIntensity: 1.85,
    roughness: 0.2,
    fog: false,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: '#78e2ff',
    emissive: '#2cb0ff',
    emissiveIntensity: 2.2,
    roughness: 0.18,
    fog: false,
  });
  const flagMat = new THREE.MeshStandardMaterial({
    color: '#cf3e32',
    roughness: 0.65,
    side: THREE.DoubleSide,
    fog: false,
  });

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // 1. 多层阶梯岩石浮岛底座（上宽下圆，层叠岩环）
  const tiers = [
    { y: 0.0, rTop: 1.72, rBot: 1.62, h: 0.42 },
    { y: -0.4, rTop: 1.58, rBot: 1.38, h: 0.44 },
    { y: -0.8, rTop: 1.34, rBot: 1.02, h: 0.44 },
    { y: -1.2, rTop: 0.98, rBot: 0.58, h: 0.44 },
    { y: -1.55, rTop: 0.56, rBot: 0.18, h: 0.34 },
  ];
  tiers.forEach((t) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 14), rockMat);
    disc.position.y = t.y;
    bodyGroup.add(disc);
  });

  // 岛顶草坪城墙平台
  const topGrass = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.72, 0.18, 16), grassMat);
  topGrass.position.y = 0.26;
  bodyGroup.add(topGrass);

  // 岩壁中层环绕镶嵌的 9 扇白框尖顶暖光小窗
  const trimMat = new THREE.MeshStandardMaterial({ color: '#ede4d5', roughness: 0.72, fog: false });
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const rad = i % 2 === 0 ? 1.54 : 1.24;
    const wy = i % 2 === 0 ? -0.18 : -0.68;
    const win = new THREE.Group();
    win.position.set(Math.sin(ang) * rad, wy, Math.cos(ang) * rad);
    win.rotation.y = ang;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.08), trimMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.19), winGlowMat);
    pane.position.z = 0.044;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 4), roofBlueMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 0.2;
    win.add(frame, pane, roof);
    bodyGroup.add(win);
  }

  // 2. 浮岛底部发光反重力幽蓝魔导水晶簇（10 颗）
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.56 : 0.96;
    const len = 0.34 + (i % 3) * 0.14;
    const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.08, len, 6), crystalMat);
    shard.position.set(Math.cos(ang) * r, -1.45 + (i % 2) * 0.32, Math.sin(ang) * r);
    shard.rotation.x = Math.PI;
    shard.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    bodyGroup.add(shard);
  }

  // 3. 居中城堡主塔 + 天文观测圆顶与望远镜筒
  const mainKeep = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.38, 12), stoneMat);
  mainKeep.position.set(0, 1.02, -0.06);
  bodyGroup.add(mainKeep);

  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.045, 8, 18), brassMat);
  domeRing.rotation.x = Math.PI / 2;
  domeRing.position.set(0, 1.72, -0.06);
  const obsDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    roofBlueMat
  );
  obsDome.position.set(0, 1.72, -0.06);
  // 伸出天文圆顶的黄铜望远镜
  const telescope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.52, 10), brassMat);
  telescope.position.set(0.32, 2.04, 0.32);
  telescope.rotation.set(0.65, 0, -0.52);
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 8), brassMat);
  spireTip.position.set(0, 2.46, -0.06);
  bodyGroup.add(domeRing, obsDome, telescope, spireTip);

  // 主塔环形琥珀小拱窗
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.24), winGlowMat);
    p.position.set(Math.sin(a) * 0.65, 1.24, Math.cos(a) * 0.65 - 0.06);
    p.rotation.y = a;
    bodyGroup.add(p);
  }

  // 4. 三座簇拥的深蓝尖顶高塔 + 飘扬小红旗
  const flags = [];
  const towerDefs = [
    { x: -0.78, z: 0.22, h: 1.08, r: 0.3, coneH: 0.88 },
    { x: 0.82, z: 0.16, h: 1.18, r: 0.32, coneH: 0.96 },
    { x: -0.22, z: -0.78, h: 1.42, r: 0.28, coneH: 0.82 },
  ];
  towerDefs.forEach((td) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(td.r * 0.92, td.r, td.h, 10), stoneMat);
    tower.position.set(td.x, 0.34 + td.h * 0.5, td.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(td.r * 1.22, td.coneH, 10), roofBlueMat);
    roof.position.set(td.x, 0.34 + td.h + td.coneH * 0.5 - 0.04, td.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), brassMat);
    pole.position.set(td.x, 0.34 + td.h + td.coneH + 0.12, td.z);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.12), flagMat);
    flag.position.set(td.x + 0.14, 0.34 + td.h + td.coneH + 0.24, td.z);
    flags.push(flag);

    // 塔身暖窗
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.18), winGlowMat);
    w.position.set(td.x, 0.34 + td.h * 0.62, td.z + td.r + 0.01);
    bodyGroup.add(tower, roof, pole, flag, w);
  });

  // 5. 岛顶微型针叶树点缀（6 棵）
  const pineMat = new THREE.MeshStandardMaterial({ color: '#274f38', roughness: 0.86, fog: false });
  [
    [-1.25, 0.52],
    [-1.08, -0.58],
    [1.22, 0.56],
    [1.06, -0.66],
    [0.12, 1.16],
    [-0.42, 1.08],
  ].forEach(([tx, tz], i) => {
    const s = 0.85 + (i % 3) * 0.22;
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.44 * s, 6), pineMat);
    pine.position.set(tx, 0.34 + 0.22 * s, tz);
    bodyGroup.add(pine);
  });

  // 6. 环绕天空之城的金色星尘粒子（24 颗）
  const dustCount = 24;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = (i / dustCount) * Math.PI * 2;
    const r = 1.9 + (i % 3) * 0.35;
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = -0.6 + (i % 5) * 0.55;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#ffe5a3',
    size: 0.22,
    map: textures.softParticle,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    fog: false,
    blending: THREE.AdditiveBlending,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  bodyGroup.add(dustPoints);

  return {
    group,
    update(dt, state) {
      const t = state.elapsed;
      const night = state.daylight.nightFactor;

      // 轻柔悬浮呼吸与星尘绕飞
      bodyGroup.position.y = Math.sin(t * 0.72) * 0.14;
      dustPoints.rotation.y += dt * 0.18;

      flags.forEach((f, i) => {
        f.rotation.y = Math.sin(t * 3.4 + i) * 0.26;
      });

      const glowScale = 0.35 + night * 0.85;
      winGlowMat.emissiveIntensity = 0.65 + glowScale * 1.45;
      crystalMat.emissiveIntensity = 1.5 + Math.sin(t * 2.2) * 0.35 + night * 0.6;
      dustMat.opacity = 0.28 + night * 0.58;
    },
  };
}
