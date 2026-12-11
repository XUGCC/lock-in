/* =========================================================================
 * LOCK IN PWA — iOS Safari & Standalone Web Enhancement Layer
 * Isolated inside pwa/ — zero impact on Android APK (www/)
 * ========================================================================= */
(() => {
  "use strict";

  const A2HS_DISMISSED_KEY = "lock-in-pwa-a2hs-dismissed-v1";
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone =
    Boolean(window.navigator.standalone) ||
    window.matchMedia("(display-mode: standalone)").matches;

  if (isIOS) document.documentElement.classList.add("is-ios");
  if (isStandalone) document.documentElement.classList.add("is-pwa-standalone");

  /* 1. Register Offline Service Worker */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .catch(() => {});
    });
  }

  /* 2. Request Persistent Storage so Safari / Mobile browsers retain local records */
  if (navigator.storage && typeof navigator.storage.persist === "function") {
    navigator.storage.persist().catch(() => {});
  }

  /* 3. Unlock Web Audio on first touch/pointer gesture for iOS Safari */
  let audioUnlocked = false;
  function unlockIOSAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        window.setTimeout(() => ctx.close().catch(() => {}), 300);
      }
    } catch {}
    window.removeEventListener("touchstart", unlockIOSAudio, true);
    window.removeEventListener("pointerdown", unlockIOSAudio, true);
  }
  window.addEventListener("touchstart", unlockIOSAudio, { capture: true, passive: true });
  window.addEventListener("pointerdown", unlockIOSAudio, { capture: true, passive: true });

  /* 4. Prevent accidental Safari pinch-zoom outside 3D interactive canvases */
  document.addEventListener(
    "gesturestart",
    (e) => {
      e.preventDefault();
    },
    { passive: false }
  );

  /* 5. Smart iOS "Add to Home Screen" Guide Banner (shown ONLY on iOS browser, never in standalone) */
  function showIOSInstallBanner() {
    if (!isIOS || isStandalone) return;
    try {
      if (localStorage.getItem(A2HS_DISMISSED_KEY) === "1") return;
    } catch {}

    const banner = document.createElement("div");
    banner.className = "a2hs-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "添加到主屏幕提示");
    banner.innerHTML = `
      <span class="a2hs-badge">iOS</span>
      <div class="a2hs-copy">
        <strong>添加到主屏幕，全屏离线使用</strong>
        <small>点底部 <b>分享 ⎋</b> → <b>添加到主屏幕</b>（数据永久存本地）</small>
      </div>
      <button type="button" class="a2hs-close" aria-label="关闭提示">×</button>
    `;
    banner.querySelector(".a2hs-close").addEventListener("click", () => {
      banner.classList.add("hiding");
      try {
        localStorage.setItem(A2HS_DISMISSED_KEY, "1");
      } catch {}
      window.setTimeout(() => banner.remove(), 220);
    });
    document.body.appendChild(banner);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.setTimeout(showIOSInstallBanner, 1200));
  } else {
    window.setTimeout(showIOSInstallBanner, 1200);
  }

  /* 6. Helper for iOS Files / AirDrop JSON Backup Share (used by pwa/app.js) */
  window.LockInPWA = {
    isIOS,
    isStandalone,
    async shareJsonBackup(fileName, content) {
      try {
        const file = new File([content], fileName, { type: "application/json" });
        if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          await navigator.share({ files: [file], title: "LOCK IN 练舞备份" });
          return true;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return true;
      }
      return false;
    },
  };
})();
