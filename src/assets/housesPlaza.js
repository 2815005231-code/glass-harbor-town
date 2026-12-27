// 8 栋北欧彩色小屋群、广场咖啡馆遮阳棚/桌椅、铸铁街灯、屋檐灯串、炊烟与圣诞/仲夏节日装扮
import * as THREE from 'three';
import { getTerrainHeight } from './terrainBay.js';

export function createHousesPlaza(textures) {
  const group = new THREE.Group();
  group.name = 'housesPlaza';

  const interactables = [];
  const windowMats = [];
  const snowRoofs = [];
  const smokeSpecs = [];

  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: '#eee7d9', roughness: 0.72 });
  const stoneBaseMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMasonry.map,
    normalMap: textures.stoneMasonry.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: textures.stoneMasonry.roughnessMap,
    roughness: 1.0,
  });
  const chimneyMat = new THREE.MeshStandardMaterial({ color: '#6b473a', roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({
    color: '#ebf3fa',
    roughness: 0.9,
    metalness: 0.02,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1f2329', roughness: 0.45, metalness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#5c3c27', roughness: 0.82 });

  // 8 栋北欧小屋定义（1:1 对应视频广场构图与配色！）
  const houseDefs = [
    {
      id: 'bakery',
      name: '红棚面包咖啡馆',
      x: -0.25,
      z: -0.92,
      rotY: 0.04,
      w: 1.08,
      d: 0.96,
      h: 0.92,
      roofH: 0.66,
      wallKey: 'red',
      roofKey: 'rust',
      doorColor: '#5e3524',
      hasAwning: true,
      hasCafeProps: true,
      hasChimney: true,
      twoStory: false,
    },
    {
      id: 'blueHouse',
      name: '蓝色渔人小屋',
      x: -1.78,
      z: -0.22,
      rotY: 0.48,
      w: 0.98,
      d: 1.08,
      h: 0.86,
      roofH: 0.64,
      wallKey: 'blue',
      roofKey: 'navy',
      doorColor: '#8d3629',
      hasChimney: true,
      twoStory: false,
    },
    {
      id: 'creamHouse',
      name: '米白高屋',
      x: -1.48,
      z: -1.62,
      rotY: 0.16,
      w: 0.94,
      d: 0.88,
      h: 1.24,
      roofH: 0.68,
      wallKey: 'cream',
      roofKey: 'rust',
      doorColor: '#3f5a44',
      hasChimney: true,
      twoStory: true,
    },
    {
      id: 'yellowTall',
      name: '明黄双层小屋',
      x: 1.12,
      z: -1.35,
      rotY: -0.2,
      w: 0.92,
      d: 0.88,
      h: 1.18,
      roofH: 0.65,
      wallKey: 'yellow',
      roofKey: 'navy',
      doorColor: '#7a2f27',
      hasChimney: true,
      twoStory: true,
    },
    {
      id: 'yellowSmall',
      name: '广场暖黄平房',
      x: 1.05,
      z: -0.18,
      rotY: -0.45,
      w: 0.84,
      d: 0.78,
      h: 0.76,
      roofH: 0.56,
      wallKey: 'yellow',
      roofKey: 'navy',
      doorColor: '#344c63',
      hasChimney: false,
      twoStory: false,
    },
    {
      id: 'slateHouse',
      name: '海崖灰蓝木屋',
      x: 2.02,
      z: -2.02,
      rotY: -0.35,
      w: 0.88,
      d: 0.84,
      h: 0.95,
      roofH: 0.62,
      wallKey: 'slate',
      roofKey: 'slate',
      doorColor: '#8f3a2e',
      hasChimney: true,
      twoStory: false,
    },
    {
      id: 'ochreBack',
      name: '后坡赤陶小屋',
      x: -0.12,
      z: -2.42,
      rotY: -0.06,
      w: 0.9,
      d: 0.82,
      h: 0.96,
      roofH: 0.6,
      wallKey: 'ochre',
      roofKey: 'brown',
      doorColor: '#2d445c',
      hasChimney: true,
      twoStory: false,
    },
    {
      id: 'dockCottage',
      name: '码头小渔屋',
      x: -1.28,
      z: 1.46,
      rotY: 0.42,
      w: 0.72,
      d: 0.72,
      h: 0.66,
      roofH: 0.48,
      wallKey: 'slate',
      roofKey: 'navy',
      doorColor: '#a23b2c',
      hasChimney: true,
      twoStory: false,
    },
  ];

  function createWindowUnit(w, h, winGlowMat, withFlowerBox = false) {
    const win = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.045), trimWhiteMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winGlowMat);
    pane.position.z = 0.025;
    // 十字木窗棂
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.018, h, 0.016), trimWhiteMat);
    barV.position.z = 0.027;
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.018, 0.016), trimWhiteMat);
    barH.position.z = 0.027;
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.032, 0.075), trimWhiteMat);
    sill.position.set(0, -h * 0.5 - 0.03, 0.022);
    win.add(frame, pane, barV, barH, sill);

    if (withFlowerBox) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.055, 0.07), woodMat);
      box.position.set(0, -h * 0.5 - 0.055, 0.045);
      const greens = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.035, 0.05),
        new THREE.MeshStandardMaterial({ color: '#3b6b3e', roughness: 0.9 })
      );
      greens.position.set(0, -h * 0.5 - 0.02, 0.045);
      const bloom1 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.022, 0),
        new THREE.MeshStandardMaterial({ color: '#e56f6c', roughness: 0.8 })
      );
      bloom1.position.set(-w * 0.25, -h * 0.5 - 0.005, 0.05);
      const bloom2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.02, 0),
        new THREE.MeshStandardMaterial({ color: '#f5d26c', roughness: 0.8 })
      );
      bloom2.position.set(w * 0.2, -h * 0.5 - 0.008, 0.052);
      win.add(box, greens, bloom1, bloom2);
    }
    return win;
  }

  houseDefs.forEach((cfg, idx) => {
    const house = new THREE.Group();
    const groundY = getTerrainHeight(cfg.x, cfg.z);
    house.position.set(cfg.x, groundY - 0.05, cfg.z);
    house.rotation.y = cfg.rotY;

    const wallTex = textures.clapboard[cfg.wallKey];
    const roofTex = textures.roof[cfg.roofKey];
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex.map,
      normalMap: wallTex.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: wallTex.roughnessMap,
      roughness: 1.0,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex.map,
      normalMap: roofTex.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: roofTex.roughnessMap,
      roughness: 1.0,
    });

    const winGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffdf9e',
      emissive: '#e59436',
      emissiveIntensity: 0.9 + (idx % 3) * 0.1,
      roughness: 0.28,
    });
    windowMats.push(winGlowMat);

    // 1. 深埋底座（防止山坡处底边悬空穿帮）
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.08, 0.44, cfg.d + 0.08), stoneBaseMat);
    foundation.position.y = -0.06;
    foundation.receiveShadow = true;
    house.add(foundation);

    // 2. 屋身木板墙体 + 四角白色护角木条
    const body = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), wallMat);
    body.position.y = 0.16 + cfg.h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    const hw = cfg.w * 0.5;
    const hd = cfg.d * 0.5;
    [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd],
    ].forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(new THREE.BoxGeometry(0.055, cfg.h + 0.02, 0.055), trimWhiteMat);
      corner.position.set(cx, 0.16 + cfg.h * 0.5, cz);
      house.add(corner);
    });

    // 3. 山墙三角（前后人字尖顶填墙）
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-hw, 0);
    gableShape.lineTo(hw, 0);
    gableShape.lineTo(0, cfg.roofH);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: cfg.d, bevelEnabled: false });
    gableGeo.translate(0, 0, -hd);
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.position.y = 0.16 + cfg.h;
    gable.castShadow = true;
    house.add(gable);

    // 4. 双坡瓦片屋顶（挂载屋顶点击聚焦交互）+ 冬季厚积雪屋顶覆盖层
    const roofGroup = new THREE.Group();
    roofGroup.position.y = 0.16 + cfg.h;

    const slopeLen = Math.hypot(hw + 0.12, cfg.roofH + 0.04);
    const slopeAng = Math.atan2(cfg.roofH, hw);
    const roofDepth = cfg.d + 0.24;

    const focusMeta = {
      interactType: 'roof',
      label: cfg.name,
      focusPos: [cfg.x + Math.sin(cfg.rotY) * 2.8 + 0.35, groundY + 1.9, cfg.z + Math.cos(cfg.rotY) * 2.8 + 0.45],
      focusTarget: [cfg.x, groundY + cfg.h * 0.65, cfg.z],
    };

    [-1, 1].forEach((side) => {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.07, roofDepth), roofMat);
      slope.position.set(side * (hw * 0.5 + 0.03), cfg.roofH * 0.5, 0);
      slope.rotation.z = -side * slopeAng;
      slope.castShadow = true;
      slope.receiveShadow = true;
      slope.userData = focusMeta;
      interactables.push(slope);
      roofGroup.add(slope);

      // 冬雪层（厚度贴在瓦片上方）
      const snowSlope = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.02, 0.065, roofDepth + 0.02),
        snowMat
      );
      snowSlope.position.set(side * (hw * 0.5 + 0.03), cfg.roofH * 0.5 + 0.045, 0);
      snowSlope.rotation.z = -side * slopeAng;
      snowSlope.visible = false;
      roofGroup.add(snowSlope);
      snowRoofs.push(snowSlope);
    });

    // 屋脊梁
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, roofDepth + 0.04), trimWhiteMat);
    ridge.position.y = cfg.roofH + 0.03;
    roofGroup.add(ridge);
    house.add(roofGroup);

    // 5. 砖烟囱与柔和炊烟粒子配置
    if (cfg.hasChimney) {
      const chim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), chimneyMat);
      chim.position.set(hw * 0.48, 0.16 + cfg.h + cfg.roofH * 0.65, -hd * 0.25);
      chim.castShadow = true;
      const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.21), stoneBaseMat);
      chimCap.position.y = 0.23;
      chim.add(chimCap);
      house.add(chim);

      // 注册世界坐标烟囱口位置用于生成炊烟
      const localTop = new THREE.Vector3(
        hw * 0.48,
        0.16 + cfg.h + cfg.roofH * 0.65 + 0.28,
        -hd * 0.25
      );
      localTop.applyAxisAngle(new THREE.Vector3(0, 1, 0), cfg.rotY);
      smokeSpecs.push({
        origin: new THREE.Vector3(cfg.x + localTop.x, groundY - 0.05 + localTop.y, cfg.z + localTop.z),
        phaseOffset: idx * 0.37,
      });
    }

    // 6. 门洞室内暖光衬底 + 铰链可开关木门
    const doorX = cfg.hasAwning ? -hw * 0.42 : -hw * 0.32;
    const doorW = 0.24;
    const doorH = 0.44;
    const doorY = 0.16 + doorH * 0.5;

    const interiorGlow = new THREE.Mesh(new THREE.PlaneGeometry(doorW, doorH), winGlowMat);
    interiorGlow.position.set(doorX, doorY, hd + 0.005);
    house.add(interiorGlow);

    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(doorW + 0.06, doorH + 0.05, 0.045),
      trimWhiteMat
    );
    doorFrame.position.set(doorX, doorY, hd + 0.01);
    house.add(doorFrame);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(doorX - doorW * 0.5, doorY, hd + 0.032);
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, doorH, 0.036),
      new THREE.MeshStandardMaterial({ color: cfg.doorColor, roughness: 0.68 })
    );
    doorLeaf.position.set(doorW * 0.5, 0, 0);
    doorLeaf.userData = {
      interactType: 'door',
      label: `${cfg.name}大门`,
      doorPivot,
      isOpen: false,
      baseRotY: 0,
      openAngle: -1.35,
    };
    interactables.push(doorLeaf);

    // 门上小玻璃窗格与黄铜拉手
    const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.13), winGlowMat);
    doorGlass.position.set(doorW * 0.5, 0.09, 0.02);
    const doorHandle = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 6, 6),
      new THREE.MeshStandardMaterial({ color: '#d8ab4c', metalness: 0.85, roughness: 0.25 })
    );
    doorHandle.position.set(doorW - 0.04, -0.02, 0.024);
    doorPivot.add(doorLeaf, doorGlass, doorHandle);
    house.add(doorPivot);

    // 门前石阶 + 门廊上方微型暖光灯罩
    const doorstep = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.16, 0.08, 0.18), stoneBaseMat);
    doorstep.position.set(doorX, 0.12, hd + 0.1);
    const porchLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.04, 6), ironMat);
    porchLampShade.position.set(doorX, doorY + doorH * 0.5 + 0.1, hd + 0.075);
    const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), winGlowMat);
    porchBulb.position.set(doorX, doorY + doorH * 0.5 + 0.08, hd + 0.075);
    house.add(doorstep, porchLampShade, porchBulb);

    // 7. 窗户排布（主窗带立体木花槽）
    const frontWin = createWindowUnit(cfg.hasAwning ? 0.36 : 0.26, 0.24, winGlowMat, true);
    frontWin.position.set(hw * 0.34, 0.16 + 0.34, hd + 0.008);
    house.add(frontWin);

    if (cfg.twoStory) {
      [-hw * 0.34, hw * 0.34].forEach((wx) => {
        const upWin = createWindowUnit(0.22, 0.24, winGlowMat);
        upWin.position.set(wx, 0.16 + cfg.h * 0.72, hd + 0.008);
        house.add(upWin);
      });
    }

    // 山墙尖顶小阁楼窗
    const atticWin = createWindowUnit(0.16, 0.16, winGlowMat);
    atticWin.position.set(0, 0.16 + cfg.h + cfg.roofH * 0.38, hd + 0.008);
    house.add(atticWin);

    // 左右两侧窗户
    [-1, 1].forEach((side) => {
      const sWin = createWindowUnit(0.26, 0.22, winGlowMat);
      sWin.position.set(side * (hw + 0.008), 0.16 + 0.36, 0);
      sWin.rotation.y = (side * Math.PI) / 2;
      house.add(sWin);
    });

    // 8. 中央红棚面包咖啡馆专属细节（红白条纹遮阳棚、户外桌椅、花箱与黑板招牌）
    if (cfg.hasAwning) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w * 0.92, 0.04, 0.36),
        new THREE.MeshStandardMaterial({ map: textures.awning, roughness: 0.78 })
      );
      awning.position.set(0, 0.16 + 0.64, hd + 0.16);
      awning.rotation.x = 0.38;
      awning.castShadow = true;
      house.add(awning);
    }

    if (cfg.hasCafeProps) {
      // 左侧户外木平台与小咖啡圆桌椅
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.45), woodMat);
      deck.position.set(-hw - 0.25, 0.1, hd + 0.18);
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 14), woodMat);
      tableTop.position.set(-hw - 0.25, 0.32, hd + 0.18);
      const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 8), ironMat);
      tableLeg.position.set(-hw - 0.25, 0.22, hd + 0.18);
      // 花箱与菜单黑板
      const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.14), woodMat);
      flowerBox.position.set(0.12, 0.16, hd + 0.32);
      const flowers = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.08, 0.1),
        new THREE.MeshStandardMaterial({ color: '#c45b4e', roughness: 0.9 })
      );
      flowers.position.set(0.12, 0.24, hd + 0.32);
      const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.04), ironMat);
      menuBoard.position.set(-0.32, 0.22, hd + 0.52);
      menuBoard.rotation.x = -0.15;
      house.add(deck, tableTop, tableLeg, flowerBox, flowers, menuBoard);
    }

    group.add(house);
  });

  // ========== 广场复古铸铁街灯与暖黄屋檐串灯 ==========
  const streetLampBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffbe55',
    emissiveIntensity: 2.2,
  });
  const streetLightSpots = [
    [0.42, -0.32],
    [-1.12, 0.28],
    [1.48, 0.38],
  ];
  const plazaPointLights = [];

  streetLightSpots.forEach(([sx, sz], i) => {
    const sy = getTerrainHeight(sx, sz);
    const lamp = new THREE.Group();
    lamp.position.set(sx, sy, sz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.88, 8), ironMat);
    pole.position.y = 0.44;
    pole.castShadow = true;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), streetLampBulbMat);
    head.position.y = 0.92;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.07, 6), ironMat);
    cap.position.y = 1.0;
    lamp.add(pole, head, cap);
    group.add(lamp);

    if (i < 2) {
      const pl = new THREE.PointLight('#ffaa4f', 2.2, 5.2, 2.0);
      pl.position.set(sx, sy + 0.95, sz);
      group.add(pl);
      plazaPointLights.push(pl);
    }
  });

  // 广场上空交叉暖黄串灯（营造北欧夜市治愈感）
  const garlandMat = new THREE.MeshStandardMaterial({
    color: '#fff0c4',
    emissive: '#ffba4c',
    emissiveIntensity: 2.0,
  });
  const wireMat = new THREE.LineBasicMaterial({ color: '#2b241d' });
  const garlandPairs = [
    [new THREE.Vector3(-1.35, 2.95, -0.05), new THREE.Vector3(-0.22, 2.98, -0.35)],
    [new THREE.Vector3(-0.22, 2.98, -0.35), new THREE.Vector3(0.95, 2.92, -0.08)],
    [new THREE.Vector3(-1.25, 3.12, -1.1), new THREE.Vector3(0.92, 3.14, -0.95)],
  ];
  garlandPairs.forEach(([p0, p1]) => {
    const mid = p0.clone().lerp(p1, 0.5);
    mid.y -= 0.18;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(12)), wireMat));
    for (let i = 1; i <= 7; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), garlandMat);
      b.position.copy(curve.getPoint(i / 8));
      group.add(b);
    }
  });

  // ========== 烟囱柔和炊烟粒子精灵 ==========
  const smokeSprites = [];
  smokeSpecs.forEach((spec) => {
    for (let k = 0; k < 4; k++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: textures.softParticle,
          color: '#d8e0eb',
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      );
      sp.userData = {
        origin: spec.origin,
        phase: (spec.phaseOffset + k * 0.25) % 1,
        speed: 0.18 + (k % 2) * 0.04,
      };
      group.add(sp);
      smokeSprites.push(sp);
    }
  });

  // ========== 节日装扮组：圣诞夜（高台大圣诞树、礼盒、彩灯球）& 仲夏灯节 ==========
  const christmasGroup = new THREE.Group();
  christmasGroup.name = 'festivalChristmas';
  christmasGroup.visible = false;

  // 还原 final_step_60.png 右侧港口高台上的华丽大圣诞树 + 金星 + 红色金带礼盒！
  const treeX = 1.48;
  const treeZ = 1.15;
  const treeBaseY = getTerrainHeight(treeX, treeZ);
  const treeDeck = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.75), woodMat);
  treeDeck.position.set(treeX, treeBaseY + 0.12, treeZ);
  christmasGroup.add(treeDeck);

  const xmasGreenMat = new THREE.MeshStandardMaterial({ color: '#1e5b38', roughness: 0.82 });
  for (let tier = 0; tier < 4; tier++) {
    const r = 0.42 - tier * 0.085;
    const h = 0.44 - tier * 0.04;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), xmasGreenMat);
    cone.position.set(treeX, treeBaseY + 0.36 + tier * 0.26, treeZ);
    cone.castShadow = true;
    christmasGroup.add(cone);
  }
  // 顶上发光圣诞金星
  const starMat = new THREE.MeshStandardMaterial({
    color: '#fff2a6',
    emissive: '#ffd24c',
    emissiveIntensity: 3.0,
  });
  const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
  topStar.position.set(treeX, treeBaseY + 1.4, treeZ);
  christmasGroup.add(topStar);

  // 圣诞树发光彩球装饰
  const orbColors = ['#ff5252', '#ffd166', '#4fc3f7', '#ff9f43', '#ffffff'];
  for (let i = 0; i < 20; i++) {
    const t = i / 20;
    const ang = i * 2.1;
    const rad = (1 - t * 0.78) * 0.36;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      new THREE.MeshStandardMaterial({
        color: orbColors[i % orbColors.length],
        emissive: orbColors[i % orbColors.length],
        emissiveIntensity: 2.4,
      })
    );
    orb.position.set(
      treeX + Math.cos(ang) * rad,
      treeBaseY + 0.28 + t * 1.0,
      treeZ + Math.sin(ang) * rad
    );
    christmasGroup.add(orb);
  }

  // 树下红色金丝带礼盒群
  [
    [-0.18, 0.22, 0.16, '#c93832'],
    [0.18, 0.2, 0.14, '#2d6ea3'],
    [0.02, 0.25, 0.13, '#d49a38'],
  ].forEach(([ox, oz, sz, col]) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(sz, sz, sz),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
    );
    box.position.set(treeX + ox, treeBaseY + 0.17 + sz * 0.5, treeZ + oz);
    box.rotation.y = ox * 3;
    christmasGroup.add(box);
  });

  const xmasLight = new THREE.PointLight('#ffca66', 4.5, 4.5, 2);
  xmasLight.position.set(treeX, treeBaseY + 1.0, treeZ);
  christmasGroup.add(xmasLight);
  group.add(christmasGroup);

  // 仲夏灯节暖金悬浮纸灯笼组
  const midsummerGroup = new THREE.Group();
  midsummerGroup.name = 'festivalMidsummer';
  midsummerGroup.visible = false;
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffe29c',
    emissive: '#ff9636',
    emissiveIntensity: 2.5,
    roughness: 0.4,
  });
  const lanternList = [];
  for (let i = 0; i < 12; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 8), lanternMat);
    const lx = -1.8 + (i % 4) * 1.15;
    const lz = -1.6 + Math.floor(i / 4) * 1.1;
    l.position.set(lx, 3.25 + (i % 3) * 0.28, lz);
    l.userData = { baseY: l.position.y, phase: i * 0.9 };
    midsummerGroup.add(l);
    lanternList.push(l);
  }
  group.add(midsummerGroup);

  return {
    group,
    interactables,
    applySeason(_seasonCfg, snowAmount) {
      const showSnow = snowAmount > 0.15;
      snowRoofs.forEach((s) => {
        s.visible = showSnow;
      });
    },
    setFestival(festivalId) {
      christmasGroup.visible = festivalId === 'christmas';
      midsummerGroup.visible = festivalId === 'midsummer';
    },
    update(dt, state) {
      const t = state.elapsed;
      const night = state.daylight.nightFactor;
      const wind = state.weather.windStrength;

      // 窗灯、街灯与串灯随昼夜平滑亮灭（温润琥珀暖光绝不刺眼过曝）
      const winEm = 0.12 + night * 0.96;
      windowMats.forEach((m, i) => {
        m.emissiveIntensity = winEm + Math.sin(t * 1.6 + i) * 0.04 * night;
      });
      streetLampBulbMat.emissiveIntensity = 0.2 + night * 1.45;
      garlandMat.emissiveIntensity = 0.18 + night * 1.38;
      plazaPointLights.forEach((pl) => {
        pl.intensity = 0.25 + night * 2.15;
      });

      // 烟囱炊烟随风飘散
      smokeSprites.forEach((sp) => {
        const d = sp.userData;
        const p = (d.phase + t * d.speed) % 1;
        sp.position.set(
          d.origin.x + p * (0.28 + wind * 0.45) + Math.sin(t * 1.4 + d.phase * 8) * 0.06,
          d.origin.y + p * 1.05,
          d.origin.z + Math.cos(t * 1.1 + d.phase * 6) * 0.08
        );
        const sc = 0.12 + p * 0.34;
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = Math.sin(p * Math.PI) * 0.22;
      });

      // 仲夏灯笼微浮
      if (midsummerGroup.visible) {
        lanternList.forEach((l) => {
          l.position.y = l.userData.baseY + Math.sin(t * 1.5 + l.userData.phase) * 0.08;
        });
      }
    },
  };
}
