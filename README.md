<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="LOCK IN：面向 Locking 舞者的离线 3D 黑胶练舞日历与全息节奏盲盒 Android 应用">
</p>

<p align="center">
  <a href="#安装与构建-apk"><img alt="Version 3.8.1" src="https://img.shields.io/badge/version-3.8.1-E5482F?style=flat-square"></a>
  <a href="#安装与构建-apk"><img alt="Android 6.0+" src="https://img.shields.io/badge/Android-6.0%2B-30449E?style=flat-square&logo=android&logoColor=FFF9EB"></a>
  <img alt="Capacitor 7" src="https://img.shields.io/badge/Capacitor-7-171714?style=flat-square&logo=capacitor&logoColor=FFF9EB">
  <img alt="Three.js 3D" src="https://img.shields.io/badge/Three.js-3D_Stages-F5CA45?style=flat-square&labelColor=171714">
  <img alt="Local First" src="https://img.shields.io/badge/local_first-offline_ok-24358A?style=flat-square">
</p>

**LOCK IN** 是面向 Locking 舞者的离线 Android 练舞应用。打开 App，你可以直接用 3D 鼓机打拍、撕开全息卡包随机抽 3 个舞步找灵感、在自制卡片工作台把自己的招式做成全息卡加入卡池，再把每次练习压进月历黑胶与 3D 元素 CD 档案。

<p align="center">
  <img src="./assets/readme/feature-stages.svg" width="100%" alt="LOCK IN 四大交互舞台：3D SL-1200 黑胶与月历、80s Boombox 鼓机与全息盲盒、自制卡片工作台与极速打卡、3D 元素 CD 与轨迹">
</p>

## 核心模块

- **黑胶首屏 & 42 槽位 CD/黑胶立体日历**：交互式 Three.js **SL-1200 黑胶唱盘**（轻点启停、手指搓碟，联动蓝调律动背景）；月历统一锁定 **6 行 × 7 列 = 42 张立体圆形唱片**（前后月暗色磨砂槽盘无缝衔接、永不跳动），未打卡日期为哑光银白未压制母盘 CD，已打卡压制为 3D 浮雕黑胶（今日已打卡持续 33⅓ RPM 慢转），切月触发 3D 翻盘波浪与黑胶弹跳落盘动效。
- **单屏满幅 & Animate-UI 弹簧横滑 Tabs**：四大主页面全部锁定 `100dvh` 零外部滚动（适配 6.36" 等常规全面屏上下系统栏）；底部 4-Tab 导航采用弹簧物理引擎（`stiffness: 300, damping: 32, bounce: 0`）驱动四联页面轨道与 Neo-Funk 亮金指示块同步横滑，支持随时打断切页。
- **Funk Lab 鼓机（♫ 节拍）**：内置 Web Audio 合成器的 3D **80s Boombox**，支持 `LOCK` / `SOUL` / `BREAK` / `CLICK` 四种节奏型、`75–150 BPM` 调节、`TAP` 测速、**8-Step 实时节拍条**、**4 路交互式 Funk 打击垫（`KICK / SNARE / LOCK! / HI-HAT`）** 与练习计时，结束后一键带入打卡。
- **全息元素盲盒（✦ 盲盒）**：暗房 3D 镀铝补充包，支持按住封口横向撕开、12 段弯曲撕条、3 卡竖屏翻牌、实时全息光效与 3D 精灵眼神追踪；内置 **16 种 Locking 经典元素**（`Lock`、`Point`、`Wrist Roll`、`Up Lock`、`Pace`、`Groove`、`Scooby Doo`、`Stop & Go`、`Skeeter Rabbit`、`Leo Walk`、`Kick Walk`、`Pimp Walk`、`Alpha`、`Which-a-Way`、`Double Lock`、`Freestyle`），全部等概率抽取，抽完一键 **「✓ 带入打卡」**。
- **自制卡片工作台（✎ 制卡）**：上方 1:1.4 正常比例 3D 实时预览卡 + 下方 **「✎ 文字 / ✦ 外观 / ◈ 卡池」** 三标签零竖滑紧凑面板与 2 行横滑卡池；支持 **16 套卡体 / 16 套卡面背景 / 24 款 3D 模型**（含 16 款 Locking 精灵 + **8 款新增 Funk 主题 3D 精灵**：黑胶、迪斯科球、爆炸头、磁带、Boombox、绅士帽、复古麦、墨镜）自由混搭与 **「🎲 一键组合」**（仅随机外观、保留文字）；保存后实时进入盲盒卡池并同步打卡与 3D CD 库。
- **极速单屏打卡**：勾选动作（超长自定义动作名全局智能自动跑马灯，无裁切）、预设时长、身体状态（1–5 级）、练习重心（`基本功 / 律动 / 编排 / 即兴`）、BPM 快捷条与快捷笔记标签，零展开一屏完成；保存触发全屏 `LOCKED IN!` 印章与彩纸动效。
- **元素 3D CD & 轨迹**：点击元素矩阵中的任意动作，上方 3D **Jewel-Case CD** 自动切碟并展示该动作累计时长、练习次数、最近日期与 `S / A / B / C / NEW` 评级；支持按动作筛选历史记录与 `⇩ / ⇧ JSON` 完整备份。

## 本地离线数据闭环

<p align="center">
  <img src="./assets/readme/practice-flow.svg" width="100%" alt="练习记录、自制卡池和每日歌曲全部保存在本地 localStorage，实时生成月历黑胶与 3D 元素 CD 评级，并支持 JSON 导出恢复">
</p>

- **零后端、零账号**：练习记录、自定义动作与自制卡片配置全部保存在本地 `localStorage`，100% 离线可用，无任何外部网络依赖。
- **数据迁移**：卸载或换机前，在「轨迹」页右上角点 `⇩` 导出 JSON 备份（包含练习记录、自定义动作与自制卡片），新设备点 `⇧` 即可恢复。

## 安装与构建 APK

可直接从 [GitHub Releases](https://github.com/XUGCC/lock-in/releases) 下载已构建的 APK 安装到 Android 手机，或按以下方式本地构建：

### 环境要求

- Node.js LTS
- JDK 21（Capacitor 7 按 Java 21 编译）
- Android SDK（`minSdk 23` / `targetSdk 35`，通过 `ANDROID_HOME` 或 `android/local.properties` 指定）

### 快速构建

```bash
git clone https://github.com/XUGCC/lock-in.git
cd lock-in
npm install

# 同步 www/ 到 Android 工程并构建签名 Release APK
npm run android:release
# 产物：android/app/build/outputs/apk/release/app-release.apk
```

仅调试时可使用 Debug 构建（无需 keystore）：

```bash
npx cap sync android
cd android
gradlew.bat assembleDebug
# 产物：android/app/build/outputs/apk/debug/app-debug.apk
```

> 签名构建会读取本地 `android/key.properties` 指向的 keystore；`key.properties`、`*.jks`、`*.apk` 与 `android/app/build/` 均已加入 `.gitignore`，不会提交到仓库。

## 项目结构

```text
lock-in/
├── assets/readme/                 # README 矢量图（hero / 四舞台总览 / 数据闭环）
├── www/                           # Capacitor webDir（纯原生前端，零构建步骤）
│   ├── index.html                 # 4-Tab 主界面（黑胶 / 节拍 / 打卡 / 轨迹）
│   ├── styles.css                 # Neo-Funk 唱片封套视觉系统
│   ├── app.js                     # 打卡、月历抽屉、轨迹统计与 JSON 备份
│   ├── skills-data.js             # 16 个 Locking 默认动作与配色元数据
│   ├── scenes3d.js                # Three.js 3D 舞台（SL-1200 / Boombox / 3D CD）
│   ├── stage-bg.js                # 三套 60fps Canvas2D 交互动态舞台背景
│   ├── funk-lab.js                # Web Audio 复古鼓机、Tap Tempo 与计时器
│   ├── prism/                     # 3D 全息元素盲盒与自制卡片工作台
│   │   ├── index.html             # 可撕 3D 镀铝补充包（竖屏 3 卡版）
│   │   ├── studio.html            # 自制卡片工作台（实时预览 + 一键组合）
│   │   ├── src/                   # cards-config / custom-cards / main / studio / sound
│   │   └── assets/                # 暗房光学背景 + 24 个 3D SDF 精灵贴图（含 8 款 Funk 主题）
│   ├── fonts/                     # 本地离线字体（Montserrat / JetBrains Mono / Anton）
│   └── vendor/                    # 本地打包的 Three.js 与 GSAP
├── android/                       # Capacitor 7 Android 原生工程
│   └── app/src/main/java/com/xugcc/lockin/
│       └── MediaStoreSaverPlugin.java   # 原生文件导出插件（Download/LOCK IN）
├── capacitor.config.ts            # appId: com.xugcc.lockin
└── package.json
```

## 致谢

- 盲盒拆包物理、全息镭射材质与角色眼神交互移植并适配自 [Lone3m-tech/prism-holo-pack](https://github.com/Lone3m-tech/prism-holo-pack)。

---

<p align="center">
  <em>KEEP THE GROOVE. OWN THE DATA.</em>
</p>
