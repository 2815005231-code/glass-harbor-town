// 双木栈桥、栈桥挂灯串、货箱酒桶、两艘精致木质三角帆船与海蚀洞小木舟
import * as THREE from 'three';
import { BOX_SIZE } from '../systems/stateConfig.js';
import { getTerrainHeight } from './terrainBay.js';

export function createDockBoats() {
  const group = new THREE.Group();
  group.name = 'dockBoats';

  const waterY = BOX_SIZE.waterY;
  const deckY = waterY + 0.18;

  const plankMat = new THREE.MeshStandardMaterial({ color: '#78543a', roughness: 0.86 });
  const pilingMat = new THREE.MeshStandardMaterial({ color: '#4c3525', roughness: 0.92 });
  const crateMat = new THREE.MeshStandardMaterial({ color: '#9c7349', roughness: 0.84 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffb652',
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });

  // 辅助构建一段带木桩与做旧木板的栈桥
  function addPierSection(x0, z0, x1, z1, width) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const pier = new THREE.Group();
    pier.position.set((x0 + x1) * 0.5, deckY, (z0 + z1) * 0.5);
    pier.rotation.y = angle;

    // 纵梁
    [-width * 0.36, width * 0.36].forEach((ox) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), pilingMat);
      beam.position.set(ox, -0.04, 0);
      pier.add(beam);
    });

    // 逐片木板（带细微色调高低差，显手工微缩感）
    const count = Math.max(4, Math.floor(len / 0.13));
    for (let i = 0; i < count; i++) {
      const pz = -len * 0.5 + (i + 0.5) * (len / count);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(width + ((i % 3) - 1) * 0.02, 0.04, len / count - 0.025),
        plankMat
      );
      board.position.set(0, 0.01 + (i % 2) * 0.004, pz);
      board.castShadow = true;
      board.receiveShadow = true;
      pier.add(board);
    }

    // 深入海底的木桩
    const postCount = Math.max(2, Math.floor(len / 0.65) + 1);
    const postsWorld = [];
    for (let p = 0; p < postCount; p++) {
      const t = p / (postCount - 1);
      const localZ = -len * 0.5 + t * len;
      [-width * 0.44, width * 0.44].forEach((ox) => {
        const wx = (x0 + x1) * 0.5 + Math.cos(angle) * ox + Math.sin(angle) * localZ;
        const wz = (z0 + z1) * 0.5 - Math.sin(angle) * ox + Math.cos(angle) * localZ;
        const bedY = getTerrainHeight(wx, wz);
        const h = deckY - bedY + 0.34;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, h, 8), pilingMat);
        post.position.set(ox, -h * 0.5 + 0.28, localZ);
        post.castShadow = true;
        pier.add(post);

        if (ox > 0) {
          postsWorld.push(new THREE.Vector3(wx, deckY + 0.32, wz));
        }
      });
    }

    group.add(pier);
    return postsWorld;
  }

  // 主栈桥（接阶梯口横向延伸到右海湾）+ 前伸支栈桥（双木栈桥结构）
  const mainPosts = addPierSection(-0.45, 2.1, 2.05, 2.25, 0.62);
  const branchPosts = addPierSection(0.18, 2.15, 0.12, 3.32, 0.52);

  // 栈桥挂灯串
  const stringLightMat = new THREE.LineBasicMaterial({ color: '#2b241d' });
  const addPostLights = (pts) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const mid = p0.clone().lerp(p1, 0.5);
      mid.y -= 0.1;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(10));
      group.add(new THREE.Line(lineGeo, stringLightMat));

      [0.25, 0.5, 0.75].forEach((u) => {
        const bp = curve.getPoint(u);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), bulbMat);
        bulb.position.copy(bp);
        group.add(bulb);
      });
    }
  };
  addPostLights(mainPosts);
  addPostLights(branchPosts);

  // 码头木箱与酒桶
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), crateMat);
  crate1.position.set(1.52, deckY + 0.12, 2.08);
  crate1.rotation.y = 0.25;
  crate1.castShadow = true;
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), crateMat);
  crate2.position.set(1.55, deckY + 0.3, 2.06);
  crate2.rotation.y = -0.3;
  const barrel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.19, 10), pilingMat);
  barrel1.position.set(-0.22, deckY + 0.11, 2.28);
  group.add(crate1, crate2, barrel1);

  // 码头暖光小灯点光源（柔和暖金，防在水面产生刺眼反光白斑）
  const dockLight = new THREE.PointLight('#ffae52', 1.8, 4.6, 2.0);
  dockLight.position.set(0.95, deckY + 0.65, 2.35);
  group.add(dockLight);

  // ========== 精致木质三角帆船工厂 ==========
  function createSailboat(scale = 1, hullColor = '#5e3c26', trimColor = '#e8dfc9') {
    const boat = new THREE.Group();

    const hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.72 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#9c7852', roughness: 0.8 });
    const sailMat = new THREE.MeshStandardMaterial({
      color: trimColor,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });

    // 流线型船身（拉伸平滑椭圆艇体）
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, -0.52);
    hullShape.quadraticCurveTo(0.24, -0.25, 0.22, 0.24);
    hullShape.quadraticCurveTo(0.18, 0.44, 0, 0.48);
    hullShape.quadraticCurveTo(-0.18, 0.44, -0.22, 0.24);
    hullShape.quadraticCurveTo(-0.24, -0.25, 0, -0.52);

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 0.12;
    hull.castShadow = true;
    boat.add(hull);

    // 船内木甲板与坐凳
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.68), deckMat);
    deck.position.y = 0.08;
    boat.add(deck);

    // 桅杆与横桁
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 1.18, 8), pilingMat);
    mast.position.set(0, 0.68, -0.02);
    mast.castShadow = true;
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6), pilingMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 0.34, 0.25);
    boat.add(mast, boom);

    // 主三角帆（轻微鼓风弧度）
    const mainSailShape = new THREE.Shape();
    mainSailShape.moveTo(0, 0);
    mainSailShape.lineTo(0, 0.92);
    mainSailShape.quadraticCurveTo(0.22, 0.44, 0.46, 0.04);
    mainSailShape.closePath();
    const mainSailGeo = new THREE.ShapeGeometry(mainSailShape, 8);
    mainSailGeo.rotateY(-Math.PI / 2);
    const mainSail = new THREE.Mesh(mainSailGeo, sailMat);
    mainSail.position.set(0.01, 0.34, -0.01);
    mainSail.castShadow = true;
    boat.add(mainSail);

    // 前三角小帆
    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0);
    jibShape.lineTo(0, 0.74);
    jibShape.lineTo(-0.34, 0.06);
    jibShape.closePath();
    const jibGeo = new THREE.ShapeGeometry(jibShape, 6);
    jibGeo.rotateY(-Math.PI / 2);
    const jib = new THREE.Mesh(jibGeo, sailMat);
    jib.position.set(-0.01, 0.32, -0.05);
    boat.add(jib);

    // 船尾小提灯
    const sternLantern = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), bulbMat);
    sternLantern.position.set(0, 0.24, 0.42);
    boat.add(sternLantern);

    boat.scale.setScalar(scale);
    return boat;
  }

  // 两艘海湾帆船（大帆船停靠右侧深湾，小帆船停靠栈桥前湾）
  const sailboat1 = createSailboat(1.08, '#4e3322', '#f0e6d2');
  sailboat1.position.set(2.15, waterY - 0.01, 3.15);
  sailboat1.rotation.y = -0.68;
  sailboat1.userData = { baseY: waterY - 0.01, phase: 0.4, baseRotY: -0.68 };

  const sailboat2 = createSailboat(0.82, '#3a4b5e', '#eae1cf');
  sailboat2.position.set(0.95, waterY - 0.01, 3.62);
  sailboat2.rotation.y = 0.55;
  sailboat2.userData = { baseY: waterY - 0.01, phase: 2.2, baseRotY: 0.55 };

  // 海蚀洞口尖头小划艇（双尖木舟 + 坐板）
  const rowboat = new THREE.Group();
  const rbShape = new THREE.Shape();
  rbShape.moveTo(0, -0.26);
  rbShape.quadraticCurveTo(0.11, -0.06, 0.1, 0.08);
  rbShape.quadraticCurveTo(0.08, 0.22, 0, 0.26);
  rbShape.quadraticCurveTo(-0.08, 0.22, -0.1, 0.08);
  rbShape.quadraticCurveTo(-0.11, -0.06, 0, -0.26);
  const rbGeo = new THREE.ExtrudeGeometry(rbShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  rbGeo.rotateX(Math.PI / 2);
  const rbHull = new THREE.Mesh(
    rbGeo,
    new THREE.MeshStandardMaterial({ color: '#6b4128', roughness: 0.82 })
  );
  rbHull.position.y = 0.05;
  const rbSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.016, 0.06),
    new THREE.MeshStandardMaterial({ color: '#9c7852', roughness: 0.8 })
  );
  rbSeat.position.y = 0.06;
  rowboat.add(rbHull, rbSeat);
  rowboat.position.set(2.85, waterY - 0.01, 1.92);
  rowboat.rotation.y = 0.38;
  rowboat.userData = { baseY: waterY - 0.01, phase: 3.9, baseRotY: 0.38 };

  group.add(sailboat1, sailboat2, rowboat);

  const boats = [sailboat1, sailboat2, rowboat];

  return {
    group,
    update(dt, state) {
      const t = state.elapsed;
      const w = state.weather.windStrength;
      const night = state.daylight.nightFactor;

      boats.forEach((b) => {
        const d = b.userData;
        b.position.y = d.baseY + Math.sin(t * 1.7 + d.phase) * (0.018 + w * 0.01);
        b.rotation.z = Math.sin(t * 1.35 + d.phase) * (0.045 + w * 0.035);
        b.rotation.x = Math.cos(t * 1.1 + d.phase) * (0.025 + w * 0.02);
      });

      bulbMat.emissiveIntensity = 0.25 + night * 1.45;
      dockLight.intensity = 0.25 + night * 1.9;
    },
  };
}
