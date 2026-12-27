// 五步影视级光影系统（主光 + 柔和阴影 + 半球环境光 + PMREM 环境反射 + Bloom 泛光 + 可开关 Bokeh 微距景深 + ACES 调色）
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createTimeLighting({ renderer, scene, camera }) {
  // 1. 电影级色彩空间与色调映射
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // 2. 细腻金属/玻璃环境反射贴图（PMREM）
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.35;

  // 场景基础氛围雾
  const fog = new THREE.FogExp2('#1c2740', 0.009);
  scene.fog = fog;
  scene.background = new THREE.Color('#131b2c');

  // 3. 主光（太阳/月亮定向光 + 2048 柔和阴影）
  const keyLight = new THREE.DirectionalLight('#b0c0ec', 1.15);
  keyLight.position.set(10, 14, -8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  const d = 14;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // 4. 半球天光与柔和正面冷暖补光（避免背光面死黑）
  const hemiLight = new THREE.HemisphereLight('#5c74a8', '#241e22', 0.68);
  scene.add(hemiLight);

  const rimFillLight = new THREE.DirectionalLight('#6b88be', 0.38);
  rimFillLight.position.set(-10, 8, 12);
  scene.add(rimFillLight);

  // 桌面玻璃盒内部柔和烘托微光（保证夜晚时水下珊瑚和房屋轮廓通透不黑糊）
  const boxAmbientFill = new THREE.PointLight('#7da7d9', 3.2, 16, 1.5);
  boxAmbientFill.position.set(0.5, 5.2, 4.2);
  scene.add(boxAmbientFill);

  // 5. 后期处理管线：RenderPass -> UnrealBloomPass -> BokehPass(默认关闭) -> OutputPass
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
  const bloomPass = new UnrealBloomPass(size, 0.36, 0.55, 0.84);
  composer.addPass(bloomPass);

  const bokehPass = new BokehPass(scene, camera, {
    focus: 17.5,
    aperture: 0.00022,
    maxblur: 0.007,
  });
  bokehPass.enabled = false;
  composer.addPass(bokehPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  let dofEnabled = false;

  return {
    composer,
    setDofEnabled(enabled) {
      dofEnabled = Boolean(enabled);
      bokehPass.enabled = dofEnabled;
    },
    isDofEnabled() {
      return dofEnabled;
    },
    resize(w, h) {
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    },
    update(state, controlsTarget) {
      const dl = state.daylight;
      const w = state.weather;
      const night = dl.nightFactor;

      // 主光角度随昼夜太阳/月亮轨迹缓缓移动
      const isNight = night > 0.55;
      const elevRad = THREE.MathUtils.degToRad(Math.max(18, isNight ? dl.moonElevation : dl.sunElevation));
      const azim = isNight ? -0.45 : ((state.hour - 6) / 12) * Math.PI - Math.PI * 0.4;
      const radius = 18;
      keyLight.position.set(
        Math.cos(elevRad) * Math.sin(azim) * radius,
        Math.sin(elevRad) * radius + 4,
        -Math.cos(elevRad) * Math.cos(azim) * radius
      );

      keyLight.color.setRGB(dl.keyColor[0] / 255, dl.keyColor[1] / 255, dl.keyColor[2] / 255);
      keyLight.intensity = dl.keyIntensity * w.lightDim;

      hemiLight.color.setRGB(dl.hemiSky[0] / 255, dl.hemiSky[1] / 255, dl.hemiSky[2] / 255);
      hemiLight.groundColor.setRGB(
        dl.hemiGround[0] / 255,
        dl.hemiGround[1] / 255,
        dl.hemiGround[2] / 255
      );
      hemiLight.intensity = dl.hemiIntensity * (0.75 + 0.25 * w.lightDim);

      scene.environmentIntensity = 0.24 + (1 - night) * 0.28;
      boxAmbientFill.intensity = 1.4 + night * 2.4;

      fog.color.setRGB(dl.fogColor[0] / 255, dl.fogColor[1] / 255, dl.fogColor[2] / 255);
      fog.density = w.fogDensity * (state.seaFog ? 1.0 : 0.45);
      scene.background.copy(fog.color);

      bloomPass.strength = dl.bloomStrength * (0.85 + 0.15 * w.lightDim);
      renderer.toneMappingExposure = dl.exposure;

      // 动态把微距景深焦点锁定在当前相机观测目标距离上
      if (dofEnabled && controlsTarget) {
        const focusDist = camera.position.distanceTo(controlsTarget);
        bokehPass.uniforms['focus'].value = THREE.MathUtils.clamp(focusDist, 2.0, 35.0);
      }
    },
    render() {
      composer.render();
    },
  };
}
