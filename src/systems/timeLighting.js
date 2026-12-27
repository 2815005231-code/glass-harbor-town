// 高清写实光影管线（4x MSAA HDR + 4096 锐利阴影 + 定制月夜反射环境 + 克制 Bloom + 微锐化暗角 Pass + ACES 调色）
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

// 定制程序化月夜/北欧暖灯球面环境贴图（替代白盒 RoomEnvironment，玻璃与金属反光真实油润）
function buildHarborEnvTexture(renderer) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 上半深蓝夜空 -> 地平线银蓝 -> 下半深暖胡桃木环境反光
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0.0, '#12203f');
  skyGrad.addColorStop(0.32, '#223a66');
  skyGrad.addColorStop(0.49, '#5e7da8');
  skyGrad.addColorStop(0.52, '#2c221b');
  skyGrad.addColorStop(1.0, '#120e0b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // 月光银蓝柔光斑
  const moonGlow = ctx.createRadialGradient(w * 0.62, h * 0.24, 4, w * 0.62, h * 0.24, 72);
  moonGlow.addColorStop(0, 'rgba(225, 240, 255, 0.92)');
  moonGlow.addColorStop(0.35, 'rgba(130, 175, 240, 0.38)');
  moonGlow.addColorStop(1, 'rgba(40, 70, 130, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, w, h);

  // 左侧台灯与窗楣暖金灯火高光点（让玻璃罩边缘与铜罗盘反射出冷暖碰撞）
  const warmSpots = [
    [w * 0.18, h * 0.56, 56, 'rgba(255, 198, 120, 0.72)'],
    [w * 0.44, h * 0.48, 34, 'rgba(255, 188, 102, 0.48)'],
    [w * 0.82, h * 0.5, 28, 'rgba(255, 200, 126, 0.36)'],
  ];
  warmSpots.forEach(([x, y, r, col]) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return envTex;
}

// 轻度电影级微锐化（Unsharp Mask）+ 极细微暗角着色器，消除后期软模糊
const CrispFinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uSharpen: { value: 0.22 },
    uVignette: { value: 0.14 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uSharpen;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec4 center = texture2D(tDiffuse, vUv);
      vec3 blur = (
        texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb +
        texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb
      ) * 0.25;
      vec3 crisp = clamp(center.rgb + (center.rgb - blur) * uSharpen, 0.0, 1.0);

      vec2 p = vUv - 0.5;
      float vig = 1.0 - smoothstep(0.45, 0.92, dot(p, p) * 1.45) * uVignette;
      gl_FragColor = vec4(crisp * vig, center.a);
    }
  `,
};

export function createTimeLighting({ renderer, scene, camera }) {
  // 1. 电影级色彩空间与色调映射
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // 2. 定制首帧兜底反射贴图，后台并发加载双真实 360° 湖岸 HDRI（月夜 / 晨曦）
  let nightEnvTex = buildHarborEnvTexture(renderer);
  let dayEnvTex = nightEnvTex;
  let activeEnvIsNight = true;
  let realHdriReady = false;
  scene.environment = nightEnvTex;
  scene.environmentIntensity = 0.34;

  const hdrLoader = new HDRLoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  Promise.all([
    hdrLoader.loadAsync('./pbr/hdri/lakeside_night_1k.hdr'),
    hdrLoader.loadAsync('./pbr/hdri/lakeside_sunrise_1k.hdr'),
  ])
    .then(([nightHdr, dayHdr]) => {
      nightEnvTex = pmrem.fromEquirectangular(nightHdr).texture;
      dayEnvTex = pmrem.fromEquirectangular(dayHdr).texture;
      nightHdr.dispose();
      dayHdr.dispose();
      pmrem.dispose();
      realHdriReady = true;
      scene.environment = activeEnvIsNight ? nightEnvTex : dayEnvTex;
    })
    .catch((err) => {
      console.warn('[HDRI] 真实 HDRI 加载失败，保留程序化环境贴图:', err);
      pmrem.dispose();
    });

  // 场景基础氛围雾
  const fog = new THREE.FogExp2('#162034', 0.0022);
  scene.fog = fog;
  scene.background = new THREE.Color('#101828');

  // 3. 主光（4096x4096 高精阴影，紧密包裹玻璃方盒核心区）
  const keyLight = new THREE.DirectionalLight('#b0c0ec', 0.95);
  keyLight.position.set(10, 14, -8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(4096, 4096);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 38;
  const d = 9.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.018;
  scene.add(keyLight);

  // 4. 半球天光与柔和正面冷暖补光
  const hemiLight = new THREE.HemisphereLight('#40588a', '#161216', 0.4);
  scene.add(hemiLight);

  const rimFillLight = new THREE.DirectionalLight('#5a7db8', 0.28);
  rimFillLight.position.set(-10, 8, 12);
  scene.add(rimFillLight);

  const boxAmbientFill = new THREE.PointLight('#6492c8', 1.6, 14, 1.8);
  boxAmbientFill.position.set(1.2, 4.6, 5.2);
  scene.add(boxAmbientFill);

  // 5. 4x 硬件 MSAA + HDR 半浮点后期管线（彻底根治边缘锯齿与模糊感）
  const pr = renderer.getPixelRatio();
  const rtWidth = Math.max(1, Math.floor(window.innerWidth * pr));
  const rtHeight = Math.max(1, Math.floor(window.innerHeight * pr));
  const renderTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
  });

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(pr);
  composer.setSize(window.innerWidth, window.innerHeight);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.22,
    0.38,
    1.12
  );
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

  const crispPass = new ShaderPass(CrispFinishShader);
  crispPass.uniforms.uResolution.value.set(rtWidth, rtHeight);
  composer.addPass(crispPass);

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
      const pixelRatio = renderer.getPixelRatio();
      composer.setPixelRatio(pixelRatio);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      crispPass.uniforms.uResolution.value.set(
        Math.max(1, Math.floor(w * pixelRatio)),
        Math.max(1, Math.floor(h * pixelRatio))
      );
    },
    update(state, controlsTarget) {
      const dl = state.daylight;
      const w = state.weather;
      const night = dl.nightFactor;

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

      // 根据昼夜自动在真实湖岸月夜 HDRI 与晨曦 HDRI 间无缝切换
      const useNightEnv = night >= 0.45;
      if (useNightEnv !== activeEnvIsNight) {
        activeEnvIsNight = useNightEnv;
        scene.environment = activeEnvIsNight ? nightEnvTex : dayEnvTex;
      }
      scene.environmentIntensity = realHdriReady
        ? (activeEnvIsNight ? 0.42 : 0.62)
        : (0.2 + (1 - night) * 0.3);
      boxAmbientFill.intensity = 0.65 + night * 1.1;

      fog.color.setRGB(dl.fogColor[0] / 255, dl.fogColor[1] / 255, dl.fogColor[2] / 255);
      fog.density = w.fogDensity * (state.seaFog ? 1.0 : 0.4);
      scene.background.copy(fog.color);

      bloomPass.strength = dl.bloomStrength * 0.88 * (0.85 + 0.15 * w.lightDim);
      renderer.toneMappingExposure = dl.exposure;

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
