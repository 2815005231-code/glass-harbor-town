// 四季材质联动 + 7 种天气粒子（雨丝、雪片、冰晶）+ 贴近海湾的体积海雾云层
import * as THREE from 'three';
import { BOX_SIZE, SEASONS, WEATHERS } from './stateConfig.js';

export function createWeatherSeasons(textures) {
  const group = new THREE.Group();
  group.name = 'weatherSeasons';

  const halfW = BOX_SIZE.halfW - 0.18;
  const maxH = BOX_SIZE.height - 0.25;

  // ========== 1. 暴雪/微雪粒子系统（限定在玻璃方盒内部空间飘落） ==========
  const snowCount = 950;
  const snowPos = new Float32Array(snowCount * 3);
  const snowVel = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * halfW * 2;
    snowPos[i * 3 + 1] = 0.6 + Math.random() * maxH;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * halfW * 2;
    snowVel[i * 3] = (Math.random() - 0.5) * 0.4;
    snowVel[i * 3 + 1] = 0.55 + Math.random() * 0.75;
    snowVel[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    color: '#eef6ff',
    size: 0.13,
    map: textures.softParticle,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.renderOrder = 7;
  group.add(snowPoints);

  // ========== 2. 细雨/降雨倾斜雨丝线段系统 ==========
  const rainCount = 520;
  const rainPos = new Float32Array(rainCount * 6);
  const rainSeeds = new Float32Array(rainCount * 4);
  for (let i = 0; i < rainCount; i++) {
    rainSeeds[i * 4] = (Math.random() - 0.5) * halfW * 2;
    rainSeeds[i * 4 + 1] = 1.0 + Math.random() * maxH;
    rainSeeds[i * 4 + 2] = (Math.random() - 0.5) * halfW * 2;
    rainSeeds[i * 4 + 3] = 5.5 + Math.random() * 3.5;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: '#b8d7f5',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.renderOrder = 7;
  group.add(rainLines);

  // ========== 3. 贴近海湾与悬崖的柔和体积海雾云层（受底部“海雾”开关控制） ==========
  const seaFogGroup = new THREE.Group();
  const fogSprites = [];
  for (let i = 0; i < 18; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: textures.softParticle,
      color: '#c8def2',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(spMat);
    const fx = -0.8 + (i % 6) * 0.95 + Math.sin(i * 2.1) * 0.35;
    const fz = 1.6 + Math.floor(i / 6) * 1.1 + Math.cos(i * 1.7) * 0.25;
    sp.position.set(fx, BOX_SIZE.waterY + 0.45 + (i % 3) * 0.22, fz);
    const sc = 2.0 + (i % 4) * 0.55;
    sp.scale.set(sc * 1.35, sc * 0.65, 1);
    sp.renderOrder = 5;
    sp.userData = { baseX: fx, baseY: sp.position.y, phase: i * 0.85, baseOpacity: 0.12 + (i % 3) * 0.05 };
    seaFogGroup.add(sp);
    fogSprites.push(sp);
  }
  group.add(seaFogGroup);

  return {
    group,
    applyAll({ seasonId, weatherId, seaFog, assets }) {
      const seasonCfg = SEASONS[seasonId] || SEASONS.winter;
      const weatherCfg = WEATHERS[weatherId] || WEATHERS.clear;

      // 暴雪天气即使在非冬季也会覆盖一层薄霜雪
      const effectiveSnow = Math.max(
        seasonCfg.snowAmount,
        weatherId === 'blizzard' ? 0.85 : weatherId === 'icefog' ? 0.55 : 0
      );

      assets.forEach((asset) => {
        if (asset && typeof asset.applySeason === 'function') {
          asset.applySeason(seasonCfg, effectiveSnow);
        }
      });

      seaFogGroup.visible = Boolean(seaFog);
      return { seasonCfg, weatherCfg, effectiveSnow };
    },
    update(dt, state) {
      const t = state.elapsed;
      const w = state.weather;
      const wind = w.windStrength;
      const night = state.daylight.nightFactor;

      // 1. 更新飘雪粒子
      const snowTargetOp = w.snowIntensity > 0 ? Math.min(0.92, 0.35 + w.snowIntensity * 0.58) : 0;
      snowMat.opacity += (snowTargetOp - snowMat.opacity) * Math.min(1, dt * 4);
      snowPoints.visible = snowMat.opacity > 0.01;

      if (snowPoints.visible) {
        const activeCount = Math.floor(snowCount * Math.max(0.2, w.snowIntensity));
        snowGeo.setDrawRange(0, activeCount);
        const pos = snowGeo.attributes.position;
        for (let i = 0; i < activeCount; i++) {
          let x = pos.getX(i) + (snowVel[i * 3] + wind * 0.85 + Math.sin(t * 1.4 + i) * 0.25) * dt;
          let y = pos.getY(i) - snowVel[i * 3 + 1] * (0.75 + w.snowIntensity * 0.5) * dt;
          let z = pos.getZ(i) + (snowVel[i * 3 + 2] + Math.cos(t * 1.1 + i) * 0.2) * dt;
          if (y < 0.7) {
            y = maxH;
            x = (Math.random() - 0.5) * halfW * 2;
            z = (Math.random() - 0.5) * halfW * 2;
          }
          if (x > halfW) x = -halfW;
          if (x < -halfW) x = halfW;
          if (z > halfW) z = -halfW;
          if (z < -halfW) z = halfW;
          pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
      }

      // 2. 更新雨丝线段
      const rainTargetOp = w.rainIntensity > 0 ? 0.24 + w.rainIntensity * 0.34 : 0;
      rainMat.opacity += (rainTargetOp - rainMat.opacity) * Math.min(1, dt * 5);
      rainLines.visible = rainMat.opacity > 0.01;

      if (rainLines.visible) {
        const activeRain = Math.floor(rainCount * Math.max(0.25, w.rainIntensity));
        rainGeo.setDrawRange(0, activeRain * 2);
        const rPos = rainGeo.attributes.position;
        const slantX = wind * 0.14;
        const dropLen = 0.24 + w.rainIntensity * 0.16;
        for (let i = 0; i < activeRain; i++) {
          let x = rainSeeds[i * 4] + slantX * 4 * dt;
          let y = rainSeeds[i * 4 + 1] - rainSeeds[i * 4 + 3] * dt;
          let z = rainSeeds[i * 4 + 2];
          if (y < 0.9) {
            y = maxH;
            x = (Math.random() - 0.5) * halfW * 2;
            z = (Math.random() - 0.5) * halfW * 2;
          }
          if (x > halfW) x = -halfW;
          rainSeeds[i * 4] = x;
          rainSeeds[i * 4 + 1] = y;
          rainSeeds[i * 4 + 2] = z;

          rPos.setXYZ(i * 2, x, y, z);
          rPos.setXYZ(i * 2 + 1, x - slantX, y + dropLen, z);
        }
        rPos.needsUpdate = true;
      }

      // 3. 更新海湾贴面海雾漂浮与透明度
      seaFogGroup.visible = Boolean(state.seaFog);
      if (seaFogGroup.visible) {
        const fogMul = w.seaFogOpacity * (0.7 + (1 - night) * 0.3);
        fogSprites.forEach((sp) => {
          const d = sp.userData;
          sp.position.x = d.baseX + Math.sin(t * (0.28 + wind * 0.2) + d.phase) * 0.45;
          sp.position.y = d.baseY + Math.cos(t * 0.4 + d.phase) * 0.08;
          sp.material.opacity = d.baseOpacity * fogMul;
          sp.material.color.setRGB(
            0.66 + (1 - night) * 0.28,
            0.76 + (1 - night) * 0.2,
            0.88 + (1 - night) * 0.1
          );
        });
      }
    },
  };
}
