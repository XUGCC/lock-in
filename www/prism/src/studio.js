/**
 * LOCK IN × PRISM — 自制卡片工作台逻辑（零竖滑 3 标签版 + 正常比例预览 + 超长字自动轮播）
 */
import { CARD_POOL, RARITY_META } from './cards-config.js';
import {
  CUSTOM_CARD_LIMIT,
  TAG_PRESETS,
  PRESET_META,
  ALL_MODELS,
  getModelById,
  escapeHtml,
  cleanText,
  loadCustomCardConfigs,
  saveCustomCardConfigs,
  loadCustomSkillNames,
  materializeCustomCard,
} from './custom-cards.js?v=46';
import { createSoundController } from './sound.js';

const $ = (sel) => document.querySelector(sel);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const previewStage = $('#previewStage');
const previewCardMount = $('#previewCardMount');
const poolCountBadge = $('#poolCountBadge');
const previewRarityBadge = $('#previewRarityBadge');
const newCardBtn = $('#newCardBtn');
const panelTabs = $('#panelTabs');
const pendingSkillsBar = $('#pendingSkillsBar');
const pendingSkillChips = $('#pendingSkillChips');
const cardNameInput = $('#cardNameInput');
const cardTagInput = $('#cardTagInput');
const tagPresetsEl = $('#tagPresets');
const cardTraitInput = $('#cardTraitInput');
const studioMsg = $('#studioMsg');
const combinerTabs = $('#combinerTabs');
const frameCurrentName = $('#frameCurrentName');
const windowCurrentName = $('#windowCurrentName');
const modelCurrentName = $('#modelCurrentName');
const presetGrid = $('#presetGrid');
const customCountNum = $('#customCountNum');
const myPoolList = $('#myPoolList');
const randomComboBtn = $('#randomComboBtn');
const saveCardBtn = $('#saveCardBtn');
const studioToast = $('#studioToast');

const sound = createSoundController();
const OFFICIAL_NAME_SET = new Set(CARD_POOL.map((c) => c.name.toLocaleLowerCase()));

let customCards = loadCustomCardConfigs();
let activePanel = 'text'; // 'text' | 'look' | 'pool'
let activePart = 'frame'; // 'frame' | 'window' | 'model'
let editingId = null;
let toastTimer = null;

const draft = {
  name: '',
  tag: 'CUSTOM',
  trait: '',
  frameId: 'lock',
  windowId: 'lock',
  modelId: 'lock',
};

let cardEl = null;
let charPopEl = null;
let lastRenderedModelId = null;
let pupilEls = [];
let eyeEls = [];

// 预加载全部 24 款 3D 模型贴图，切换零延迟无卡顿
const preloadedModelImgs = ALL_MODELS.map((m) => {
  const img = new Image();
  img.src = m.character.image;
  img.decode?.().catch(() => {});
  return img;
});
void preloadedModelImgs;
let pointerActive = false;
let targetHx = 0.5;
let targetHy = 0.5;
let curHx = 0.5;
let curHy = 0.5;
let nextBlinkAt = performance.now() + 1800;

function showToast(msg) {
  studioToast.textContent = msg;
  studioToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => studioToast.classList.remove('show'), 2100);
}

/* ---------- 超长名称/描述自动无缝轮播 ---------- */
function mqSpan(text) {
  const safe = escapeHtml(text || '');
  return `<span class="mq-box"><span class="mq-track"><span class="mq-orig">${safe}</span></span></span>`;
}

function applyMarquees(root = document) {
  requestAnimationFrame(() => {
    root.querySelectorAll('.mq-box').forEach((box) => {
      if (box.offsetWidth <= 0) return;
      const track = box.querySelector('.mq-track');
      const orig = box.querySelector('.mq-orig');
      if (!track || !orig) return;
      box.classList.remove('is-marquee');
      track.querySelectorAll('.mq-dup').forEach((d) => d.remove());
      if (orig.scrollWidth > box.clientWidth + 2) {
        const dup = document.createElement('span');
        dup.className = 'mq-dup';
        dup.setAttribute('aria-hidden', 'true');
        dup.textContent = orig.textContent;
        track.appendChild(dup);
        const shift = Math.ceil(orig.offsetWidth + 20);
        box.style.setProperty('--mq-shift', `${shift}px`);
        box.style.setProperty('--mq-dur', `${Math.max(4.5, shift / 26).toFixed(2)}s`);
        box.classList.add('is-marquee');
      }
    });
  });
}

/* ---------- 精准适配预览舞台的正常 1:1.4 卡面尺寸 ---------- */
function syncPreviewCardSize() {
  const rect = previewStage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const availH = Math.max(180, rect.height - 54);
  const availW = Math.max(140, rect.width - 48);
  const cardW = Math.floor(Math.min(220, availW * 0.62, availH / 1.4));
  previewCardMount.style.setProperty('--card-w', `${cardW}px`);
  previewCardMount.style.setProperty('--card-h', `${Math.round(cardW * 1.4)}px`);
  previewCardMount.style.setProperty('--pack-w', `${Math.round(cardW / 0.84)}px`);
  applyMarquees(previewCardMount);
}
new ResizeObserver(syncPreviewCardSize).observe(previewStage);

/* ---------- 原版角色骨骼 & 卡牌 DOM 构建 ---------- */
function eyeSvg() {
  return `<svg class="rig-pupil" viewBox="0 0 24 28" aria-hidden="true">
    <ellipse cx="12" cy="14" rx="9.5" ry="11.5" fill="#1b1417"/>
    <circle cx="8.5" cy="9.5" r="3.3" fill="#ffffff"/>
    <circle cx="15.5" cy="18.2" r="1.4" fill="#ffffff" fill-opacity="0.85"/>
  </svg>`;
}

function mouthSvg() {
  return `<svg viewBox="0 0 28 14" width="100%" height="100%" aria-hidden="true">
    <path d="M4 4.5 Q14 13 24 4.5" fill="none" stroke="#1b1417" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
}

function buildRigMarkup(rig) {
  const body = `<img class="char-body" src="${rig.image}" alt="">`;
  if (rig.rigged === false) return body;
  const eyeL = `<i class="rig-eye" style="left:${rig.eyeLeft.x}%;top:${rig.eyeLeft.y}%;width:${rig.eyeLeft.size}%">${eyeSvg()}</i>`;
  const eyeR = `<i class="rig-eye" style="left:${rig.eyeRight.x}%;top:${rig.eyeRight.y}%;width:${rig.eyeRight.size}%">${eyeSvg()}</i>`;
  const mouth = `<i class="rig-mouth" style="left:${rig.mouth.x}%;top:${rig.mouth.y}%;width:${rig.mouth.width}%">${mouthSvg()}</i>`;
  return body + eyeL + eyeR + mouth;
}

function buildPreviewCardDef() {
  const editIndex = editingId ? customCards.findIndex((c) => c.id === editingId) : customCards.length;
  return materializeCustomCard(
    {
      id: editingId || 'preview',
      name: cleanText(draft.name, 24) || 'My Move',
      tag: cleanText(draft.tag, 12).toUpperCase() || 'CUSTOM',
      trait: cleanText(draft.trait, 36) || '自制元素 · Custom Move',
      frameId: draft.frameId,
      windowId: draft.windowId,
      modelId: draft.modelId,
    },
    Math.max(0, editIndex)
  );
}

function ensurePreviewCardShell() {
  if (cardEl) return;
  const el = document.createElement('div');
  el.className = 'card rarity-ultra settled revealed front-visible';
  el.innerHTML =
    `<i class="card-edge"></i><i class="card-edge"></i><i class="card-edge"></i>` +
    `<div class="card-face">` +
    `<i class="card-inner-bevel"></i>` +
    `<div class="art-window"><i class="art-vignette"></i><i class="art-floor-shadow"></i></div>` +
    `<i class="foil-holo"></i><i class="foil-glare"></i>` +
    `<div class="card-plaque">` +
    `<div class="card-head-row">` +
    `<b class="card-title"></b>` +
    `<span class="card-tag"></span>` +
    `</div>` +
    `<p class="card-trait"></p>` +
    `<div class="card-foot-row">` +
    `<span class="card-serial"></span>` +
    `<span class="card-rarity"></span>` +
    `</div>` +
    `</div>` +
    `<i class="foil-clearcoat"></i>` +
    `</div>` +
    `<div class="char-pop"></div>`;

  previewCardMount.innerHTML = '';
  previewCardMount.appendChild(el);
  cardEl = el;
  charPopEl = el.querySelector('.char-pop');
}

function renderPreviewCard({ animate = false } = {}) {
  ensurePreviewCardShell();
  const def = buildPreviewCardDef();
  const meta = RARITY_META[def.rarity] || RARITY_META.common;

  cardEl.className = `card rarity-${def.rarity} settled revealed front-visible`;
  cardEl.style.setProperty('--card-frame-bg', def.frameBg);
  cardEl.style.setProperty('--card-plaque-bg', def.plaqueBg);
  cardEl.style.setProperty('--card-edge-color', def.edgeColor);
  cardEl.style.setProperty('--card-text-color', def.textColor);
  cardEl.style.setProperty('--card-window-bg', def.windowBg);
  cardEl.style.setProperty('--aura-color', meta.aura);

  const titleEl = cardEl.querySelector('.card-title');
  const tagEl = cardEl.querySelector('.card-tag');
  const traitEl = cardEl.querySelector('.card-trait');
  const serialEl = cardEl.querySelector('.card-serial');
  const rarityEl = cardEl.querySelector('.card-rarity');
  if (titleEl) titleEl.innerHTML = mqSpan(def.name);
  if (tagEl) tagEl.textContent = def.tag;
  if (traitEl) traitEl.innerHTML = mqSpan(def.trait);
  if (serialEl) serialEl.textContent = `NO. ${def.serial}`;
  if (rarityEl) rarityEl.innerHTML = `<i class="rarity-gems">${escapeHtml(def.rarityMark)}</i> ${escapeHtml(def.rarityLabel)}`;

  // 仅当模型确实改变时原地更新 .char-pop，彻底消除重建 DOM 与 3D 透视跳变！
  if (lastRenderedModelId !== draft.modelId) {
    lastRenderedModelId = draft.modelId;
    charPopEl.innerHTML = buildRigMarkup(def.character);
    pupilEls = [...charPopEl.querySelectorAll('.rig-pupil')];
    eyeEls = [...charPopEl.querySelectorAll('.rig-eye')];
    if (animate) {
      charPopEl.classList.remove('model-swap');
      void charPopEl.offsetWidth;
      charPopEl.classList.add('model-swap');
    }
  }

  previewRarityBadge.textContent = `${def.rarityMark} ${def.rarityLabel}`;
  poolCountBadge.textContent = customCards.length
    ? `卡池 ${CARD_POOL.length}+${customCards.length}`
    : `卡池 ${CARD_POOL.length} 张`;
  frameCurrentName.textContent = PRESET_META[draft.frameId]?.frameLabel || draft.frameId;
  windowCurrentName.textContent = PRESET_META[draft.windowId]?.windowLabel || draft.windowId;
  modelCurrentName.textContent = getModelById(draft.modelId)?.label || draft.modelId;

  syncPreviewCardSize();
}

function updatePreviewTextOnly() {
  if (!cardEl) {
    renderPreviewCard();
    return;
  }
  const def = buildPreviewCardDef();
  const titleEl = cardEl.querySelector('.card-title');
  const tagEl = cardEl.querySelector('.card-tag');
  const traitEl = cardEl.querySelector('.card-trait');
  if (titleEl) titleEl.innerHTML = mqSpan(def.name);
  if (tagEl) tagEl.textContent = def.tag;
  if (traitEl) traitEl.innerHTML = mqSpan(def.trait);
  applyMarquees(cardEl);
}

/* ---------- 实时 3D 倾斜、全息反光与眼神追踪 ---------- */
function tickPreview(now) {
  if (cardEl) {
    const t = now * 0.001;
    const goalX = pointerActive ? targetHx : 0.5 + Math.sin(t * 1.05) * 0.22;
    const goalY = pointerActive ? targetHy : 0.5 + Math.cos(t * 0.78) * 0.14;
    curHx += (goalX - curHx) * 0.14;
    curHy += (goalY - curHy) * 0.14;

    const dx = curHx - 0.5;
    const dy = curHy - 0.5;
    const rx = -dy * 22;
    const ry = dx * 26;
    const hyp = Math.min(1, Math.hypot(dx * 2, dy * 2));

    cardEl.style.transform = `translate3d(0, ${Math.sin(t * 1.9) * 3}px, 24px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    cardEl.style.setProperty('--px', (curHx * 100).toFixed(1));
    cardEl.style.setProperty('--py', (curHy * 100).toFixed(1));
    cardEl.style.setProperty('--hyp', hyp.toFixed(3));

    const eyeTx = clamp(dx * 5.2, -2.8, 2.8);
    const eyeTy = clamp(dy * 4.4, -2.4, 2.4);
    for (const p of pupilEls) {
      p.style.transform = `translate(${eyeTx.toFixed(2)}px, ${eyeTy.toFixed(2)}px)`;
    }

    if (now >= nextBlinkAt && eyeEls.length) {
      nextBlinkAt = now + 2200 + Math.random() * 2800;
      for (const eye of eyeEls) {
        eye.animate(
          [{ scale: '1 1' }, { scale: '1 0.08' }, { scale: '1 1' }],
          { duration: 165, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' }
        );
      }
    }
  }
  requestAnimationFrame(tickPreview);
}

previewStage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  pointerActive = true;
  updatePointer(e);
});
previewStage.addEventListener('pointermove', (e) => {
  if (!pointerActive && e.pointerType === 'touch') return;
  pointerActive = true;
  updatePointer(e);
});
previewStage.addEventListener('pointerup', () => { pointerActive = false; });
previewStage.addEventListener('pointercancel', () => { pointerActive = false; });
previewStage.addEventListener('pointerleave', () => { pointerActive = false; });

function updatePointer(e) {
  const rect = previewStage.getBoundingClientRect();
  targetHx = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
  targetHy = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
}

/* ---------- 横向滑轨交互增强（手机原生横滑 + 电脑按住拖/滚轮横滑） ---------- */
function enableHorizontalRail(el) {
  if (!el) return;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startScrollLeft = 0;

  el.addEventListener('wheel', (e) => {
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startScrollLeft = el.scrollLeft;
    el.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    el.scrollLeft = startScrollLeft - dx;
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('is-dragging');
    if (moved) {
      el.dataset.justDragged = '1';
      setTimeout(() => { delete el.dataset.justDragged; }, 60);
    }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  el.addEventListener('click', (e) => {
    if (el.dataset.justDragged === '1') {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}

enableHorizontalRail(tagPresetsEl);
enableHorizontalRail(presetGrid);
enableHorizontalRail(myPoolList);
enableHorizontalRail(pendingSkillChips);

function scrollActivePresetIntoView(smooth = true) {
  const active = presetGrid.querySelector('.preset-tile.active');
  if (active) {
    active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
  }
}

/* ---------- 3 标签面板切换（✎ 文字 / ✦ 外观 / ◈ 卡池） ---------- */
function switchPanel(name) {
  activePanel = name;
  panelTabs.querySelectorAll('.panel-tab').forEach((b) => b.classList.toggle('active', b.dataset.panel === name));
  document.querySelectorAll('.panel-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === name));
  if (name === 'look') {
    scrollActivePresetIntoView(false);
  } else if (name === 'pool') {
    applyMarquees(myPoolList);
  }
}

panelTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-panel]');
  if (!btn) return;
  switchPanel(btn.dataset.panel);
  sound.call('click');
});

/* ---------- 渲染芯片、单排外观滑轨与卡池 ---------- */
function renderTagPresets() {
  const cur = cleanText(draft.tag, 12).toUpperCase();
  tagPresetsEl.innerHTML = TAG_PRESETS.map(
    (tag) => `<button type="button" class="tag-chip${cur === tag ? ' active' : ''}" data-tag="${tag}">${tag}</button>`
  ).join('');
}

function renderPresetGrid() {
  const selectedId = activePart === 'frame' ? draft.frameId : activePart === 'window' ? draft.windowId : draft.modelId;

  if (activePart === 'model') {
    presetGrid.innerHTML = ALL_MODELS.map((m) => {
      const active = m.id === selectedId;
      return (
        `<button type="button" class="preset-tile${active ? ' active' : ''}" data-preset-id="${m.id}">` +
        `<span class="swatch swatch-model"><img src="${m.character.image}" alt="" loading="lazy"></span>` +
        `<span class="preset-name">${escapeHtml(m.label)}</span>` +
        `</button>`
      );
    }).join('');
    return;
  }

  presetGrid.innerHTML = CARD_POOL.map((preset) => {
    const meta = PRESET_META[preset.id] || {};
    const active = preset.id === selectedId;

    if (activePart === 'frame') {
      return (
        `<button type="button" class="preset-tile${active ? ' active' : ''}" data-preset-id="${preset.id}">` +
        `<span class="swatch swatch-frame" style="background:${preset.frameBg};border-color:${preset.edgeColor}">` +
        `<span class="swatch-rarity">${preset.rarityMark}</span>` +
        `</span>` +
        `<span class="preset-name">${escapeHtml(meta.frameLabel || preset.name)}</span>` +
        `</button>`
      );
    }

    return (
      `<button type="button" class="preset-tile${active ? ' active' : ''}" data-preset-id="${preset.id}">` +
      `<span class="swatch swatch-window" style="background:${preset.windowBg}"></span>` +
      `<span class="preset-name">${escapeHtml(meta.windowLabel || preset.name)}</span>` +
      `</button>`
    );
  }).join('');
}

function renderPendingSkills() {
  const customSkillNames = loadCustomSkillNames();
  const craftedSet = new Set(customCards.map((c) => c.name.toLocaleLowerCase()));
  const pending = customSkillNames.filter((name) => !craftedSet.has(name.toLocaleLowerCase()) && !OFFICIAL_NAME_SET.has(name.toLocaleLowerCase()));

  pendingSkillsBar.hidden = false;
  if (!pending.length) {
    pendingSkillChips.innerHTML = `<span class="pending-empty-tag">全部自定义元素已配卡 ✓</span>`;
    return;
  }

  pendingSkillChips.innerHTML = pending
    .map((name) => `<button type="button" class="pending-chip" data-fill-name="${escapeHtml(name)}">＋ ${escapeHtml(name)}</button>`)
    .join('');
}

function renderMyPool() {
  customCountNum.textContent = String(customCards.length);
  myPoolList.classList.toggle('is-empty', customCards.length === 0);
  if (!customCards.length) {
    myPoolList.innerHTML = `<p class="pool-empty">还没有自制卡，在「✎ 文字」填好动作名后点「✓ 加入卡池」即可在盲盒中抽到！</p>`;
    return;
  }

  myPoolList.innerHTML = customCards
    .map((cfg, idx) => {
      const def = materializeCustomCard(cfg, idx);
      const isEd = editingId === cfg.id;
      return (
        `<div class="pool-item${isEd ? ' editing' : ''}">` +
        `<button type="button" class="pool-item-main" data-edit-id="${escapeHtml(cfg.id)}">` +
        `<span class="pool-item-thumb" style="background:${def.windowBg}"><img src="${def.character.image}" alt=""></span>` +
        `<span class="pool-item-copy"><b>${mqSpan(def.name)}</b><small>${escapeHtml(def.rarityMark)} ${escapeHtml(def.tag)}</small></span>` +
        `</button>` +
        `<button type="button" class="pool-item-del" data-del-id="${escapeHtml(cfg.id)}" aria-label="移出卡池">×</button>` +
        `</div>`
      );
    })
    .join('');
  applyMarquees(myPoolList);
}

function syncEditorButtons() {
  newCardBtn.hidden = !editingId;
  saveCardBtn.textContent = editingId ? '✓ 保存修改' : '✓ 加入卡池';
}

/* ---------- 一键随机组合（仅换卡体/卡面/模型，绝不改动输入文字！） ---------- */
function pickDifferentPresetId(currentId, list = CARD_POOL) {
  const candidates = list.filter((c) => c.id !== currentId);
  return candidates[Math.floor(Math.random() * candidates.length)]?.id || list[0].id;
}

function randomizeVisualCombo() {
  draft.frameId = pickDifferentPresetId(draft.frameId, CARD_POOL);
  draft.windowId = pickDifferentPresetId(draft.windowId, CARD_POOL);
  draft.modelId = pickDifferentPresetId(draft.modelId, ALL_MODELS);

  renderPreviewCard({ animate: true });
  renderPresetGrid();
  if (activePanel === 'look') scrollActivePresetIntoView(true);
  sound.call('cardFlip', buildPreviewCardDef().rarity, 1);
  if (navigator.vibrate) navigator.vibrate(12);
}

/* ---------- 新建 / 编辑 / 保存 / 删除 ---------- */
function resetToNewCard({ keepVisuals = false, prefillName = '' } = {}) {
  editingId = null;
  draft.name = prefillName;
  draft.tag = 'CUSTOM';
  draft.trait = '';
  if (!keepVisuals) {
    draft.frameId = pickDifferentPresetId(draft.frameId, CARD_POOL);
    draft.windowId = pickDifferentPresetId(draft.windowId, CARD_POOL);
    draft.modelId = pickDifferentPresetId(draft.modelId, ALL_MODELS);
  }
  cardNameInput.value = draft.name;
  cardTagInput.value = draft.tag;
  cardTraitInput.value = draft.trait;
  studioMsg.textContent = '';
  renderTagPresets();
  renderPreviewCard({ animate: true });
  renderPresetGrid();
  renderMyPool();
  syncEditorButtons();
}

function loadCardForEdit(id) {
  const target = customCards.find((c) => c.id === id);
  if (!target) return;
  editingId = target.id;
  draft.name = target.name;
  draft.tag = target.tag;
  draft.trait = target.trait;
  draft.frameId = target.frameId;
  draft.windowId = target.windowId;
  draft.modelId = target.modelId;

  cardNameInput.value = draft.name;
  cardTagInput.value = draft.tag;
  cardTraitInput.value = draft.trait;
  studioMsg.textContent = '';

  renderTagPresets();
  renderPreviewCard({ animate: true });
  renderPresetGrid();
  renderMyPool();
  syncEditorButtons();
  switchPanel('text');
  sound.call('click');
}

function notifyParent(payload) {
  try {
    window.parent?.postMessage({ type: 'lockin-custom-cards-updated', ...payload }, '*');
  } catch {}
}

function saveCurrentCard() {
  const name = cleanText(cardNameInput.value, 24);
  const tag = cleanText(cardTagInput.value, 12).toUpperCase() || 'CUSTOM';
  const trait = cleanText(cardTraitInput.value, 36) || '自制元素 · Custom Move';

  if (!name) {
    switchPanel('text');
    studioMsg.textContent = '请先填写动作名称（如 Knee Drop）';
    cardNameInput.focus();
    return;
  }

  const lower = name.toLocaleLowerCase();
  if (OFFICIAL_NAME_SET.has(lower)) {
    switchPanel('text');
    studioMsg.textContent = `“${name}”已在内置 16 张官方卡中，请换一个自定义名称`;
    return;
  }

  const dup = customCards.find((c) => c.name.toLocaleLowerCase() === lower && c.id !== editingId);
  if (dup) {
    switchPanel('text');
    studioMsg.textContent = `卡池中已有“${dup.name}”，点「◈ 卡池」可编辑`;
    return;
  }

  if (!editingId && customCards.length >= CUSTOM_CARD_LIMIT) {
    switchPanel('text');
    studioMsg.textContent = `最多添加 ${CUSTOM_CARD_LIMIT} 张自制卡`;
    return;
  }

  studioMsg.textContent = '';
  const isEdit = Boolean(editingId);
  const record = {
    id: editingId || `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    tag,
    trait,
    frameId: draft.frameId,
    windowId: draft.windowId,
    modelId: draft.modelId,
    createdAt: new Date().toISOString(),
  };

  if (isEdit) {
    customCards = customCards.map((c) => (c.id === editingId ? record : c));
  } else {
    customCards = [...customCards, record];
  }

  saveCustomCardConfigs(customCards);
  notifyParent({ action: isEdit ? 'update' : 'add', cardName: name });
  sound.call('cardFlip', buildPreviewCardDef().rarity, 1);
  if (navigator.vibrate) navigator.vibrate([12, 24, 14]);

  showToast(isEdit ? `✓ 已更新「${name}」卡面` : `✦ 「${name}」已加入盲盒卡池！`);
  resetToNewCard({ keepVisuals: false, prefillName: '' });
  renderPendingSkills();
}

function deleteCustomCard(id) {
  const target = customCards.find((c) => c.id === id);
  if (!target) return;
  customCards = customCards.filter((c) => c.id !== id);
  saveCustomCardConfigs(customCards);
  if (editingId === id) {
    resetToNewCard({ keepVisuals: true });
  } else {
    renderPreviewCard();
    renderMyPool();
  }
  renderPendingSkills();
  notifyParent({ action: 'delete', cardName: target.name });
  sound.call('click');
  showToast(`已从卡池移出「${target.name}」`);
}

/* ---------- 事件绑定 ---------- */
cardNameInput.addEventListener('input', () => {
  draft.name = cardNameInput.value;
  studioMsg.textContent = '';
  updatePreviewTextOnly();
});

cardTagInput.addEventListener('input', () => {
  draft.tag = cardTagInput.value.toUpperCase();
  renderTagPresets();
  updatePreviewTextOnly();
});

cardTraitInput.addEventListener('input', () => {
  draft.trait = cardTraitInput.value;
  updatePreviewTextOnly();
});

tagPresetsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tag]');
  if (!btn) return;
  draft.tag = btn.dataset.tag;
  cardTagInput.value = draft.tag;
  renderTagPresets();
  updatePreviewTextOnly();
  sound.call('click');
});

combinerTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-part]');
  if (!btn) return;
  activePart = btn.dataset.part;
  combinerTabs.querySelectorAll('.comb-tab').forEach((b) => b.classList.toggle('active', b === btn));
  renderPresetGrid();
  scrollActivePresetIntoView(false);
  sound.call('click');
});

presetGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-preset-id]');
  if (!btn) return;
  const id = btn.dataset.presetId;
  if (activePart === 'frame') draft.frameId = id;
  else if (activePart === 'window') draft.windowId = id;
  else draft.modelId = id;

  renderPreviewCard({ animate: true });
  renderPresetGrid();
  sound.call('click');
  if (navigator.vibrate) navigator.vibrate(8);
});

pendingSkillChips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-fill-name]');
  if (!btn) return;
  const name = btn.dataset.fillName;
  editingId = null;
  draft.name = name;
  cardNameInput.value = name;
  studioMsg.textContent = '';
  updatePreviewTextOnly();
  syncEditorButtons();
  sound.call('click');
  cardTraitInput.focus();
});

myPoolList.addEventListener('click', (e) => {
  const del = e.target.closest('button[data-del-id]');
  if (del) {
    deleteCustomCard(del.dataset.delId);
    return;
  }
  const edit = e.target.closest('button[data-edit-id]');
  if (edit) {
    loadCardForEdit(edit.dataset.editId);
  }
});

randomComboBtn.addEventListener('click', randomizeVisualCombo);
saveCardBtn.addEventListener('click', saveCurrentCard);
newCardBtn.addEventListener('click', () => {
  resetToNewCard({ keepVisuals: true });
  switchPanel('text');
  sound.call('click');
});

window.addEventListener('message', (e) => {
  const msg = e.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'lockin-sync-skills') {
    customCards = loadCustomCardConfigs();
    renderPendingSkills();
    renderMyPool();
    renderPreviewCard();
  } else if (msg.type === 'lockin-prefill-custom-card' && typeof msg.name === 'string') {
    customCards = loadCustomCardConfigs();
    const existing = customCards.find((c) => c.name.toLocaleLowerCase() === msg.name.trim().toLocaleLowerCase());
    if (existing) {
      loadCardForEdit(existing.id);
    } else {
      resetToNewCard({ keepVisuals: true, prefillName: msg.name.trim() });
      switchPanel('text');
    }
    renderPendingSkills();
  }
});

renderTagPresets();
renderPreviewCard();
renderPresetGrid();
renderPendingSkills();
renderMyPool();
syncEditorButtons();
requestAnimationFrame(tickPreview);
