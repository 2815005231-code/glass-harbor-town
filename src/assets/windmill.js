// 悬崖风车磨坊（石砌底座、红墙白框、蓝顶与随风速旋转的四叶格栅风车翼）
import * as THREE from 'three';
import { getTerrainHeight } from './terrainBay.js';

export function createWindmill(textures) {
  const group = new THREE.Group();
  group.name = 'windmill';

  const wx = 3.92;
  const wz = -2.55;
  const baseY = getTerrainHeight(wx, wz);
  group.position.set(wx, baseY - 0.04, wz);
  group.rotation.y = -0.62;

  const interactables = [];

  // 1. 石砌八角基座
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMasonry.map,
    normalMap: textures.stoneMasonry.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: textures.stoneMasonry.roughnessMap,
    roughness: 1.0,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.52, 8), stoneMat);
  base.position.y = 0.26;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. 红墙木结构塔楼主体
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.clapboard.red.map,
    normalMap: textures.clapboard.red.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.clapboard.red.roughnessMap,
    roughness: 1.0,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 1.05, 8), wallMat);
  body.position.y = 1.04;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 白色饰条与暖光小窗
  const trimMat = new THREE.MeshStandardMaterial({ color: '#ece5d8', roughness: 0.75 });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff0c8',
    emissive: '#ffb347',
    emissiveIntensity: 1.5,
  });

  [0, Math.PI / 2, -Math.PI / 2].forEach((ang) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.06), trimMat);
    wf.position.set(Math.sin(ang) * 0.44, 0.98, Math.cos(ang) * 0.44);
    wf.rotation.y = ang;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.15), winGlowMat);
    pane.position.z = 0.034;
    wf.add(pane);
    group.add(wf);
  });

  // 3. 深蓝穹顶屋顶（可点击聚焦）
  const domeMat = new THREE.MeshStandardMaterial({
    color: '#2c4666',
    roughness: 0.62,
    metalness: 0.14,
  });
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.46, 8), domeMat);
  dome.position.y = 1.79;
  dome.castShadow = true;
  dome.userData = {
    interactType: 'roof',
    label: '悬崖风车磨坊',
    focusPos: [6.4, 5.2, 0.2],
    focusTarget: [wx, baseY + 1.1, wz],
  };
  interactables.push(dome);

  const snowDomeMat = new THREE.MeshStandardMaterial({
    color: '#ebf3fa',
    roughness: 0.9,
    transparent: true,
    opacity: 0,
  });
  const snowDome = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.34, 8), snowDomeMat);
  snowDome.position.y = 1.85;
  group.add(dome, snowDome);

  // 4. 旋转四叶木质格栅风车帆
  const bladesPivot = new THREE.Group();
  bladesPivot.position.set(0, 1.38, 0.44);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.82 });
  const sailMat = new THREE.MeshStandardMaterial({
    color: '#dfd3bc',
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), woodMat);
  hub.rotation.x = Math.PI / 2;
  bladesPivot.add(hub);

  for (let i = 0; i < 4; i++) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (i * Math.PI) / 2;

    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.05, 0.04), woodMat);
    spar.position.y = 0.52;
    spar.castShadow = true;
    armGroup.add(spar);

    // 帆布与木格栅横条
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.014), sailMat);
    sail.position.set(0.13, 0.62, 0.01);
    sail.rotation.y = 0.12;
    sail.castShadow = true;
    armGroup.add(sail);

    for (let r = 0; r < 5; r++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.024), woodMat);
      slat.position.set(0.13, 0.28 + r * 0.16, 0.015);
      armGroup.add(slat);
    }
    bladesPivot.add(armGroup);
  }
  group.add(bladesPivot);

  // 5. 旁侧干草卷与木桶
  const hayMat = new THREE.MeshStandardMaterial({ color: '#c49f52', roughness: 0.94 });
  const hay = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 12), hayMat);
  hay.rotation.z = Math.PI / 2;
  hay.position.set(-0.62, 0.17, 0.24);
  hay.castShadow = true;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 10), woodMat);
  barrel.position.set(0.55, 0.12, 0.32);
  barrel.castShadow = true;
  group.add(hay, barrel);

  return {
    group,
    interactables,
    applySeason(_seasonCfg, snowAmount) {
      snowDome.visible = snowAmount > 0.05;
      snowDomeMat.opacity = snowAmount * 0.9;
    },
    update(dt, state) {
      const speed = 0.55 + state.weather.windStrength * 1.15;
      bladesPivot.rotation.z -= dt * speed;
      winGlowMat.emissiveIntensity = 0.2 + state.daylight.nightFactor * 1.65;
    },
  };
}
