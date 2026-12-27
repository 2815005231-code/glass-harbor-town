// 小镇居民连续逛街漫步系统（防穿模步行路网 + 驻足张望 + 轻快迈步起伏 + 精准木阶梯贴地）
import * as THREE from 'three';
import {
  RESIDENTS_CONFIG,
  STROLL_GRAPH,
  pickNextStrollNode,
  formatHour,
} from './stateConfig.js';
import { getTerrainHeight } from '../assets/terrainBay.js';

function isStairNode(nodeId) {
  return nodeId === 'stairTop' || nodeId === 'stairMid' || nodeId === 'stairBottom';
}

// 精准计算步行高度：木阶梯线性斜坡插值、栈桥稳站甲板、其余贴合地形
function sampleWalkHeight(px, pz) {
  if (px > -0.42 && px < 0.28 && pz >= 0.76 && pz <= 2.06) {
    const t = Math.max(0, Math.min(1, (pz - 0.78) / (2.02 - 0.78)));
    return 2.16 + t * (1.24 - 2.16) + 0.04;
  }
  if (pz > 2.02 && px > -0.55 && px < 2.15) {
    return Math.max(getTerrainHeight(px, pz), 1.26);
  }
  return getTerrainHeight(px, pz);
}

export function createLivingWorld({ onLog }) {
  const group = new THREE.Group();
  group.name = 'livingWorld';

  const interactables = [];
  const residents = [];

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f1caa8', roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#2b313c', roughness: 0.85 });

  RESIDENTS_CONFIG.forEach((cfg, idx) => {
    const actor = new THREE.Group();
    const visualGroup = new THREE.Group();
    actor.add(visualGroup);

    const startNodeId = cfg.startNode && STROLL_GRAPH[cfg.startNode] ? cfg.startNode : 'plazaCenter';
    const startWp = STROLL_GRAPH[startNodeId];
    // 轻微横向个人错位（避免同路重叠）
    const laneOffsetX = ((idx % 3) - 1) * 0.09;
    const laneOffsetZ = ((Math.floor(idx / 3) % 3) - 1) * 0.07;

    const startX = startWp.x + laneOffsetX;
    const startZ = startWp.z + laneOffsetZ;
    actor.position.set(startX, sampleWalkHeight(startX, startZ), startZ);

    const coatMat = new THREE.MeshStandardMaterial({ color: cfg.coatColor, roughness: 0.78 });
    const hatMat = new THREE.MeshStandardMaterial({ color: cfg.hatColor, roughness: 0.82 });

    // 可爱微缩卡通人物（圆头、暖帽、大衣身躯、可摆动四肢，包在 visualGroup 内便于迈步起伏）
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.072, 0.16, 10), coatMat);
    body.position.y = 0.14;
    body.castShadow = true;

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.255;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
    head.castShadow = true;

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.075, 8), hatMat);
    hat.position.y = 0.05;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.014, 10), hatMat);
    hatBrim.position.y = 0.023;
    headGroup.add(head, hat, hatBrim);

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.08, 6), pantsMat);
    legL.position.set(-0.024, 0.04, 0);
    const legR = legL.clone();
    legR.position.x = 0.024;

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.1, 6), coatMat);
    armL.position.set(-0.068, 0.16, 0);
    const armR = armL.clone();
    armR.position.x = 0.068;

    visualGroup.add(body, headGroup, legL, legR, armL, armR);

    // 隐形稍大点击碰撞盒（方便用户轻松点中居民跟随）
    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.42, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.2;
    actor.add(hitBox);

    // 一开屏立即挑好第一个逛街目标，保证第一秒街上就在热闹流动
    const firstTargetId = pickNextStrollNode(startNodeId, null, cfg.favNodes || []);
    const firstNode = STROLL_GRAPH[firstTargetId];

    const residentObj = {
      config: cfg,
      mesh: actor,
      visualGroup,
      headGroup,
      limbs: { legL, legR, armL, armR },
      currentNodeId: startNodeId,
      prevNodeId: null,
      targetNodeId: firstTargetId,
      mode: 'walk',
      pauseTimer: 0,
      lookPhase: idx * 1.3,
      laneOffset: new THREE.Vector2(laneOffsetX, laneOffsetZ),
      currentAction: `正在去${firstNode.label}逛街`,
      homeBadge: `自己的房子 · ${cfg.homeName}`,
      walkPhase: idx * 1.7,
      speed: 0.28 + (idx % 4) * 0.035,
      isWalking: true,
      lastLogAt: -30,
    };

    hitBox.userData = {
      interactType: 'resident',
      label: cfg.name,
      resident: residentObj,
    };
    interactables.push(hitBox);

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
    getResidentPositions() {
      return residents.map((r) => ({
        id: r.config.id,
        name: r.config.name,
        mode: r.mode,
        node: r.currentNodeId,
        target: r.targetNodeId,
        action: r.currentAction,
        x: Number(r.mesh.position.x.toFixed(3)),
        y: Number(r.mesh.position.y.toFixed(3)),
        z: Number(r.mesh.position.z.toFixed(3)),
      }));
    },
    update(dt, state) {
      const hour = state.hour;
      const elapsed = state.elapsed || 0;

      residents.forEach((r) => {
        if (r.mode === 'walk') {
          const targetWp = STROLL_GRAPH[r.targetNodeId] || STROLL_GRAPH.plazaCenter;
          // 在木阶梯处收窄横向偏移，确保始终稳稳走在木扶手里面
          const onStairTarget = isStairNode(r.targetNodeId);
          const ox = onStairTarget ? Math.max(-0.08, Math.min(0.08, r.laneOffset.x * 0.7)) : r.laneOffset.x;
          const oz = onStairTarget ? 0 : r.laneOffset.y;

          const tx = targetWp.x + ox;
          const tz = targetWp.z + oz;
          const dx = tx - r.mesh.position.x;
          const dz = tz - r.mesh.position.z;
          const dist = Math.hypot(dx, dz);

          if (dist > 0.055) {
            r.isWalking = true;
            const step = Math.min(dist, r.speed * dt);
            r.mesh.position.x += (dx / dist) * step;
            r.mesh.position.z += (dz / dist) * step;

            const targetRot = Math.atan2(dx, dz);
            let diff = targetRot - r.mesh.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            r.mesh.rotation.y += diff * Math.min(1, dt * 8.5);

            // 轻快迈步摆臂 + 上下微弹跳 + 微弱左右晃身
            r.walkPhase += dt * (8.2 + r.speed * 5);
            const swing = Math.sin(r.walkPhase) * 0.52;
            r.limbs.legL.rotation.x = swing;
            r.limbs.legR.rotation.x = -swing;
            r.limbs.armL.rotation.x = -swing * 0.85;
            r.limbs.armR.rotation.x = swing * 0.85;
            r.visualGroup.position.y = Math.abs(Math.sin(r.walkPhase)) * 0.018;
            r.visualGroup.rotation.z = Math.sin(r.walkPhase) * 0.04;
            r.headGroup.rotation.y *= 0.85;
          } else {
            // 抵达当前街景节点
            r.prevNodeId = r.currentNodeId;
            r.currentNodeId = r.targetNodeId;

            if (r.currentNodeId === 'stairMid') {
              // 阶梯中段不停留，直接顺畅走完阶梯
              const nextId = pickNextStrollNode(r.currentNodeId, r.prevNodeId, r.config.favNodes || []);
              r.targetNodeId = nextId;
              r.currentAction = `正在走过${STROLL_GRAPH[nextId].label}`;
            } else {
              // 短暂驻足看橱窗/看海 1.4 ~ 3.6 秒后继续逛街
              r.mode = 'pause';
              r.isWalking = false;
              r.pauseTimer = 1.4 + Math.random() * 2.2;
              r.currentAction = `在${STROLL_GRAPH[r.currentNodeId].label}驻足浏览`;
            }
          }
        } else {
          // 驻足逛街微动作：四肢自然放下，头部柔和左右张望
          r.pauseTimer -= dt;
          r.lookPhase += dt * 1.9;
          r.limbs.legL.rotation.x *= 0.85;
          r.limbs.legR.rotation.x *= 0.85;
          r.limbs.armL.rotation.x *= 0.85;
          r.limbs.armR.rotation.x *= 0.85;
          r.visualGroup.position.y *= 0.82;
          r.visualGroup.rotation.z *= 0.82;
          r.headGroup.rotation.y = Math.sin(r.lookPhase) * 0.42;

          if (r.pauseTimer <= 0) {
            const nextId = pickNextStrollNode(r.currentNodeId, r.prevNodeId, r.config.favNodes || []);
            r.targetNodeId = nextId;
            r.mode = 'walk';
            r.isWalking = true;
            const nextLabel = STROLL_GRAPH[nextId].label;
            r.currentAction = `正在去${nextLabel}逛街`;

            // 节流日志记录，避免刷屏
            if (onLog && elapsed - r.lastLogAt > 28) {
              r.lastLogAt = elapsed;
              onLog(`${formatHour(hour)} · ${r.config.name}前往${nextLabel}逛街`);
            }
          }
        }

        // 实时精准贴地（含木阶梯斜坡与木栈桥）
        const targetY = sampleWalkHeight(r.mesh.position.x, r.mesh.position.z);
        r.mesh.position.y += (targetY - r.mesh.position.y) * Math.min(1, dt * 14);
      });
    },
  };
}
