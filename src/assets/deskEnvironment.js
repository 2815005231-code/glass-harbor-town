// 书桌微缩静物环境 + 背景田字格落地窗 + 月夜雪山湖泊远景 + 体积窗外光束
import * as THREE from 'three';
import { BOX_SIZE } from '../systems/stateConfig.js';

export function createDeskEnvironment(textures) {
  const group = new THREE.Group();
  group.name = 'deskEnvironment';

  const deskY = BOX_SIZE.deskY;

  // ========== 1. 深胡桃木书桌桌面 + 暗金星盘刻度盘 ==========
  const deskMat = new THREE.MeshStandardMaterial({
    map: textures.woodDesk.map,
    bumpMap: textures.woodDesk.bumpMap,
    bumpScale: 0.025,
    roughness: 0.48,
    metalness: 0.08,
  });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(50, 0.7, 30), deskMat);
  deskTop.position.set(0, deskY - 0.35, 1.2);
  deskTop.receiveShadow = true;
  group.add(deskTop);

  // 暗金星盘叠加盘（紧贴桌面，环绕方盒底座）
  const astrolabePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(23.5, 23.5),
    new THREE.MeshBasicMaterial({
      map: textures.astrolabeOverlay,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  astrolabePlane.rotation.x = -Math.PI / 2;
  astrolabePlane.position.set(0, deskY + 0.008, 0.2);
  group.add(astrolabePlane);

  // ========== 2. 左侧热气透明玻璃茶杯 + 深蓝茶托 + 茶叶 + 热气粒子 ==========
  const teaGroup = new THREE.Group();
  teaGroup.position.set(-7.35, deskY, 2.35);
  teaGroup.scale.setScalar(0.86);

  // 深蓝釉面茶托
  const saucerMat = new THREE.MeshStandardMaterial({
    color: '#1b2b44',
    roughness: 0.24,
    metalness: 0.18,
  });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.85, 0.22, 40), saucerMat);
  saucer.position.y = 0.11;
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  teaGroup.add(saucer);

  // 黄铜小茶勺斜靠茶托边
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#c49d52',
    roughness: 0.28,
    metalness: 0.85,
  });
  const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.9, 10), brassMat);
  spoonHandle.rotation.z = Math.PI / 2 - 0.12;
  spoonHandle.rotation.y = 0.55;
  spoonHandle.position.set(-1.35, 0.26, 1.4);
  teaGroup.add(spoonHandle);

  // 玻璃茶杯外壁（透明厚玻璃）
  const cupGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#eef6ff',
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.56, 3.1, 36, 1, true), cupGlassMat);
  cupBody.position.y = 1.78;
  cupBody.renderOrder = 8;
  teaGroup.add(cupBody);

  // 厚玻璃杯底
  const cupBottom = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.52, 0.34, 36), cupGlassMat);
  cupBottom.position.y = 0.38;
  teaGroup.add(cupBottom);

  // 玻璃杯口圆环
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.055, 12, 40), cupGlassMat);
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 3.33;
  teaGroup.add(cupRim);

  // 玻璃杯耳把手
  const cupHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.12, 12, 24, Math.PI * 1.15),
    cupGlassMat
  );
  cupHandle.rotation.z = Math.PI * 0.42;
  cupHandle.position.set(-1.82, 1.82, 0);
  teaGroup.add(cupHandle);

  // 温润琥珀绿茶液面与茶汤体
  const teaLiquidMat = new THREE.MeshPhysicalMaterial({
    color: '#8a5d1c',
    emissive: '#291704',
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.76,
    roughness: 0.12,
    metalness: 0.02,
    depthWrite: false,
  });
  const teaLiquid = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.48, 2.15, 32), teaLiquidMat);
  teaLiquid.position.y = 1.62;
  teaLiquid.renderOrder = 6;
  teaGroup.add(teaLiquid);

  // 杯底舒展的深绿茶叶
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#253821',
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 14; i++) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.42 + (i % 3) * 0.12, 0.16), leafMat);
    const a = (i / 14) * Math.PI * 2;
    const r = 0.28 + (i % 4) * 0.24;
    leaf.position.set(Math.cos(a) * r, 0.64 + (i % 3) * 0.18, Math.sin(a) * r);
    leaf.rotation.set(-0.6 + (i % 3) * 0.35, a, 0.4);
    teaGroup.add(leaf);
  }

  // 茶杯上升柔和热气精灵（12 片缓升飘散）
  const steamSprites = [];
  for (let i = 0; i < 12; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: textures.softParticle,
      color: '#dce5f0',
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(spMat);
    sp.userData = {
      phase: i / 12,
      xOff: (Math.sin(i * 2.3) * 0.55),
      zOff: (Math.cos(i * 1.7) * 0.45),
      speed: 0.16 + (i % 4) * 0.03,
    };
    teaGroup.add(sp);
    steamSprites.push(sp);
  }
  group.add(teaGroup);

  // ========== 3. 两本叠放精装厚古书 + 复古铁艺网格暖光台灯 ==========
  const booksGroup = new THREE.Group();
  booksGroup.position.set(-8.15, deskY, -1.9);
  booksGroup.rotation.y = 0.24;
  booksGroup.scale.setScalar(0.88);

  const pageMat = new THREE.MeshStandardMaterial({ color: '#d7cab2', roughness: 0.88 });
  const bookCoverMat1 = new THREE.MeshStandardMaterial({
    map: textures.bookCover,
    roughness: 0.62,
    metalness: 0.15,
  });
  const bookCoverMat2 = new THREE.MeshStandardMaterial({
    color: '#253348',
    roughness: 0.66,
    metalness: 0.12,
  });

  function makeBook(w, h, d, coverMat) {
    const b = new THREE.Group();
    const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.25, h - 0.16, d - 0.2), pageMat);
    pages.position.x = 0.06;
    pages.castShadow = true;
    pages.receiveShadow = true;
    const topCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), coverMat);
    topCover.position.y = h * 0.5 - 0.045;
    topCover.castShadow = true;
    topCover.receiveShadow = true;
    const botCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), coverMat);
    botCover.position.y = -h * 0.5 + 0.045;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, d), coverMat);
    spine.position.x = -w * 0.5 + 0.08;
    b.add(pages, topCover, botCover, spine);
    return b;
  }

  const bottomBook = makeBook(5.4, 1.05, 4.1, bookCoverMat2);
  bottomBook.position.y = 0.525;
  const topBook = makeBook(4.8, 0.92, 3.6, bookCoverMat1);
  topBook.position.set(-0.2, 1.51, -0.1);
  topBook.rotation.y = -0.14;
  booksGroup.add(bottomBook, topBook);
  group.add(booksGroup);

  // 复古铁艺网格暖光台灯（位于古书后方，柔和暖光绝不过曝）
  const deskLampGroup = new THREE.Group();
  deskLampGroup.position.set(-7.55, deskY, -5.05);
  deskLampGroup.scale.setScalar(0.82);

  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.75, 0.32, 24),
    new THREE.MeshStandardMaterial({ color: '#1e1c1b', roughness: 0.45, metalness: 0.72 })
  );
  lampBase.position.y = 0.16;
  deskLampGroup.add(lampBase);

  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: '#f2d39c',
    emissive: '#e59a45',
    emissiveIntensity: 0.55,
    roughness: 0.72,
  });
  const lampShade = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.65),
    lampShadeMat
  );
  lampShade.position.y = 1.4;
  deskLampGroup.add(lampShade);

  // 黑色铁艺网格灯笼骨架
  const lampCage = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.66),
    new THREE.MeshBasicMaterial({ color: '#1b1917', wireframe: true })
  );
  lampCage.position.copy(lampShade.position);
  deskLampGroup.add(lampCage);

  // 提手圆环
  const lampHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.055, 8, 20),
    new THREE.MeshStandardMaterial({ color: '#3b332c', roughness: 0.4, metalness: 0.75 })
  );
  lampHandle.position.y = 3.55;
  deskLampGroup.add(lampHandle);

  // 台灯暖光光源（克制柔和照亮古书与茶杯）
  const deskLampLight = new THREE.PointLight('#ffa44c', 6.5, 18, 1.8);
  deskLampLight.position.set(0.4, 2.4, 0.8);
  deskLampGroup.add(deskLampLight);
  group.add(deskLampGroup);

  // ========== 4. 左前方羊皮海图 + 黄铜怀表罗盘 ==========
  const mapPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 4.6),
    new THREE.MeshStandardMaterial({
      map: textures.nauticalMap,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  mapPlane.rotation.x = -Math.PI / 2;
  mapPlane.rotation.z = 0.22;
  mapPlane.position.set(-7.6, deskY + 0.015, 6.2);
  mapPlane.receiveShadow = true;
  group.add(mapPlane);

  const compassGroup = new THREE.Group();
  compassGroup.position.set(-7.0, deskY + 0.16, 5.9);
  compassGroup.scale.setScalar(0.88);
  const compassBody = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.28, 0.28, 32), brassMat);
  compassBody.castShadow = true;
  const compassFace = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, 0.3, 32),
    new THREE.MeshStandardMaterial({ color: '#172940', roughness: 0.32, metalness: 0.4 })
  );
  const compassStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), brassMat);
  compassStar.scale.set(0.8, 0.14, 1.45);
  compassStar.position.y = 0.18;
  const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.07, 10, 20), brassMat);
  compassRing.rotation.x = Math.PI / 2;
  compassRing.position.set(1.5, 0.02, -0.3);
  compassGroup.add(compassBody, compassFace, compassStar, compassRing);
  group.add(compassGroup);

  // ========== 5. 右侧蓝黑玻璃墨水瓶 + 黑金钢笔 ==========
  const inkGroup = new THREE.Group();
  inkGroup.position.set(7.65, deskY, 1.6);
  inkGroup.scale.setScalar(0.86);

  const inkGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#102446',
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const inkBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 1.85, 28), inkGlassMat);
  inkBody.position.y = 0.925;
  inkBody.castShadow = true;
  inkBody.receiveShadow = true;
  const inkShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.16, 0.45, 28), inkGlassMat);
  inkShoulder.position.y = 2.05;
  const inkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.56, 24), brassMat);
  inkCap.position.y = 2.48;

  // 贴在瓶身前侧的复古标签
  const labelArc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.225, 1.24, 1.02, 24, 1, true, -0.65, 1.3),
    new THREE.MeshStandardMaterial({ map: textures.inkLabel, roughness: 0.85 })
  );
  labelArc.position.y = 0.94;
  inkGroup.add(inkBody, inkShoulder, inkCap, labelArc);
  group.add(inkGroup);

  // 黑金钢笔横置桌面右侧前方
  const penGroup = new THREE.Group();
  penGroup.position.set(6.75, deskY + 0.22, 4.95);
  penGroup.rotation.y = 0.22;
  penGroup.scale.setScalar(0.88);

  const penDarkMat = new THREE.MeshStandardMaterial({
    color: '#171d29',
    roughness: 0.22,
    metalness: 0.35,
  });
  const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 4.6, 20), penDarkMat);
  penBarrel.rotation.z = Math.PI / 2;
  penBarrel.castShadow = true;
  const penRing = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.18, 20), brassMat);
  penRing.rotation.z = Math.PI / 2;
  penRing.position.x = -0.6;
  const penCapEnd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), brassMat);
  penCapEnd.position.x = 2.3;
  const penNib = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 16), brassMat);
  penNib.rotation.z = Math.PI / 2;
  penNib.position.x = -2.72;
  penGroup.add(penBarrel, penRing, penCapEnd, penNib);
  group.add(penGroup);

  // ========== 6. 背景深木田字格落地窗 + 垂坠窗帘 + 窗楣暖黄串灯 ==========
  // 落地窗略后退至 -15.4，确保背面观看地下洞穴剖面时相机稳稳处于室内无遮挡
  const windowZ = -15.4;
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, deskY, windowZ);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#1b202b', roughness: 0.88 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#2b2019', roughness: 0.65, metalness: 0.1 });

  // 两侧暗墙
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(16, 28, 1.2), wallMat);
  leftWall.position.set(-22, 13, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(16, 28, 1.2), wallMat);
  rightWall.position.set(22, 13, 0);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 1.8), frameMat);
  sill.position.set(0, 0.4, 0.2);
  windowGroup.add(leftWall, rightWall, sill);

  // 窗格纵横木框（宽 28 × 高 16.5，确保全景时顶檐串灯完整入框）
  const winW = 28;
  const winH = 16.5;
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 1.2, 0.75, 0.9), frameMat);
  topFrame.position.set(0, winH, 0);
  const midHFrame = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.42, 0.55), frameMat);
  midHFrame.position.set(0, winH * 0.58, 0);
  windowGroup.add(topFrame, midHFrame);

  [-winW / 2, -winW / 6, winW / 6, winW / 2].forEach((x, idx) => {
    const thick = idx === 0 || idx === 3 ? 0.75 : 0.36;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(thick, winH, 0.55), frameMat);
    bar.position.set(x, winH * 0.5, 0);
    windowGroup.add(bar);
  });

  // 两侧柔和深灰布艺窗帘
  const curtainMat = new THREE.MeshStandardMaterial({
    color: '#2c3240',
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  [-1, 1].forEach((side) => {
    for (let f = 0; f < 5; f++) {
      const fold = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.95, winH + 1.5, 12),
        curtainMat
      );
      fold.scale.set(0.75, 1, 0.55);
      fold.position.set(side * (12.2 + f * 0.85), winH * 0.5, 0.85 + Math.sin(f) * 0.18);
      windowGroup.add(fold);
    }
  });

  // 窗楣悬挂暖黄发光串灯球
  const windowBulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.16, 12, 10);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffbf64',
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });
  for (let i = 0; i < 20; i++) {
    const u = i / 19;
    const bx = -12.6 + u * 25.2;
    const sag = Math.sin(u * Math.PI * 3) * 0.55;
    const by = winH - 1.15 - Math.abs(sag) * 0.65;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(bx, by, 0.75);
    windowGroup.add(bulb);
    windowBulbs.push(bulb);
  }
  group.add(windowGroup);

  // ========== 7. 窗外月夜雪山湖泊远景 + 星空 + 弯月/旭日 + 体积光束 ==========
  const vistaGroup = new THREE.Group();
  vistaGroup.position.set(0, deskY, windowZ - 5.5);

  // 动态渐变背景天空幕布（用自定义 ShaderMaterial 实时响应昼夜色板）
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#162240') },
    uBottomColor: { value: new THREE.Color('#484c70') },
    uHorizonGlow: { value: new THREE.Color('#6f7ea8') },
    uNightFactor: { value: 0.92 },
  };
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 48),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uBottomColor;
        uniform vec3 uHorizonGlow;
        uniform float uNightFactor;
        varying vec2 vUv;
        void main() {
          float h = smoothstep(0.08, 0.92, vUv.y);
          vec3 col = mix(uBottomColor, uTopColor, h);
          float band = exp(-pow((vUv.y - 0.28) * 4.5, 2.0));
          col += uHorizonGlow * band * 0.26;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyPlane.position.set(0, 14, -14);
  vistaGroup.add(skyPlane);

  // 星空点阵（夜晚闪耀，禁用 fog 保持纯粹深蓝夜空对比）
  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 60;
    starPos[i * 3 + 1] = 6.5 + Math.random() * 18;
    starPos[i * 3 + 2] = -12.8;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#e8f1ff',
    size: 0.34,
    map: textures.softParticle,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    fog: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  vistaGroup.add(stars);

  // 月亮（带柔和光晕，禁用 fog 确保清晰挂于雪峰之上）
  const moonGroup = new THREE.Group();
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 32),
    new THREE.MeshBasicMaterial({ color: '#f3f6ff', fog: false })
  );
  const moonShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 32),
    new THREE.MeshBasicMaterial({ color: '#131d38', transparent: true, opacity: 0.92, fog: false })
  );
  moonShadow.position.set(0.55, 0.16, 0.02);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softParticle,
      color: '#9ec0ff',
      transparent: true,
      opacity: 0.42,
      fog: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(9.2, 9.2, 1);
  moonGroup.add(moonDisc, moonShadow, moonHalo);
  moonGroup.position.set(2.2, 11.4, -12.2);
  vistaGroup.add(moonGroup);

  const sunSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softParticle,
      color: '#ffe2a8',
      transparent: true,
      opacity: 0,
      fog: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunSprite.scale.set(11, 11, 1);
  sunSprite.position.set(-4.0, 12.2, -12.0);
  vistaGroup.add(sunSprite);

  // 多层雪山与远景湖泊剪影（禁用 fog 保留深邃蓝调层次）
  function buildMountainLayer(peaks, baseH, colorHex, zPos) {
    const shape = new THREE.Shape();
    shape.moveTo(-42, 0);
    peaks.forEach(([px, py]) => shape.lineTo(px, baseH + py));
    shape.lineTo(42, 0);
    shape.closePath();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, fog: false });
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
    mesh.position.set(0, 0, zPos);
    return { mesh, mat };
  }

  const farMountains = buildMountainLayer(
    [
      [-36, 7.5],
      [-26, 12.2],
      [-18, 8.6],
      [-10, 13.8],
      [-3, 9.4],
      [2.6, 14.5],
      [9.5, 9.1],
      [16.5, 13.4],
      [25, 10.6],
      [35, 8.2],
    ],
    2.0,
    '#2a3958',
    -11.2
  );
  const midMountains = buildMountainLayer(
    [
      [-38, 4.2],
      [-28, 8.4],
      [-19, 5.6],
      [-11, 8.9],
      [-2.5, 5.2],
      [6.2, 8.6],
      [14.5, 6.2],
      [23.5, 9.1],
      [34, 5.4],
    ],
    1.2,
    '#1f2d47',
    -9.2
  );
  // 近景针叶林带剪影
  const treePeaks = [];
  for (let x = -34; x <= 34; x += 1.6) {
    const h = 1.6 + Math.abs(Math.sin(x * 0.43)) * 2.2 + ((Math.floor(x) * 13) % 3) * 0.45;
    treePeaks.push([x, h], [x + 0.75, 0.75]);
  }
  const nearForest = buildMountainLayer(treePeaks, 0.2, '#131d30', -6.8);

  // 远景湖面反光带（同样禁用 fog）
  const lakePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 4.2),
    new THREE.MeshBasicMaterial({ color: '#2c4168', transparent: true, opacity: 0.78, fog: false })
  );
  lakePlane.position.set(0, 1.8, -8.1);

  const lakeShimmer = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softParticle,
      color: '#cfe2ff',
      transparent: true,
      opacity: 0.32,
      fog: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lakeShimmer.scale.set(14, 2.2, 1);
  lakeShimmer.position.set(2.4, 2.0, -7.8);

  vistaGroup.add(farMountains.mesh, midMountains.mesh, lakePlane, lakeShimmer, nearForest.mesh);
  group.add(vistaGroup);

  // ========== 8. 窗外斜射体积光束（受底部“窗外光束”开关控制） ==========
  const windowBeamsGroup = new THREE.Group();
  windowBeamsGroup.name = 'windowBeams';

  const beamUniforms = {
    uColor: { value: new THREE.Color('#b6d4ff') },
    uOpacity: { value: 0.16 },
  };
  const beamMat = new THREE.ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float edgeX = sin(vUv.x * 3.14159265);
        float fadeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float alpha = pow(edgeX, 1.6) * fadeY * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  [
    { x: -3.2, y: 8.6, z: -8.2, w: 6.5, h: 19, rotZ: -0.34, rotY: 0.18 },
    { x: 3.4, y: 9.2, z: -8.6, w: 7.5, h: 20, rotZ: -0.3, rotY: -0.1 },
    { x: 9.2, y: 8.8, z: -9.0, w: 5.5, h: 18, rotZ: -0.26, rotY: -0.22 },
  ].forEach((b) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h), beamMat);
    mesh.position.set(b.x, b.y, b.z);
    mesh.rotation.set(0.28, b.rotY, b.rotZ);
    mesh.renderOrder = 9;
    mesh.raycast = () => {};
    windowBeamsGroup.add(mesh);
  });
  group.add(windowBeamsGroup);

  return {
    group,
    windowBeamsGroup,
    setWindowBeamsVisible(visible) {
      windowBeamsGroup.visible = Boolean(visible);
    },
    update(dt, state) {
      const t = state.elapsed;
      const dl = state.daylight;
      const night = dl.nightFactor;

      // 1. 茶杯热气缓升飘散
      steamSprites.forEach((sp) => {
        const d = sp.userData;
        const p = (d.phase + t * d.speed) % 1;
        sp.position.set(
          d.xOff + Math.sin(t * 0.9 + d.phase * 10) * (0.2 + p * 0.45),
          3.25 + p * 3.6,
          d.zOff + Math.cos(t * 0.7 + d.phase * 8) * 0.22
        );
        const sc = 0.85 + p * 2.1;
        sp.scale.set(sc, sc * 1.15, 1);
        sp.material.opacity = Math.sin(p * Math.PI) * (0.14 + night * 0.08);
      });

      // 2. 窗外天空、星月、雪山与光束随昼夜联动
      skyUniforms.uTopColor.value.setRGB(dl.skyTop[0] / 255, dl.skyTop[1] / 255, dl.skyTop[2] / 255);
      skyUniforms.uBottomColor.value.setRGB(
        dl.skyBottom[0] / 255,
        dl.skyBottom[1] / 255,
        dl.skyBottom[2] / 255
      );
      skyUniforms.uNightFactor.value = night;

      starMat.opacity = Math.max(0, (night - 0.35) * 1.35) * (0.85 + Math.sin(t * 1.8) * 0.15);

      const isWinter = state.season === 'winter';
      const dayLightMix = 1 - night;
      const snowLift = isWinter ? 0.04 + dayLightMix * 0.16 : 0.0;

      farMountains.mat.color.setRGB(
        0.1 + dayLightMix * 0.48 + snowLift,
        0.15 + dayLightMix * 0.5 + snowLift,
        0.26 + dayLightMix * 0.45 + snowLift
      );
      midMountains.mat.color.setRGB(
        0.07 + dayLightMix * 0.38 + snowLift * 0.8,
        0.11 + dayLightMix * 0.4 + snowLift * 0.8,
        0.2 + dayLightMix * 0.36 + snowLift * 0.8
      );
      nearForest.mat.color.setRGB(
        0.04 + dayLightMix * 0.22 + snowLift * 0.4,
        0.07 + dayLightMix * 0.26 + snowLift * 0.4,
        0.12 + dayLightMix * 0.23 + snowLift * 0.4
      );
      lakePlane.material.color.setRGB(
        0.12 + dayLightMix * 0.48,
        0.19 + dayLightMix * 0.49,
        0.34 + dayLightMix * 0.42
      );

      // 月亮与太阳可见度与轨迹（稳稳挂在窗外中上部雪峰之上）
      moonGroup.visible = night > 0.25;
      moonHalo.material.opacity = night * 0.46;
      moonGroup.position.set(1.8, 7.6 + Math.max(0, dl.moonElevation) * 0.045, -12.2);

      sunSprite.visible = dayLightMix > 0.2;
      sunSprite.material.opacity = dayLightMix * 0.54;
      sunSprite.position.y = 8.6 + Math.max(0, dl.sunElevation) * 0.08;

      // 窗外体积光束颜色（夜晚冰蓝月光，白天柔暖日光）
      if (night > 0.5) {
        beamUniforms.uColor.value.set('#9ec6ff');
        beamUniforms.uOpacity.value = 0.13 * state.weather.lightDim;
      } else {
        beamUniforms.uColor.value.set('#ffe4b8');
        beamUniforms.uOpacity.value = 0.11 * state.weather.lightDim;
      }

      // 桌灯与窗楣串灯随夜色渐亮（柔和克制不过曝）
      const lampOn = 0.25 + night * 0.75;
      deskLampLight.intensity = 6.5 * lampOn;
      lampShadeMat.emissiveIntensity = 0.22 + night * 0.52;
      bulbMat.emissiveIntensity = 0.4 + night * 1.45 + Math.sin(t * 2.4) * 0.1;
    },
  };
}
