/**
 * LOCK IN × PRISM HOLO PACK — 16 Locking 舞步元素典藏卡池（唯一数据入口）
 * 复用原版全息镭射材质、眼神追踪/眨眼系统与 3D SDF 渲染管线
 */

export const PACK_BRAND = {
  logo: 'LOCK IN',
  seriesCode: 'LOCKING · S01',
  tearHint: '◀ TEAR SEAL ⟶',
  footerLeft: 'SERIES 01 // LOCKING',
  footerRight: '3 FOIL CARDS',
  microSpec: 'METALLIZED EDITION · HOLO GUARANTEED',
  backHeadline: '16 Locking Move Sprites\nHolo Foil or Higher Guaranteed',
  backSpec: 'AUTHENTIC MYLAR FOIL PACK · LOCK IN 2026',
};

export const PACK_THEMES = [
  { name: 'COBALT', code: 'CBL-01', color: '#1e38dc', highlight: '#7ba2ff', shadow: '#081042' },
  { name: 'CRIMSON', code: 'CRM-02', color: '#cc292b', highlight: '#ff8566', shadow: '#3d070c' },
  { name: 'OBSIDIAN', code: 'OBS-03', color: '#1d2336', highlight: '#8a9bc4', shadow: '#070912' },
  { name: 'VIOLET', code: 'VLT-04', color: '#5928db', highlight: '#b594ff', shadow: '#180742' },
  { name: 'EMERALD', code: 'EMR-05', color: '#0b7d5e', highlight: '#63ebb9', shadow: '#04291f' },
  { name: 'ROSE', code: 'RSE-06', color: '#c42b74', highlight: '#ff91c7', shadow: '#3d0823' },
];

export const RARITY_META = {
  common: { rank: 1, aura: 'rgba(180, 195, 220, 0.0)', shockColor: '#ffffff', autoFlip: false },
  rare: { rank: 2, aura: '#7c6bff', shockColor: '#9b8cff', autoFlip: false },
  holo: { rank: 3, aura: '#3ad8ff', shockColor: '#5ce6ff', autoFlip: false },
  ultra: { rank: 4, aura: '#ffbe2e', shockColor: '#ffd454', autoFlip: false },
  secret: { rank: 5, aura: '#ff5cd6', shockColor: '#ff7ae6', autoFlip: false },
};

// 封面吉祥物：LOCK IN 标志性 3D 光泽红金挂锁小人 + 实时眼神追踪、眨眼与撕包闭眼流汗交互
export const MASCOT_CONFIG = {
  image: 'assets/characters/lock-lock.png',
  eyeLeft: { x: 38.5, y: 51.5, size: 7.8 },
  eyeRight: { x: 54.5, y: 51.5, size: 7.8 },
  mouth: { x: 46.8, y: 60.5, width: 7.2 },
  sweat: { x: 69.0, y: 39.0, width: 6.2 },
};

// 16 张完整 Locking 元素典藏卡池（5 Common · 5 Rare · 3 Holo · 2 Ultra · 1 Secret）
export const CARD_POOL = [
  {
    id: 'point',
    name: 'Point',
    tag: 'BASIC',
    trait: '精准指点 · Sharp Cue',
    serial: '001/016',
    rarity: 'common',
    rarityMark: '◆',
    rarityLabel: 'COMMON',
    frameBg: 'linear-gradient(155deg, #dde7f2 0%, #b3c7de 48%, #7891ad 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(245, 249, 254, 0.94), rgba(225, 234, 245, 0.96))',
    edgeColor: '#647d99',
    textColor: '#14202e',
    windowBg:
      'radial-gradient(90% 60% at 50% 20%, rgba(255, 255, 255, 0.86) 0%, rgba(173, 219, 255, 0.42) 48%, transparent 78%), ' +
      'linear-gradient(175deg, #6bb5ff 0%, #3778c2 58%, #18365e 100%)',
    character: {
      image: 'assets/characters/lock-point.png',
      rigged: true,
      eyeLeft: { x: 34.0, y: 46.5, size: 7.8 },
      eyeRight: { x: 50.0, y: 46.5, size: 7.8 },
      mouth: { x: 42.2, y: 55.0, width: 7.2 },
    },
  },
  {
    id: 'wrist-roll',
    name: 'Wrist Roll',
    tag: 'BASIC',
    trait: '绕腕发力 · Snap Roll',
    serial: '002/016',
    rarity: 'common',
    rarityMark: '◆',
    rarityLabel: 'COMMON',
    frameBg: 'linear-gradient(155deg, #ede2cc 0%, #d4be96 48%, #a68b5b 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(253, 249, 240, 0.94), rgba(241, 231, 210, 0.96))',
    edgeColor: '#8c7246',
    textColor: '#261d0f',
    windowBg:
      'radial-gradient(85% 65% at 50% 28%, rgba(255, 245, 210, 0.88) 0%, rgba(245, 202, 69, 0.45) 46%, transparent 78%), ' +
      'linear-gradient(170deg, #e09c2b 0%, #995516 58%, #3b1c08 100%)',
    character: {
      image: 'assets/characters/lock-wrist-roll.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 46.5, size: 7.6 },
      eyeRight: { x: 54.0, y: 46.5, size: 7.6 },
      mouth: { x: 46.5, y: 55.0, width: 7.0 },
    },
  },
  {
    id: 'up-lock',
    name: 'Up Lock',
    tag: 'BASIC',
    trait: '上锁收肘 · High Frame',
    serial: '003/016',
    rarity: 'common',
    rarityMark: '◆',
    rarityLabel: 'COMMON',
    frameBg: 'linear-gradient(155deg, #d7e2f5 0%, #a4bae3 48%, #6580b5 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(244, 248, 255, 0.94), rgba(224, 233, 248, 0.96))',
    edgeColor: '#5670a3',
    textColor: '#131d33',
    windowBg:
      'radial-gradient(80% 58% at 50% 24%, rgba(210, 232, 255, 0.84) 0%, rgba(78, 128, 245, 0.44) 50%, transparent 78%), ' +
      'linear-gradient(175deg, #3c6fe0 0%, #1d3c94 58%, #0c1a47 100%)',
    character: {
      image: 'assets/characters/lock-up-lock.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 51.0, size: 7.6 },
      eyeRight: { x: 54.0, y: 51.0, size: 7.6 },
      mouth: { x: 46.5, y: 59.5, width: 7.0 },
    },
  },
  {
    id: 'pace',
    name: 'Pace',
    tag: 'BASIC',
    trait: '节拍挥手 · Beat Chop',
    serial: '004/016',
    rarity: 'common',
    rarityMark: '◆',
    rarityLabel: 'COMMON',
    frameBg: 'linear-gradient(155deg, #e8d8ce 0%, #cfb4a4 48%, #9e7e6e 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(252, 246, 242, 0.94), rgba(238, 225, 216, 0.96))',
    edgeColor: '#8c6d5e',
    textColor: '#231712',
    windowBg:
      'radial-gradient(85% 65% at 50% 26%, rgba(255, 244, 224, 0.9) 0%, rgba(255, 179, 138, 0.55) 44%, transparent 76%), ' +
      'linear-gradient(170deg, #ff9d76 0%, #d95b49 56%, #4a1c1d 100%)',
    character: {
      image: 'assets/characters/lock-pace.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 46.0, size: 7.8 },
      eyeRight: { x: 54.5, y: 46.0, size: 7.8 },
      mouth: { x: 46.8, y: 54.8, width: 7.4 },
    },
  },
  {
    id: 'kick-walk',
    name: 'Kick Walk',
    tag: 'FOOTWORK',
    trait: '踢腿行进 · Funk Stride',
    serial: '005/016',
    rarity: 'common',
    rarityMark: '◆',
    rarityLabel: 'COMMON',
    frameBg: 'linear-gradient(155deg, #dcebd9 0%, #b1cfa9 48%, #76996f 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(245, 251, 243, 0.94), rgba(226, 239, 222, 0.96))',
    edgeColor: '#63855d',
    textColor: '#142416',
    windowBg:
      'radial-gradient(80% 55% at 50% 22%, rgba(226, 255, 189, 0.78) 0%, rgba(114, 214, 134, 0.32) 52%, transparent 78%), ' +
      'linear-gradient(175deg, #5ec279 0%, #267847 58%, #0f3b22 100%)',
    character: {
      image: 'assets/characters/lock-kick-walk.png',
      rigged: true,
      eyeLeft: { x: 36.5, y: 46.5, size: 7.6 },
      eyeRight: { x: 52.0, y: 46.5, size: 7.6 },
      mouth: { x: 44.5, y: 55.2, width: 7.0 },
    },
  },
  {
    id: 'groove',
    name: 'Groove',
    tag: 'GROOVE',
    trait: '律动反弹 · Soul Bounce',
    serial: '006/016',
    rarity: 'rare',
    rarityMark: '◆◆',
    rarityLabel: 'RARE',
    frameBg: 'linear-gradient(155deg, #27377d 0%, #152052 50%, #090e29 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(18, 28, 66, 0.93), rgba(10, 16, 40, 0.96))',
    edgeColor: '#0e163b',
    textColor: '#f5f7ff',
    windowBg:
      'radial-gradient(74% 58% at 50% 45%, rgba(245, 202, 69, 0.68) 0%, rgba(48, 68, 158, 0.52) 48%, transparent 80%), ' +
      'linear-gradient(175deg, #1b3185 0%, #0e1a4a 60%, #060b24 100%)',
    character: {
      image: 'assets/characters/lock-groove.png',
      rigged: true,
      eyeLeft: { x: 39.0, y: 46.5, size: 7.4 },
      eyeRight: { x: 54.0, y: 46.5, size: 7.4 },
      mouth: { x: 46.8, y: 55.0, width: 6.8 },
    },
  },
  {
    id: 'scooby-doo',
    name: 'Scooby Doo',
    tag: 'CLASSIC',
    trait: '史酷比步 · Spring Hop',
    serial: '007/016',
    rarity: 'rare',
    rarityMark: '◆◆',
    rarityLabel: 'RARE',
    frameBg: 'linear-gradient(155deg, #59202b 0%, #2e0f17 50%, #17070c 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(40, 14, 21, 0.93), rgba(24, 8, 13, 0.96))',
    edgeColor: '#1f080e',
    textColor: '#fff0f2',
    windowBg:
      'radial-gradient(70% 58% at 50% 54%, rgba(255, 198, 92, 0.84) 0%, rgba(235, 68, 62, 0.62) 45%, transparent 76%), ' +
      'linear-gradient(175deg, #5c1020 0%, #2e0712 62%, #120308 100%)',
    character: {
      image: 'assets/characters/lock-scooby-doo.png',
      rigged: true,
      eyeLeft: { x: 38.0, y: 50.5, size: 7.8 },
      eyeRight: { x: 54.0, y: 50.5, size: 7.8 },
      mouth: { x: 46.2, y: 59.0, width: 7.2 },
    },
  },
  {
    id: 'stop-and-go',
    name: 'Stop & Go',
    tag: 'CLASSIC',
    trait: '急停转身 · Freeze Pivot',
    serial: '008/016',
    rarity: 'rare',
    rarityMark: '◆◆',
    rarityLabel: 'RARE',
    frameBg: 'linear-gradient(155deg, #3b3830 0%, #1d1b16 50%, #0e0d0b 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(32, 30, 25, 0.94), rgba(16, 15, 12, 0.97))',
    edgeColor: '#8c6f24',
    textColor: '#fff7e0',
    windowBg:
      'radial-gradient(74% 58% at 50% 42%, rgba(245, 202, 69, 0.56) 0%, rgba(66, 56, 30, 0.42) 52%, transparent 80%), ' +
      'linear-gradient(175deg, #2d2616 0%, #161410 60%, #090908 100%)',
    character: {
      image: 'assets/characters/lock-stop-and-go.png',
      rigged: true,
      eyeLeft: { x: 39.5, y: 46.5, size: 7.6 },
      eyeRight: { x: 55.5, y: 45.5, size: 7.6 },
      mouth: { x: 48.0, y: 55.0, width: 7.0 },
    },
  },
  {
    id: 'pimp-walk',
    name: 'Pimp Walk',
    tag: 'GROOVE',
    trait: '摆胯走步 · Street Sway',
    serial: '009/016',
    rarity: 'rare',
    rarityMark: '◆◆',
    rarityLabel: 'RARE',
    frameBg: 'linear-gradient(155deg, #5c2046 0%, #2d0e24 50%, #170612 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(42, 13, 33, 0.93), rgba(22, 6, 17, 0.96))',
    edgeColor: '#260a1e',
    textColor: '#ffeff8',
    windowBg:
      'radial-gradient(72% 58% at 50% 44%, rgba(255, 134, 198, 0.72) 0%, rgba(168, 36, 102, 0.48) 50%, transparent 80%), ' +
      'linear-gradient(175deg, #54123a 0%, #26071c 60%, #12030e 100%)',
    character: {
      image: 'assets/characters/lock-pimp-walk.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 47.0, size: 7.6 },
      eyeRight: { x: 54.5, y: 46.5, size: 7.6 },
      mouth: { x: 46.8, y: 55.5, width: 7.0 },
    },
  },
  {
    id: 'which-a-way',
    name: 'Which-a-Way',
    tag: 'FOOTWORK',
    trait: '左右切膝 · Knee Swing',
    serial: '010/016',
    rarity: 'rare',
    rarityMark: '◆◆',
    rarityLabel: 'RARE',
    frameBg: 'linear-gradient(155deg, #5e4416 0%, #30220a 50%, #171005 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(44, 31, 10, 0.94), rgba(22, 15, 5, 0.97))',
    edgeColor: '#291c08',
    textColor: '#fff6df',
    windowBg:
      'radial-gradient(75% 58% at 50% 42%, rgba(255, 214, 96, 0.74) 0%, rgba(186, 112, 22, 0.44) 50%, transparent 80%), ' +
      'linear-gradient(175deg, #593a0c 0%, #2b1b05 60%, #140c02 100%)',
    character: {
      image: 'assets/characters/lock-which-a-way.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 46.5, size: 7.6 },
      eyeRight: { x: 54.5, y: 46.5, size: 7.6 },
      mouth: { x: 46.8, y: 55.2, width: 7.0 },
    },
  },
  {
    id: 'skeeter-rabbit',
    name: 'Skeeter Rabbit',
    tag: 'FOOTWORK',
    trait: '滑步弹腿 · Electric Hop',
    serial: '011/016',
    rarity: 'holo',
    rarityMark: '◆◆◆',
    rarityLabel: 'HOLO RARE',
    frameBg: 'linear-gradient(155deg, #184459 0%, #0c2533 50%, #06131c 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(13, 35, 48, 0.93), rgba(7, 20, 29, 0.96))',
    edgeColor: '#071722',
    textColor: '#e8faff',
    windowBg:
      'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0 1px, transparent 1.6px) 0 0 / 30px 30px, ' +
      'radial-gradient(78% 58% at 50% 46%, rgba(102, 242, 255, 0.72) 0%, rgba(24, 134, 196, 0.45) 52%, transparent 82%), ' +
      'linear-gradient(170deg, #0a3c5c 0%, #08233d 55%, #03101f 100%)',
    character: {
      image: 'assets/characters/lock-skeeter-rabbit.png',
      rigged: true,
      eyeLeft: { x: 39.0, y: 51.5, size: 7.4 },
      eyeRight: { x: 53.5, y: 51.5, size: 7.4 },
      mouth: { x: 46.5, y: 59.5, width: 6.8 },
    },
  },
  {
    id: 'leo-walk',
    name: 'Leo Walk',
    tag: 'FOOTWORK',
    trait: '利奥滑步 · Glide Horizon',
    serial: '012/016',
    rarity: 'holo',
    rarityMark: '◆◆◆',
    rarityLabel: 'HOLO RARE',
    frameBg: 'linear-gradient(155deg, #54206e 0%, #260d38 50%, #12051c 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(36, 13, 52, 0.93), rgba(19, 6, 29, 0.96))',
    edgeColor: '#160624',
    textColor: '#fcedff',
    windowBg:
      'radial-gradient(circle, rgba(255, 230, 255, 0.78) 0 1px, transparent 1.6px) 6px 8px / 28px 28px, ' +
      'radial-gradient(70% 58% at 50% 46%, rgba(255, 102, 224, 0.75) 0%, rgba(118, 34, 196, 0.5) 48%, transparent 82%), ' +
      'linear-gradient(170deg, #24083d 0%, #4d136e 52%, #11041f 100%)',
    character: {
      image: 'assets/characters/lock-leo-walk.png',
      rigged: true,
      eyeLeft: { x: 41.0, y: 46.5, size: 6.8 },
      eyeRight: { x: 52.8, y: 46.5, size: 6.8 },
      mouth: { x: 47.2, y: 53.8, width: 6.2 },
    },
  },
  {
    id: 'alpha',
    name: 'Alpha',
    tag: 'SIGNATURE',
    trait: '阿尔法踢 · Orbit Kick',
    serial: '013/016',
    rarity: 'holo',
    rarityMark: '◆◆◆',
    rarityLabel: 'HOLO RARE',
    frameBg: 'linear-gradient(155deg, #2b3f8c 0%, #152052 48%, #0b102e 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(18, 28, 68, 0.93), rgba(10, 16, 42, 0.96))',
    edgeColor: '#0c1336',
    textColor: '#edf3ff',
    windowBg:
      'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0 1px, transparent 1.6px) 0 0 / 32px 32px, ' +
      'radial-gradient(75% 58% at 50% 46%, rgba(88, 148, 255, 0.62) 0%, rgba(38, 68, 184, 0.35) 54%, transparent 82%), ' +
      'linear-gradient(170deg, #0b133b 0%, #162b78 55%, #070b24 100%)',
    character: {
      image: 'assets/characters/lock-alpha.png',
      rigged: true,
      eyeLeft: { x: 39.0, y: 49.0, size: 7.4 },
      eyeRight: { x: 54.0, y: 48.0, size: 7.4 },
      mouth: { x: 46.8, y: 56.5, width: 6.8 },
    },
  },
  {
    id: 'lock',
    name: 'Lock',
    tag: 'ORIGIN',
    trait: '经典锁点 · Original Lock',
    serial: '014/016',
    rarity: 'ultra',
    rarityMark: '★★★',
    rarityLabel: 'ULTRA RARE',
    frameBg: 'linear-gradient(135deg, #f4f7ff 0%, #ffd2c4 28%, #ffffff 50%, #ffe6a8 74%, #dce8ff 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(255, 250, 246, 0.95), rgba(246, 234, 224, 0.97))',
    edgeColor: '#c45e4a',
    textColor: '#261410',
    windowBg:
      'radial-gradient(68% 58% at 50% 48%, rgba(255, 245, 214, 0.94) 0%, rgba(229, 72, 47, 0.66) 44%, rgba(48, 68, 158, 0.48) 76%, transparent 94%), ' +
      'linear-gradient(135deg, #c92c24 0%, #681c3a 48%, #1d2659 100%)',
    character: {
      image: 'assets/characters/lock-lock.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 51.5, size: 7.8 },
      eyeRight: { x: 54.5, y: 51.5, size: 7.8 },
      mouth: { x: 46.8, y: 60.5, width: 7.2 },
    },
  },
  {
    id: 'double-lock',
    name: 'Double Lock',
    tag: 'SOLAR',
    trait: '双重爆锁 · Sovereign Twin',
    serial: '015/016',
    rarity: 'ultra',
    rarityMark: '★★★',
    rarityLabel: 'ULTRA RARE',
    frameBg: 'linear-gradient(135deg, #fff0ba 0%, #d9a136 28%, #fff7d6 50%, #bd821c 74%, #f5d67f 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(255, 249, 232, 0.94), rgba(244, 228, 188, 0.97))',
    edgeColor: '#8c5e14',
    textColor: '#2e1c00',
    windowBg:
      'radial-gradient(66% 56% at 50% 46%, rgba(255, 248, 196, 0.96) 0%, rgba(255, 166, 58, 0.72) 42%, rgba(194, 58, 48, 0.48) 74%, transparent 95%), ' +
      'linear-gradient(165deg, #6e2219 0%, #b8531e 48%, #36100d 100%)',
    character: {
      image: 'assets/characters/lock-double-lock.png',
      rigged: true,
      eyeLeft: { x: 38.5, y: 47.5, size: 7.6 },
      eyeRight: { x: 55.0, y: 47.0, size: 7.6 },
      mouth: { x: 47.0, y: 55.5, width: 7.2 },
    },
  },
  {
    id: 'freestyle',
    name: 'Freestyle',
    tag: 'MASTER',
    trait: '即兴音乐性 · Eternal Groove',
    serial: '016/016',
    rarity: 'secret',
    rarityMark: '✦✦✦',
    rarityLabel: 'SECRET RARE',
    frameBg: 'linear-gradient(135deg, #242033 0%, #40325e 28%, #14121f 52%, #2d3c59 76%, #181526 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(24, 21, 36, 0.94), rgba(14, 12, 23, 0.97))',
    edgeColor: '#d4af5a',
    textColor: '#fff5d6',
    windowBg:
      'radial-gradient(circle, rgba(255, 232, 166, 0.85) 0 1px, transparent 1.7px) 4px 6px / 24px 24px, ' +
      'radial-gradient(68% 56% at 50% 46%, rgba(255, 214, 118, 0.56) 0%, rgba(168, 78, 235, 0.45) 46%, rgba(42, 168, 224, 0.26) 74%, transparent 92%), ' +
      'linear-gradient(165deg, #0d0b18 0%, #22163d 52%, #090812 100%)',
    character: {
      image: 'assets/characters/lock-freestyle.png',
      rigged: true,
      eyeLeft: { x: 42.0, y: 47.5, size: 6.4 },
      eyeRight: { x: 53.0, y: 47.5, size: 6.4 },
      mouth: { x: 47.6, y: 54.5, width: 5.8 },
    },
  },
];
