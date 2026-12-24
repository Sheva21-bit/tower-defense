/*
 * audio.js — Background music manager for "The Sundered Crown".
 * Uses HTML5 <audio> with seamless looping, safe autoplay unlock on first user gesture,
 * smooth menu/battle volume transitions, and two-way sync with localStorage['td.sound']
 * and the #sound-btn HUD toggle. The player's music volume lives in localStorage['td.musicVolume']
 * (0..1, default CONFIG.AUDIO.bgmDefaultVolume = 0.17); battles play at bgmBattleScale of that level.
 */
(function () {
  const SOUND_KEY = 'td.sound';
  const VOL_KEY = 'td.musicVolume';
  const cfg = (window.CONFIG && window.CONFIG.AUDIO) || {};
  const BGM_FILE = cfg.bgmFile || 'assets/audio/theme_medieval_hiphop.mp3?v=mar4';
  const DEFAULT_VOL = clampVol(typeof cfg.bgmDefaultVolume === 'number' ? cfg.bgmDefaultVolume : 0.17);
  const MENU_SCALE = typeof cfg.bgmMenuScale === 'number' ? cfg.bgmMenuScale : 1.0;
  const BATTLE_SCALE = typeof cfg.bgmBattleScale === 'number' ? cfg.bgmBattleScale : 0.80;

  function clampVol(v) {
    v = typeof v === 'string' ? parseFloat(v) : v;
    if (typeof v !== 'number' || !isFinite(v)) return null;
    return Math.max(0, Math.min(1, v));
  }
  function readStoredEnabled() {
    try {
      const v = localStorage.getItem(SOUND_KEY);
      return v !== '0';
    } catch (e) {
      return true;
    }
  }
  function writeStoredEnabled(on) {
    try { localStorage.setItem(SOUND_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
  }
  function readStoredVolume() {
    try {
      const v = clampVol(localStorage.getItem(VOL_KEY));
      return v === null ? DEFAULT_VOL : v;
    } catch (e) {
      return DEFAULT_VOL;
    }
  }
  function writeStoredVolume(v) {
    try { localStorage.setItem(VOL_KEY, String(v)); } catch (e) { /* ignore */ }
  }

  let enabled = readStoredEnabled();
  let userVolume = readStoredVolume();
  let scene = 'menu';
  let unlocked = false;
  let fadeRaf = 0;
  const listeners = [];

  function targetVol() {
    return clampVol(userVolume * (scene === 'battle' ? BATTLE_SCALE : MENU_SCALE)) || 0;
  }
  function setAudioVolume(v) {
    try { audio.volume = Math.max(0, Math.min(1, v)); } catch (e) { /* ignore */ }
  }

  const audio = new Audio(BGM_FILE);
  audio.loop = true;
  audio.preload = 'auto';
  setAudioVolume(enabled ? targetVol() : 0);

  function rampVolume(toVol, ms) {
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = 0; }
    const clamped = Math.max(0, Math.min(1, toVol));
    if (!ms || ms <= 0 || typeof requestAnimationFrame !== 'function') {
      setAudioVolume(clamped);
      return;
    }
    const fromVol = audio.volume;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / ms);
      setAudioVolume(fromVol + (clamped - fromVol) * p);
      if (p < 1) fadeRaf = requestAnimationFrame(step);
      else fadeRaf = 0;
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function tryPlay() {
    if (!enabled) return;
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = 0; }
    setAudioVolume(targetVol());
    let p;
    try { p = audio.play(); } catch (e) { return; }
    if (p && typeof p.then === 'function') {
      p.then(() => { unlocked = true; }).catch(() => { /* Autoplay blocked until next user gesture */ });
    } else {
      unlocked = true;
    }
  }

  function syncHudButton() {
    const btn = document.getElementById('sound-btn');
    if (!btn) return;
    btn.classList.toggle('on', enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.textContent = enabled ? '🔊' : '🔇';
    btn.title = enabled ? 'Mute music' : 'Unmute music';
  }

  function notify() {
    syncHudButton();
    for (const fn of listeners) {
      try { fn(enabled, userVolume); } catch (e) { /* ignore */ }
    }
  }

  function setEnabled(on) {
    const next = !!on;
    enabled = next;
    writeStoredEnabled(enabled);
    if (enabled) {
      tryPlay();
    } else {
      if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = 0; }
      try { audio.pause(); } catch (e) { /* ignore */ }
      setAudioVolume(0);
    }
    notify();
    return enabled;
  }

  function getVolume() { return userVolume; }
  function getDefaultVolume() { return DEFAULT_VOL; }
  function setVolume(v, opts) {
    const next = clampVol(v);
    if (next === null) return userVolume;
    userVolume = next;
    if (!opts || opts.persist !== false) writeStoredVolume(userVolume);
    // Apply live: cancel any scene fade so the slider is followed immediately.
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = 0; }
    if (enabled) setAudioVolume(targetVol());
    notify();
    return userVolume;
  }

  function setScene(nextScene) {
    const s = nextScene === 'battle' ? 'battle' : 'menu';
    if (scene === s) return;
    scene = s;
    if (enabled && !audio.paused) {
      rampVolume(targetVol(), 320);
    } else if (enabled) {
      setAudioVolume(targetVol());
    }
  }

  function unlock() {
    if (enabled && audio.paused) tryPlay();
  }

  function onFirstGesture() {
    if (enabled && audio.paused) tryPlay();
  }

  window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
  window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
  window.addEventListener('click', onFirstGesture, { capture: true, passive: true });

  function wireHudButton() {
    syncHudButton();
    const btn = document.getElementById('sound-btn');
    if (!btn || btn.dataset.tdAudioWired) return;
    btn.dataset.tdAudioWired = '1';
    btn.addEventListener('click', (e) => {
      setEnabled(!enabled);
      if (e && e.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireHudButton);
  } else {
    wireHudButton();
  }

  window.TDAudio = {
    isEnabled: () => enabled,
    setEnabled,
    toggle: () => setEnabled(!enabled),
    getVolume,
    setVolume,
    getDefaultVolume,
    setScene,
    unlock,
    onChange: (fn) => { if (typeof fn === 'function') listeners.push(fn); },
    getState: () => ({
      enabled,
      scene,
      unlocked,
      paused: audio.paused,
      loop: audio.loop,
      readyState: audio.readyState,
      volume: audio.volume,
      userVolume,
      targetVolume: targetVol(),
      src: audio.src,
    }),
    audio,
  };
})();
