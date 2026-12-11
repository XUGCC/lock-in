# LOCK IN — iOS / Web 离线 PWA 独立版

> 本目录 `pwa/` 与根目录下的 Android APK 源码目录 `www/` / `android/` **完全物理隔离**，所有 iOS / PWA 专属改造（Service Worker 离线缓存、Web App Manifest、苹果桌面图标、iOS Safari 音频解锁、添加到主屏幕引导、iOS 文件分享备份）均仅在本目录内维护，零影响 Android APK 构建。

## iPhone 使用方法（无需 App Store / 无需开发者账号）

1. 在 iPhone 上用 **Safari 浏览器** 打开已部署的网址（例如 `https://xugcc.github.io/lock-in/`）。
2. 点击底部工具栏的 **「分享」按钮（方框带向上箭头）**。
3. 向下滑动，点击 **「添加到主屏幕」** → 点击右上角 **「添加」**。
4. 返回桌面点击 **LOCK IN** 图标启动：
   - 全屏无浏览器地址栏，适配灵动岛与底部横条。
   - 首次打开后自动缓存全部 3D 模型、字体与鼓机资源，**开启飞行模式也能完整离线使用**。
   - 所有练习记录、自定义动作和自制卡片全部保存在本机（已申请持久化存储），并可通过「轨迹」页 `⇩` 按钮直接调用 iOS 系统分享面板存到「文件」App 或隔空投送备份。

## 本地预览测试

```bash
python -m http.server 4174 --bind 127.0.0.1 --directory pwa
# 浏览器打开 http://127.0.0.1:4174/
```
