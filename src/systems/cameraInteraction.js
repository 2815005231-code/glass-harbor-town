// 相机 OrbitControls、视角平滑飞行、慢速环绕、射线点击交互（门开关/屋顶聚焦/居民追踪）与 F 键 WASD 漫游
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA_PRESETS, CLOSEUP_PRESETS } from './stateConfig.js';

export function createCameraInteraction({
  camera,
  domElement,
  interactables,
  onDoorToggle,
  onFocusHint,
  onResidentSelect,
  onKeyboardToggle,
}) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.9;
  controls.panSpeed = 0.75;
  controls.minDistance = 2.1;
  controls.maxDistance = 30.0;
  controls.maxPolarAngle = Math.PI * 0.495; // 禁止穿到书桌底面下方
  controls.minPolarAngle = 0.12;

  // 初始落位：经典全景月夜视角
  const initPreset = CAMERA_PRESETS.overview;
  camera.position.set(...initPreset.pos);
  controls.target.set(...initPreset.target);
  controls.update();

  // 平滑飞行过渡状态
  let flyAnim = null;
  let autoOrbit = false;
  let keyboardRoam = false;
  let followedResident = null;

  const activeDoors = new Set(); // 正在平滑开关旋转中的木门集合

  // 键盘按键状态
  const keys = new Set();

  function flyTo(posArr, targetArr, duration = 0.95) {
    followedResident = null;
    if (onResidentSelect) onResidentSelect(null);
    flyAnim = {
      startPos: camera.position.clone(),
      startTarget: controls.target.clone(),
      endPos: new THREE.Vector3(...posArr),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration,
    };
  }

  function applyPreset(presetId) {
    const p = CAMERA_PRESETS[presetId] || CLOSEUP_PRESETS[presetId];
    if (!p || !p.pos) return;
    flyTo(p.pos, p.target);
  }

  function setAutoOrbit(enabled) {
    autoOrbit = Boolean(enabled);
    controls.autoRotate = autoOrbit;
    controls.autoRotateSpeed = 0.65;
  }

  function setKeyboardRoam(enabled) {
    keyboardRoam = Boolean(enabled);
    if (keyboardRoam) {
      flyAnim = null;
      setAutoOrbit(false);
    }
    if (onKeyboardToggle) onKeyboardToggle(keyboardRoam);
  }

  function clearFollow() {
    if (followedResident) {
      followedResident = null;
      if (onResidentSelect) onResidentSelect(null);
    }
  }

  // 用户手动拖拽轨道时中止飞行动画与跟随
  controls.addEventListener('start', () => {
    flyAnim = null;
  });

  // ========== 射线点击检测（区分拖拽与精准点击） ==========
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  domElement.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (!hits.length) return;

    const hit = hits[0].object;
    const data = hit.userData;
    if (!data || !data.interactType) return;

    if (data.interactType === 'door') {
      data.isOpen = !data.isOpen;
      activeDoors.add(data);
      if (onDoorToggle) onDoorToggle(data.label, data.isOpen);
    } else if (data.interactType === 'roof') {
      flyTo(data.focusPos, data.focusTarget, 0.85);
      if (onFocusHint) onFocusHint(`已聚焦 · ${data.label}`);
    } else if (data.interactType === 'resident') {
      flyAnim = null;
      followedResident = data.resident;
      if (onResidentSelect) onResidentSelect(data.resident);
      if (onFocusHint) onFocusHint(`正在跟随 · ${data.resident.config.name}`);
    }
  });

  // 鼠标悬停手型指针提示
  domElement.addEventListener('pointermove', (e) => {
    if (e.buttons !== 0) return;
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  });

  // ========== 键盘快捷键（F 切换漫游、WASD/QE 移动、Esc 取消追踪） ==========
  window.addEventListener('keydown', (e) => {
    if (
      e.target &&
      (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')
    ) {
      return;
    }
    const code = e.code;
    if (code === 'KeyF') {
      e.preventDefault();
      setKeyboardRoam(!keyboardRoam);
      return;
    }
    if (code === 'Escape') {
      if (keyboardRoam) setKeyboardRoam(false);
      clearFollow();
      return;
    }
    keys.add(code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  const tmpForward = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpMove = new THREE.Vector3();
  const followOffset = new THREE.Vector3(-1.35, 1.35, 1.85);
  const tmpDesiredTarget = new THREE.Vector3();
  const tmpDesiredPos = new THREE.Vector3();

  return {
    controls,
    applyPreset,
    setAutoOrbit,
    isAutoOrbit: () => autoOrbit,
    setKeyboardRoam,
    isKeyboardRoam: () => keyboardRoam,
    getFollowedResident: () => followedResident,
    clearFollow,
    followResident(resident) {
      flyAnim = null;
      followedResident = resident;
      if (onResidentSelect) onResidentSelect(resident);
    },
    update(dt) {
      // 1. 平滑开关木门动画
      activeDoors.forEach((d) => {
        const targetRot = d.baseRotY + (d.isOpen ? d.openAngle : 0);
        const cur = d.doorPivot.rotation.y;
        const next = cur + (targetRot - cur) * Math.min(1, dt * 8.5);
        d.doorPivot.rotation.y = next;
        if (Math.abs(targetRot - next) < 0.004) {
          d.doorPivot.rotation.y = targetRot;
          activeDoors.delete(d);
        }
      });

      // 2. 相机预设平滑飞行
      if (flyAnim) {
        flyAnim.elapsed += dt;
        const raw = Math.min(1, flyAnim.elapsed / flyAnim.duration);
        const ease = 1 - Math.pow(1 - raw, 3);
        camera.position.lerpVectors(flyAnim.startPos, flyAnim.endPos, ease);
        controls.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, ease);
        if (raw >= 1) flyAnim = null;
      }

      // 3. 跟随居民第一视角追踪
      if (followedResident && !keyboardRoam) {
        const p = followedResident.mesh.position;
        tmpDesiredTarget.set(p.x, p.y + 0.25, p.z);
        tmpDesiredPos.copy(tmpDesiredTarget).add(followOffset);
        controls.target.lerp(tmpDesiredTarget, Math.min(1, dt * 4.5));
        camera.position.lerp(tmpDesiredPos, Math.min(1, dt * 2.8));
      }

      // 4. 键盘 WASD/QE 自由飞行漫游
      if (keyboardRoam) {
        const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6.5 : 3.2) * dt;
        camera.getWorldDirection(tmpForward);
        tmpForward.y = 0;
        if (tmpForward.lengthSq() > 0.0001) tmpForward.normalize();
        tmpRight.crossVectors(tmpForward, camera.up).normalize();

        tmpMove.set(0, 0, 0);
        if (keys.has('KeyW') || keys.has('ArrowUp')) tmpMove.add(tmpForward);
        if (keys.has('KeyS') || keys.has('ArrowDown')) tmpMove.sub(tmpForward);
        if (keys.has('KeyD') || keys.has('ArrowRight')) tmpMove.add(tmpRight);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) tmpMove.sub(tmpRight);
        if (keys.has('KeyE') || keys.has('Space')) tmpMove.y += 1;
        if (keys.has('KeyQ') || keys.has('ControlLeft')) tmpMove.y -= 1;

        if (tmpMove.lengthSq() > 0.0001) {
          tmpMove.normalize().multiplyScalar(speed);
          camera.position.add(tmpMove);
          controls.target.add(tmpMove);
          camera.position.y = Math.max(0.25, camera.position.y);
        }
      }

      controls.update();
    },
  };
}
