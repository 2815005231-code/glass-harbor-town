// 全套磨砂玻璃 HUD 控制栏绑定、滑杆进度同步、居民追踪浮层与原生海港日志弹窗
import { formatHour, SEASONS, WEATHERS, LAYER_GROUPS } from '../systems/stateConfig.js';

function syncRangeCss(input) {
  input.style.setProperty('--attr-min', input.min || '0');
  input.style.setProperty('--attr-max', input.max || '100');
  input.style.setProperty('--control-value', input.value);
}

export function createHud({ state, actions, residents }) {
  const hudRoot = document.getElementById('hud-root');
  const btnShowUi = document.getElementById('btn-show-ui');
  const btnHideUi = document.getElementById('btn-hide-ui');
  const clockText = document.getElementById('clock-text');
  const btnHarborLog = document.getElementById('btn-harbor-log');
  const logDialog = document.getElementById('log-dialog');
  const logList = document.getElementById('harbor-log-list');
  const residentQuickList = document.getElementById('resident-quick-list');

  const trackerEl = document.getElementById('resident-tracker');
  const trackerNameTime = document.getElementById('tracker-name-time');
  const trackerAction = document.getElementById('tracker-action');
  const btnStopFollow = document.getElementById('btn-stop-follow');
  const homeBadgeEl = document.getElementById('resident-home-badge');
  const toastEl = document.getElementById('hud-toast');

  // 顶栏控件
  const btnMusic = document.getElementById('btn-music');
  const selectTrack = document.getElementById('select-track');
  const btnNextTrack = document.getElementById('btn-next-track');
  const sliderVolume = document.getElementById('slider-volume');
  const selectFestival = document.getElementById('select-festival');
  const seasonBtns = Array.from(document.querySelectorAll('.season-btn'));
  const weatherBtns = Array.from(document.querySelectorAll('.weather-btn'));
  const btnSfx = document.getElementById('btn-sfx');
  const btnKeyboard = document.getElementById('btn-keyboard');

  // 底栏控件
  const btnSeaFog = document.getElementById('btn-sea-fog');
  const btnAutoTime = document.getElementById('btn-auto-time');
  const btnDay = document.getElementById('btn-day');
  const btnNight = document.getElementById('btn-night');
  const sliderTime = document.getElementById('slider-time');
  const btnWindowBeams = document.getElementById('btn-window-beams');
  const camBtns = Array.from(document.querySelectorAll('.cam-btn'));
  const selectCloseup = document.getElementById('select-closeup');
  const btnOrbit = document.getElementById('btn-orbit');
  const btnDof = document.getElementById('btn-dof');
  const btnGlass = document.getElementById('btn-glass');
  const btnUnderground = document.getElementById('btn-underground');
  const btnLayers = document.getElementById('btn-layers');
  const layersPopover = document.getElementById('layers-popover');
  const layersList = document.getElementById('layers-list');
  const btnLayersReset = document.getElementById('btn-layers-reset');

  let toastTimer = null;
  let isDraggingTime = false;
  const logs = [];

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function pushLog(entry) {
    logs.unshift(entry);
    if (logs.length > 40) logs.pop();
    renderLogList();
  }

  function renderLogList() {
    logList.innerHTML = '';
    logs.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      logList.appendChild(li);
    });
  }

  // 构建弹窗内的居民一键跟随按钮
  residents.forEach((r) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hud-chip';
    b.textContent = `跟随 ${r.config.name}`;
    b.addEventListener('click', () => {
      logDialog.close();
      actions.followResident(r);
    });
    residentQuickList.appendChild(b);
  });

  // 原生 dialog closedby="any" 兼容降级（Modern Web Guidance 要求）
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    logDialog.addEventListener('click', (event) => {
      if (event.target !== logDialog) return;
      const rect = logDialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) logDialog.close();
    });
  }

  // 初始化滑杆样式进度
  syncRangeCss(sliderVolume);
  syncRangeCss(sliderTime);

  // ========== 界面隐藏 / 恢复 ==========
  btnHideUi.addEventListener('click', () => {
    hudRoot.hidden = true;
    btnShowUi.hidden = false;
  });
  btnShowUi.addEventListener('click', () => {
    hudRoot.hidden = false;
    btnShowUi.hidden = true;
  });

  // ========== 海港日志弹窗 ==========
  btnHarborLog.addEventListener('click', () => {
    renderLogList();
    logDialog.showModal();
  });

  btnStopFollow.addEventListener('click', () => {
    actions.clearFollow();
  });

  // ========== 音乐与声效 ==========
  btnMusic.addEventListener('click', () => {
    const on = actions.toggleMusic();
    btnMusic.textContent = on ? '♪ 音乐开' : '♪ 音乐关';
    btnMusic.setAttribute('aria-pressed', String(on));
    btnMusic.classList.toggle('is-active-gold', on);
    showToast(on ? '已开启北欧氛围音乐' : '已关闭背景音乐');
  });

  selectTrack.addEventListener('change', () => {
    actions.setTrackMode(selectTrack.value);
    showToast(`曲目模式：${selectTrack.options[selectTrack.selectedIndex].text}`);
  });

  btnNextTrack.addEventListener('click', () => {
    const track = actions.nextTrack();
    selectTrack.value = track.id;
    showToast(`切换曲目：${track.label}`);
  });

  sliderVolume.addEventListener('input', () => {
    syncRangeCss(sliderVolume);
    actions.setVolume(Number(sliderVolume.value) / 100);
  });

  btnSfx.addEventListener('click', () => {
    const on = actions.toggleSfx();
    btnSfx.textContent = on ? '声效开' : '声效关';
    btnSfx.setAttribute('aria-pressed', String(on));
    btnSfx.classList.toggle('is-active-gold', on);
    showToast(on ? '已开启海浪与风雨环境声' : '已关闭环境声效');
  });

  // ========== 节日装扮 / 四季 / 天气 ==========
  selectFestival.addEventListener('change', () => {
    actions.setFestival(selectFestival.value);
    const label = selectFestival.options[selectFestival.selectedIndex].text;
    showToast(label);
    pushLog(`${formatHour(state.hour)} · 切换装扮：${label}`);
  });

  seasonBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = btn.dataset.season;
      actions.setSeason(s);
      seasonBtns.forEach((b) => {
        b.classList.remove('is-active-ice', 'is-active-gold');
        if (b.dataset.season === s) {
          b.classList.add(s === 'winter' ? 'is-active-ice' : 'is-active-gold');
        }
      });
      pushLog(`${formatHour(state.hour)} · 季节切换为「${SEASONS[s].label}季」`);
    });
  });

  weatherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = btn.dataset.weather;
      actions.setWeather(w);
      weatherBtns.forEach((b) => {
        b.classList.toggle('is-active-ice', b.dataset.weather === w);
      });
      pushLog(`${formatHour(state.hour)} · 天气变化为「${WEATHERS[w].label}」`);
    });
  });

  // ========== 键盘漫游 ==========
  btnKeyboard.addEventListener('click', () => {
    actions.toggleKeyboardRoam();
  });

  // ========== 时间控制、窗外光束、海雾 ==========
  btnDay.addEventListener('click', () => {
    actions.setHour(11.0, false);
    showToast('已切换至明媚白天 (11:00)');
  });
  btnNight.addEventListener('click', () => {
    actions.setHour(17.98, false);
    showToast('已切换至暮蓝月夜 (17:59)');
  });

  sliderTime.addEventListener('pointerdown', () => {
    isDraggingTime = true;
  });
  window.addEventListener('pointerup', () => {
    isDraggingTime = false;
  });
  sliderTime.addEventListener('input', () => {
    syncRangeCss(sliderTime);
    actions.setHour(Number(sliderTime.value) / 60, false);
  });

  btnAutoTime.addEventListener('click', () => {
    const on = actions.toggleAutoTime();
    btnAutoTime.textContent = on ? '⏱ 时间流动: 开' : '⏱ 时间流动: 关';
    btnAutoTime.setAttribute('aria-pressed', String(on));
    btnAutoTime.classList.toggle('is-active-gold', on);
  });

  btnWindowBeams.addEventListener('click', () => {
    const on = actions.toggleWindowBeams();
    btnWindowBeams.setAttribute('aria-pressed', String(on));
    btnWindowBeams.classList.toggle('is-active-gold', on);
  });

  btnSeaFog.addEventListener('click', () => {
    const on = actions.toggleSeaFog();
    btnSeaFog.textContent = on ? '≋ 海雾: 开' : '≋ 海雾: 关';
    btnSeaFog.setAttribute('aria-pressed', String(on));
    btnSeaFog.classList.toggle('is-active-gold', on);
  });

  // ========== 相机预设、近景漫游、慢速环绕、景深、玻璃罩 ==========
  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cam;
      selectCloseup.value = 'none';
      actions.applyCameraPreset(id);
      camBtns.forEach((b) => b.classList.toggle('is-active-gold', b.dataset.cam === id));
    });
  });

  selectCloseup.addEventListener('change', () => {
    const val = selectCloseup.value;
    if (val !== 'none') {
      camBtns.forEach((b) => b.classList.remove('is-active-gold'));
      if (val === 'underground') {
        setUndergroundUi(true);
        actions.setUnderground(true, false);
      }
      actions.applyCameraPreset(val);
    }
  });

  btnOrbit.addEventListener('click', () => {
    const on = actions.toggleAutoOrbit();
    btnOrbit.setAttribute('aria-pressed', String(on));
    btnOrbit.classList.toggle('is-active-gold', on);
  });

  btnDof.addEventListener('click', () => {
    const on = actions.toggleDof();
    btnDof.textContent = on ? '◎ 微距景深: 开' : '◎ 微距景深: 关';
    btnDof.setAttribute('aria-pressed', String(on));
    btnDof.classList.toggle('is-active-gold', on);
  });

  btnGlass.addEventListener('click', () => {
    const on = actions.toggleGlassCover();
    btnGlass.textContent = on ? '□ 玻璃罩: 开' : '□ 玻璃罩: 关';
    btnGlass.setAttribute('aria-pressed', String(on));
    btnGlass.classList.toggle('is-active-gold', on);
  });

  // ========== 地下洞穴世界开关 & 分层浮层面板 ==========
  const layerCheckboxes = new Map();

  function setUndergroundUi(on) {
    btnUnderground.setAttribute('aria-pressed', String(on));
    btnUnderground.classList.toggle('is-active-gold', on);
    btnUnderground.textContent = on ? '● 地下已开' : '◐ 显示地下';
    const cb = layerCheckboxes.get('underground');
    if (cb) cb.checked = on;
  }

  btnUnderground.addEventListener('click', () => {
    const next = !state.undergroundVisible;
    setUndergroundUi(next);
    actions.setUnderground(next, true);
    showToast(next ? '已开启地下洞穴世界（已切换背面剖面视角）' : '已合上背面地质岩壁');
    pushLog(`${formatHour(state.hour)} · ${next ? '开启' : '关闭'}地下洞穴剖面世界`);
  });

  LAYER_GROUPS.forEach((lg) => {
    const label = document.createElement('label');
    label.className = 'layer-item';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.layers[lg.id]);
    cb.addEventListener('change', () => {
      actions.setLayer(lg.id, cb.checked);
      if (lg.id === 'underground') setUndergroundUi(cb.checked);
    });
    const text = document.createElement('span');
    text.textContent = lg.label;
    label.append(cb, text);
    layersList.appendChild(label);
    layerCheckboxes.set(lg.id, cb);
  });

  function toggleLayersPopover(open) {
    layersPopover.hidden = !open;
    btnLayers.setAttribute('aria-expanded', String(open));
    btnLayers.classList.toggle('is-active-gold', open);
  }

  btnLayers.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLayersPopover(layersPopover.hidden);
  });

  btnLayersReset.addEventListener('click', () => {
    LAYER_GROUPS.forEach((lg) => {
      const val = lg.id === 'underground' ? false : true;
      const cb = layerCheckboxes.get(lg.id);
      if (cb) cb.checked = val;
      actions.setLayer(lg.id, val);
    });
    setUndergroundUi(false);
    showToast('已重置默认图层显示');
  });

  document.addEventListener('click', (e) => {
    if (!layersPopover.hidden && !layersPopover.contains(e.target) && e.target !== btnLayers) {
      toggleLayersPopover(false);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !layersPopover.hidden) {
      toggleLayersPopover(false);
    }
  });

  return {
    showToast,
    pushLog,
    setUndergroundUi,
    setLayerUi(layerId, visible) {
      const cb = layerCheckboxes.get(layerId);
      if (cb) cb.checked = Boolean(visible);
      if (layerId === 'underground') setUndergroundUi(Boolean(visible));
    },
    setKeyboardBadge(active) {
      btnKeyboard.textContent = active ? '键盘开 · WASD' : '键盘关 · F';
      btnKeyboard.setAttribute('aria-pressed', String(active));
      btnKeyboard.classList.toggle('is-active-gold', active);
      showToast(active ? '键盘漫游已开启：WASD 移动，Q/E 升降，Esc 退出' : '已退出键盘漫游');
    },
    setTrackedResident(resident) {
      if (!resident) {
        trackerEl.hidden = true;
        homeBadgeEl.hidden = true;
        return;
      }
      trackerEl.hidden = false;
      homeBadgeEl.hidden = false;
      trackerNameTime.textContent = `${resident.config.name} · ${formatHour(state.hour)}`;
      trackerAction.textContent = resident.currentAction;
      homeBadgeEl.textContent = resident.homeBadge;
    },
    update(currentState, followedResident) {
      const formatted = formatHour(currentState.hour);
      clockText.textContent = formatted;

      // 同步白天/夜晚高亮
      const isNight = currentState.daylight.nightFactor > 0.5;
      btnNight.classList.toggle('is-active-gold', isNight);
      btnDay.classList.toggle('is-active-gold', !isNight);

      if (!isDraggingTime) {
        sliderTime.value = String(Math.floor(currentState.hour * 60));
        syncRangeCss(sliderTime);
      }

      if (followedResident) {
        trackerNameTime.textContent = `${followedResident.config.name} · ${formatted}`;
        trackerAction.textContent = followedResident.currentAction;
        homeBadgeEl.textContent = followedResident.homeBadge;
      }
    },
  };
}
