const STORAGE_KEY = "lock-in-local-records-v1";
const CUSTOM_SKILLS_KEY = "lock-in-custom-skills-v1";
const DAILY_SONGS_KEY = "lock-in-daily-songs-v1";
const CUSTOM_SKILL_ICON = "✣";
const CUSTOM_SKILL_LIMIT = 20;
const DEFAULT_ALBUM_COVER = "./default-album-cover.webp";
const NETEASE_LOOKUP_ENDPOINT = "https://api.injahow.cn/meting/?server=netease&type=song&id=";

const SKILLS = (window.LockInSkills?.LIST || [
  { name: "Lock", icon: "L!" },
  { name: "Point", icon: "→" },
  { name: "Wrist Roll", icon: "↻" },
  { name: "Up Lock", icon: "↑" },
  { name: "Pace", icon: "⇄" },
  { name: "Groove", icon: "≈" },
  { name: "Scooby Doo", icon: "S" },
  { name: "Stop & Go", icon: "▮▶" },
  { name: "Skeeter Rabbit", icon: "⚡" },
  { name: "Leo Walk", icon: "⇶" },
  { name: "Kick Walk", icon: "↗" },
  { name: "Pimp Walk", icon: "◈" },
  { name: "Alpha", icon: "α" },
  { name: "Which-a-Way", icon: "↔" },
  { name: "Double Lock", icon: "‼" },
  { name: "Freestyle", icon: "✦" },
]);

const ENERGY_LEVELS = [
  { label: "轻松热身", short: "轻", symbol: "○" },
  { label: "有点慢热", short: "热", symbol: "◔" },
  { label: "稳稳在线", short: "稳", symbol: "◑" },
  { label: "状态很棒", short: "燃", symbol: "◕" },
  { label: "全场最佳", short: "炸", symbol: "●" },
];

const ALL_FILTER = "__all__";

// DOM
const dateInput = document.querySelector("#practiceDate");
const durationInput = document.querySelector("#duration");
const durationPresets = document.querySelector("#durationPresets");
const noteInput = document.querySelector("#practiceNote");
const sessionBpmInput = document.querySelector("#sessionBpm");
const recordBpmRow = document.querySelector("#recordBpmRow");
const focusPicker = document.querySelector("#focusPicker");
const quickNoteTags = document.querySelector("#quickNoteTags");
const skillCountHint = document.querySelector("#skillCountHint");
const form = document.querySelector("#practiceForm");
const skillPicker = document.querySelector("#skillPicker");
const energyPicker = document.querySelector("#energyPicker");
const energyLabel = document.querySelector("#energyLabel");
const historyList = document.querySelector("#historyList");
const filterRow = document.querySelector("#filterRow");
const formMessage = document.querySelector("#formMessage");
const calendarGrid = document.querySelector("#calendarGrid");
const calendarDetail = document.querySelector("#calendarDetail");
const editBadge = document.querySelector("#editBadge");
const cancelEditButton = document.querySelector("#cancelEdit");
const saveButtonText = document.querySelector("#saveButtonText");
const customSkillDialog = document.querySelector("#customSkillDialog");
const customSkillForm = document.querySelector("#customSkillForm");
const customSkillInput = document.querySelector("#customSkillName");
const customSkillList = document.querySelector("#customSkillList");
const customSkillMessage = document.querySelector("#customSkillMessage");
const toast = document.querySelector("#toast");
const headerDemoBtn = document.querySelector("#headerDemoBtn");
const heroSongLine = document.querySelector("#heroSongLine");
const stampOverlay = document.querySelector("#stampOverlay");
const stampSub = document.querySelector("#stampSub");

// Bottom Sheet Day Drawer
const daySheetBackdrop = document.querySelector("#daySheetBackdrop");
const daySheet = document.querySelector("#daySheet");
const daySheetHandle = document.querySelector("#daySheetHandle");

// Confirm Dialog
const confirmDialog = document.querySelector("#confirmDialog");
const confirmTitle = document.querySelector("#confirmTitle");
const confirmBody = document.querySelector("#confirmBody");
const confirmCancel = document.querySelector("#confirmCancel");
const confirmOk = document.querySelector("#confirmOk");

// Native Bridge
const _cap = window.Capacitor;
const mediaStoreSaver = _cap && _cap.Plugins ? _cap.Plugins.MediaStoreSaver : null;
const isNativeEnv = Boolean(_cap && _cap.isNativePlatform && _cap.isNativePlatform());

// State
let customSkills = loadCustomSkills();
let records = loadRecords();
let dailySongs = loadDailySongs();

let selectedSkills = new Set(["Lock", "Groove"]);
let selectedEnergy = 4;
let selectedFocus = "基本功";
let activeFilter = ALL_FILTER;
let selectedCalendarDate = localDate();
let calendarCursor = monthStart(new Date());
let editingId = null;
let toastTimer = null;
let todayLiveContext = null;
let calendarDropTimeline = null;
let songUiContext = null;
let currentSongCover = DEFAULT_ALBUM_COVER;
let currentSongId = "";
let songLookupTimer = null;
let songLookupToken = 0;
let activeView = "calendar";
let selectedInsightSkill = "";

dateInput.value = localDate();

/* ===== Utilities ===== */
function localDate(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
function dateFromIso(s) { return new Date(`${s}T12:00:00`); }
function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function weekStart(d = new Date()) {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  r.setDate(r.getDate() - ((r.getDay() + 6) % 7));
  return r;
}
function shiftDate(s, days) {
  const d = dateFromIso(s);
  d.setDate(d.getDate() + days);
  return localDate(d);
}
function formatMonth(d) { return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long" }).format(d); }
function formatDate(s, opts = { month: "numeric", day: "numeric", weekday: "short" }) {
  return new Intl.DateTimeFormat("zh-CN", opts).format(dateFromIso(s));
}
function createId() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function escapeHtml(v) {
  return String(v).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
}
function haptic(p = 10) { try { if (navigator.vibrate) navigator.vibrate(p); } catch {} }
function motionEnabled() { return Boolean(window.gsap) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

/* ===== Confirm Modal ===== */
function openConfirmDialog({ title = "确认操作", body = "", okText = "确认", danger = true }) {
  return new Promise((resolve) => {
    confirmTitle.textContent = title;
    confirmBody.textContent = body;
    confirmOk.textContent = okText;
    confirmOk.className = `pill-btn ${danger ? "danger" : "yellow"}`;
    const done = (res) => {
      confirmOk.removeEventListener("click", onOk);
      confirmCancel.removeEventListener("click", onCancel);
      confirmDialog.removeEventListener("cancel", onCancel);
      if (confirmDialog.open) confirmDialog.close();
      resolve(res);
    };
    const onOk = () => done(true);
    const onCancel = (e) => { if (e) e.preventDefault(); done(false); };
    confirmOk.addEventListener("click", onOk);
    confirmCancel.addEventListener("click", onCancel);
    confirmDialog.addEventListener("cancel", onCancel);
    confirmDialog.showModal();
  });
}

/* ===== Bottom Sheet Day Drawer ===== */
function openDaySheet(date) {
  selectedCalendarDate = date;
  renderCalendar();
  renderCalendarDetail();
  daySheetBackdrop.hidden = false;
  if (motionEnabled()) {
    window.gsap.fromTo(daySheetBackdrop, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    window.gsap.fromTo(daySheet, { y: "100%" }, { y: "0%", duration: 0.34, ease: "back.out(1.1)" });
    const items = daySheet.querySelectorAll(".song-card, .day-session, .empty-day");
    if (items.length) {
      window.gsap.fromTo(items, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, stagger: 0.05, delay: 0.12, ease: "power2.out", clearProps: "transform,opacity,visibility" });
    }
  }
}

function closeDaySheet() {
  if (daySheetBackdrop.hidden) return;
  if (motionEnabled()) {
    window.gsap.to(daySheet, { y: "100%", duration: 0.22, ease: "power2.in" });
    window.gsap.to(daySheetBackdrop, { opacity: 0, duration: 0.22, onComplete: () => { daySheetBackdrop.hidden = true; } });
  } else {
    daySheetBackdrop.hidden = true;
  }
}

daySheetBackdrop?.addEventListener("click", (e) => { if (e.target === daySheetBackdrop) closeDaySheet(); });
daySheetHandle?.addEventListener("click", closeDaySheet);

/* ===== Celebratory Kinetic Stamp Slam + Confetti ===== */
function playStampCelebration(subtitle) {
  fireConfettiBurst();
  if (!stampOverlay || !motionEnabled()) return;
  stampSub.textContent = subtitle || "VINYL PRESSED";
  stampOverlay.hidden = false;
  const card = stampOverlay.querySelector(".stamp-card");
  window.gsap.killTweensOf([stampOverlay, card]);
  window.gsap.set(stampOverlay, { clearProps: "transform", scale: 1, x: 0, y: 0 });
  const tl = window.gsap.timeline({
    onComplete: () => {
      stampOverlay.hidden = true;
      window.gsap.set(stampOverlay, { clearProps: "transform,opacity,visibility" });
      window.gsap.set(card, { clearProps: "transform,opacity,visibility" });
    },
  });
  tl.fromTo(stampOverlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 })
    .fromTo(card, { scale: 2.3, rotation: -18, autoAlpha: 0 }, { scale: 1, rotation: -6, autoAlpha: 1, duration: 0.34, ease: "back.out(1.7)" }, 0)
    .to(card, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1 })
    .to(card, { autoAlpha: 0, scale: 0.88, duration: 0.24, delay: 0.25 })
    .to(stampOverlay, { autoAlpha: 0, duration: 0.24 }, "<");
}

function fireConfettiBurst() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("fxCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ["#f5ca45", "#e5482f", "#30449e", "#fff9eb", "#171714"];
  const pieces = [];
  const ox = window.innerWidth * 0.5;
  const oy = window.innerHeight * 0.3;
  for (let i = 0; i < 60; i += 1) {
    const a = (Math.PI * 2 * i) / 60 + (Math.random() - 0.5) * 0.35;
    const sp = 3.5 + Math.random() * 9;
    pieces.push({
      x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3.5,
      w: 6 + Math.random() * 7, h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length], life: 1,
    });
  }
  function step() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = 0;
    pieces.forEach((p) => {
      if (p.life <= 0) return;
      alive += 1;
      p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.vx *= 0.985; p.rot += p.vrot; p.life -= 0.018;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (alive > 0) window.requestAnimationFrame(step);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  window.requestAnimationFrame(step);
}

/* ===== Storage ===== */
function cleanSkillName(v) { return String(v || "").trim().replace(/\s+/g, " ").slice(0, 24); }
function loadCustomSkills() {
  try {
    const p = JSON.parse(localStorage.getItem(CUSTOM_SKILLS_KEY) || "[]");
    if (!Array.isArray(p)) return [];
    const base = new Set(SKILLS.map((s) => s.name.toLocaleLowerCase()));
    return [...new Set(p.filter((n) => typeof n === "string").map(cleanSkillName).filter((n) => n && !base.has(n.toLocaleLowerCase())))].slice(0, CUSTOM_SKILL_LIMIT);
  } catch { return []; }
}
function saveCustomSkills() { localStorage.setItem(CUSTOM_SKILLS_KEY, JSON.stringify(customSkills)); }
function normalizeBpm(v) { const n = Number(v); return Number.isInteger(n) && n >= 40 && n <= 240 ? n : null; }
function normalizeCoverUrl(v) {
  const raw = String(v || "").trim();
  if (!raw || /(?:^|\/)default-album-cover\.webp(?:[?#]|$)/i.test(raw)) return DEFAULT_ALBUM_COVER;
  if (raw.startsWith("//")) return `https:${raw}`;
  try {
    const u = new URL(raw, window.location.href);
    return ["http:", "https:"].includes(u.protocol) ? u.href : DEFAULT_ALBUM_COVER;
  } catch { return DEFAULT_ALBUM_COVER; }
}
function normalizeNeteaseUrl(v) {
  const raw = String(v || "").trim();
  if (!raw) return "";
  const m = raw.match(/https?:\/\/[^\s，。；、]+/i);
  if (!m) return "";
  try {
    const u = new URL(m[0].replace(/[)\]}>]+$/, ""));
    const h = u.hostname.toLowerCase();
    const ok = h === "music.163.com" || h.endsWith(".music.163.com") || h === "163cn.tv" || h.endsWith(".163cn.tv") || h === "163.fm" || h.endsWith(".163.fm");
    return ok && ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch { return ""; }
}
function extractNeteaseSongId(v) {
  let t = String(v || "");
  for (let i = 0; i < 2; i += 1) { try { t = decodeURIComponent(t); } catch { break; } }
  if (!/song/i.test(t)) return "";
  return t.match(/[?&#]id=(\d{3,})/i)?.[1] || t.match(/\/song\/(\d{3,})/i)?.[1] || "";
}
function isRecord(r) {
  return Boolean(
    r && typeof r.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
    Number.isInteger(r.minutes) && r.minutes >= 5 && r.minutes <= 480 &&
    Array.isArray(r.skills) && r.skills.length > 0 &&
    Number.isInteger(r.energy) && r.energy >= 1 && r.energy <= 5
  );
}
function normalizeRecord(r) {
  return {
    ...r,
    skills: [...new Set(r.skills.map(cleanSkillName).filter(Boolean))].slice(0, 30),
    focus: typeof r.focus === "string" ? r.focus.trim().slice(0, 20) : "",
    note: typeof r.note === "string" ? r.note.slice(0, 300) : "",
    songTitle: typeof r.songTitle === "string" ? r.songTitle.slice(0, 100) : "",
    songArtist: typeof r.songArtist === "string" ? r.songArtist.slice(0, 120) : "",
    songCoverUrl: typeof r.songCoverUrl === "string" ? normalizeCoverUrl(r.songCoverUrl) : "",
    songUrl: normalizeNeteaseUrl(r.songUrl || ""),
    songBpm: normalizeBpm(r.songBpm),
  };
}
function sortRecords(a, b) { return `${b.date}-${b.createdAt || ""}`.localeCompare(`${a.date}-${a.createdAt || ""}`); }
function loadRecords() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(p) ? p.filter(isRecord).map(normalizeRecord).sort(sortRecords) : [];
  } catch { return []; }
}
function saveRecords() { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }
function normalizeDailySong(s, date) {
  if (!s || typeof s !== "object") return null;
  const title = typeof s.title === "string" ? s.title.trim().slice(0, 100) : "";
  const artist = typeof s.artist === "string" ? s.artist.trim().slice(0, 120) : "";
  const url = normalizeNeteaseUrl(s.url || "");
  if (!title && !artist && !url) return null;
  return {
    date, id: /^\d+$/.test(String(s.id || "")) ? String(s.id) : extractNeteaseSongId(url),
    title: title || "未识别歌名", artist: artist || "未知歌手",
    coverUrl: normalizeCoverUrl(s.coverUrl), url, bpm: normalizeBpm(s.bpm),
    updatedAt: typeof s.updatedAt === "string" ? s.updatedAt : new Date().toISOString(),
  };
}
function loadDailySongs() {
  const norm = {};
  try {
    const p = JSON.parse(localStorage.getItem(DAILY_SONGS_KEY) || "{}");
    if (p && typeof p === "object" && !Array.isArray(p)) {
      Object.entries(p).forEach(([d, s]) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
        const item = normalizeDailySong(s, d);
        if (item) norm[d] = item;
      });
    }
  } catch {}
  records.forEach((r) => {
    if (norm[r.date] || (!r.songTitle && !r.songUrl)) return;
    const m = normalizeDailySong({ title: r.songTitle, artist: r.songArtist, coverUrl: r.songCoverUrl, url: r.songUrl, bpm: r.songBpm }, r.date);
    if (m) norm[r.date] = m;
  });
  localStorage.setItem(DAILY_SONGS_KEY, JSON.stringify(norm));
  return norm;
}
function saveDailySongs() { localStorage.setItem(DAILY_SONGS_KEY, JSON.stringify(dailySongs)); }
function dailySongFor(date) { return dailySongs[date] || null; }
function syncLegacySongFields(date) {
  const song = dailySongFor(date);
  records = records.map((r) => (r.date !== date ? r : {
    ...r, songTitle: song?.title || "", songArtist: song?.artist || "",
    songCoverUrl: song?.coverUrl || "", songUrl: song?.url || "", songBpm: song?.bpm || null,
  }));
  saveRecords();
}
function skillInfo(name) {
  const b = SKILLS.find((s) => s.name === name);
  return b ? { ...b, custom: false } : { name, icon: CUSTOM_SKILL_ICON, custom: true };
}
function selectableSkills() {
  return [...SKILLS.map((s) => ({ ...s, custom: false })), ...customSkills.map((n) => skillInfo(n))];
}

/* ===== Netease Lookup ===== */
async function fetchNeteaseSong(songId) {
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(`${NETEASE_LOOKUP_ENDPOINT}${encodeURIComponent(songId)}`, { headers: { Accept: "application/json" }, signal: ctrl.signal });
    if (!res.ok) throw new Error("fail");
    const data = await res.json();
    const s = Array.isArray(data) ? data[0] : null;
    if (!s?.name) throw new Error("not-found");
    return { id: String(songId), title: String(s.name).trim().slice(0, 100), artist: String(s.artist || "未知歌手").trim().slice(0, 120), coverUrl: normalizeCoverUrl(s.pic) };
  } finally { window.clearTimeout(t); }
}

async function resolveNeteaseSongId(val) {
  const direct = extractNeteaseSongId(val);
  if (direct) return direct;
  const norm = normalizeNeteaseUrl(val);
  if (!norm) return "";
  let host = "";
  try { host = new URL(norm).hostname.toLowerCase(); } catch { return ""; }
  if (!host.endsWith("163cn.tv") && !host.endsWith("163.fm")) return "";
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`https://unshorten.me/json/${norm}`, { headers: { Accept: "application/json" }, signal: ctrl.signal });
    if (!res.ok) return "";
    const data = await res.json();
    return data?.success ? extractNeteaseSongId(data.resolved_url || "") : "";
  } catch { return ""; } finally { window.clearTimeout(t); }
}

function loadSongIntoForm() {}
function renderSongPreview() {}
function syncFocusUI() {
  focusPicker?.querySelectorAll("button[data-focus]").forEach((b) => b.classList.toggle("active", b.dataset.focus === selectedFocus));
}
function syncRecordBpmUI() {
  const cur = Number(sessionBpmInput?.value || 0);
  recordBpmRow?.querySelectorAll("button[data-rec-bpm]").forEach((b) => b.classList.toggle("active", Number(b.dataset.recBpm) === cur));
}

/* ===== Universal Smart Overflow Marquee ===== */
function marqueeHtml(text, extraClass = "") {
  const safe = escapeHtml(text);
  return `<span class="mq-box${extraClass ? ` ${extraClass}` : ""}" data-mq-text="${safe}"><span class="mq-track"><span class="mq-orig">${safe}</span></span></span>`;
}
function applyAutoMarquees(root = document) {
  window.requestAnimationFrame(() => {
    const boxes = root.querySelectorAll(".mq-box");
    boxes.forEach((box) => {
      if (box.offsetWidth <= 0) return;
      const track = box.querySelector(".mq-track");
      const orig = box.querySelector(".mq-orig");
      if (!track || !orig) return;
      box.classList.remove("is-marquee");
      track.querySelectorAll(".mq-dup").forEach((d) => d.remove());
      const overflow = orig.scrollWidth - box.clientWidth;
      if (overflow > 2) {
        const dup = document.createElement("span");
        dup.className = "mq-dup";
        dup.setAttribute("aria-hidden", "true");
        dup.textContent = orig.textContent;
        track.appendChild(dup);
        const shift = Math.ceil(orig.offsetWidth + 22);
        box.style.setProperty("--mq-shift", `${shift}px`);
        box.style.setProperty("--mq-dur", `${Math.max(4.5, shift / 28).toFixed(2)}s`);
        box.classList.add("is-marquee");
      }
    });
  });
}

async function recognizeSongLink() {
  const token = ++songLookupToken;
  const raw = songUrlInput.value.trim();
  const norm = normalizeNeteaseUrl(raw);
  if (!raw) { currentSongId = ""; currentSongCover = DEFAULT_ALBUM_COVER; renderSongPreview("empty"); return null; }
  if (!norm) { renderSongPreview("error", "! 仅支持网易云链接"); return null; }
  renderSongPreview("loading", "… 正在识别歌曲");
  try {
    const id = await resolveNeteaseSongId(norm);
    if (token !== songLookupToken) return null;
    if (!id) throw new Error("no-id");
    const s = await fetchNeteaseSong(id);
    if (token !== songLookupToken) return null;
    currentSongId = s.id; currentSongCover = s.coverUrl || DEFAULT_ALBUM_COVER;
    songTitleInput.value = s.title; songArtistInput.value = s.artist; songUrlInput.value = norm;
    updateSongLinkState();
    renderSongPreview("ready", "✓ 已自动识别");
    return s;
  } catch {
    if (token !== songLookupToken) return null;
    currentSongId = extractNeteaseSongId(norm); currentSongCover = DEFAULT_ALBUM_COVER;
    renderSongPreview("error", "! 自动识别失败，可手填");
    return null;
  }
}

function scheduleSongLookup() {
  window.clearTimeout(songLookupTimer);
  updateSongLinkState();
  const raw = songUrlInput.value.trim();
  if (!raw) { songLookupToken += 1; currentSongId = ""; currentSongCover = DEFAULT_ALBUM_COVER; renderSongPreview("empty"); return; }
  renderSongPreview(normalizeNeteaseUrl(raw) ? "loading" : "error", normalizeNeteaseUrl(raw) ? "… 准备识别" : "! 仅支持网易云链接");
  songLookupTimer = window.setTimeout(recognizeSongLink, 420);
}

function buildDailySongFromForm(date) {
  const title = songTitleInput.value.trim();
  const artist = songArtistInput.value.trim();
  const url = normalizeNeteaseUrl(songUrlInput.value);
  if (!title && !artist && !url) return null;
  return normalizeDailySong({
    id: currentSongId || extractNeteaseSongId(url), title, artist,
    coverUrl: currentSongCover, url, bpm: songBpmInput.value, updatedAt: new Date().toISOString(),
  }, date);
}

function updateSongLinkState() {
  const raw = songUrlInput.value.trim();
  const ok = normalizeNeteaseUrl(raw);
  songUrlInput.classList.toggle("invalid", Boolean(raw && !ok));
  songLinkState.textContent = raw ? (ok ? "✓" : "!") : "";
  songLinkState.classList.toggle("valid", Boolean(ok));
}

/* ===== Stats & 3D Sync ===== */
function currentStreak() {
  const set = new Set(records.map((r) => r.date));
  let cur = localDate();
  if (!set.has(cur)) cur = shiftDate(cur, -1);
  let n = 0;
  while (set.has(cur)) { n += 1; cur = shiftDate(cur, -1); }
  return n;
}

function bestStreakEver() {
  const dates = [...new Set(records.map((r) => r.date))].sort();
  if (!dates.length) return 0;
  let best = 1; let run = 1;
  for (let i = 1; i < dates.length; i += 1) {
    if (shiftDate(dates[i - 1], 1) === dates[i]) { run += 1; if (run > best) best = run; }
    else run = 1;
  }
  return best;
}

function buildSkillStatsMap() {
  const map = new Map();
  records.forEach((r) => {
    const shareMin = Math.max(5, Math.round(r.minutes / Math.max(1, r.skills.length)));
    r.skills.forEach((name) => {
      const prev = map.get(name) || { name, sessions: 0, totalMinutes: 0, rawMinutes: 0, lastDate: "", energySum: 0 };
      prev.sessions += 1;
      prev.totalMinutes += r.minutes;
      prev.rawMinutes += shareMin;
      prev.energySum += r.energy;
      if (!prev.lastDate || r.date > prev.lastDate) prev.lastDate = r.date;
      map.set(name, prev);
    });
  });
  return map;
}

function getSkillCDPayload(name, statsMap) {
  const info = skillInfo(name);
  const st = statsMap.get(name) || { sessions: 0, totalMinutes: 0, lastDate: "", energySum: 0 };
  const avgEnergy = st.sessions ? (st.energySum / st.sessions).toFixed(1) : "—";
  let rank = "NEW";
  if (st.totalMinutes >= 300 || st.sessions >= 8) rank = "S";
  else if (st.totalMinutes >= 150 || st.sessions >= 4) rank = "A";
  else if (st.totalMinutes >= 60 || st.sessions >= 2) rank = "B";
  else if (st.sessions >= 1) rank = "C";
  return {
    id: info.id || "custom",
    name: info.name,
    zh: info.zh || "自定义动作",
    icon: info.icon || CUSTOM_SKILL_ICON,
    category: info.category || "CUSTOM",
    code: info.code || "CUSTOM",
    accent: info.accent || "#30449e",
    secondary: info.secondary || "#f5ca45",
    totalMinutes: st.totalMinutes,
    sessions: st.sessions,
    lastDate: st.lastDate ? st.lastDate.slice(5).replace("-", "/") : "—",
    avgEnergy,
    rank,
  };
}

function selectInsightSkill(name, { animate = true } = {}) {
  const statsMap = buildSkillStatsMap();
  selectedInsightSkill = name || "Lock";
  const payload = getSkillCDPayload(selectedInsightSkill, statsMap);
  const badge = document.querySelector("#cdStageBadge");
  if (badge) {
    badge.innerHTML = marqueeHtml(`${payload.icon} ${payload.name.toUpperCase()} · ${payload.totalMinutes} MIN`);
    applyAutoMarquees(badge.parentElement || document);
  }
  document.querySelectorAll("#skillMatrix .skill-bar-row").forEach((row) => {
    row.classList.toggle("active", row.dataset.cdSkill === selectedInsightSkill);
  });
  window.LockIn3D?.setSelectedSkillCD?.(payload, animate);
}

function sync3DStage() {
  const today = localDate();
  const todayRecs = records.filter((r) => r.date === today);
  const energy = todayRecs.length ? Math.round(todayRecs.reduce((s, r) => s + r.energy, 0) / todayRecs.length) : (records[0]?.energy || 4);
  const todaySong = dailySongFor(today);
  const latestDate = Object.keys(dailySongs).sort().pop();
  const showcase = todaySong || (latestDate ? dailySongs[latestDate] : null);

  if (heroSongLine) {
    heroSongLine.textContent = todaySong
      ? `${todaySong.title} — ${todaySong.artist}${todaySong.bpm ? ` · ${todaySong.bpm} BPM` : ""}`
      : showcase
        ? `${showcase.title} — ${showcase.artist}`
        : "LOCK IN · 3D DECK";
  }

  window.LockIn3D?.setThemeEnergy?.(energy);
  window.LockIn3D?.setStreak?.(currentStreak());
  const bpmBadge = document.querySelector("#heroBpmBadge");
  const activeBpm = showcase?.bpm || window.LockInLab?.getBpm?.() || 112;
  if (bpmBadge) bpmBadge.textContent = `${activeBpm} BPM`;
  if (showcase?.bpm) window.LockIn3D?.setBpm?.(showcase.bpm);
  window.LockIn3D?.setSongCover?.(showcase?.coverUrl || "", showcase?.title || "");

  // Push currently selected Locking Skill CD telemetry to Tab 4 3D CD Showcase
  const statsMap = buildSkillStatsMap();
  const ranked = [...statsMap.values()].sort((a, b) => b.totalMinutes - a.totalMinutes || b.sessions - a.sessions);
  const targetSkill = selectedInsightSkill && (statsMap.has(selectedInsightSkill) || skillInfo(selectedInsightSkill))
    ? selectedInsightSkill
    : (ranked[0]?.name || "Lock");
  selectedInsightSkill = targetSkill;
  const payload = getSkillCDPayload(targetSkill, statsMap);
  const badge = document.querySelector("#cdStageBadge");
  if (badge) {
    badge.innerHTML = marqueeHtml(`${payload.icon} ${payload.name.toUpperCase()} · ${payload.totalMinutes} MIN`);
  }
  window.LockIn3D?.setSelectedSkillCD?.(payload, false);
}

/* ===== Rendering ===== */
function renderStats() {
  const start = weekStart();
  const weekly = records.filter((r) => dateFromIso(r.date) >= start);
  const mins = weekly.reduce((s, r) => s + r.minutes, 0);
  const days = new Set(weekly.map((r) => r.date)).size;
  const avg = weekly.length ? (weekly.reduce((s, r) => s + r.energy, 0) / weekly.length).toFixed(1) : "—";

  document.querySelector("#minutesStat").textContent = String(mins);
  document.querySelector("#daysStat").textContent = String(days);
  document.querySelector("#energyStat").textContent = avg;
  document.querySelector("#streakStat").textContent = String(currentStreak());
  if (headerDemoBtn) headerDemoBtn.hidden = records.length > 0;
  sync3DStage();
}

function renderSkillPicker() {
  if (skillCountHint) skillCountHint.textContent = `已选 ${selectedSkills.size} 项`;
  skillPicker.innerHTML = `${selectableSkills().map((s) => `
    <button class="skill-chip${selectedSkills.has(s.name) ? " active" : ""}" type="button" data-skill="${escapeHtml(s.name)}">
      <b>${escapeHtml(s.icon)}</b><small class="mq-box" data-mq-text="${escapeHtml(s.name)}"><span class="mq-track"><span class="mq-orig">${escapeHtml(s.name)}</span></span></small>
    </button>
  `).join("")}
    <button class="skill-chip add-custom" type="button" data-action="add-custom"><b>＋</b><small>自定义</small></button>`;
  applyAutoMarquees(skillPicker);
}

function renderCustomSkillList() {
  customSkillList.innerHTML = customSkills.length ? customSkills.map((n) => `
    <div class="custom-skill-row"><span>${CUSTOM_SKILL_ICON}</span><strong>${escapeHtml(n)}</strong><button type="button" data-remove-custom="${escapeHtml(n)}">×</button></div>
  `).join("") : '<p class="custom-skill-empty">还没有自定义元素</p>';
}

function renderEnergyPicker() {
  const cur = ENERGY_LEVELS[selectedEnergy - 1];
  energyLabel.textContent = `${cur.symbol} ${cur.label}`;
  energyPicker.innerHTML = ENERGY_LEVELS.map((l, idx) => {
    const v = idx + 1;
    return `<button class="energy-button${selectedEnergy === v ? " active" : ""}" type="button" data-energy="${v}" title="${l.label}">${l.symbol}</button>`;
  }).join("");
}

function syncDurationPresets() {
  const v = Number(durationInput.value);
  durationPresets?.querySelectorAll("button[data-min]").forEach((b) => b.classList.toggle("active", Number(b.dataset.min) === v));
}

function songCardMarkup(song) {
  if (!song) return "";
  const tag = song.url ? "a" : "div";
  const attrs = song.url ? ` href="${escapeHtml(song.url)}" target="_blank" rel="noopener"` : "";
  return `
    <${tag} class="song-card"${attrs}>
      <div class="song-album"><img data-album-cover src="${escapeHtml(song.coverUrl || DEFAULT_ALBUM_COVER)}" alt="" /><span>♫</span></div>
      <div class="song-card-copy">
        <div class="song-card-title">${escapeHtml(song.title)}</div>
        <div class="song-card-artist">${escapeHtml(song.artist)}</div>
      </div>
      ${song.bpm ? `<small>${song.bpm}<b>BPM</b></small>` : ""}
      ${song.url ? '<i class="song-open">↗</i>' : ""}
    </${tag}>
  `;
}

function renderCalendar({ animateStickers = false, strong = false } = {}) {
  if (calendarDropTimeline) { calendarDropTimeline.kill(); calendarDropTimeline = null; }
  if (todayLiveContext) { todayLiveContext.revert(); todayLiveContext = null; }

  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthRecs = records.filter((r) => r.date.startsWith(prefix));
  const byDate = new Map();
  records.forEach((r) => {
    if (!byDate.has(r.date)) byDate.set(r.date, []);
    byDate.get(r.date).push(r);
  });

  document.querySelector("#calendarMonth").textContent = formatMonth(calendarCursor);
  document.querySelector("#monthSessions").textContent = String(monthRecs.length);
  document.querySelector("#monthMinutes").textContent = String(monthRecs.reduce((s, r) => s + r.minutes, 0));
  const monthMusicEl = document.querySelector("#monthMusic");
  if (monthMusicEl) monthMusicEl.textContent = String([...new Set(monthRecs.map((r) => r.date))].filter((d) => dailySongFor(d)).length);

  // 统一 6 行 × 7 列 = 42 张圆形 CD / 黑胶唱片，前后月无缝衔接（暗色收槽）
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells = [];
  const today = localDate();

  for (let i = 0; i < 42; i += 1) {
    const d = new Date(year, month, 1 - offset + i);
    const date = localDate(d);
    const isOutside = d.getMonth() !== month;
    const dayRecs = byDate.get(date) || [];
    const avgE = dayRecs.length ? Math.round(dayRecs.reduce((s, r) => s + r.energy, 0) / dayRecs.length) : 0;
    const cls = ["calendar-day"];
    if (isOutside) cls.push("outside-month");
    if (dayRecs.length) cls.push("has-record", `energy-${avgE}`);
    if (date === today) cls.push("today");
    if (date === today && dayRecs.length) cls.push("today-live");
    if (date === selectedCalendarDate) cls.push("selected");

    cells.push(`
      <button class="${cls.join(" ")}" type="button" data-date="${date}" data-outside="${isOutside ? "1" : "0"}">
        <span class="disc-cell ${dayRecs.length ? "disc-vinyl" : "disc-blank"}">
          <span class="disc-num">${d.getDate()}</span>
        </span>
        ${dayRecs.length > 1 ? `<em class="session-count">${dayRecs.length}</em>` : ""}
      </button>
    `);
  }
  calendarGrid.innerHTML = cells.join("");

  if (animateStickers && motionEnabled()) {
    // 1) 未压制银色母盘 CD：整齐的 3D 立体斜向翻盘波浪（有序且有质感）
    const blankDiscs = [...calendarGrid.querySelectorAll(".disc-cell.disc-blank")];
    if (blankDiscs.length) {
      window.gsap.fromTo(
        blankDiscs,
        { rotateY: -78, scale: 0.72, autoAlpha: 0 },
        {
          rotateY: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.36,
          ease: "power3.out",
          stagger: { each: 0.011, grid: [6, 7], from: "start" },
          clearProps: "transform,opacity,visibility",
        }
      );
    }
    // 2) 已压制典藏黑胶：错落弹跳旋转落盘 + 局部微火花爆发
    const vinylDiscs = [...calendarGrid.querySelectorAll(".disc-cell.disc-vinyl")];
    if (vinylDiscs.length) {
      calendarDropTimeline = window.gsap.timeline({ onComplete: startTodaySpin });
      vinylDiscs.forEach((disc, idx) => {
        const cell = disc.closest(".calendar-day");
        const isOut = cell?.classList.contains("outside-month");
        const badge = cell?.querySelector(".session-count");
        const delay = 0.08 + Math.random() * (strong ? 0.28 : 0.2);
        const startSpin = -190 - Math.random() * 150;
        const dropY = -(44 + Math.random() * 44);
        calendarDropTimeline.fromTo(
          disc,
          { y: dropY, scale: 0.38, rotation: startSpin, autoAlpha: 0 },
          {
            y: -1,
            scale: 1,
            rotation: -7,
            autoAlpha: 1,
            duration: strong ? 0.76 : 0.62,
            ease: "elastic.out(1, 0.62)",
            clearProps: "opacity,visibility",
            onStart: () => {
              if (cell && !isOut && idx < 12) window.setTimeout(() => fireCalendarCellFx(cell, true, true), 170);
            },
          },
          delay
        );
        if (badge) {
          calendarDropTimeline.fromTo(
            badge,
            { scale: 0, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.24, ease: "back.out(2.2)", clearProps: "transform,opacity,visibility" },
            delay + 0.22
          );
        }
      });
    } else {
      startTodaySpin();
    }
  } else {
    startTodaySpin();
  }
}

/* ===== Calendar Interactive Particle Burst & Vinyl Ring Shockwave ===== */
const calFxParticles = [];
let calFxRaf = null;
function fireCalendarCellFx(btn, hasRecord, mini = false) {
  const canvas = document.getElementById("calFxCanvas");
  const card = document.getElementById("calendarCard");
  if (!canvas || !card || !btn) return;
  const cardRect = card.getBoundingClientRect();
  const btnRect = btn.getBoundingClientRect();
  const ox = btnRect.left - cardRect.left + btnRect.width * 0.5;
  const oy = btnRect.top - cardRect.top + btnRect.height * 0.5;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(cardRect.width * dpr) || canvas.height !== Math.round(cardRect.height * dpr)) {
    canvas.width = Math.round(cardRect.width * dpr);
    canvas.height = Math.round(cardRect.height * dpr);
  }

  const palette = hasRecord ? ["#f5ca45", "#e5482f", "#30449e", "#171714"] : ["#30449e", "#f5ca45", "#171714"];
  const count = mini ? 7 : (hasRecord ? 20 : 12);
  calFxParticles.push({
    kind: "ring", x: ox, y: oy, r: mini ? 6 : 8, maxR: mini ? 30 : (hasRecord ? 56 : 38),
    color: hasRecord ? "#e5482f" : "#30449e", life: mini ? 0.75 : 1,
  });
  for (let i = 0; i < count; i += 1) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
    const spd = (mini ? 1.2 : (hasRecord ? 2.4 : 1.7)) + Math.random() * (mini ? 2.0 : 3.8);
    calFxParticles.push({
      kind: i % 3 === 0 ? "star" : "dot",
      x: ox, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - (mini ? 0.6 : 1.1),
      size: (mini ? 1.8 : 2.6) + Math.random() * (mini ? 1.8 : 3.2), rot: Math.random() * Math.PI,
      color: palette[i % palette.length], life: mini ? 0.8 : 1,
    });
  }

  if (!calFxRaf) {
    const ctx = canvas.getContext("2d");
    const stepFx = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cardRect.width, cardRect.height);
      for (let i = calFxParticles.length - 1; i >= 0; i -= 1) {
        const p = calFxParticles[i];
        p.life -= p.kind === "ring" ? 0.055 : 0.036;
        if (p.life <= 0) { calFxParticles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === "ring") {
          const rad = p.r + (p.maxR - p.r) * (1 - Math.pow(p.life, 2));
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.4 * p.life;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.vx *= 0.96; p.rot += 0.16;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.kind === "star") {
            ctx.beginPath();
            for (let k = 0; k < 4; k += 1) {
              const a = (k * Math.PI) / 2;
              ctx.lineTo(Math.cos(a) * p.size * 1.4, Math.sin(a) * p.size * 1.4);
              ctx.lineTo(Math.cos(a + Math.PI / 4) * p.size * 0.45, Math.sin(a + Math.PI / 4) * p.size * 0.45);
            }
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
          }
        }
        ctx.restore();
      }
      if (calFxParticles.length) calFxRaf = window.requestAnimationFrame(stepFx);
      else { ctx.clearRect(0, 0, cardRect.width, cardRect.height); calFxRaf = null; }
    };
    calFxRaf = window.requestAnimationFrame(stepFx);
  }
}

function startTodaySpin() {
  if (!motionEnabled()) return;
  const liveVinyl = calendarGrid.querySelector(".calendar-day.today-live .disc-vinyl");
  if (!liveVinyl) return;
  const liveNum = liveVinyl.querySelector(".disc-num");
  todayLiveContext = window.gsap.context(() => {
    window.gsap.to(liveVinyl, { rotation: "+=360", duration: 4.5, repeat: -1, ease: "none", transformOrigin: "50% 50%" });
    if (liveNum) {
      window.gsap.to(liveNum, { rotation: "-=360", duration: 4.5, repeat: -1, ease: "none", transformOrigin: "50% 50%" });
    }
  }, liveVinyl);
}

function renderCalendarDetail() {
  const dayRecs = records.filter((r) => r.date === selectedCalendarDate);
  const daySong = dailySongFor(selectedCalendarDate);
  const label = formatDate(selectedCalendarDate, { month: "long", day: "numeric", weekday: "short" });

  if (!dayRecs.length) {
    calendarDetail.innerHTML = `
      <div class="day-detail-head"><strong>${escapeHtml(label)}</strong><span>暂无练习</span></div>
      <div class="empty-day">
        <span>这一天还没有压入黑胶</span>
        <button type="button" class="pill-btn yellow sm" data-action="new" data-date="${selectedCalendarDate}">＋ 补记一次</button>
      </div>
    `;
    return;
  }

  const total = dayRecs.reduce((s, r) => s + r.minutes, 0);
  calendarDetail.innerHTML = `
    <div class="day-detail-head"><strong>${escapeHtml(label)}</strong><span>共 ${total} MIN · ${dayRecs.length} 次</span></div>
    <div class="day-session-list">
      ${dayRecs.map((r) => `
        <article class="day-session">
          <span class="mini-vinyl energy-${r.energy}">L!</span>
          <div>
            <strong>${r.minutes}<small>MIN</small>${r.focus ? ` <em class="day-focus-tag">${escapeHtml(r.focus)}</em>` : ""}${r.songBpm ? ` <em class="day-bpm-tag">${r.songBpm} BPM</em>` : ""}</strong>
            <p class="day-skills">${r.skills.map((s) => `${escapeHtml(skillInfo(s).icon)} ${escapeHtml(s)}`).join(" · ")}</p>
            ${r.note ? `<p class="day-note">${escapeHtml(r.note)}</p>` : ""}
          </div>
          <button type="button" data-action="edit" data-id="${escapeHtml(r.id)}">✎</button>
        </article>
      `).join("")}
    </div>
    <div class="sheet-footer-row">
      <button type="button" class="pill-btn yellow sm" data-action="new" data-date="${selectedCalendarDate}">＋ 再记一条</button>
    </div>
  `;
}

function renderInsights() {
  const totalMin = records.reduce((s, r) => s + r.minutes, 0);
  document.querySelector("#totalHoursBadge").textContent = `${(totalMin / 60).toFixed(1)} HRS`;
  document.querySelector("#kpiSessions").textContent = String(records.length);
  document.querySelector("#kpiBestStreak").textContent = `${bestStreakEver()}D`;

  const statsMap = buildSkillStatsMap();
  const ranked = [...statsMap.values()].sort((a, b) => b.totalMinutes - a.totalMinutes || b.sessions - a.sessions);
  const topSkillEl = document.querySelector("#kpiTopSkill");
  if (topSkillEl) topSkillEl.innerHTML = marqueeHtml(ranked.length ? ranked[0].name : "Lock");

  const today = localDate();
  let sum7 = 0;
  for (let off = -6; off <= 0; off += 1) {
    const d = shiftDate(today, off);
    sum7 += records.filter((r) => r.date === d).reduce((s, r) => s + r.minutes, 0);
  }
  document.querySelector("#sparklineTotal").textContent = `7D · ${sum7} MIN`;

  // Always show practiced skills + fill up to 8 clickable CD discs so users can browse elements immediately
  const seen = new Set(ranked.map((r) => r.name));
  const list = [...ranked];
  for (const s of SKILLS) {
    if (list.length >= Math.max(8, ranked.length)) break;
    if (!seen.has(s.name)) {
      list.push({ name: s.name, sessions: 0, totalMinutes: 0, lastDate: "" });
      seen.add(s.name);
    }
  }

  if (!selectedInsightSkill || !seen.has(selectedInsightSkill)) {
    selectedInsightSkill = list[0]?.name || "Lock";
  }

  const maxM = Math.max(30, ...list.map((item) => item.totalMinutes));
  const matrixEl = document.querySelector("#skillMatrix");
  matrixEl.innerHTML = list.map((item) => {
    const info = skillInfo(item.name);
    const pct = item.totalMinutes > 0 ? Math.max(10, Math.round((item.totalMinutes / maxM) * 100)) : 0;
    const isSel = item.name === selectedInsightSkill;
    const barColor = info.accent || "#f5ca45";
    return `
      <button type="button" class="skill-bar-row${isSel ? " active" : ""}" data-cd-skill="${escapeHtml(item.name)}">
        <span class="skill-bar-label"><i>${escapeHtml(info.icon)}</i>${marqueeHtml(item.name, "skill-name-mq")}</span>
        <span class="skill-bar-track"><span class="skill-bar-fill" style="width:${pct}%;background:${barColor}"></span></span>
        <span class="skill-bar-count">${item.totalMinutes > 0 ? `${item.totalMinutes}m` : "0m"}</span>
      </button>
    `;
  }).join("");

  const activePayload = getSkillCDPayload(selectedInsightSkill, statsMap);
  const badge = document.querySelector("#cdStageBadge");
  if (badge) {
    badge.innerHTML = marqueeHtml(`${activePayload.icon} ${activePayload.name.toUpperCase()} · ${activePayload.totalMinutes} MIN`);
  }
  window.LockIn3D?.setSelectedSkillCD?.(activePayload, false);
  applyAutoMarquees(document.querySelector("#history") || document);
}

function renderFilters() {
  const names = [...new Set(records.flatMap((r) => r.skills))];
  if (activeFilter !== ALL_FILTER && !names.includes(activeFilter)) activeFilter = ALL_FILTER;
  const list = [{ name: ALL_FILTER, label: "ALL" }, ...names.map((n) => {
    const info = skillInfo(n);
    return { name: n, label: info.icon === CUSTOM_SKILL_ICON ? n : `${info.icon} ${n}` };
  })];
  filterRow.innerHTML = list.map((f) => `<button class="filter-button${activeFilter === f.name ? " active" : ""}" type="button" data-filter="${escapeHtml(f.name)}">${marqueeHtml(f.label)}</button>`).join("");
  applyAutoMarquees(filterRow);
}

function renderHistory() {
  const visible = activeFilter === ALL_FILTER ? records : records.filter((r) => r.skills.includes(activeFilter));
  if (!visible.length) {
    historyList.innerHTML = '<div class="empty-history"><strong>DROP YOUR FIRST BEAT</strong><button type="button" class="pill-btn yellow" data-view-target="record">＋ 去打卡</button></div>';
    return;
  }
  const seenSongDates = new Set();
  historyList.innerHTML = visible.map((r) => {
    const d = dateFromIso(r.date);
    const dm = `${d.getMonth() + 1}/${d.getDate()}`;
    const wd = new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(d);
    const song = dailySongFor(r.date);
    const music = song && !seenSongDates.has(r.date) ? songCardMarkup(song) : "";
    if (song) seenSongDates.add(r.date);
    return `
      <article class="history-card">
        <div class="history-stamp energy-${r.energy}"><span>L!</span><b>${dm}</b><small>${escapeHtml(wd)}</small></div>
        <div class="history-main">
          <div class="record-meta"><strong>${r.minutes}<small>MIN</small>${r.focus ? ` <em class="day-focus-tag">${escapeHtml(r.focus)}</em>` : ""}${r.songBpm ? ` <em class="day-bpm-tag">${r.songBpm} BPM</em>` : ""}</strong><span>${ENERGY_LEVELS[r.energy - 1].symbol} ${ENERGY_LEVELS[r.energy - 1].short}</span></div>
          <div class="record-skills">${r.skills.map((s) => `<span>${escapeHtml(skillInfo(s).icon)} ${escapeHtml(s)}</span>`).join("")}</div>
          ${r.note ? `<p class="record-note">${escapeHtml(r.note)}</p>` : ""}
        </div>
        <div class="record-actions">
          <button type="button" data-action="edit" data-id="${escapeHtml(r.id)}">✎</button>
          <button type="button" data-action="delete" data-id="${escapeHtml(r.id)}">×</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderAll({ animateCalendar = false, strong = false } = {}) {
  renderStats();
  renderCalendar({ animateStickers: animateCalendar, strong });
  renderInsights();
  renderFilters();
  renderHistory();
  refreshMarquee();
}

function refreshMarquee() {
  if (songUiContext) { songUiContext.revert(); songUiContext = null; }
  if (!motionEnabled()) return;
  songUiContext = window.gsap.context(() => {
    document.querySelectorAll(".marquee-line").forEach((line) => {
      const track = line.querySelector("span");
      if (!track) return;
      window.gsap.set(track, { x: 0 });
      const dist = Math.ceil(track.scrollWidth - line.clientWidth);
      if (dist <= 4) return;
      const tl = window.gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
      tl.to(track, { x: 0, duration: 1.4 })
        .to(track, { x: -dist, duration: Math.max(2.6, dist / 28), ease: "none" })
        .to(track, { x: -dist, duration: 0.6 })
        .set(track, { x: 0 });
    });
  }, document.body);
}

/* ===== Form Actions ===== */
function resetFormState({ keepDate = true } = {}) {
  const date = keepDate ? dateInput.value || localDate() : localDate();
  form.reset();
  dateInput.value = date;
  durationInput.value = "60";
  if (sessionBpmInput) sessionBpmInput.value = "";
  noteInput.value = "";
  selectedSkills = new Set(["Lock", "Groove"]);
  selectedEnergy = 4;
  selectedFocus = "基本功";
  editingId = null;
  editBadge.hidden = true;
  cancelEditButton.hidden = true;
  saveButtonText.textContent = "LOCK IN";
  renderSkillPicker();
  renderEnergyPicker();
  syncDurationPresets();
  syncFocusUI();
  syncRecordBpmUI();
}

function beginEdit(id) {
  const r = records.find((x) => x.id === id);
  if (!r) return;
  closeDaySheet();
  editingId = r.id;
  dateInput.value = r.date;
  durationInput.value = String(r.minutes);
  if (sessionBpmInput) sessionBpmInput.value = r.songBpm ? String(r.songBpm) : "";
  selectedSkills = new Set(r.skills);
  selectedEnergy = r.energy;
  selectedFocus = r.focus || "基本功";
  noteInput.value = r.note || "";
  editBadge.hidden = false;
  cancelEditButton.hidden = false;
  saveButtonText.textContent = "UPDATE";
  renderSkillPicker();
  renderEnergyPicker();
  syncDurationPresets();
  syncFocusUI();
  syncRecordBpmUI();
  switchView("record");
  showToast("✎ 编辑模式");
}

function startNewRecord(date = localDate()) {
  closeDaySheet();
  resetFormState({ keepDate: false });
  dateInput.value = date;
  loadSongIntoForm(date);
  switchView("record");
}

async function removeRecord(id) {
  const r = records.find((x) => x.id === id);
  if (!r) return;
  const ok = await openConfirmDialog({ title: "删除练习记录？", body: `删除 ${formatDate(r.date)}（${r.minutes} 分钟）的打卡记录？`, okText: "删除", danger: true });
  if (!ok) return;
  records = records.filter((x) => x.id !== id);
  saveRecords();
  renderAll({ animateCalendar: true });
  showToast("× 已删除");
}

function showToast(msg) {
  window.clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2000);
}

function animatePress(el) {
  if (!motionEnabled() || !el) return;
  window.gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.45)", overwrite: true, clearProps: "transform" });
}

/* ===== Demo Seeder ===== */
function loadDemoData() {
  const today = localDate();
  const sample = [
    { offset: 0, min: 65, skills: ["Lock", "Point", "Wrist Roll", "Double Lock"], energy: 5, note: "2/4 拍 Lock 定点很干净，118 BPM 跑了 freestyle。", song: { title: "Give Up The Funk", artist: "Parliament", bpm: 112 } },
    { offset: -1, min: 45, skills: ["Groove", "Scooby Doo", "Up Lock"], energy: 4, note: "重点磨了 Scooby Doo 脚下弹性与 Up Lock 衔接。", song: { title: "Super Freak", artist: "Rick James", bpm: 132 } },
    { offset: -2, min: 50, skills: ["Stop & Go", "Skeeter Rabbit", "Lock"], energy: 4, note: "Stop & Go 转身收核心接 Skeeter Rabbit 滑步。", song: { title: "Get Down On It", artist: "Kool & The Gang", bpm: 111 } },
    { offset: -3, min: 35, skills: ["Wrist Roll", "Point", "Pace"], energy: 3, note: "热身 + 基础手腕发力与 Pace 切拍控制。", song: { title: "Le Freak", artist: "CHIC", bpm: 118 } },
    { offset: -5, min: 80, skills: ["Freestyle", "Groove", "Leo Walk", "Alpha"], energy: 5, note: "和舞友 cypher 了一小时，Leo Walk + Alpha 炸点拉满！", song: { title: "Boogie Wonderland", artist: "Earth, Wind & Fire", bpm: 131 } },
    { offset: -7, min: 40, skills: ["Lock", "Pimp Walk", "Which-a-Way"], energy: 3, note: "慢速 96 BPM 拆解步法与律动细节。", song: { title: "Flash Light", artist: "Parliament", bpm: 108 } },
  ];
  sample.forEach((item) => {
    const date = shiftDate(today, item.offset);
    dailySongs[date] = normalizeDailySong({ title: item.song.title, artist: item.song.artist, bpm: item.song.bpm, coverUrl: DEFAULT_ALBUM_COVER, url: "" }, date);
    records.push({
      id: createId(), date, minutes: item.min, skills: item.skills, energy: item.energy,
      songTitle: item.song.title, songArtist: item.song.artist, songCoverUrl: DEFAULT_ALBUM_COVER, songUrl: "", songBpm: item.song.bpm,
      note: item.note, createdAt: new Date(Date.now() + item.offset * 86400_000).toISOString(),
    });
  });
  records.sort(sortRecords);
  saveDailySongs(); saveRecords();
  selectedCalendarDate = today;
  calendarCursor = monthStart(new Date());
  renderAll({ animateCalendar: true, strong: true });
  playStampCelebration("6 SESSIONS LOADED");
  window.LockIn3D?.triggerLockBurst?.();
  haptic([15, 30, 15]);
}

/* ===== 4-Tab Navigation + Animate-UI Spring TabsContents (stiffness: 300, damping: 32, bounce: 0, restDelta: 0.01) ===== */
const tabsTrack = document.querySelector("#tabsTrack");
const viewEls = document.querySelectorAll(".view");
const navItems = document.querySelectorAll(".nav-item");
const navIndicator = document.querySelector("#navIndicator");
const VIEW_ORDER = ["calendar", "studio", "record", "history"];

const TAB_SPRING_CFG = { stiffness: 300, damping: 32, restDelta: 0.01 };
const tabSpring = { x: 0, v: 0, target: 0 };
const navSpringX = { x: 0, v: 0, target: 0 };
const navSpringW = { x: 0, v: 0, target: 0 };
let springRafId = null;
let springLastTs = 0;

function applyTabSpringDom() {
  if (tabsTrack) {
    tabsTrack.style.transform = `translate3d(${(-tabSpring.x * 25).toFixed(4)}%, 0, 0)`;
  }
  if (navIndicator && navSpringW.x > 0) {
    navIndicator.style.width = `${navSpringW.x.toFixed(2)}px`;
    navIndicator.style.transform = `translate3d(${navSpringX.x.toFixed(2)}px, 0, 0)`;
  }
}

function stepSpringAxis(s, dt, restPos, restVel) {
  const half = dt * 0.5;
  for (let i = 0; i < 2; i += 1) {
    const acc = TAB_SPRING_CFG.stiffness * (s.target - s.x) - TAB_SPRING_CFG.damping * s.v;
    s.v += acc * half;
    s.x += s.v * half;
  }
  if (Math.abs(s.target - s.x) < restPos && Math.abs(s.v) < restVel) {
    s.x = s.target;
    s.v = 0;
    return false;
  }
  return true;
}

function runSpringLoop(ts) {
  springRafId = null;
  const dt = springLastTs ? Math.min(0.032, (ts - springLastTs) / 1000) : 0.016;
  springLastTs = ts;
  const activeTab = stepSpringAxis(tabSpring, dt, 0.0005, 0.003);
  const activeNavX = stepSpringAxis(navSpringX, dt, TAB_SPRING_CFG.restDelta, 0.08);
  const activeNavW = stepSpringAxis(navSpringW, dt, TAB_SPRING_CFG.restDelta, 0.08);
  applyTabSpringDom();
  if (activeTab || activeNavX || activeNavW) {
    springRafId = window.requestAnimationFrame(runSpringLoop);
  } else {
    springLastTs = 0;
  }
}

function ensureSpringLoop() {
  if (!springRafId) {
    springLastTs = 0;
    springRafId = window.requestAnimationFrame(runSpringLoop);
  }
}

function positionNavIndicator(target, immediate = false) {
  const btn = [...navItems].find((el) => el.dataset.viewTarget === target);
  if (!btn || !navIndicator) return;
  const x = btn.offsetLeft - 12;
  const w = btn.offsetWidth;
  navSpringX.target = x;
  navSpringW.target = w;
  if (immediate || !motionEnabled() || navSpringW.x === 0) {
    navSpringX.x = x; navSpringX.v = 0;
    navSpringW.x = w; navSpringW.v = 0;
    applyTabSpringDom();
  } else {
    ensureSpringLoop();
  }
}

function animateTabChoreography(target) {
  if (!motionEnabled()) return;
  if (target === "calendar") {
    window.gsap.fromTo(".quick-stats-ribbon article", { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, stagger: 0.045, ease: "back.out(1.4)", clearProps: "transform,opacity,visibility" });
  } else if (target === "studio") {
    window.gsap.fromTo("#studio .compact-card", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity,visibility" });
  } else if (target === "record") {
    window.gsap.fromTo("#skillPicker .skill-chip", { scale: 0.88, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.24, stagger: 0.02, ease: "back.out(1.4)", clearProps: "transform,opacity,visibility" });
  } else if (target === "history") {
    window.gsap.fromTo(".kpi-tile", { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.26, stagger: 0.045, ease: "back.out(1.4)", clearProps: "transform,opacity,visibility" });
    window.gsap.fromTo(".skill-bar-fill", { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.44, stagger: 0.045, ease: "power3.out", clearProps: "transform" });
  }
}

function switchView(name, { skipMotion = false } = {}) {
  const nextIdx = VIEW_ORDER.indexOf(name);
  const targetIdx = nextIdx >= 0 ? nextIdx : 0;
  const target = VIEW_ORDER[targetIdx];
  activeView = target;

  viewEls.forEach((el) => {
    const isAct = el.dataset.view === target;
    el.classList.toggle("active", isAct);
    el.setAttribute("aria-hidden", isAct ? "false" : "true");
  });
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.viewTarget === target));

  tabSpring.target = targetIdx;
  if (skipMotion || !motionEnabled()) {
    tabSpring.x = targetIdx;
    tabSpring.v = 0;
    positionNavIndicator(target, true);
  } else {
    positionNavIndicator(target, false);
    ensureSpringLoop();
  }

  window.scrollTo({ top: 0, behavior: "auto" });
  window.LockIn3D?.setActiveTab?.(target);
  window.PrismHoloPack?.setVisible?.(target === "studio" && document.querySelector("#studio")?.classList.contains("combo-mode"));
  if (!skipMotion) animateTabChoreography(target);
  window.requestAnimationFrame(() => {
    refreshMarquee();
    applyAutoMarquees(document);
  });
}

window.addEventListener("resize", () => {
  positionNavIndicator(activeView, true);
  applyAutoMarquees(document);
});

/* ===== Native JSON Export / Import ===== */
async function exportBackupJson() {
  const fileName = `lock-in-backup-${localDate()}.json`;
  let customCards = [];
  try { customCards = JSON.parse(localStorage.getItem("lock-in-custom-cards-v1") || "[]"); } catch {}
  const content = JSON.stringify({ app: "LOCK IN", version: 6, exportedAt: new Date().toISOString(), customSkills, customCards, dailySongs, records }, null, 2);
  if (isNativeEnv && mediaStoreSaver?.saveJsonFile) {
    try {
      const res = await mediaStoreSaver.saveJsonFile({ content, fileName });
      haptic(15);
      showToast(`✓ 已导出到 ${res?.path || "Download/LOCK IN"}`);
      return;
    } catch {}
  }
  if (window.LockInPWA?.isIOS && window.LockInPWA?.shareJsonBackup) {
    const shared = await window.LockInPWA.shareJsonBackup(fileName, content);
    if (shared) {
      showToast("✓ 已调起系统保存 / 分享");
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = fileName; a.click();
  URL.revokeObjectURL(url);
  showToast("⇩ 已导出 JSON");
}

/* ===== Event Bindings ===== */
headerDemoBtn?.addEventListener("click", loadDemoData);

durationPresets?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-min]");
  if (!btn) return;
  durationInput.value = btn.dataset.min;
  syncDurationPresets();
  animatePress(btn);
  haptic(8);
});
durationInput.addEventListener("input", syncDurationPresets);

skillPicker.addEventListener("click", (e) => {
  const add = e.target.closest("button[data-action='add-custom']");
  if (add) {
    customSkillMessage.textContent = "";
    customSkillInput.value = "";
    renderCustomSkillList();
    customSkillDialog.showModal();
    return;
  }
  const btn = e.target.closest("button[data-skill]");
  if (!btn) return;
  const s = btn.dataset.skill;
  if (selectedSkills.has(s)) selectedSkills.delete(s); else selectedSkills.add(s);
  renderSkillPicker();
  haptic(8);
  animatePress([...skillPicker.querySelectorAll("button[data-skill]")].find((i) => i.dataset.skill === s));
});

energyPicker.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-energy]");
  if (!btn) return;
  selectedEnergy = Number(btn.dataset.energy);
  renderEnergyPicker();
  haptic(10);
  animatePress(energyPicker.querySelector(`[data-energy="${selectedEnergy}"]`));
});

calendarGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-date]");
  if (!btn) return;
  const hasRecord = btn.classList.contains("has-record");
  const isOutside = btn.dataset.outside === "1";
  btn.classList.remove("cal-pop");
  void btn.offsetWidth;
  btn.classList.add("cal-pop");
  fireCalendarCellFx(btn, hasRecord);
  window.LockInLab?.playScratchClick?.(hasRecord);
  if (hasRecord) window.LockInStageBG?.pulseHero?.("#f5ca45");
  animatePress(btn);
  haptic(hasRecord ? [10, 18] : 8);
  const targetDate = btn.dataset.date;
  window.setTimeout(() => {
    if (isOutside) calendarCursor = monthStart(dateFromIso(targetDate));
    openDaySheet(targetDate);
  }, 140);
});

calendarDetail.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "new") startNewRecord(btn.dataset.date);
  if (btn.dataset.action === "edit") beginEdit(btn.dataset.id);
});

document.querySelector("#skillMatrix")?.addEventListener("click", (e) => {
  const row = e.target.closest("button[data-cd-skill]");
  if (!row) return;
  const skillName = row.dataset.cdSkill;
  haptic(10);
  animatePress(row);
  selectInsightSkill(skillName, { animate: true });
  window.LockInLab?.playScratchClick?.(true);
});

document.querySelector("#historySubTabs")?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-sub]");
  if (!btn) return;
  const sub = btn.dataset.sub;
  document.querySelectorAll("#historySubTabs .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
  document.querySelectorAll("#history .sub-pane").forEach((p) => {
    const active = p.dataset.subPane === sub;
    p.classList.toggle("active", active);
    if (active && motionEnabled()) {
      window.gsap.fromTo(p, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25, clearProps: "transform,opacity,visibility" });
    }
  });
  if (sub === "insights") window.LockIn3D?.setActiveTab?.("history");
  haptic(8);
});

filterRow.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  renderFilters();
  renderHistory();
});

historyList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "edit") beginEdit(btn.dataset.id);
  if (btn.dataset.action === "delete") removeRecord(btn.dataset.id);
});

document.querySelector("#prevMonth").addEventListener("click", (e) => {
  animatePress(e.currentTarget);
  calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
  renderCalendar({ animateStickers: true });
});
document.querySelector("#nextMonth").addEventListener("click", (e) => {
  animatePress(e.currentTarget);
  calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
  renderCalendar({ animateStickers: true });
});
document.querySelector("#todayMonth").addEventListener("click", (e) => {
  animatePress(e.currentTarget);
  calendarCursor = monthStart(new Date());
  selectedCalendarDate = localDate();
  renderCalendar({ animateStickers: true, strong: true });
  window.LockIn3D?.triggerLockBurst?.();
  window.LockInStageBG?.pulseHero?.("#f5ca45");
  window.LockInLab?.playScratchClick?.(true);
  haptic([10, 18]);
});

customSkillForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = cleanSkillName(customSkillInput.value);
  if (!name) { customSkillMessage.textContent = "请输入名称"; return; }
  if (selectableSkills().some((s) => s.name.toLocaleLowerCase() === name.toLocaleLowerCase())) { customSkillMessage.textContent = "已存在"; return; }
  if (customSkills.length >= CUSTOM_SKILL_LIMIT) { customSkillMessage.textContent = `最多 ${CUSTOM_SKILL_LIMIT} 个`; return; }
  customSkills.push(name);
  selectedSkills.add(name);
  saveCustomSkills();
  renderSkillPicker();
  renderCustomSkillList();
  document.getElementById("prismStudioFrame")?.contentWindow?.postMessage({ type: "lockin-sync-skills" }, "*");
  customSkillDialog.close();
  showToast(`✣ 已添加 ${name}`);
});

customSkillList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-remove-custom]");
  if (!btn) return;
  const name = btn.dataset.removeCustom;
  if (!(await openConfirmDialog({ title: `移除“${name}”？`, body: "历史练习记录中的标签会保留。", okText: "移除" }))) return;
  customSkills = customSkills.filter((x) => x !== name);
  selectedSkills.delete(name);
  saveCustomSkills();
  renderCustomSkillList();
  renderSkillPicker();
  renderFilters();
  renderHistory();
  document.getElementById("prismStudioFrame")?.contentWindow?.postMessage({ type: "lockin-sync-skills" }, "*");
});
document.querySelector("#closeCustomSkill").addEventListener("click", () => customSkillDialog.close());
document.querySelector("#openCardStudioBtn")?.addEventListener("click", () => {
  const draftName = cleanSkillName(customSkillInput.value);
  customSkillDialog.close();
  switchView("studio");
  window.LockInLab?.openStudioSubTab?.("craft");
  if (draftName) {
    window.setTimeout(() => {
      document.getElementById("prismStudioFrame")?.contentWindow?.postMessage({ type: "lockin-prefill-custom-card", name: draftName }, "*");
    }, 80);
  }
});

focusPicker?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-focus]");
  if (!btn) return;
  selectedFocus = btn.dataset.focus;
  syncFocusUI();
  animatePress(btn);
  haptic(8);
});

recordBpmRow?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-rec-bpm]");
  if (!btn || !sessionBpmInput) return;
  const val = btn.dataset.recBpm;
  sessionBpmInput.value = sessionBpmInput.value === val ? "" : val;
  syncRecordBpmUI();
  animatePress(btn);
  haptic(8);
});
sessionBpmInput?.addEventListener("input", syncRecordBpmUI);

quickNoteTags?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-note-tag]");
  if (!btn) return;
  const tag = btn.dataset.noteTag;
  const cur = noteInput.value.trim();
  if (!cur.includes(tag)) {
    noteInput.value = cur ? `${cur} · ${tag}` : tag;
  }
  animatePress(btn);
  haptic(8);
});

cancelEditButton.addEventListener("click", () => resetFormState());

document.addEventListener("error", (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && img.dataset.fallbackApplied !== "true" && img.matches("[data-album-cover], #songCover")) {
    img.dataset.fallbackApplied = "true";
    img.src = DEFAULT_ALBUM_COVER;
  }
}, true);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const minutes = Number(durationInput.value);
  const bpm = sessionBpmInput?.value ? Number(sessionBpmInput.value) : null;

  if (!selectedSkills.size) { formMessage.textContent = "请至少选择一个动作"; return; }
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 480) { formMessage.textContent = "时长需为 5–480 分钟"; return; }
  if (bpm !== null && (!Number.isInteger(bpm) || bpm < 40 || bpm > 240)) { formMessage.textContent = "BPM 需为 40–240"; return; }

  const prev = editingId ? records.find((r) => r.id === editingId) : null;
  const record = {
    id: prev?.id || createId(), date: dateInput.value, minutes, skills: [...selectedSkills], energy: selectedEnergy,
    focus: selectedFocus || "基本功",
    songTitle: prev?.songTitle || "", songArtist: prev?.songArtist || "", songCoverUrl: prev?.songCoverUrl || "",
    songUrl: prev?.songUrl || "", songBpm: bpm, note: noteInput.value.trim().slice(0, 300),
    createdAt: prev?.createdAt || new Date().toISOString(), updatedAt: prev ? new Date().toISOString() : undefined,
  };

  records = prev ? records.map((x) => (x.id === prev.id ? record : x)) : [record, ...records];
  records.sort(sortRecords);
  saveRecords();

  selectedCalendarDate = record.date;
  calendarCursor = monthStart(dateFromIso(record.date));
  const wasEdit = Boolean(prev);
  resetFormState({ keepDate: true });
  dateInput.value = record.date;
  formMessage.textContent = "";

  switchView("calendar");
  renderAll({ animateCalendar: true, strong: true });
  playStampCelebration(wasEdit ? "SESSION UPDATED" : `${record.minutes} MIN · ${record.skills[0].toUpperCase()}`);
  window.LockIn3D?.triggerLockBurst?.();
  haptic([18, 30, 22]);
});

document.querySelector("#exportButton").addEventListener("click", exportBackupJson);
document.querySelector("#importInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const imp = JSON.parse(await file.text());
    const incoming = Array.isArray(imp) ? imp : imp.records;
    if (!Array.isArray(incoming) || !incoming.every(isRecord)) throw new Error("invalid");
    const ids = new Set(records.map((r) => r.id));
    const additions = incoming.filter((r) => !ids.has(r.id)).map(normalizeRecord);
    records = [...records, ...additions].sort(sortRecords);
    if (imp.dailySongs && typeof imp.dailySongs === "object") {
      Object.entries(imp.dailySongs).forEach(([d, s]) => {
        const n = normalizeDailySong(s, d);
        if (n) dailySongs[d] = n;
      });
    }
    if (Array.isArray(imp.customCards)) {
      try { localStorage.setItem("lock-in-custom-cards-v1", JSON.stringify(imp.customCards.slice(0, 20))); } catch {}
      document.getElementById("prismPackFrame")?.contentWindow?.postMessage({ type: "lockin-reload-pool" }, "*");
      document.getElementById("prismStudioFrame")?.contentWindow?.postMessage({ type: "lockin-sync-skills" }, "*");
    }
    saveDailySongs(); saveRecords();
    renderAll({ animateCalendar: true });
    showToast(additions.length ? `⇧ 导入 ${additions.length} 条记录` : "✓ 数据已是最新");
  } catch { showToast("! 备份文件无效"); }
  finally { e.target.value = ""; }
});

document.querySelector(".bottom-nav").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-view-target]");
  if (!btn) return;
  haptic(8);
  animatePress(btn);
  switchView(btn.dataset.viewTarget);
});
document.addEventListener("click", (e) => {
  const ctrl = e.target.closest("[data-view-target]");
  if (!ctrl || ctrl.closest(".bottom-nav")) return;
  if (ctrl.tagName === "A") e.preventDefault();
  haptic(8);
  switchView(ctrl.dataset.viewTarget);
});

window.addEventListener("message", (e) => {
  if (!e.data || typeof e.data !== "object") return;
  if (e.data.type === "lockin-apply-combo" && Array.isArray(e.data.skills) && e.data.skills.length) {
    window.LockInApp?.prefillFromLab?.({
      minutes: null,
      bpm: window.LockInLab?.getBpm?.() || 112,
      skills: e.data.skills,
    });
  } else if (e.data.type === "lockin-custom-cards-updated") {
    const addedName = cleanSkillName(e.data.cardName || "");
    if ((e.data.action === "add" || e.data.action === "update") && addedName) {
      const exists = selectableSkills().some((s) => s.name.toLocaleLowerCase() === addedName.toLocaleLowerCase());
      if (!exists && customSkills.length < CUSTOM_SKILL_LIMIT) {
        customSkills.push(addedName);
        saveCustomSkills();
        renderSkillPicker();
        renderFilters();
        renderInsights();
      }
    }
    document.getElementById("prismPackFrame")?.contentWindow?.postMessage({ type: "lockin-reload-pool" }, "*");
  }
});

window.LockInApp = {
  getSelectableSkills: selectableSkills,
  sync3D: sync3DStage,
  prefillFromLab({ minutes, bpm, skills }) {
    resetFormState({ keepDate: false });
    if (minutes) durationInput.value = String(minutes);
    if (bpm && sessionBpmInput) sessionBpmInput.value = String(bpm);
    if (Array.isArray(skills) && skills.length) { selectedSkills = new Set(skills); renderSkillPicker(); }
    syncDurationPresets();
    syncRecordBpmUI();
    switchView("record");
    showToast("✓ 已从 Funk Lab 带入");
  },
};

/* ===== Boot ===== */
renderSkillPicker();
renderEnergyPicker();
syncDurationPresets();
syncFocusUI();
syncRecordBpmUI();
renderAll({ animateCalendar: true });
switchView("calendar", { skipMotion: true });
