// 免费开源 Poly Haven CC0 实拍扫描 PBR 材质热升级加载器
// 策略：首帧先由程序化纹理零延迟渲染，后台并发拉取 7 套 1K JPG 实拍 PBR 后无缝原地替换；
// 实拍木板墙与瓦片屋顶通过真实明暗归一化着染，100% 保留北欧小镇标志性彩色配色！

export const PBR_MANIFEST = {
  textures: [
    'dark_wood',
    'medieval_blocks_02',
    'cliff_side',
    'cobblestone_floor_001',
    'grey_roof_tiles_02',
    'hinoki_planks',
    'bark_brown_02',
  ],
  hdris: ['lakeside_night_1k.hdr', 'lakeside_sunrise_1k.hdr'],
};

const CLAPBOARD_PALETTE = {
  red: '#a83c2f',
  blue: '#32557d',
  yellow: '#dda948',
  cream: '#ded3be',
  slate: '#4f6c84',
  ochre: '#bd7c46',
};

const ROOF_PALETTE = {
  rust: '#7a392a',
  navy: '#2d4261',
  slate: '#435061',
  brown: '#634230',
};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

async function loadTextureSet(folder) {
  const base = `./pbr/${folder}`;
  const [diff, norGl, rough] = await Promise.all([
    loadImage(`${base}/diff.jpg`),
    loadImage(`${base}/nor_gl.jpg`),
    loadImage(`${base}/rough.jpg`),
  ]);
  return { diff, norGl, rough };
}

// 原地将实拍图绘制进已有 THREE.CanvasTexture 对应的 canvas 中，零材质重建开销
function paintIntoTexture(tex, sourceImgOrCanvas, repeatX, repeatY) {
  if (!tex || !sourceImgOrCanvas) return;
  const targetCanvas = tex.image;
  if (targetCanvas && typeof targetCanvas.getContext === 'function') {
    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.drawImage(sourceImgOrCanvas, 0, 0, targetCanvas.width, targetCanvas.height);
  } else {
    tex.image = sourceImgOrCanvas;
  }
  if (typeof repeatX === 'number' && typeof repeatY === 'number') {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 16;
  tex.needsUpdate = true;
}

function applyPbrSet(slot, set, repeatX, repeatY) {
  if (!slot || !set) return;
  paintIntoTexture(slot.map, set.diff, repeatX, repeatY);
  paintIntoTexture(slot.normalMap, set.norGl, repeatX, repeatY);
  paintIntoTexture(slot.roughnessMap, set.rough, repeatX, repeatY);
}

// 保留实拍照片真实明暗纹理与缝隙阴影，同时精准着染成北欧目标色
function parseHexRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function buildTintedPhotoCanvas(photoImg, hexColor, { size = 1024, contrast = 1.18, brightness = 1.04 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(photoImg, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // 先采样全局平均亮度做归一化，确保不同素材着染后明度一致
  let sumLum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 64) {
    sumLum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    count++;
  }
  const avgLum = Math.max(30, sumLum / Math.max(1, count));
  const [tr, tg, tb] = parseHexRgb(hexColor);

  for (let i = 0; i < data.length; i += 4) {
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / avgLum;
    const shade = Math.max(0.28, Math.min(1.42, (lum - 1.0) * contrast + 1.0)) * brightness;
    data[i] = Math.min(255, Math.round(tr * shade));
    data[i + 1] = Math.min(255, Math.round(tg * shade));
    data[i + 2] = Math.min(255, Math.round(tb * shade));
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export async function upgradeToRealPbrTextures(textures) {
  const jobs = [
    { key: 'dark_wood', apply: (s) => applyPbrSet(textures.woodDesk, s, 2.6, 1.8) },
    { key: 'medieval_blocks_02', apply: (s) => {
      applyPbrSet(textures.stoneMasonry, s, 2.2, 1.2);
      // 红白灯塔保留 5 条纹彩漆，仅把凹凸法线与粗糙度升级为实拍灰泥石纹肌理
      if (textures.lighthouseStripes) {
        paintIntoTexture(textures.lighthouseStripes.normalMap, s.norGl, 1.6, 2.0);
        paintIntoTexture(textures.lighthouseStripes.roughnessMap, s.rough, 1.6, 2.0);
      }
    }},
    { key: 'cliff_side', apply: (s) => applyPbrSet(textures.cliffRock, s, 2.4, 2.4) },
    { key: 'cobblestone_floor_001', apply: (s) => applyPbrSet(textures.cobblestone, s, 3.2, 3.2) },
    { key: 'bark_brown_02', apply: (s) => applyPbrSet(textures.treeBark, s, 1.0, 2.2) },
    { key: 'hinoki_planks', apply: (s) => {
      if (!textures.clapboard) return;
      Object.entries(CLAPBOARD_PALETTE).forEach(([colorKey, hex]) => {
        const slot = textures.clapboard[colorKey];
        if (!slot) return;
        const tinted = buildTintedPhotoCanvas(s.diff, hex, { size: 512, contrast: 1.25, brightness: 1.05 });
        paintIntoTexture(slot.map, tinted, 1.2, 1.2);
        paintIntoTexture(slot.normalMap, s.norGl, 1.2, 1.2);
        paintIntoTexture(slot.roughnessMap, s.rough, 1.2, 1.2);
      });
    }},
    { key: 'grey_roof_tiles_02', apply: (s) => {
      if (!textures.roof) return;
      Object.entries(ROOF_PALETTE).forEach(([colorKey, hex]) => {
        const slot = textures.roof[colorKey];
        if (!slot) return;
        const tinted = buildTintedPhotoCanvas(s.diff, hex, { size: 512, contrast: 1.32, brightness: 1.04 });
        paintIntoTexture(slot.map, tinted, 1.8, 1.8);
        paintIntoTexture(slot.normalMap, s.norGl, 1.8, 1.8);
        paintIntoTexture(slot.roughnessMap, s.rough, 1.8, 1.8);
      });
    }},
  ];

  let loadedCount = 0;
  let failedCount = 0;

  await Promise.all(
    jobs.map(async (job) => {
      try {
        const set = await loadTextureSet(job.key);
        job.apply(set);
        loadedCount++;
      } catch (err) {
        failedCount++;
        console.warn(`[PBR] 实拍材质 ${job.key} 加载失败，保留程序化兜底:`, err);
      }
    })
  );

  return { loadedCount, failedCount };
}
