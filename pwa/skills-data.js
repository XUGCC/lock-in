/* =========================================================================
 * LOCK IN — 16 Authentic Locking Dance Elements Catalog
 * Shared by: Tab 3 Skill Picker, Tab 4 3D Skill CDs, Tab 2 Prism Holo Pack
 * 100% offline bespoke SVG poster artwork + Neo-Funk color schemes
 * ========================================================================= */
(() => {
  const LOCKING_SKILLS = [
    {
      id: "lock",
      code: "01/16",
      name: "Lock",
      zh: "经典锁点",
      icon: "L!",
      category: "FOUNDATION",
      rarity: "ultra",
      bpmTag: "108–124 BPM",
      accent: "#e5482f",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#2f1210", "#a62a1d", "#e5482f"],
      trait: "2/4 拍爆点定格 · 重心下沉锁死",
      stats: { snap: 99, groove: 92 },
    },
    {
      id: "point",
      code: "02/16",
      name: "Point",
      zh: "精准指点",
      icon: "→",
      category: "FOUNDATION",
      rarity: "common",
      bpmTag: "104–120 BPM",
      accent: "#30449e",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#121a3a", "#263a8c", "#4b6bff"],
      trait: "肩肘腕直线出击 · 眼神锁定观众",
      stats: { snap: 90, groove: 82 },
    },
    {
      id: "wrist-roll",
      code: "03/16",
      name: "Wrist Roll",
      zh: "绕腕发力",
      icon: "↻",
      category: "FOUNDATION",
      rarity: "common",
      bpmTag: "100–126 BPM",
      accent: "#f5ca45",
      secondary: "#e5482f",
      ink: "#171714",
      foilBg: ["#30260d", "#94741c", "#f5ca45"],
      trait: "小臂轴心回旋 · 干脆收拳起拍",
      stats: { snap: 88, groove: 86 },
    },
    {
      id: "up-lock",
      code: "04/16",
      name: "Up Lock",
      zh: "上锁收肘",
      icon: "↑",
      category: "FOUNDATION",
      rarity: "common",
      bpmTag: "105–122 BPM",
      accent: "#30449e",
      secondary: "#e5482f",
      ink: "#171714",
      foilBg: ["#111c3d", "#243b84", "#4465d6"],
      trait: "双臂向上展开 · 胸腔提气蓄能",
      stats: { snap: 86, groove: 85 },
    },
    {
      id: "pace",
      code: "05/16",
      name: "Pace",
      zh: "节拍挥手",
      icon: "⇄",
      category: "FOUNDATION",
      rarity: "common",
      bpmTag: "102–118 BPM",
      accent: "#e5482f",
      secondary: "#fff9eb",
      ink: "#171714",
      foilBg: ["#291513", "#853123", "#d4533c"],
      trait: "正反手切拍 · 稳控前半拍呼吸",
      stats: { snap: 84, groove: 89 },
    },
    {
      id: "groove",
      code: "06/16",
      name: "Groove",
      zh: "律动反弹",
      icon: "≈",
      category: "GROOVE",
      rarity: "rare",
      bpmTag: "96–118 BPM",
      accent: "#f5ca45",
      secondary: "#30449e",
      ink: "#171714",
      foilBg: ["#2a230f", "#8a6d1a", "#e6b835"],
      trait: "灵魂底盘波浪 · 音乐粘合核心",
      stats: { snap: 80, groove: 98 },
    },
    {
      id: "scooby-doo",
      code: "07/16",
      name: "Scooby Doo",
      zh: "史酷比步",
      icon: "S",
      category: "CLASSIC",
      rarity: "rare",
      bpmTag: "110–126 BPM",
      accent: "#e5482f",
      secondary: "#30449e",
      ink: "#171714",
      foilBg: ["#2d1216", "#8c2620", "#e5482f"],
      trait: "双脚弹性跳踢 · 经典喜剧张力",
      stats: { snap: 91, groove: 93 },
    },
    {
      id: "stop-and-go",
      code: "08/16",
      name: "Stop & Go",
      zh: "急停转身",
      icon: "▮▶",
      category: "CLASSIC",
      rarity: "rare",
      bpmTag: "108–124 BPM",
      accent: "#171714",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#161614", "#3b3727", "#7d6b2b"],
      trait: "快收急停反打 · 空间方向突变",
      stats: { snap: 94, groove: 88 },
    },
    {
      id: "skeeter-rabbit",
      code: "09/16",
      name: "Skeeter Rabbit",
      zh: "滑步弹腿",
      icon: "⚡",
      category: "FOOTWORK",
      rarity: "holo",
      bpmTag: "112–130 BPM",
      accent: "#30449e",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#0f1b45", "#2443a8", "#4f83ff"],
      trait: "交叉跃步回拉 · 凌厉地面切分",
      stats: { snap: 95, groove: 94 },
    },
    {
      id: "leo-walk",
      code: "10/16",
      name: "Leo Walk",
      zh: "利奥滑步",
      icon: "⇶",
      category: "FOOTWORK",
      rarity: "holo",
      bpmTag: "106–122 BPM",
      accent: "#e5482f",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#301012", "#9e2b20", "#ff6147"],
      trait: "丝滑侧移步法 · 身体重心漂浮",
      stats: { snap: 90, groove: 96 },
    },
    {
      id: "kick-walk",
      code: "11/16",
      name: "Kick Walk",
      zh: "踢腿行进",
      icon: "↗",
      category: "FOOTWORK",
      rarity: "common",
      bpmTag: "104–120 BPM",
      accent: "#f5ca45",
      secondary: "#30449e",
      ink: "#171714",
      foilBg: ["#29210c", "#7d6119", "#d9ad30"],
      trait: "行进节奏切入 · 轻快弹跳延伸",
      stats: { snap: 85, groove: 90 },
    },
    {
      id: "pimp-walk",
      code: "12/16",
      name: "Pimp Walk",
      zh: "摆胯走步",
      icon: "◈",
      category: "GROOVE",
      rarity: "rare",
      bpmTag: "98–116 BPM",
      accent: "#e5482f",
      secondary: "#fff9eb",
      ink: "#171714",
      foilBg: ["#2c1218", "#7c2330", "#d44653"],
      trait: "复古街头态度 · 慵懒跨步摆动",
      stats: { snap: 82, groove: 97 },
    },
    {
      id: "alpha",
      code: "13/16",
      name: "Alpha",
      zh: "阿尔法踢",
      icon: "α",
      category: "SIGNATURE",
      rarity: "holo",
      bpmTag: "112–128 BPM",
      accent: "#30449e",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#101842", "#2e46b8", "#6584ff"],
      trait: "凌空甩腿锁胯 · 舞台高光炸点",
      stats: { snap: 96, groove: 91 },
    },
    {
      id: "which-a-way",
      code: "14/16",
      name: "Which-a-Way",
      zh: "左右切膝",
      icon: "↔",
      category: "FOOTWORK",
      rarity: "rare",
      bpmTag: "108–124 BPM",
      accent: "#f5ca45",
      secondary: "#e5482f",
      ink: "#171714",
      foilBg: ["#2c220c", "#8f6919", "#f0b936"],
      trait: "双膝左右拧转 · 复古喜剧摇摆",
      stats: { snap: 87, groove: 94 },
    },
    {
      id: "double-lock",
      code: "15/16",
      name: "Double Lock",
      zh: "双重爆锁",
      icon: "‼",
      category: "SIGNATURE",
      rarity: "ultra",
      bpmTag: "114–132 BPM",
      accent: "#e5482f",
      secondary: "#f5ca45",
      ink: "#171714",
      foilBg: ["#330d0d", "#b5261a", "#ff533b"],
      trait: "连击双锁爆发 · 鼓点精准重击",
      stats: { snap: 100, groove: 94 },
    },
    {
      id: "freestyle",
      code: "16/16",
      name: "Freestyle",
      zh: "即兴音乐性",
      icon: "✦",
      category: "MASTER",
      rarity: "secret",
      bpmTag: "ALL BPM",
      accent: "#f5ca45",
      secondary: "#e5482f",
      ink: "#171714",
      foilBg: ["#14131c", "#3b2478", "#d6456b"],
      trait: "万法归一即兴 · 驾驭一切 Funk 律动",
      stats: { snap: 99, groove: 100 },
    },
  ];

  // Bespoke vector graphic emblem art for each Locking element (100% offline, ultra-crisp 3x OLED!)
  const EMBLEM_SHAPES = {
    lock: (a, s) => `
      <circle cx="100" cy="100" r="66" fill="${s}" stroke="#171714" stroke-width="6"/>
      <path d="M52 100h96M100 52v96" stroke="#171714" stroke-width="5" stroke-dasharray="6 6" opacity=".32"/>
      <path d="M62 66h24v52h52v24H62z" fill="${a}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="132,48 156,64 134,84 122,64" fill="#fff9eb" stroke="#171714" stroke-width="5"/>
      <path d="M36 44l16 14M164 156l-16-14M162 46l-12 12" stroke="#fff9eb" stroke-width="6" stroke-linecap="square"/>
    `,
    point: (a, s) => `
      <circle cx="100" cy="100" r="64" fill="#fff9eb" stroke="#171714" stroke-width="6"/>
      <circle cx="100" cy="100" r="42" fill="${s}" stroke="#171714" stroke-width="5"/>
      <path d="M40 100h84" stroke="${a}" stroke-width="18" stroke-linecap="square"/>
      <polygon points="164,100 112,62 112,138" fill="${a}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="52" cy="100" r="10" fill="#fff9eb" stroke="#171714" stroke-width="4"/>
    `,
    "wrist-roll": (a, s) => `
      <circle cx="100" cy="100" r="64" fill="#fff9eb" stroke="#171714" stroke-width="6"/>
      <path d="M144 98a44 44 0 1 1-14-32" fill="none" stroke="${a}" stroke-width="18" stroke-linecap="round"/>
      <path d="M144 98a44 44 0 1 1-14-32" fill="none" stroke="#171714" stroke-width="5" stroke-linecap="round"/>
      <polygon points="154,60 118,52 134,86" fill="${s}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="100" cy="100" r="18" fill="${s}" stroke="#171714" stroke-width="5"/>
    `,
    "up-lock": (a, s) => `
      <polygon points="100,28 164,154 36,154" fill="${a}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <path d="M100 54l34 40h-20v44H86V94H66z" fill="${s}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <rect x="64" y="148" width="72" height="14" fill="#fff9eb" stroke="#171714" stroke-width="5"/>
    `,
    pace: (a, s) => `
      <rect x="34" y="42" width="132" height="116" rx="18" fill="${s}" stroke="#171714" stroke-width="6"/>
      <path d="M54 80h74l-16-16M146 120H72l16 16" fill="none" stroke="${a}" stroke-width="14" stroke-linecap="square" stroke-linejoin="miter"/>
      <path d="M54 80h74M146 120H72" stroke="#171714" stroke-width="4" stroke-dasharray="10 8"/>
    `,
    groove: (a, s) => `
      <circle cx="100" cy="100" r="66" fill="${s}" stroke="#171714" stroke-width="6"/>
      <path d="M36 82c16-24 32 24 48 0s32 24 48 0 18 14 32 0" fill="none" stroke="${a}" stroke-width="16" stroke-linecap="round"/>
      <path d="M36 118c16-24 32 24 48 0s32 24 48 0 18 14 32 0" fill="none" stroke="#fff9eb" stroke-width="14" stroke-linecap="round"/>
      <path d="M36 118c16-24 32 24 48 0s32 24 48 0 18 14 32 0" fill="none" stroke="#171714" stroke-width="4" stroke-linecap="round"/>
    `,
    "scooby-doo": (a, s) => `
      <circle cx="100" cy="100" r="66" fill="#fff9eb" stroke="#171714" stroke-width="6"/>
      <path d="M132 62c-10-12-52-14-56 12-4 24 56 14 54 44-2 26-48 28-64 10" fill="none" stroke="${a}" stroke-width="20" stroke-linecap="round"/>
      <path d="M132 62c-10-12-52-14-56 12-4 24 56 14 54 44-2 26-48 28-64 10" fill="none" stroke="${s}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="54" cy="60" r="10" fill="${s}" stroke="#171714" stroke-width="4"/>
      <circle cx="148" cy="142" r="10" fill="${a}" stroke="#171714" stroke-width="4"/>
    `,
    "stop-and-go": (a, s) => `
      <rect x="34" y="42" width="132" height="116" fill="${s}" stroke="#171714" stroke-width="6"/>
      <rect x="52" y="64" width="28" height="72" fill="#e5482f" stroke="#171714" stroke-width="5"/>
      <polygon points="96,62 152,100 96,138" fill="${a}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="106,80 132,100 106,120" fill="#fff9eb"/>
    `,
    "skeeter-rabbit": (a, s) => `
      <circle cx="100" cy="100" r="66" fill="${a}" stroke="#171714" stroke-width="6"/>
      <polygon points="112,34 62,104 98,104 84,166 142,92 104,92" fill="${s}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <path d="M38 142h24M138 56h24" stroke="#fff9eb" stroke-width="6" stroke-linecap="square"/>
    `,
    "leo-walk": (a, s) => `
      <circle cx="100" cy="100" r="66" fill="#171714" stroke="#fff9eb" stroke-width="5"/>
      <path d="M44 74h70l-14-14M56 100h88l-14-14M44 126h70l-14 14" fill="none" stroke="${s}" stroke-width="11" stroke-linecap="square"/>
      <polygon points="154,100 124,78 124,122" fill="${a}" stroke="#171714" stroke-width="5"/>
    `,
    "kick-walk": (a, s) => `
      <circle cx="100" cy="100" r="64" fill="${a}" stroke="#171714" stroke-width="6"/>
      <path d="M52 146L142 56" stroke="${s}" stroke-width="20" stroke-linecap="square"/>
      <polygon points="154,44 102,48 150,96" fill="#fff9eb" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="62" cy="136" r="14" fill="#e5482f" stroke="#171714" stroke-width="5"/>
    `,
    "pimp-walk": (a, s) => `
      <polygon points="100,28 168,100 100,172 32,100" fill="${a}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="100,56 140,100 100,144 60,100" fill="${s}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="100" cy="100" r="16" fill="#f5ca45" stroke="#171714" stroke-width="5"/>
    `,
    alpha: (a, s) => `
      <circle cx="100" cy="100" r="66" fill="${a}" stroke="#171714" stroke-width="6"/>
      <path d="M142 66c-18 46-46 68-66 68-18 0-28-14-28-34s10-34 28-34c22 0 46 28 66 68" fill="none" stroke="${s}" stroke-width="16" stroke-linecap="round"/>
      <path d="M142 66c-18 46-46 68-66 68-18 0-28-14-28-34s10-34 28-34c22 0 46 28 66 68" fill="none" stroke="#171714" stroke-width="4" stroke-linecap="round"/>
      <polygon points="148,50 158,64 144,72" fill="#e5482f" stroke="#171714" stroke-width="4"/>
    `,
    "which-a-way": (a, s) => `
      <rect x="34" y="48" width="132" height="104" rx="52" fill="${a}" stroke="#171714" stroke-width="6"/>
      <polygon points="44,100 84,68 84,132" fill="${s}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="156,100 116,68 116,132" fill="#30449e" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <rect x="88" y="76" width="24" height="48" fill="#fff9eb" stroke="#171714" stroke-width="5"/>
    `,
    "double-lock": (a, s) => `
      <polygon points="100,24 120,76 174,78 130,112 146,166 100,134 54,166 70,112 26,78 80,76" fill="${s}" stroke="#171714" stroke-width="6" stroke-linejoin="round"/>
      <rect x="74" y="64" width="18" height="48" fill="${a}" stroke="#171714" stroke-width="5"/>
      <rect x="108" y="64" width="18" height="48" fill="${a}" stroke="#171714" stroke-width="5"/>
      <circle cx="83" cy="130" r="9" fill="#171714"/>
      <circle cx="117" cy="130" r="9" fill="#171714"/>
    `,
    freestyle: (a, s) => `
      <circle cx="100" cy="100" r="68" fill="#171714" stroke="${a}" stroke-width="6"/>
      <circle cx="100" cy="100" r="52" fill="none" stroke="#fff9eb" stroke-width="3" stroke-dasharray="8 6"/>
      <polygon points="100,30 116,84 170,100 116,116 100,170 84,116 30,100 84,84" fill="${a}" stroke="#171714" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="100,56 110,90 144,100 110,110 100,144 90,110 56,100 90,90" fill="${s}" stroke="#171714" stroke-width="4"/>
      <circle cx="100" cy="100" r="11" fill="#fff9eb" stroke="#171714" stroke-width="4"/>
    `,
  };

  function buildSkillArtSvg(skill) {
    const fn = EMBLEM_SHAPES[skill.id];
    const body = fn
      ? fn(skill.accent, skill.secondary)
      : `
        <circle cx="100" cy="100" r="64" fill="${skill.accent || "#30449e"}" stroke="#171714" stroke-width="6"/>
        <text x="100" y="118" text-anchor="middle" fill="#fff9eb" font-family="Impact, sans-serif" font-size="66" font-weight="900">${skill.icon || "✣"}</text>
      `;
    return `<svg class="skill-art-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="art-rays" opacity=".24">
        <polygon points="100,100 18,0 58,0" fill="#fff9eb"/>
        <polygon points="100,100 142,0 182,0" fill="#fff9eb"/>
        <polygon points="100,100 200,60 200,102" fill="#fff9eb"/>
        <polygon points="100,100 200,152 162,200" fill="#fff9eb"/>
        <polygon points="100,100 38,200 0,152" fill="#fff9eb"/>
        <polygon points="100,100 0,98 0,56" fill="#fff9eb"/>
      </g>
      ${body}
    </svg>`;
  }

  function findSkillByName(name) {
    return LOCKING_SKILLS.find((s) => s.name === name) || null;
  }

  window.LockInSkills = {
    LIST: LOCKING_SKILLS,
    findByName: findSkillByName,
    buildArtSvg: buildSkillArtSvg,
  };
})();
