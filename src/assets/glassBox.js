// 无框倒角透明玻璃方盒、黑色双层阶梯底座、蓝灰桌垫与盒内浮云
import * as THREE from 'three';
import { BOX_SIZE } from '../systems/stateConfig.js';

export function createGlassBox(textures) {
  const group = new THREE.Group();
  group.name = 'glassBox';

  const { width: W, depth: D, height: H } = BOX_SIZE;

  // 1. 底部蓝灰缝线绒布垫（位于书桌顶面之上）
  const matPad = new THREE.MeshStandardMaterial({
    color: '#344154',
    roughness: 0.92,
    metalness: 0.05,
  });
  const deskPad = new THREE.Mesh(new THREE.BoxGeometry(W + 2.4, 0.05, D + 2.4), matPad);
  deskPad.position.set(0, -0.815, 0);
  deskPad.receiveShadow = true;
  group.add(deskPad);

  // 绒布垫边缘淡灰缝线框
  const padOutlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 2.15, 0.055, D + 2.15));
  const padOutline = new THREE.LineSegments(
    padOutlineGeo,
    new THREE.LineBasicMaterial({ color: '#7889a4', transparent: true, opacity: 0.4 })
  );
  padOutline.position.copy(deskPad.position);
  group.add(padOutline);

  // 2. 黑色双层阶梯精装木质底座（Y = -0.80 ~ 0）
  const baseDarkMat = new THREE.MeshStandardMaterial({
    color: '#14171d',
    roughness: 0.36,
    metalness: 0.22,
  });
  const baseTrimMat = new THREE.MeshStandardMaterial({
    color: '#252b36',
    roughness: 0.28,
    metalness: 0.45,
  });

  const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(W + 1.15, 0.38, D + 1.15), baseDarkMat);
  lowerPlinth.position.set(0, -0.61, 0);
  lowerPlinth.castShadow = true;
  lowerPlinth.receiveShadow = true;
  group.add(lowerPlinth);

  const upperPlinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.56, 0.42, D + 0.56), baseDarkMat);
  upperPlinth.position.set(0, -0.21, 0);
  upperPlinth.castShadow = true;
  upperPlinth.receiveShadow = true;
  group.add(upperPlinth);

  // 底座金属微弱饰边线条
  const plinthLip = new THREE.Mesh(new THREE.BoxGeometry(W + 0.62, 0.04, D + 0.62), baseTrimMat);
  plinthLip.position.set(0, -0.41, 0);
  group.add(plinthLip);

  // 底座铭牌（正面底部微弱黄铜小铭牌，还原手办展示盒细节）
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.16, 0.05),
    new THREE.MeshStandardMaterial({ color: '#9c7d48', roughness: 0.35, metalness: 0.78 })
  );
  plaque.position.set(0, -0.58, (D + 1.15) * 0.5 + 0.01);
  group.add(plaque);

  // 3. 无框透明玻璃罩组（独立开关，且 raycast 空置避免拦截盒内点击）
  const glassCoverGroup = new THREE.Group();
  glassCoverGroup.name = 'glassCover';

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#dff0ff',
    transparent: true,
    opacity: 0.11,
    roughness: 0.06,
    metalness: 0.05,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const glassBoxGeo = new THREE.BoxGeometry(W + 0.08, H, D + 0.08);
  const glassMesh = new THREE.Mesh(glassBoxGeo, glassMat);
  glassMesh.position.set(0, H * 0.5, 0);
  glassMesh.renderOrder = 10;
  glassMesh.raycast = () => {};
  glassCoverGroup.add(glassMesh);

  // 玻璃倒角切边高亮棱线（内外双层细光边，夜晚微微泛冷白蓝光泽）
  const edgeGeo = new THREE.EdgesGeometry(glassBoxGeo);
  const edgeMat = new THREE.LineBasicMaterial({
    color: '#c9e8ff',
    transparent: true,
    opacity: 0.52,
  });
  const glassEdges = new THREE.LineSegments(edgeGeo, edgeMat);
  glassEdges.position.copy(glassMesh.position);
  glassEdges.renderOrder = 11;
  glassCoverGroup.add(glassEdges);

  // 四个竖直玻璃棱角极细高光折射柱（增强真实玻璃厚度感）
  const cornerGeo = new THREE.CylinderGeometry(0.018, 0.018, H, 8);
  const cornerMat = new THREE.MeshBasicMaterial({
    color: '#d8f1ff',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const hx = (W + 0.08) * 0.5;
  const hz = (D + 0.08) * 0.5;
  [
    [-hx, -hz],
    [hx, -hz],
    [-hx, hz],
    [hx, hz],
  ].forEach(([cx, cz]) => {
    const bar = new THREE.Mesh(cornerGeo, cornerMat);
    bar.position.set(cx, H * 0.5, cz);
    bar.renderOrder = 11;
    bar.raycast = () => {};
    glassCoverGroup.add(bar);
  });

  group.add(glassCoverGroup);

  // 4. 盒内高空两朵立体微缩白云（柔和飘浮）
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#dce6f2',
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.86,
  });

  function makeCloud(scale = 1) {
    const c = new THREE.Group();
    const puffs = [
      [0, 0, 0, 0.42],
      [-0.36, -0.05, 0.04, 0.32],
      [0.36, -0.06, -0.03, 0.33],
      [0.14, 0.14, 0.06, 0.3],
      [-0.16, 0.12, -0.06, 0.28],
    ];
    puffs.forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), cloudMat);
      m.position.set(x, y, z);
      m.scale.set(1.15, 0.78, 0.95);
      c.add(m);
    });
    c.scale.setScalar(scale);
    return c;
  }

  const cloud1 = makeCloud(0.86);
  cloud1.position.set(-3.2, 7.25, -2.5);
  const cloud2 = makeCloud(0.72);
  cloud2.position.set(1.6, 7.45, -3.1);
  cloudGroup.add(cloud1, cloud2);
  group.add(cloudGroup);

  return {
    group,
    glassCoverGroup,
    setGlassVisible(visible) {
      glassCoverGroup.visible = Boolean(visible);
    },
    update(dt, state) {
      const t = state.elapsed;
      // 云朵轻缓漂浮与昼夜染色
      cloud1.position.x = -3.1 + Math.sin(t * 0.14) * 0.45;
      cloud1.position.y = 7.25 + Math.sin(t * 0.4) * 0.06;
      cloud2.position.x = 1.65 + Math.cos(t * 0.11) * 0.4;
      cloud2.position.y = 7.42 + Math.cos(t * 0.36) * 0.05;

      const night = state.daylight.nightFactor;
      cloudMat.color.setRGB(
        0.96 - night * 0.5,
        0.97 - night * 0.46,
        0.99 - night * 0.36
      );
      edgeMat.opacity = 0.36 + night * 0.24;
      cornerMat.opacity = 0.2 + night * 0.22;
    },
  };
}
