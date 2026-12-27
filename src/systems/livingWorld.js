// 小镇居民 AI 作息寻路系统 + 卡通人物建模 + 跟随追踪与海港日志事件流
import * as THREE from 'three';
import {
  RESIDENTS_CONFIG,
  WAYPOINTS,
  getResidentScheduleAt,
  formatHour,
} from './stateConfig.js';
import { getTerrainHeight } from '../assets/terrainBay.js';

export function createLivingWorld({ onLog }) {
  const group = new THREE.Group();
  group.name = 'livingWorld';

  const interactables = [];
  const residents = [];

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f1caa8', roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#2b313c', roughness: 0.85 });

  RESIDENTS_CONFIG.forEach((cfg, idx) => {
    const actor = new THREE.Group();
    const startWp = WAYPOINTS[cfg.homeKey] || WAYPOINTS.plazaCenter;
    const startX = startWp.x + (idx % 2 === 0 ? 0.15 : -0.15);
    const startZ = startWp.z + 0.12;
    const startY = getTerrainHeight(startX, startZ);

    actor.position.set(startX, startY, startZ);

    const coatMat = new THREE.MeshStandardMaterial({ color: cfg.coatColor, roughness: 0.78 });
    const hatMat = new THREE.MeshStandardMaterial({ color: cfg.hatColor, roughness: 0.82 });

    // 可爱微缩卡通人物（圆头、暖帽、大衣身躯、可摆动四肢）
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.072, 0.16, 10), coatMat);
    body.position.y = 0.14;
    body.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
    head.position.y = 0.255;
    head.castShadow = true;

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.075, 8), hatMat);
    hat.position.y = 0.305;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.014, 10), hatMat);
    hatBrim.position.y = 0.278;

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.08, 6), pantsMat);
    legL.position.set(-0.024, 0.04, 0);
    const legR = legL.clone();
    legR.position.x = 0.024;

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.1, 6), coatMat);
    armL.position.set(-0.068, 0.16, 0);
    const armR = armL.clone();
    armR.position.x = 0.068;

    // 隐形稍大点击碰撞盒（方便用户轻松点中居民跟随）
    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.42, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.2;

    const residentObj = {
      config: cfg,
      mesh: actor,
      limbs: { legL, legR, armL, armR },
      currentTargetKey: cfg.homeKey,
      currentAction: '正在小镇漫步',
      homeBadge: `自己的房子 · ${cfg.homeName}`,
      wanderOffset: new THREE.Vector2((idx - 2.5) * 0.14, ((idx % 3) - 1) * 0.12),
      walkPhase: idx * 1.7,
      speed: 0.42 + (idx % 3) * 0.06,
      isWalking: false,
    };

    hitBox.userData = {
      interactType: 'resident',
      label: cfg.name,
      resident: residentObj,
    };
    interactables.push(hitBox);

    actor.add(body, head, hat, hatBrim, legL, legR, armL, armR, hitBox);
    group.add(actor);
    residents.push(residentObj);
  });

  return {
    group,
    residents,
    interactables,
    getResidentById(id) {
      return residents.find((r) => r.config.id === id) || null;
    },
    update(dt, state) {
      const hour = state.hour;

      residents.forEach((r) => {
        const sched = getResidentScheduleAt(r.config, hour);
        if (sched.targetKey !== r.currentTargetKey) {
          r.currentTargetKey = sched.targetKey;
          r.currentAction = sched.action;
          r.homeBadge = sched.homeBadge;
          if (onLog) {
            onLog(`${formatHour(hour)} · ${r.config.name}${sched.action}`);
          }
        } else {
          r.currentAction = sched.action;
          r.homeBadge = sched.homeBadge;
        }

        const tx = sched.targetPos.x + r.wanderOffset.x;
        const tz = sched.targetPos.z + r.wanderOffset.y;
        const dx = tx - r.mesh.position.x;
        const dz = tz - r.mesh.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.08) {
          r.isWalking = true;
          const step = Math.min(dist, r.speed * dt);
          r.mesh.position.x += (dx / dist) * step;
          r.mesh.position.z += (dz / dist) * step;
          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - r.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          r.mesh.rotation.y += diff * Math.min(1, dt * 8);

          r.walkPhase += dt * 9.5;
          const swing = Math.sin(r.walkPhase) * 0.45;
          r.limbs.legL.rotation.x = swing;
          r.limbs.legR.rotation.x = -swing;
          r.limbs.armL.rotation.x = -swing * 0.8;
          r.limbs.armR.rotation.x = swing * 0.8;
        } else {
          r.isWalking = false;
          r.limbs.legL.rotation.x *= 0.85;
          r.limbs.legR.rotation.x *= 0.85;
          r.limbs.armL.rotation.x *= 0.85;
          r.limbs.armR.rotation.x *= 0.85;
        }

        // 实时精准贴地（在木栈桥区域自动站到栈桥甲板高度）
        const px = r.mesh.position.x;
        const pz = r.mesh.position.z;
        const groundY = getTerrainHeight(px, pz);
        const onDock = pz > 1.85 && px > -0.6 && px < 2.2;
        const targetY = onDock ? Math.max(groundY, 1.26) : groundY;
        r.mesh.position.y += (targetY - r.mesh.position.y) * Math.min(1, dt * 12);
      });
    },
  };
}
