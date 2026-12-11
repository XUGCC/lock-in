/**
 * LOCK IN × PRISM — 自定义卡片配置存储 & 动态卡池合成模块
 * 100% 复用现有 16 套预设卡体、卡面背景与 3D 精灵模型（含完整眼神追踪骨骼）
 */
import { CARD_POOL } from './cards-config.js';

export const CUSTOM_CARDS_KEY = 'lock-in-custom-cards-v1';
export const CUSTOM_SKILLS_KEY = 'lock-in-custom-skills-v1';
export const CUSTOM_CARD_LIMIT = 20;

export const TAG_PRESETS = ['CUSTOM', 'BASIC', 'FOOTWORK', 'GROOVE', 'CLASSIC', 'SIGNATURE', 'MASTER'];

// 预设中文展示名（直接映射现有 16 张卡的卡体/卡面/模型，零新增图片素材）
export const PRESET_META = {
  point:            { frameLabel: '冰川银', windowLabel: '天蓝聚光', modelLabel: '指点精灵' },
  'wrist-roll':     { frameLabel: '暖沙金', windowLabel: '落日琥珀', modelLabel: '绕腕精灵' },
  'up-lock':        { frameLabel: '晴空蓝', windowLabel: '深海钴蓝', modelLabel: '上锁精灵' },
  pace:             { frameLabel: '陶土粉', windowLabel: '暖橘晚霞', modelLabel: '挥拍精灵' },
  'kick-walk':      { frameLabel: '薄荷绿', windowLabel: '翡翠律动', modelLabel: '踢腿精灵' },
  groove:           { frameLabel: '午夜蓝', windowLabel: '金蓝光环', modelLabel: '律动精灵' },
  'scooby-doo':     { frameLabel: '酒红丝绒', windowLabel: '烈焰金晕', modelLabel: '史酷比' },
  'stop-and-go':    { frameLabel: '黑金质感', windowLabel: '暗夜暖金', modelLabel: '急停精灵' },
  'pimp-walk':      { frameLabel: '梅子紫红', windowLabel: '霓虹粉光', modelLabel: '摆胯精灵' },
  'which-a-way':    { frameLabel: '古铜鎏金', windowLabel: '蜜糖金辉', modelLabel: '切膝精灵' },
  'skeeter-rabbit': { frameLabel: '极光青', windowLabel: '星尘冰蓝', modelLabel: '滑步兔' },
  'leo-walk':       { frameLabel: '星云紫', windowLabel: '电音紫星', modelLabel: '利奥滑步' },
  alpha:            { frameLabel: '皇家钴蓝', windowLabel: '星海深蓝', modelLabel: '阿尔法' },
  lock:             { frameLabel: '珠光虹金', windowLabel: '红金圣殿', modelLabel: '挂锁本尊' },
  'double-lock':    { frameLabel: '纯金耀斑', windowLabel: '烈日金焰', modelLabel: '双锁金杯' },
  freestyle:        { frameLabel: '黑金秘藏', windowLabel: '幻彩星穹', modelLabel: '即兴星芒' },
};

const POOL_MAP = new Map(CARD_POOL.map((c) => [c.id, c]));

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[ch]);
}

export function cleanText(str, maxLen = 24) {
  return String(str ?? '').trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

export function getPresetById(id, fallbackId = 'lock') {
  return POOL_MAP.get(id) || POOL_MAP.get(fallbackId) || CARD_POOL[0];
}

export function loadCustomCardConfigs() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_CARDS_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const name = cleanText(item.name, 24);
      if (!name) continue;
      const key = name.toLocaleLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: typeof item.id === 'string' && item.id ? item.id : `custom-${out.length + 1}`,
        name,
        tag: cleanText(item.tag, 12).toUpperCase() || 'CUSTOM',
        trait: cleanText(item.trait, 36) || '自制元素 · Custom Move',
        frameId: POOL_MAP.has(item.frameId) ? item.frameId : 'lock',
        windowId: POOL_MAP.has(item.windowId) ? item.windowId : 'lock',
        modelId: POOL_MAP.has(item.modelId) ? item.modelId : 'lock',
        createdAt: item.createdAt || new Date().toISOString(),
      });
      if (out.length >= CUSTOM_CARD_LIMIT) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function saveCustomCardConfigs(list) {
  try {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(list.slice(0, CUSTOM_CARD_LIMIT)));
  } catch {}
}

export function loadCustomSkillNames() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_SKILLS_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return [...new Set(raw.map((s) => cleanText(s, 24)).filter(Boolean))];
  } catch {
    return [];
  }
}

export function materializeCustomCard(cfg, index = 0) {
  const frameSrc = getPresetById(cfg.frameId, 'lock');
  const windowSrc = getPresetById(cfg.windowId, 'lock');
  const modelSrc = getPresetById(cfg.modelId, 'lock');

  return {
    id: cfg.id || `custom-${index + 1}`,
    name: cleanText(cfg.name, 24) || 'My Move',
    tag: cleanText(cfg.tag, 12).toUpperCase() || 'CUSTOM',
    trait: cleanText(cfg.trait, 36) || '自制元素 · Custom Move',
    serial: `C${String(index + 1).padStart(2, '0')}`,
    rarity: frameSrc.rarity,
    rarityMark: frameSrc.rarityMark,
    rarityLabel: frameSrc.rarityLabel,
    frameBg: frameSrc.frameBg,
    plaqueBg: frameSrc.plaqueBg,
    edgeColor: frameSrc.edgeColor,
    textColor: frameSrc.textColor,
    windowBg: windowSrc.windowBg,
    character: { ...modelSrc.character },
    isCustom: true,
    customMeta: cfg,
  };
}

export function getMergedCardPool() {
  const customs = loadCustomCardConfigs().map((cfg, idx) => materializeCustomCard(cfg, idx));
  return [...CARD_POOL, ...customs];
}
