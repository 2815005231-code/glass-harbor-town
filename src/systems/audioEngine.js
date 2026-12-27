// 纯代码 Web Audio 北欧氛围音乐与环境声效合成器（零外部 MP3 依赖，离线秒开）

const TRACKS = [
  {
    id: 'musicbox',
    label: '月夜八音盒',
    tempoMs: 520,
    wave: 'sine',
    // C 小调五声/北欧梦幻旋律（Hz）
    notes: [523.25, 622.25, 783.99, 698.46, 587.33, 466.16, 523.25, 392.0, 466.16, 523.25, 622.25, 783.99, 932.33, 783.99, 622.25, 523.25],
    bass: [130.81, 130.81, 155.56, 155.56, 116.54, 116.54, 130.81, 98.0],
  },
  {
    id: 'fireplace',
    label: '海港炉火钢琴',
    tempoMs: 640,
    wave: 'triangle',
    notes: [440.0, 523.25, 659.25, 587.33, 493.88, 392.0, 440.0, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 440.0],
    bass: [110.0, 110.0, 130.81, 130.81, 98.0, 98.0, 110.0, 82.41],
  },
  {
    id: 'morning',
    label: '晨雾竖琴',
    tempoMs: 460,
    wave: 'sine',
    notes: [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88, 523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33],
    bass: [146.83, 146.83, 164.81, 164.81, 130.81, 130.81, 146.83, 110.0],
  },
];

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let seaFilter = null;
  let seaGainNode = null;
  let windFilter = null;
  let windGainNode = null;

  let musicOn = false;
  let sfxOn = false;
  let volume = 0.55;
  let mode = 'auto'; // 'auto' | trackId
  let currentTrackIdx = 0;
  let stepIndex = 0;
  let timerId = null;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = musicOn ? 0.42 : 0;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxOn ? 0.55 : 0;
    sfxGain.connect(masterGain);

    // 创建循环粉红噪声缓冲区用于海浪与风声
    const bufLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.018) * 1.4;
    }

    // 柔和海浪潮汐通道
    const seaSrc = ctx.createBufferSource();
    seaSrc.buffer = noiseBuf;
    seaSrc.loop = true;
    seaFilter = ctx.createBiquadFilter();
    seaFilter.type = 'lowpass';
    seaFilter.frequency.value = 320;
    seaGainNode = ctx.createGain();
    seaGainNode.gain.value = 0.25;
    seaSrc.connect(seaFilter).connect(seaGainNode).connect(sfxGain);
    seaSrc.start();

    // 风雨呼啸环境通道
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 620;
    windFilter.Q.value = 1.4;
    windGainNode = ctx.createGain();
    windGainNode.gain.value = 0.06;
    windSrc.connect(windFilter).connect(windGainNode).connect(sfxGain);
    windSrc.start();

    return ctx;
  }

  function playNote(freq, durationSec, wave, gainPeak) {
    if (!ctx || !musicOn) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(g).connect(musicGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  function startSequencer() {
    stopSequencer();
    const tick = () => {
      if (!musicOn || !ctx) return;
      const track = TRACKS[currentTrackIdx] || TRACKS[0];
      const note = track.notes[stepIndex % track.notes.length];
      playNote(note, 1.35, track.wave, 0.14);
      if (stepIndex % 2 === 0) {
        const bass = track.bass[Math.floor(stepIndex / 2) % track.bass.length];
        playNote(bass, 2.2, 'sine', 0.11);
      }
      stepIndex++;
      timerId = window.setTimeout(tick, track.tempoMs);
    };
    tick();
  }

  function stopSequencer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  return {
    tracks: TRACKS,
    setMusicEnabled(enabled) {
      musicOn = Boolean(enabled);
      if (musicOn) {
        ensureContext();
        if (musicGain && ctx) {
          musicGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.2);
        }
        startSequencer();
      } else {
        stopSequencer();
        if (musicGain && ctx) {
          musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
        }
      }
      return musicOn;
    },
    isMusicEnabled: () => musicOn,
    setSfxEnabled(enabled) {
      sfxOn = Boolean(enabled);
      if (sfxOn) {
        ensureContext();
        if (sfxGain && ctx) {
          sfxGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
        }
      } else if (sfxGain && ctx) {
        sfxGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      }
      return sfxOn;
    },
    isSfxEnabled: () => sfxOn,
    setVolume(v) {
      volume = Math.max(0, Math.min(1, Number(v)));
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.08);
      }
    },
    setTrackMode(nextMode) {
      mode = nextMode;
      if (nextMode !== 'auto') {
        const idx = TRACKS.findIndex((t) => t.id === nextMode);
        if (idx >= 0) currentTrackIdx = idx;
      }
      if (musicOn) startSequencer();
    },
    nextTrack() {
      currentTrackIdx = (currentTrackIdx + 1) % TRACKS.length;
      mode = TRACKS[currentTrackIdx].id;
      if (musicOn) startSequencer();
      return TRACKS[currentTrackIdx];
    },
    getCurrentTrack() {
      return TRACKS[currentTrackIdx];
    },
    playDoorClick(isOpen) {
      if (!sfxOn || !ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isOpen ? 240 : 195, now);
      osc.frequency.exponentialRampToValueAtTime(isOpen ? 310 : 145, now + 0.11);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g).connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.14);
    },
    update(state) {
      if (!ctx) return;
      // 自动选曲模式随昼夜优雅切换曲目
      if (mode === 'auto') {
        const desiredIdx = state.hour >= 6 && state.hour < 16 ? 2 : state.hour >= 16 && state.hour < 20 ? 1 : 0;
        if (desiredIdx !== currentTrackIdx) {
          currentTrackIdx = desiredIdx;
        }
      }
      if (sfxOn && seaGainNode && windGainNode) {
        const t = state.elapsed;
        // 潮汐呼吸律动
        const waveLfo = 0.2 + (Math.sin(t * 0.55) * 0.5 + 0.5) * 0.18;
        seaGainNode.gain.setTargetAtTime(waveLfo, ctx.currentTime, 0.2);

        const wIntensity = state.weather.windStrength * 0.12 + state.weather.rainIntensity * 0.25;
        windGainNode.gain.setTargetAtTime(Math.min(0.45, 0.03 + wIntensity), ctx.currentTime, 0.25);
        windFilter.frequency.setTargetAtTime(
          480 + state.weather.rainIntensity * 950 + state.weather.windStrength * 220,
          ctx.currentTime,
          0.25
        );
      }
    },
  };
}
