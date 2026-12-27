// 程序化高精 PBR 贴图工坊（纯 Canvas 2D 生成 Color + Bump + Roughness）
// 零外部图片依赖，离线秒开，为微缩海港赋予真实木材、石材、瓦片、沉积岩与星盘质感

import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toTexture(canvas, { isColor = true, repeatX = 1, repeatY = 1, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

// 由高度图 Canvas 通过 3x3 Sobel 算子实时推导切线空间 normalMap 与逐像素 roughnessMap
function deriveNormalAndRoughness(
  bumpCanvas,
  { strength = 2.4, minRough = 0.45, maxRough = 0.94, repeatX = 1, repeatY = 1, clamp = false } = {}
) {
  const w = bumpCanvas.width;
  const h = bumpCanvas.height;
  const bCtx = bumpCanvas.getContext('2d');
  const src = bCtx.getImageData(0, 0, w, h).data;

  const { canvas: nCanvas, ctx: nCtx } = makeCanvas(w, h);
  const nImg = nCtx.createImageData(w, h);
  const nDst = nImg.data;

  const { canvas: rCanvas, ctx: rCtx } = makeCanvas(w, h);
  const rImg = rCtx.createImageData(w, h);
  const rDst = rImg.data;

  const sample = (x, y) => {
    const cx = clamp ? Math.max(0, Math.min(w - 1, x)) : (x + w) % w;
    const cy = clamp ? Math.max(0, Math.min(h - 1, y)) : (y + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const tc = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const ml = sample(x - 1, y);
      const mc = sample(x, y);
      const mr = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const bc = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const gx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const gy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      const invLen = 1 / Math.hypot(gx, gy, 1);

      const idx = (y * w + x) * 4;
      nDst[idx] = Math.round((gx * invLen * 0.5 + 0.5) * 255);
      nDst[idx + 1] = Math.round((-gy * invLen * 0.5 + 0.5) * 255);
      nDst[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      nDst[idx + 3] = 255;

      // 低凹砖缝/木缝更哑光粗糙，高凸石面/漆棱略带微润光泽
      const rough = maxRough - mc * (maxRough - minRough);
      const rVal = Math.max(0, Math.min(255, Math.round(rough * 255)));
      rDst[idx] = rVal;
      rDst[idx + 1] = rVal;
      rDst[idx + 2] = rVal;
      rDst[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    normalMap: toTexture(nCanvas, { isColor: false, repeatX, repeatY, clamp }),
    roughnessMap: toTexture(rCanvas, { isColor: false, repeatX, repeatY, clamp }),
  };
}

function packPbr(cCol, cBump, opts = {}) {
  const { repeatX = 1, repeatY = 1, clamp = false, strength = 2.4, minRough = 0.45, maxRough = 0.94 } = opts;
  const nr = deriveNormalAndRoughness(cBump, { strength, minRough, maxRough, repeatX, repeatY, clamp });
  return {
    map: toTexture(cCol, { isColor: true, repeatX, repeatY, clamp }),
    bumpMap: toTexture(cBump, { isColor: false, repeatX, repeatY, clamp }),
    normalMap: nr.normalMap,
    roughnessMap: nr.roughnessMap,
  };
}

// 1. 胡桃木桌面（深棕温润木纹 + 板缝）
function buildWoodDeskTextures() {
  const w = 1024;
  const h = 1024;
  const { canvas: cCol, ctx: ctx } = makeCanvas(w, h);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(w, h);
  const rand = mulberry32(101);

  ctx.fillStyle = '#4e3526';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // 水平木板与木纤维
  const plankCount = 8;
  const plankH = h / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (rand() - 0.5) * 16;
    ctx.fillStyle = `rgb(${78 + toneShift}, ${53 + toneShift * 0.7}, ${38 + toneShift * 0.5})`;
    ctx.fillRect(0, y0, w, plankH);

    // 细致木纹波浪丝
    for (let i = 0; i < 65; i++) {
      const ly = y0 + rand() * plankH;
      const dark = rand() > 0.45;
      ctx.strokeStyle = dark
        ? `rgba(28, 17, 10, ${0.12 + rand() * 0.18})`
        : `rgba(128, 92, 62, ${0.08 + rand() * 0.12})`;
      ctx.lineWidth = 1 + rand() * 2.4;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      const amp = 2 + rand() * 5;
      const freq = 0.005 + rand() * 0.01;
      const phase = rand() * 6.28;
      for (let x = 0; x <= w; x += 32) {
        ctx.lineTo(x, ly + Math.sin(x * freq + phase) * amp);
      }
      ctx.stroke();

      bCtx.strokeStyle = dark ? 'rgba(95,95,95,0.25)' : 'rgba(155,155,155,0.2)';
      bCtx.lineWidth = 1.5;
      bCtx.stroke();
    }

    // 木板拼缝
    ctx.fillStyle = 'rgba(18, 10, 6, 0.55)';
    ctx.fillRect(0, y0, w, 2.5);
    bCtx.fillStyle = '#282828';
    bCtx.fillRect(0, y0, w, 3);
  }

  return packPbr(cCol, cBump, {
    repeatX: 2,
    repeatY: 1.4,
    strength: 1.9,
    minRough: 0.34,
    maxRough: 0.78,
  });
}

// 2. 暗金星盘/罗盘桌面刻线叠加层
function buildAstrolabeOverlayTexture() {
  const size = 1024;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(218, 188, 134, 0.42)';
  ctx.fillStyle = 'rgba(226, 198, 146, 0.45)';

  // 多重同心星盘环
  const rings = [310, 355, 368, 430, 462, 488];
  rings.forEach((r, idx) => {
    ctx.lineWidth = idx === 1 || idx === 4 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 72 刻度线与主方位射线
  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 355 : 430;
    const r1 = major ? 488 : 462;
    ctx.lineWidth = major ? 1.8 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // 星宿小圆点与连线
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + 0.12;
    const r = i % 2 === 0 ? 446 : 395;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    ctx.beginPath();
    ctx.arc(x, y, i % 3 === 0 ? 4.2 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 细微方位文字
  ctx.font = '600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labels = ['N · 0°', 'NE · 45°', 'E · 90°', 'SE · 135°', 'S · 180°', 'SW · 225°', 'W · 270°', 'NW · 315°'];
  labels.forEach((lbl, i) => {
    const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(ang) * 475;
    const y = cy + Math.sin(ang) * 475;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillText(lbl, 0, 0);
    ctx.restore();
  });

  return toTexture(canvas, { isColor: true, clamp: true });
}

// 3. 多层沉积地质剖面贴图（还原视频极具标志性的土壤/砾石/页岩/基岩切面）
function buildSoilStrataTextures() {
  const w = 1024;
  const h = 512;
  const { canvas: cCol, ctx } = makeCanvas(w, h);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(w, h);
  const rand = mulberry32(202);

  // 从上到下的地层定义 (v=1 顶部草下 -> v=0 底部基岩)
  const layers = [
    { y: 0.0, col: '#5c3b24' }, // 顶层暖棕腐殖土
    { y: 0.14, col: '#7a5436' }, // 暖褐壤土
    { y: 0.26, col: '#b38e62' }, // 浅赭黄砂土层（带砾石）
    { y: 0.46, col: '#8a6c4f' }, // 过渡粘土
    { y: 0.58, col: '#4a5566' }, // 灰蓝页岩岩层
    { y: 0.72, col: '#705843' }, // 褐砂夹层
    { y: 0.80, col: '#2c3647' }, // 底层深蓝灰基岩
    { y: 1.0, col: '#1c2330' },
  ];

  // 先绘波浪状层理
  ctx.fillStyle = '#252d3a';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < layers.length - 1; i++) {
    const l0 = layers[i];
    const l1 = layers[i + 1];
    const grad = ctx.createLinearGradient(0, l0.y * h, 0, l1.y * h);
    grad.addColorStop(0, l0.col);
    grad.addColorStop(1, l1.col);
    ctx.fillStyle = grad;

    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const wave =
        Math.sin((x / w) * Math.PI * 4 + i * 1.4) * 10 +
        Math.sin((x / w) * Math.PI * 10 + i * 2.1) * 4;
      const py = Math.max(0, l0.y * h + (i === 0 ? 0 : wave));
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // 层理分界暗纹
    ctx.strokeStyle = 'rgba(20, 15, 12, 0.38)';
    ctx.lineWidth = 3;
    ctx.stroke();

    bCtx.strokeStyle = '#3c3c3c';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const wave =
        Math.sin((x / w) * Math.PI * 4 + i * 1.4) * 10 +
        Math.sin((x / w) * Math.PI * 10 + i * 2.1) * 4;
      const py = Math.max(0, l0.y * h + (i === 0 ? 0 : wave));
      if (x === 0) bCtx.moveTo(x, py);
      else bCtx.lineTo(x, py);
    }
    bCtx.stroke();
  }

  // 细颗粒与沉积岩砾石斑块
  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rx = 2 + rand() * 9;
    const ry = 1.5 + rand() * 5;
    const isPebble = y > h * 0.14 && y < h * 0.56 && rand() > 0.65;
    if (isPebble) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(54, 46, 40, 0.72)' : 'rgba(165, 142, 114, 0.58)';
      bCtx.fillStyle = '#c8c8c8';
    } else {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(18, 16, 18, 0.16)' : 'rgba(205, 185, 155, 0.1)';
      bCtx.fillStyle = rand() > 0.5 ? '#666666' : '#9c9c9c';
    }
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
    bCtx.beginPath();
    bCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
  }

  // 底层岩石微弱矿脉裂缝（还原视频 08:49/09:10 基岩处一点冷暖细矿脉）
  for (let v = 0; v < 5; v++) {
    const sx = (0.14 + v * 0.2) * w;
    let cx = sx;
    let cy = h * 0.78;
    ctx.strokeStyle = v % 2 === 0 ? 'rgba(110, 212, 224, 0.38)' : 'rgba(216, 168, 96, 0.32)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 26;
      cy += 14 + rand() * 12;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  return packPbr(cCol, cBump, {
    clamp: true,
    strength: 3.0,
    minRough: 0.76,
    maxRough: 0.98,
  });
}

// 4. 石砌条石墙纹理（灯塔石基、风车底座）
function buildStoneMasonryTextures() {
  const size = 1024;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(303);

  ctx.fillStyle = '#3b3c40';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2);
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = 104 + Math.floor((rand() - 0.5) * 34);
      const warm = Math.floor((rand() - 0.4) * 14);
      ctx.fillStyle = `rgb(${shade + warm}, ${shade + warm * 0.5}, ${shade - 4})`;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // 石块边缘高光与暗边
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + 3, y + 3, colW - 6, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x + 3, y + rowH - 7, colW - 6, 4);

      const bShade = 165 + Math.floor((rand() - 0.5) * 45);
      bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
      bCtx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);
    }
  }

  // 石材表面颗粒与淡淡苔藓
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(15,18,22,0.09)';
    ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
  }

  return packPbr(cCol, cBump, {
    repeatX: 2,
    repeatY: 1,
    strength: 3.2,
    minRough: 0.68,
    maxRough: 0.96,
  });
}

// 5. 海崖风化岩石纹理
function buildCliffRockTextures() {
  const size = 1024;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(404);

  ctx.fillStyle = '#4e5660';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 42; i++) {
    const y = rand() * size;
    const h = 10 + rand() * 34;
    const s = 68 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgba(${s}, ${s + 4}, ${s + 10}, 0.55)`;
    ctx.fillRect(0, y, size, h);

    const bs = 70 + Math.floor(rand() * 120);
    bCtx.fillStyle = `rgba(${bs},${bs},${bs},0.45)`;
    bCtx.fillRect(0, y, size, h);
  }

  // 岩缝与苔藓斑块
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rw = 8 + rand() * 42;
    const rh = 3 + rand() * 12;
    const moss = rand() > 0.88;
    ctx.fillStyle = moss
      ? 'rgba(72, 98, 66, 0.32)'
      : rand() > 0.5
        ? 'rgba(22, 26, 32, 0.35)'
        : 'rgba(154, 164, 174, 0.22)';
    ctx.fillRect(x, y, rw, rh);
    bCtx.fillStyle = moss ? '#989898' : rand() > 0.5 ? '#353535' : '#c8c8c8';
    bCtx.fillRect(x, y, rw, rh);
  }

  return packPbr(cCol, cBump, {
    repeatX: 2,
    repeatY: 2,
    strength: 3.1,
    minRough: 0.72,
    maxRough: 0.97,
  });
}

// 6. 鹅卵石广场石板路纹理
function buildCobblestoneTextures() {
  const size = 1024;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(505);

  ctx.fillStyle = '#3c3631';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#252525';
  bCtx.fillRect(0, 0, size, size);

  const rows = 14;
  const cols = 10;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const cx = c * cw + offset + cw * 0.5 + (rand() - 0.5) * 4;
      const cy = r * ch + ch * 0.5 + (rand() - 0.5) * 3;
      const rx = cw * (0.37 + rand() * 0.08);
      const ry = ch * (0.36 + rand() * 0.08);
      const base = 112 + Math.floor((rand() - 0.5) * 36);
      const warm = Math.floor((rand() - 0.4) * 18);
      ctx.fillStyle = `rgb(${base + warm}, ${base + warm * 0.5}, ${base - 4})`;
      ctx.beginPath();
      ctx.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, 7);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,250,240,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const bs = 185 + Math.floor((rand() - 0.5) * 40);
      bCtx.fillStyle = `rgb(${bs},${bs},${bs})`;
      bCtx.beginPath();
      bCtx.roundRect(cx - rx + 1, cy - ry + 1, rx * 2 - 2, ry * 2 - 2, 6);
      bCtx.fill();
    }
  }

  return packPbr(cCol, cBump, {
    repeatX: 3.5,
    repeatY: 3.5,
    strength: 3.2,
    minRough: 0.56,
    maxRough: 0.95,
  });
}

// 7. 北欧横木板外墙生成器
function buildClapboardTextures(baseHex, seed) {
  const size = 512;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(seed);
  const baseCol = new THREE.Color(baseHex);
  const r0 = Math.round(baseCol.r * 255);
  const g0 = Math.round(baseCol.g * 255);
  const b0 = Math.round(baseCol.b * 255);

  const boards = 16;
  const bh = size / boards;
  for (let i = 0; i < boards; i++) {
    const y = i * bh;
    const delta = (rand() - 0.5) * 18;
    const grad = ctx.createLinearGradient(0, y, 0, y + bh);
    grad.addColorStop(
      0,
      `rgb(${Math.min(255, r0 + delta + 10)}, ${Math.min(255, g0 + delta + 10)}, ${Math.min(255, b0 + delta + 10)})`
    );
    grad.addColorStop(
      0.86,
      `rgb(${Math.max(0, r0 + delta - 6)}, ${Math.max(0, g0 + delta - 6)}, ${Math.max(0, b0 + delta - 6)})`
    );
    grad.addColorStop(
      1,
      `rgb(${Math.max(0, r0 - 38)}, ${Math.max(0, g0 - 38)}, ${Math.max(0, b0 - 38)})`
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, size, bh);

    // 柔和木纹丝
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y + rand() * bh, size, 1.2);
    }

    const bGrad = bCtx.createLinearGradient(0, y, 0, y + bh);
    bGrad.addColorStop(0, '#dcdcdc');
    bGrad.addColorStop(0.85, '#929292');
    bGrad.addColorStop(1, '#2a2a2a');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, y, size, bh);
  }

  return packPbr(cCol, cBump, {
    repeatX: 1,
    repeatY: 1,
    strength: 2.5,
    minRough: 0.62,
    maxRough: 0.92,
  });
}

// 8. 层叠瓦片屋顶生成器
function buildRoofTileTextures(baseHex, seed) {
  const size = 512;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(seed);
  const baseCol = new THREE.Color(baseHex);
  const r0 = Math.round(baseCol.r * 255);
  const g0 = Math.round(baseCol.g * 255);
  const b0 = Math.round(baseCol.b * 255);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, size, size);

  const rows = 14;
  const cols = 12;
  const tw = size / cols;
  const th = size / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (tw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * tw + off;
      const y = r * th;
      const d = (rand() - 0.5) * 24;
      ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, r0 + d))}, ${Math.max(0, Math.min(255, g0 + d))}, ${Math.max(0, Math.min(255, b0 + d))})`;
      ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, y + th - 4, tw, 4);

      const bv = 165 + Math.floor((rand() - 0.5) * 35);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1, y + 1, tw - 2, th - 4);
      bCtx.fillStyle = '#242424';
      bCtx.fillRect(x, y + th - 3, tw, 3);
    }
  }

  return packPbr(cCol, cBump, {
    repeatX: 1.5,
    repeatY: 1.5,
    strength: 2.8,
    minRough: 0.64,
    maxRough: 0.94,
  });
}

// 9. 红白条纹灯塔筒身贴图（精确 5 条纹 + 漆面细节）
function buildLighthouseStripesTextures() {
  const w = 512;
  const h = 512;
  const { canvas: cCol, ctx } = makeCanvas(w, h);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(w, h);
  const rand = mulberry32(606);

  // 从上到下：白、红、白、红、白（共 5 段，底部接石砌基座，完美对照视频灯塔）
  const bands = ['#ebe6dc', '#b8352a', '#ece7dd', '#b63328', '#ebe6dc'];
  const bh = h / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bh, w, bh + 1);
  });

  // 水平砖砌暗缝与海风旧化颗粒
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    ctx.fillStyle = 'rgba(30, 22, 18, 0.08)';
    ctx.fillRect(0, y, w, 1.5);
    bCtx.fillStyle = '#626262';
    bCtx.fillRect(0, y, w, 2);
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(25,20,18,0.06)';
    ctx.fillRect(rand() * w, rand() * h, 3, 2);
  }

  return packPbr(cCol, cBump, {
    clamp: true,
    strength: 1.9,
    minRough: 0.44,
    maxRough: 0.82,
  });
}

// 10. 复古海图、墨水瓶标签、精装古书封面
function buildPropTextures() {
  // 复古羊皮海图
  const { canvas: cMap, ctx: mCtx } = makeCanvas(512, 384);
  mCtx.fillStyle = '#c8b08a';
  mCtx.fillRect(0, 0, 512, 384);
  const mGrad = mCtx.createRadialGradient(256, 192, 30, 256, 192, 300);
  mGrad.addColorStop(0, 'rgba(240,224,190,0.35)');
  mGrad.addColorStop(1, 'rgba(92,66,42,0.52)');
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, 512, 384);

  mCtx.strokeStyle = 'rgba(72, 50, 32, 0.45)';
  mCtx.lineWidth = 2;
  mCtx.strokeRect(18, 18, 476, 348);
  mCtx.lineWidth = 1;
  mCtx.strokeRect(24, 24, 464, 336);
  // 航线网格与岛屿轮廓
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    mCtx.beginPath();
    mCtx.moveTo(150, 210);
    mCtx.lineTo(150 + Math.cos(ang) * 320, 210 + Math.sin(ang) * 320);
    mCtx.stroke();
  }
  mCtx.fillStyle = 'rgba(130, 102, 68, 0.35)';
  mCtx.beginPath();
  mCtx.ellipse(340, 150, 75, 42, 0.3, 0, Math.PI * 2);
  mCtx.fill();
  mCtx.stroke();

  // 墨水瓶标签
  const { canvas: cInk, ctx: iCtx } = makeCanvas(256, 160);
  iCtx.fillStyle = '#dfd2b5';
  iCtx.fillRect(0, 0, 256, 160);
  iCtx.strokeStyle = '#6c5a3c';
  iCtx.lineWidth = 5;
  iCtx.strokeRect(10, 10, 236, 140);
  iCtx.lineWidth = 1.5;
  iCtx.strokeRect(18, 18, 220, 124);
  iCtx.fillStyle = '#2d241b';
  iCtx.font = 'bold 34px "Microsoft YaHei", serif';
  iCtx.textAlign = 'center';
  iCtx.fillText('北海制墨', 128, 86);
  iCtx.font = '14px Georgia, serif';
  iCtx.fillStyle = '#5a4934';
  iCtx.fillText('NORDIC HARBOR INK', 128, 120);

  // 古书封面
  const { canvas: cBook, ctx: bkCtx } = makeCanvas(512, 512);
  bkCtx.fillStyle = '#4e2720';
  bkCtx.fillRect(0, 0, 512, 512);
  bkCtx.strokeStyle = 'rgba(218, 182, 114, 0.65)';
  bkCtx.lineWidth = 4;
  bkCtx.strokeRect(28, 28, 456, 456);
  bkCtx.lineWidth = 2;
  bkCtx.strokeRect(42, 42, 428, 428);
  // 烫金八芒星
  bkCtx.save();
  bkCtx.translate(256, 256);
  bkCtx.strokeStyle = 'rgba(232, 198, 126, 0.78)';
  bkCtx.beginPath();
  bkCtx.arc(0, 0, 110, 0, Math.PI * 2);
  bkCtx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    bkCtx.beginPath();
    bkCtx.moveTo(0, 0);
    bkCtx.lineTo(Math.cos(a) * (i % 2 === 0 ? 110 : 72), Math.sin(a) * (i % 2 === 0 ? 110 : 72));
    bkCtx.stroke();
  }
  bkCtx.restore();

  return {
    nauticalMap: toTexture(cMap, { isColor: true, clamp: true }),
    inkLabel: toTexture(cInk, { isColor: true, clamp: true }),
    bookCover: toTexture(cBook, { isColor: true, clamp: true }),
  };
}

// 11. 水面波纹凹凸贴图 + 柔和粒子贴图
function buildWaterAndParticles() {
  // 周期水波贴图
  const wSize = 256;
  const { canvas: cWater, ctx: wCtx } = makeCanvas(wSize, wSize);
  const img = wCtx.createImageData(wSize, wSize);
  for (let y = 0; y < wSize; y++) {
    for (let x = 0; x < wSize; x++) {
      const u = (x / wSize) * Math.PI * 2;
      const v = (y / wSize) * Math.PI * 2;
      const wave =
        Math.sin(u * 3 + v * 2) * 0.35 +
        Math.cos(u * 5 - v * 4) * 0.28 +
        Math.sin(u * 8 + v * 7) * 0.18 +
        Math.cos(v * 6) * 0.19;
      const val = Math.floor((wave * 0.5 + 0.5) * 255);
      const idx = (y * wSize + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  wCtx.putImageData(img, 0, 0);

  // 柔和发光/烟雾圆点粒子
  const pSize = 128;
  const { canvas: cSoft, ctx: sCtx } = makeCanvas(pSize, pSize);
  const g = sCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  sCtx.fillStyle = g;
  sCtx.fillRect(0, 0, pSize, pSize);

  return {
    waterBump: toTexture(cWater, { isColor: false, repeatX: 3, repeatY: 3 }),
    softParticle: toTexture(cSoft, { isColor: true, clamp: true }),
  };
}

// 12. 条纹遮阳棚纹理（红白北欧咖啡馆经典元素）
function buildAwningTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#be3b2e' : '#f3ece0';
    ctx.fillRect(i * sw, 0, sw + 1, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(0, 110, 256, 18);
  return toTexture(canvas, { isColor: true, clamp: true });
}

// 13. 冷杉松树树皮 PBR 贴图（竖向粗粝树皮纹 + 法线）
function buildTreeBarkTextures() {
  const size = 512;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = mulberry32(911);

  ctx.fillStyle = '#473022';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const w = 3 + rand() * 9;
    const dark = rand() > 0.42;
    ctx.fillStyle = dark
      ? `rgba(26, 17, 12, ${0.35 + rand() * 0.4})`
      : `rgba(98, 70, 48, ${0.25 + rand() * 0.3})`;
    ctx.fillRect(x, 0, w, size);
    bCtx.fillStyle = dark ? '#303030' : '#c8c8c8';
    bCtx.fillRect(x, 0, w, size);
  }
  for (let i = 0; i < 400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(20,12,8,0.28)' : 'rgba(118,86,60,0.18)';
    ctx.fillRect(x, y, 2, 12 + rand() * 24);
  }

  return packPbr(cCol, cBump, {
    repeatX: 1,
    repeatY: 2,
    strength: 3.0,
    minRough: 0.78,
    maxRough: 0.98,
  });
}

export function createProceduralTextures() {
  const woodDesk = buildWoodDeskTextures();
  const astrolabeOverlay = buildAstrolabeOverlayTexture();
  const soilStrata = buildSoilStrataTextures();
  const stoneMasonry = buildStoneMasonryTextures();
  const cliffRock = buildCliffRockTextures();
  const cobblestone = buildCobblestoneTextures();
  const lighthouseStripes = buildLighthouseStripesTextures();
  const treeBark = buildTreeBarkTextures();
  const props = buildPropTextures();
  const waterAndParticles = buildWaterAndParticles();
  const awning = buildAwningTexture();

  const clapboard = {
    red: buildClapboardTextures('#9f3a2e', 701),
    blue: buildClapboardTextures('#2f4f73', 702),
    yellow: buildClapboardTextures('#d5a548', 703),
    cream: buildClapboardTextures('#d8ccb8', 704),
    slate: buildClapboardTextures('#4b667c', 705),
    ochre: buildClapboardTextures('#b77643', 706),
  };

  const roof = {
    rust: buildRoofTileTextures('#6e3326', 801),
    navy: buildRoofTileTextures('#283a54', 802),
    slate: buildRoofTileTextures('#3c4654', 803),
    brown: buildRoofTileTextures('#593b2a', 804),
  };

  return {
    woodDesk,
    astrolabeOverlay,
    soilStrata,
    stoneMasonry,
    cliffRock,
    cobblestone,
    lighthouseStripes,
    treeBark,
    awning,
    clapboard,
    roof,
    ...props,
    ...waterAndParticles,
  };
}
