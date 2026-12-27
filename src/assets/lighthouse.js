// 岛礁红白灯塔（石砌基座、黄铜舷窗可开关木门、红白条纹塔身、观景平台栏杆、旋转体积聚光灯束）
import * as THREE from 'three';
import { getTerrainHeight } from './terrainBay.js';

export function createLighthouse(textures) {
  const group = new THREE.Group();
  group.name = 'lighthouse';

  const lx = 2.75;
  const lz = -0.65;
  const baseY = getTerrainHeight(lx, lz);
  group.position.set(lx, baseY - 0.05, lz);

  const interactables = [];

  // 1. 高精石砌基座台（双层石墩，1024 PBR 法线与粗糙度）
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMasonry.map,
    normalMap: textures.stoneMasonry.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: textures.stoneMasonry.roughnessMap,
    roughness: 1.0,
    metalness: 0.05,
  });
  const plinthLower = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.96, 0.42, 16), stoneMat);
  plinthLower.position.y = 0.21;
  plinthLower.castShadow = true;
  plinthLower.receiveShadow = true;
  group.add(plinthLower);

  const plinthUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.82, 0.28, 16), stoneMat);
  plinthUpper.position.y = 0.56;
  plinthUpper.castShadow = true;
  plinthUpper.receiveShadow = true;
  group.add(plinthUpper);

  // 2. 红白条纹塔身（精准 5 条纹 PBR 法线漆面）
  const towerMat = new THREE.MeshStandardMaterial({
    map: textures.lighthouseStripes.map,
    normalMap: textures.lighthouseStripes.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.lighthouseStripes.roughnessMap,
    roughness: 1.0,
    metalness: 0.06,
  });
  const towerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 2.38, 28), towerMat);
  towerBody.position.y = 1.88;
  towerBody.castShadow = true;
  towerBody.receiveShadow = true;
  group.add(towerBody);

  // 塔身入口白色门框 + 带黄铜圆舷窗的深蓝可开关木门（对照视频 05:19 材质精修特写！）
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d4a64a',
    roughness: 0.26,
    metalness: 0.88,
  });
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.52, 0.14),
    new THREE.MeshStandardMaterial({ color: '#ece7dc', roughness: 0.72 })
  );
  doorFrame.position.set(-0.26, 0.92, 0.6);
  doorFrame.rotation.y = -0.4;
  group.add(doorFrame);

  // 门铰链轴（点击可平滑开关）
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.37, 0.92, 0.58);
  doorPivot.rotation.y = -0.4;

  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.44, 0.05),
    new THREE.MeshStandardMaterial({ color: '#1b4363', roughness: 0.62, metalness: 0.08 })
  );
  doorLeaf.position.set(0.12, 0, 0.03);
  doorLeaf.userData = {
    interactType: 'door',
    label: '灯塔黄铜舷窗门',
    doorPivot,
    isOpen: false,
    baseRotY: -0.4,
    openAngle: -1.25,
  };
  interactables.push(doorLeaf);

  // 黄铜圆形舷窗与双门把手
  const porthole = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 16), brassMat);
  porthole.position.set(0.12, 0.08, 0.06);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), brassMat);
  knob.position.set(0.2, -0.02, 0.065);
  doorPivot.add(doorLeaf, porthole, knob);
  group.add(doorPivot);

  // 塔身两扇嵌入式小方窗（入夜透暖光）
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffb84d',
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  [
    { y: 1.68, ang: -0.42 },
    { y: 2.38, ang: -0.15 },
    { y: 2.02, ang: 1.8 },
  ].forEach(({ y, ang }) => {
    const r = 0.66 - (y - 0.7) * 0.095;
    const wf = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, 0.08),
      new THREE.MeshStandardMaterial({ color: '#2b2522', roughness: 0.7 })
    );
    wf.position.set(Math.sin(ang) * r, y, Math.cos(ang) * r);
    wf.rotation.y = ang;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), winGlowMat);
    pane.position.z = 0.045;
    wf.add(pane);
    group.add(wf);
  });

  // 3. 顶部外扩木石观景阳台 + 黑色镂空栏杆（18 根立柱 + 上下环杆）
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: '#1f232a',
    roughness: 0.42,
    metalness: 0.78,
  });
  const deckWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.78 });

  const balconyUnderside = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.46, 0.14, 24), darkIronMat);
  balconyUnderside.position.y = 3.04;
  const balconyDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.68, 0.08, 24), deckWoodMat);
  balconyDeck.position.y = 3.15;
  balconyDeck.castShadow = true;
  group.add(balconyUnderside, balconyDeck);

  // 铁艺栏杆环与立柱
  const topRail = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.016, 8, 28), brassMat);
  topRail.rotation.x = Math.PI / 2;
  topRail.position.y = 3.44;
  const midRail = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.012, 8, 28), darkIronMat);
  midRail.rotation.x = Math.PI / 2;
  midRail.position.y = 3.31;
  group.add(topRail, midRail);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), darkIronMat);
    post.position.set(Math.cos(a) * 0.65, 3.31, Math.sin(a) * 0.65);
    group.add(post);
  }

  // 4. 玻璃灯室、黑色窗框、菲涅尔发光核心灯芯
  const lanternGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#fff8e2',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
    depthWrite: false,
  });
  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.4, 0.56, 16), lanternGlassMat);
  lanternGlass.position.y = 3.47;
  group.add(lanternGlass);

  // 灯室金属竖棂
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.58, 6), darkIronMat);
    mullion.position.set(Math.cos(a) * 0.4, 3.47, Math.sin(a) * 0.4);
    group.add(mullion);
  }

  // 发光核心灯芯球
  const lampCoreMat = new THREE.MeshStandardMaterial({
    color: '#fff9e0',
    emissive: '#ffd275',
    emissiveIntensity: 3.4,
    roughness: 0.1,
  });
  const lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), lampCoreMat);
  lampCore.position.y = 3.48;
  group.add(lampCore);

  // 5. 红色尖顶屋帽 + 避雷针 + 飘扬风向红白旗（绑定点击屋顶聚焦）
  const capMat = new THREE.MeshStandardMaterial({
    color: '#b5392a',
    roughness: 0.55,
    metalness: 0.15,
  });
  const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.44, 16), capMat);
  roofCap.position.y = 3.97;
  roofCap.castShadow = true;
  roofCap.userData = {
    interactType: 'roof',
    label: '岛礁红白灯塔',
    focusPos: [5.4, 6.2, 2.2],
    focusTarget: [lx, baseY + 2.4, lz],
  };
  interactables.push(roofCap);

  // 冬季灯塔顶积雪帽
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: '#edf4fa',
    roughness: 0.9,
    transparent: true,
    opacity: 0,
  });
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.49, 0.36, 16), snowCapMat);
  snowCap.position.y = 4.02;
  group.add(roofCap, snowCap);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.46, 8), brassMat);
  finial.position.y = 4.38;
  const flagMat = new THREE.MeshStandardMaterial({
    color: '#cc3d2e',
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.13), flagMat);
  flag.position.set(0.16, 4.5, 0);
  group.add(finial, flag);

  // 6. 360° 旋转双层柔和体积光束 + 真实聚光灯
  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, 3.48, 0);

  const beamUniforms = {
    uColor: { value: new THREE.Color('#ffe5a3') },
    uOpacity: { value: 0.24 },
  };
  const beamShaderMat = new THREE.ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        // vUv.y = 1 在细尖端（灯室处），vUv.y = 0 在宽口端（远处消散）
        float longitudinal = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.35);
        float alpha = longitudinal * fresnel * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  // 外层柔和光锥 + 内层高光光束（双层叠出通透体积感）
  const outerCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.45, 6.2, 24, 1, true),
    beamShaderMat
  );
  outerCone.rotation.z = -Math.PI / 2;
  outerCone.position.x = -3.1;
  outerCone.renderOrder = 8;
  outerCone.raycast = () => {};

  const innerCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 5.4, 18, 1, true),
    beamShaderMat
  );
  innerCone.rotation.z = -Math.PI / 2;
  innerCone.position.x = -2.7;
  innerCone.renderOrder = 8;
  innerCone.raycast = () => {};

  // 真实点光源（灯室微光）与旋转聚光灯
  const beaconPoint = new THREE.PointLight('#ffcf78', 8, 9, 1.8);
  const spotLight = new THREE.SpotLight('#ffe2a0', 18, 16, Math.PI / 6.5, 0.65, 1.4);
  spotLight.position.set(0, 0, 0);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(-6.5, -1.35, 0);
  beamPivot.add(outerCone, innerCone, beaconPoint, spotLight, spotTarget);
  spotLight.target = spotTarget;

  // 初始角度对准浮空岛与广场方向（还原 00:01 & 08:26 经典构图！）
  beamPivot.rotation.y = 0.15;
  group.add(beamPivot);

  return {
    group,
    interactables,
    applySeason(_seasonCfg, snowAmount) {
      snowCap.visible = snowAmount > 0.05;
      snowCapMat.opacity = snowAmount * 0.92;
    },
    update(dt, state) {
      const t = state.elapsed;
      const night = state.daylight.nightFactor;

      // 灯塔光束优雅缓慢旋转
      beamPivot.rotation.y += dt * 0.38;

      // 光束强度随夜色平滑切换（白天隐退，黄昏/夜晚通透温暖）
      const active = Math.max(0.06, night);
      beamUniforms.uOpacity.value = active * (0.2 + (state.seaFog ? 0.05 : 0));
      lampCoreMat.emissiveIntensity = 0.5 + active * 2.1;
      beaconPoint.intensity = active * 4.5;
      spotLight.intensity = active * 14;
      winGlowMat.emissiveIntensity = 0.18 + active * 1.05;

      // 风向旗随风摆动
      flag.rotation.y = Math.sin(t * (3.5 + state.weather.windStrength * 3)) * 0.28;
    },
  };
}
