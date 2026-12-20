(() => {
  'use strict';
  const VOLUME_KEY = 'rtlc-sound-volume-v1';
  const LIMIT = 0.26;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context, master, hitBus, noise, track;
  let enabled = false, enabling = null;
  let volume = 30;
  try {
    const saved = localStorage.getItem(VOLUME_KEY);
    if (saved !== null && saved.trim() && Number.isFinite(Number(saved))) {
      volume = Math.min(100, Math.max(0, Number(saved)));
    }
  } catch {}

  function getContext() {
    if (context) return context;
    if (!Audio) return null;
    context = new Audio();
    master = context.createGain();
    master.gain.value = LIMIT * volume / 100;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -17;
    compressor.knee.value = 12;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.007;
    compressor.release.value = 0.19;
    master.connect(compressor).connect(context.destination);
    hitBus = context.createGain();
    hitBus.connect(master);

    const count = context.sampleRate * 4;
    noise = context.createBuffer(1, count, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return context;
  }

  function fade(node, value, duration) {
    const now = context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value, now, duration);
  }

  function event() {
    document.dispatchEvent(new CustomEvent('rtlc-sound', { detail: enabled }));
    return enabled;
  }

  function setVolume(percent) {
    if (percent === '' || percent === null || !Number.isFinite(Number(percent))) return;
    volume = Math.min(100, Math.max(0, Number(percent)));
    try {
      localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {}
    if (track) {
      track.volume = LIMIT * volume / 100;
      track.muted = volume === 0;
    }
    if (master) fade(master, LIMIT * volume / 100, 0.03);
  }

  function getTrack() {
    if (track) return track;
    track = new window.Audio('./assets/night-shift.mp3');
    track.preload = 'none';
    track.loop = true;
    track.volume = LIMIT * volume / 100;
    track.muted = volume === 0;
    track.addEventListener('error', () => {
      if (!enabled) return;
      enabled = false;
      hush();
      event();
    });
    return track;
  }

  function hush() {
    track?.pause();
    if (context?.state === 'running') context.suspend().catch(() => {});
  }

  function resumeFx() {
    try { getContext()?.resume().catch(() => {}); } catch {}
  }

  function toggle() {
    if (enabling) return enabling;
    if (enabled) {
      enabled = false;
      hush();
      return Promise.resolve(event());
    }
    try {
      const music = getTrack();
      // Start from the click itself, never from page load or a saved setting.
      const playback = music.play();
      resumeFx();
      enabling = Promise.resolve(playback).then(() => {
        enabled = true;
        if (document.hidden) hush();
        return event();
      }, () => {
        hush();
        return event();
      }).finally(() => { enabling = null; });
      return enabling;
    } catch {
      return Promise.resolve(event());
    }
  }

  function envelope(level, start, peak, duration, attack) {
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(peak, start + attack);
    level.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  }

  function tone(start, duration, pitch, endPitch, peak, kind = 'sine', attack = 0.016) {
    const oscillator = context.createOscillator();
    oscillator.type = kind;
    oscillator.frequency.setValueAtTime(pitch, start);
    oscillator.frequency.exponentialRampToValueAtTime(endPitch, start + duration);
    const level = context.createGain();
    envelope(level, start, peak, duration, attack);
    oscillator.connect(level).connect(hitBus);
    oscillator.onended = () => { oscillator.disconnect(); level.disconnect(); };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  }

  function rustle(start, duration, firstHz, lastHz, peak, attack, filterType = 'bandpass') {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = filterType === 'bandpass' ? 0.85 : 0.5;
    filter.frequency.setValueAtTime(firstHz, start);
    filter.frequency.exponentialRampToValueAtTime(lastHz, start + duration);
    const level = context.createGain();
    envelope(level, start, peak, duration, attack);
    source.connect(filter).connect(level).connect(hitBus);
    source.onended = () => { source.disconnect(); filter.disconnect(); level.disconnect(); };
    source.start(start, Math.random() * 3);
    source.stop(start + duration + 0.015);
  }

  function meow(start) {
    const voice = context.createOscillator();
    voice.type = 'triangle';
    const pitch = voice.frequency;
    pitch.setValueAtTime(485, start);
    pitch.exponentialRampToValueAtTime(735, start + 0.085);
    pitch.exponentialRampToValueAtTime(426, start + 0.21);
    pitch.exponentialRampToValueAtTime(288, start + 0.32);
    const formant = context.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = 1.1;
    formant.frequency.setValueAtTime(1050, start);
    formant.frequency.exponentialRampToValueAtTime(535, start + 0.32);
    const level = context.createGain();
    envelope(level, start, 0.24, 0.35, 0.045);
    voice.connect(formant).connect(level).connect(hitBus);
    voice.onended = () => { voice.disconnect(); formant.disconnect(); level.disconnect(); };
    voice.start(start);
    voice.stop(start + 0.37);
  }

  const recent = new Map();
  function fx(kind) {
    if (!enabled || !context || context.state !== 'running' || document.hidden || !volume) return;
    const start = context.currentTime + 0.005;
    const cooldown = kind === 'win' || kind === 'meow' ? 0.4 : 0.055;
    if (start - (recent.get(kind) ?? -Infinity) < cooldown) return;
    switch (kind) {
      case 'key':
        rustle(start, 0.039, 2160, 780, 0.15, 0.003);
        tone(start, 0.042, 168, 120, 0.042, 'sine', 0.003);
        break;
      case 'tap':
        tone(start, 0.1, 510, 355, 0.12, 'sine', 0.006);
        break;
      case 'win':
        [392, 494, 587, 784].forEach((note, i) => {
          tone(start + i * 0.105, i === 3 ? 0.36 : 0.18, note, note * 0.995, 0.125);
        });
        break;
      case 'meow':
        meow(start);
        break;
      case 'page':
        rustle(start, 0.34, 660, 2000, 0.18, 0.075);
        rustle(start + 0.09, 0.16, 1600, 450, 0.095, 0.022);
        break;
      default:
        return;
    }
    recent.set(kind, start);
  }

  document.addEventListener('visibilitychange', () => {
    if (!enabled) return;
    if (document.hidden) hush();
    else {
      track.play().catch(() => {
        if (document.hidden || !enabled) return;
        enabled = false;
        hush();
        event();
      });
      resumeFx();
    }
  });

  window.RTLC_SOUND = { fx, toggle, setVolume, get enabled() { return enabled; } };
})();
