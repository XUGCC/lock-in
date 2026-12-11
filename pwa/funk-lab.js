(() => {
  /* ===========================================================
   * FUNK LAB 2.1 — Offline Web Audio Synth + 3D Audio Feed + Combo
   * =========================================================== */
  const PATTERNS = {
    classic: {
      K: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
      S: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      H: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      C: [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    },
    soul: {
      K: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      S: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      H: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
      O: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      C: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
    },
    break: {
      K: [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0],
      S: [0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0],
      H: [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
      O: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
      C: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    },
    click: {
      K: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      S: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      H: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      C: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    },
  };

  let audioCtx = null;
  let noiseBuffer = null;
  let isPlaying = false;
  let bpm = 112;
  let currentPattern = "classic";
  let currentStep = 0;
  let nextNoteTime = 0;
  let schedulerTimer = null;
  let lastScratchMs = 0;
  let tapTimes = [];

  // Timer
  let timerRunning = false;
  let timerAccumMs = 0;
  let timerStartedAt = 0;
  let timerInterval = null;

  let currentCombo = ["Lock", "Wrist Roll", "Point"];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const length = audioCtx.sampleRate * 0.5;
      noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  // Tactile vinyl stylus click SFX
  function playScratchClick(up = true) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(up ? 260 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(up ? 580 : 140, now + 0.06);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Subtle DJ scratch grain while dragging 3D vinyl
  function playScratchGrain(dx) {
    const nowMs = performance.now();
    if (nowMs - lastScratchMs < 55) return;
    lastScratchMs = nowMs;
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    const baseFreq = 180 + Math.min(400, Math.abs(dx) * 14);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(dx > 0 ? baseFreq * 1.4 : baseFreq * 0.65, now + 0.045);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  function playKick(time) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    gain.gain.setValueAtTime(0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  function playSnare(time) {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1850, time);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.56, time);
    nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    src.start(time);
    src.stop(time + 0.16);

    const osc = audioCtx.createOscillator();
    const oGain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(215, time);
    osc.frequency.exponentialRampToValueAtTime(115, time + 0.08);
    oGain.gain.setValueAtTime(0.45, time);
    oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(oGain);
    oGain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + 0.11);
  }

  function playHat(time, open = false) {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(open ? 6200 : 8200, time);
    const gain = audioCtx.createGain();
    const dur = open ? 0.18 : 0.048;
    gain.gain.setValueAtTime(open ? 0.24 : 0.17, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  function playCowbell(time, accent = false) {
    const freqs = accent ? [587, 845] : [540, 800];
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(920, time);
    filter.Q.setValueAtTime(2.6, time);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(accent ? 0.25 : 0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    freqs.forEach((f) => {
      const osc = audioCtx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(f, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + 0.14);
    });
  }

  function triggerVisualStep(step, hits) {
    const isBeat = step % 4 === 0;
    const beatIdx = step / 4;
    const isLock = isBeat && (beatIdx === 1 || beatIdx === 3);

    window.LockIn3D?.feedAudioHits?.(hits, isLock);
    const step8 = Math.floor(step / 2);
    document.querySelectorAll("#stepStrip span").forEach((el, idx) => {
      el.classList.remove("on", "on-lock");
      if (idx === step8) el.classList.add((step8 === 2 || step8 === 6) ? "on-lock" : "on");
    });
    if (isBeat) {
      document.querySelectorAll("#beatPads span").forEach((pad, idx) => {
        pad.classList.remove("hit", "hit-lock");
        if (idx === beatIdx) pad.classList.add(isLock ? "hit-lock" : "hit");
      });
      window.LockIn3D?.pulseBeat?.(isLock);
    }
  }

  function fireManualPad(padKey, btnEl) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    let hits = { K: 0, S: 0, H: 0, O: 0, C: 0 };
    let isLock = false;
    if (padKey === "K") { playKick(t); hits.K = 1; }
    else if (padKey === "S") { playSnare(t); hits.S = 1; }
    else if (padKey === "L") { playSnare(t); playCowbell(t, true); hits.S = 1; hits.C = 1; isLock = true; }
    else if (padKey === "H") { playHat(t, true); hits.O = 1; }
    window.LockIn3D?.feedAudioHits?.(hits, isLock);
    if (hits.K || hits.S) window.LockIn3D?.pulseBeat?.(isLock);
    if (btnEl) {
      btnEl.classList.add("fired");
      window.setTimeout(() => btnEl.classList.remove("fired"), 130);
    }
    if (navigator.vibrate) navigator.vibrate(isLock ? 16 : 9);
  }

  function scheduleStep(step, time) {
    const pat = PATTERNS[currentPattern] || PATTERNS.classic;
    const hits = { K: pat.K[step], S: pat.S[step], H: pat.H[step], O: pat.O[step], C: pat.C[step] };
    if (hits.K) playKick(time);
    if (hits.S) playSnare(time);
    if (hits.O) playHat(time, true);
    else if (hits.H) playHat(time, false);
    if (hits.C) playCowbell(time, step === 4 || step === 12);

    const delayMs = Math.max(0, (time - audioCtx.currentTime) * 1000);
    window.setTimeout(() => { if (isPlaying) triggerVisualStep(step, hits); }, delayMs);
  }

  function scheduler() {
    if (!audioCtx || !isPlaying) return;
    const secPer16th = 60 / bpm / 4;
    while (nextNoteTime < audioCtx.currentTime + 0.11) {
      scheduleStep(currentStep, nextNoteTime);
      nextNoteTime += secPer16th;
      currentStep = (currentStep + 1) % 16;
    }
  }

  function setBpm(next) {
    bpm = Math.max(75, Math.min(150, Math.round(Number(next) || 112)));
    const valEl = document.getElementById("labBpmValue");
    const sliderEl = document.getElementById("bpmSlider");
    if (valEl) valEl.textContent = String(bpm);
    if (sliderEl) sliderEl.value = String(bpm);
    const heroBpm = document.getElementById("heroBpmBadge");
    if (heroBpm) heroBpm.textContent = `${bpm} BPM`;
    window.LockIn3D?.setBpm?.(bpm);
  }

  function toggleBeat() {
    const playBtn = document.getElementById("beatPlayBtn");
    const playIcon = document.getElementById("beatPlayIcon");
    const playLabel = document.getElementById("beatPlayLabel");

    if (isPlaying) {
      isPlaying = false;
      window.clearInterval(schedulerTimer);
      schedulerTimer = null;
      document.querySelectorAll("#beatPads span").forEach((p) => p.classList.remove("hit", "hit-lock"));
      document.querySelectorAll("#stepStrip span").forEach((s) => s.classList.remove("on", "on-lock"));
      playBtn?.classList.remove("playing");
      if (playIcon) playIcon.textContent = "▶";
      if (playLabel) playLabel.textContent = "PLAY";
      return;
    }

    const ctx = ensureAudio();
    if (!ctx) return;
    isPlaying = true;
    currentStep = 0;
    nextNoteTime = ctx.currentTime + 0.05;
    schedulerTimer = window.setInterval(scheduler, 25);
    playBtn?.classList.add("playing");
    if (playIcon) playIcon.textContent = "■";
    if (playLabel) playLabel.textContent = "STOP";
    if (navigator.vibrate) navigator.vibrate(15);
  }

  function formatDuration(ms) {
    const totalSec = Math.floor(ms / 1000);
    return `${String(Math.floor(totalSec / 60)).padStart(2, "0")}:${String(totalSec % 60).padStart(2, "0")}`;
  }

  function getElapsedMs() {
    return timerAccumMs + (timerRunning ? Date.now() - timerStartedAt : 0);
  }

  function syncTimerUI() {
    const ms = getElapsedMs();
    const formatted = formatDuration(ms);
    const display = document.getElementById("timerDisplay");
    const tag = document.getElementById("timerStateTag");
    const btn = document.getElementById("timerToggleBtn");
    const pill = document.getElementById("headerLabPill");
    const pillTime = document.getElementById("headerLabTime");

    if (display) display.textContent = formatted;
    if (pillTime) pillTime.textContent = formatted;
    if (pill) pill.hidden = !(timerRunning || timerAccumMs > 0);
    if (tag) {
      tag.textContent = timerRunning ? "●" : "◷";
      tag.classList.toggle("live", timerRunning);
    }
    if (btn) btn.textContent = timerRunning ? "❚❚" : "▶";
  }

  function toggleTimer() {
    if (timerRunning) {
      timerAccumMs += Date.now() - timerStartedAt;
      timerRunning = false;
      window.clearInterval(timerInterval);
      timerInterval = null;
    } else {
      timerStartedAt = Date.now();
      timerRunning = true;
      timerInterval = window.setInterval(syncTimerUI, 250);
    }
    syncTimerUI();
    if (navigator.vibrate) navigator.vibrate(12);
  }

  function resetTimer() {
    timerRunning = false;
    timerAccumMs = 0;
    timerStartedAt = 0;
    window.clearInterval(timerInterval);
    timerInterval = null;
    syncTimerUI();
  }

  function finishTimerAndLog() {
    const minutes = Math.max(5, Math.min(480, Math.ceil(getElapsedMs() / 60000) || 30));
    resetTimer();
    if (isPlaying) toggleBeat();
    window.LockInApp?.prefillFromLab?.({ minutes, bpm, skills: null });
  }

  function getSkillPool() {
    return window.LockInApp?.getSelectableSkills
      ? window.LockInApp.getSelectableSkills()
      : [
          { name: "Lock", icon: "L!" },
          { name: "Point", icon: "→" },
          { name: "Wrist Roll", icon: "↻" },
          { name: "Scooby Doo", icon: "S" },
          { name: "Stop & Go", icon: "▮▶" },
          { name: "Groove", icon: "≈" },
          { name: "Freestyle", icon: "✦" },
        ];
  }

  function rollSingleCard(card, slotIdx) {
    const pool = getSkillPool();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    currentCombo[slotIdx] = pick.name;
    card.classList.remove("flipped");
    window.setTimeout(() => {
      const ico = card.querySelector(".combo-ico");
      const name = card.querySelector(".combo-name");
      if (ico) ico.textContent = pick.icon;
      if (name) name.textContent = pick.name;
      card.classList.add("flipped");
      playScratchClick(true);
    }, 150);
  }

  function rollCombo() {
    const pool = getSkillPool();
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, 3);
    while (chosen.length < 3) chosen.push(pool[chosen.length % pool.length]);
    currentCombo = chosen.map((s) => s.name);

    document.querySelectorAll("#comboStage .flip-card").forEach((card, idx) => {
      card.classList.remove("flipped");
      window.setTimeout(() => {
        const ico = card.querySelector(".combo-ico");
        const name = card.querySelector(".combo-name");
        if (ico) ico.textContent = chosen[idx].icon;
        if (name) name.textContent = chosen[idx].name;
        card.classList.add("flipped");
      }, 150 + idx * 120);
    });
    playScratchClick(true);
    if (navigator.vibrate) navigator.vibrate([12, 35, 12]);
  }

  function bindFunkLab() {
    document.getElementById("beatPlayBtn")?.addEventListener("click", toggleBeat);
    document.getElementById("bpmSlider")?.addEventListener("input", (e) => setBpm(e.target.value));
    document.getElementById("bpmMinus")?.addEventListener("click", () => setBpm(bpm - 2));
    document.getElementById("bpmPlus")?.addEventListener("click", () => setBpm(bpm + 2));

    document.querySelectorAll("[data-bpm-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setBpm(btn.dataset.bpmPreset);
        if (navigator.vibrate) navigator.vibrate(10);
      });
    });

    document.getElementById("tapTempoBtn")?.addEventListener("click", () => {
      const now = performance.now();
      tapTimes = tapTimes.filter((t) => now - t < 2200);
      tapTimes.push(now);
      if (tapTimes.length >= 2) {
        let sum = 0;
        for (let i = 1; i < tapTimes.length; i += 1) sum += tapTimes[i] - tapTimes[i - 1];
        setBpm(60000 / (sum / (tapTimes.length - 1)));
      }
      playScratchClick(true);
      if (navigator.vibrate) navigator.vibrate(10);
    });

    document.getElementById("patternRow")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-pattern]");
      if (!btn) return;
      currentPattern = btn.dataset.pattern;
      document.querySelectorAll("#patternRow .pat-btn").forEach((b) => b.classList.toggle("active", b === btn));
      if (navigator.vibrate) navigator.vibrate(10);
    });

    document.getElementById("drumPadRow")?.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest("button[data-pad]");
      if (!btn) return;
      fireManualPad(btn.dataset.pad, btn);
    });

    document.getElementById("timerToggleBtn")?.addEventListener("click", toggleTimer);
    document.getElementById("timerResetBtn")?.addEventListener("click", resetTimer);
    document.getElementById("timerLogBtn")?.addEventListener("click", finishTimerAndLog);

    document.getElementById("rollComboBtn")?.addEventListener("click", rollCombo);
    document.getElementById("useComboBtn")?.addEventListener("click", () => {
      window.LockInApp?.prefillFromLab?.({ minutes: null, bpm, skills: currentCombo });
    });

    // Tap individual combo card to reroll just that slot!
    document.querySelectorAll("#comboStage .flip-card").forEach((card, idx) => {
      card.addEventListener("click", () => rollSingleCard(card, idx));
    });

    // Segmented Sub-Tab Switcher inside Funk Lab (Beat Machine <-> Portrait Prism Holo Pack <-> Custom Card Studio)
    const studioShell = document.getElementById("studio");
    const subTabs = document.getElementById("studioSubTabs");

    function activateStudioSubTab(target) {
      const btn = subTabs?.querySelector(`button[data-sub="${target}"]`);
      if (!btn) return;
      const isCombo = target === "combo";
      const isCraft = target === "craft";
      const isFull = isCombo || isCraft;
      studioShell?.classList.toggle("combo-mode", isCombo);
      studioShell?.classList.toggle("craft-mode", isCraft);
      subTabs.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll("#studio .sub-pane").forEach((p) => {
        const active = p.dataset.subPane === target;
        p.classList.toggle("active", active);
        if (active && !isFull && window.gsap) {
          window.gsap.fromTo(p, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity,visibility" });
        }
      });
      if (isCombo) {
        window.PrismHoloPack?.setVisible?.(true);
      } else if (isCraft) {
        window.PrismHoloPack?.setVisible?.(false);
        document.getElementById("prismStudioFrame")?.contentWindow?.postMessage({ type: "lockin-sync-skills" }, "*");
      } else {
        window.PrismHoloPack?.setVisible?.(false);
        window.LockIn3D?.setActiveTab?.("studio");
      }
    }

    subTabs?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-sub]");
      if (!btn) return;
      activateStudioSubTab(btn.dataset.sub);
      if (navigator.vibrate) navigator.vibrate(8);
    });

    openStudioSubTabImpl = activateStudioSubTab;

    syncTimerUI();
  }

  let openStudioSubTabImpl = null;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindFunkLab);
  } else {
    bindFunkLab();
  }

  window.LockInLab = {
    getBpm: () => bpm,
    setBpm,
    playScratchClick,
    playScratchGrain,
    stopAudio: () => { if (isPlaying) toggleBeat(); },
    openStudioSubTab: (sub) => openStudioSubTabImpl?.(sub),
  };
})();
