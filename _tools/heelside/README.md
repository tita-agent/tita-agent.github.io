# 后刃刻滑示范的构建方式

GitHub Pages 直接发布 `assets/heelside/`。浏览器本地加载 Three.js 和 GLB，无法启动 WebGL 时显示 MP4。修改教程正文只需编辑 `_posts/2026-12-16-heel-side-carving.md`。

## 更新 3D 部件

从仓库根目录执行以下命令。使用 Node.js 24 和 npm，版本锁定在本目录。

```sh
cd _tools/heelside
npm ci --ignore-scripts
npm run build
```

构建脚本调用 [Sculta](https://github.com/wrong-nebula/sculta) 的严格模式，从 `rider.sculta` 导出包含独立命名部件的 `rider.glb`，并把 Three.js 及其 GLTFLoader 打包到 `three.js`。建模单位是毫米，导出后是米。建模坐标的 +Z 是上方，导出后 +Y 是上方、+Z 指向脚尖。

`rider.js` 按部件名组装滑手，计算关节姿势和刃角。`scene.js` 计算弧线、雪痕、光照及四个机位。`snow.js` 生成山景和雪面。`lesson.js` 负责播放和操作。

## 更新封面和视频

首页和分享卡片使用文章头部 `cover` 指定的插画（`deep-carve.webp`）。单弯入门视频单独使用演示画面（`cover.webp`）作为封面。

从仓库根目录启动 `jekyll serve --host 127.0.0.1 --port 4000`。确保 Python 环境已安装 Playwright，且系统能找到 Chromium、ffmpeg 和中文字体。在另一个终端从仓库根目录执行 `python3 _tools/heelside/record.py`，会从同一场景重新渲染 240 帧，更新视频封面和 10 秒的 MP4。

提交前检查 `/posts/heel-side-carving/` 的左右脚、四个分段和镜头、时间轴、循环播放及视频回退。将更新过的静态文件和对应源文件一起提交。
