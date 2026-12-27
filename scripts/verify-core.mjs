// 核心纯逻辑自检脚本（验证昼夜光影曲线、四季/天气参数、居民24小时作息状态机无异常）
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SEASONS,
  WEATHERS,
  FESTIVALS,
  CAMERA_PRESETS,
  CLOSEUP_PRESETS,
  RESIDENTS_CONFIG,
  STROLL_GRAPH,
  pickNextStrollNode,
  LAYER_GROUPS,
  WORKBENCH_CATALOG,
  BOX_SIZE,
  sampleDaylightCurve,
  formatHour,
  normalizeHour,
  getResidentScheduleAt,
} from '../src/systems/stateConfig.js';
import { UNDERGROUND_CHAMBERS } from '../src/assets/underground.js';
import { PBR_MANIFEST } from '../src/textures/realPbrLoader.js';

// 1. 验证 24 小时昼夜光影曲线平滑且无 NaN
for (let h = -2; h <= 26; h += 0.5) {
  const sample = sampleDaylightCurve(h);
  assert.ok(sample.hour >= 0 && sample.hour < 24, `hour out of range: ${sample.hour}`);
  assert.ok(Number.isFinite(sample.keyIntensity), 'keyIntensity must be finite');
  assert.ok(sample.nightFactor >= 0 && sample.nightFactor <= 1, 'nightFactor out of [0,1]');
  for (const ch of [...sample.skyTop, ...sample.skyBottom, ...sample.keyColor]) {
    assert.ok(ch >= 0 && ch <= 255, `RGB channel out of bounds: ${ch}`);
  }
}

assert.equal(formatHour(17.984), '17:59');
assert.equal(formatHour(normalizeHour(-1)), '23:00');

// 2. 验证四季与 7 种天气完整定义
assert.equal(Object.keys(SEASONS).length, 4);
assert.equal(Object.keys(WEATHERS).length, 7);
assert.equal(Object.keys(FESTIVALS).length, 3);
assert.equal(Object.keys(CAMERA_PRESETS).length, 6);
assert.ok(Object.keys(CLOSEUP_PRESETS).length >= 7);
assert.ok(CLOSEUP_PRESETS.underground && CLOSEUP_PRESETS.skyCastle, 'missing phase-2 closeups');
assert.equal(LAYER_GROUPS.length, 5);
assert.equal(WORKBENCH_CATALOG.length, 9);

// 4. 验证地下洞穴剖面洞口边界不越界且无负数高度
assert.equal(UNDERGROUND_CHAMBERS.length, 6);
for (const c of UNDERGROUND_CHAMBERS) {
  assert.ok(c.x0 > -BOX_SIZE.halfW && c.x1 < BOX_SIZE.halfW, `${c.id} X out of bounds`);
  assert.ok(c.x0 < c.x1 && c.y0 < c.y1, `${c.id} invalid rect`);
  assert.ok(c.y0 > 0.3 && c.y1 < 2.25, `${c.id} Y out of safe strata band`);
}

// 3. 验证 9 位居民全天 24 小时行程状态机 & 连续逛街路网
assert.equal(RESIDENTS_CONFIG.length, 9);
for (const resident of RESIDENTS_CONFIG) {
  assert.ok(STROLL_GRAPH[resident.startNode], `${resident.name} invalid startNode`);
  for (const fn of resident.favNodes || []) {
    assert.ok(STROLL_GRAPH[fn], `${resident.name} invalid favNode ${fn}`);
  }
  for (let h = 0; h < 24; h++) {
    const sched = getResidentScheduleAt(resident, h);
    assert.ok(sched.targetPos && Number.isFinite(sched.targetPos.x), `${resident.name} missing targetPos`);
    assert.ok(sched.action.length > 0, `${resident.name} empty action at ${h}`);
    assert.ok(sched.homeBadge.includes(resident.homeName), `${resident.name} homeBadge mismatch`);
  }
}

// 5. 验证 STROLL_GRAPH 双向可达性与连续逛街抽样 50 步
for (const [id, node] of Object.entries(STROLL_GRAPH)) {
  assert.ok(node.neighbors.length > 0, `${id} has no neighbors`);
  for (const nb of node.neighbors) {
    assert.ok(STROLL_GRAPH[nb], `${id} references missing neighbor ${nb}`);
    assert.ok(STROLL_GRAPH[nb].neighbors.includes(id), `edge ${id} -> ${nb} is not bidirectional`);
  }
}
let cur = 'plazaCenter';
let prev = null;
for (let step = 0; step < 50; step++) {
  const next = pickNextStrollNode(cur, prev, ['plazaBakery', 'dockEast']);
  assert.ok(STROLL_GRAPH[next], `pickNextStrollNode returned invalid node: ${next}`);
  assert.ok(STROLL_GRAPH[cur].neighbors.includes(next), `invalid jump ${cur} -> ${next}`);
  prev = cur;
  cur = next;
}

// 6. 验证档位 2 实拍扫描 PBR 材质与双真实 HDRI 文件完整性
const pbrRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/pbr');
for (const folder of PBR_MANIFEST.textures) {
  for (const mapName of ['diff.jpg', 'nor_gl.jpg', 'rough.jpg']) {
    const filePath = path.join(pbrRoot, folder, mapName);
    assert.ok(fs.existsSync(filePath), `missing PBR file: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 10240, `PBR file too small: ${filePath}`);
  }
}
for (const hdriName of PBR_MANIFEST.hdris) {
  const filePath = path.join(pbrRoot, 'hdri', hdriName);
  assert.ok(fs.existsSync(filePath), `missing HDRI file: ${filePath}`);
  assert.ok(fs.statSync(filePath).size > 10240, `HDRI file too small: ${filePath}`);
}

console.log('✅ 核心状态、逛街路网、二期配置与实拍 PBR/HDRI 完整性自检全部通过');
