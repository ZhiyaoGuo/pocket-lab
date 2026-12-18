# pocket-lab · 口袋实验室

把好玩的小东西，一个一个装进口袋。

一个用来持续练习 vibe coding 的小作品集。`demos/` 下的每个文件夹都是一个独立小作品；根目录的 `index.html` 是它们的展厅。

## 快速开始

- **推荐方式**：安装 Python 3 后，在仓库根目录运行本地静态服务。这样可以完整体验使用 ES Module、WASM、摄像头等能力的 demo。

```powershell
python -m http.server 51893 --bind 127.0.0.1
```

然后访问 <http://127.0.0.1:51893/>，在展厅选择作品。Windows 上也可以用 `py` 代替 `python`。

- **直接打开**：双击根目录的 `index.html` 也可以打开展厅。「冬日心愿」支持鼠标、触摸和键盘操作，但摄像头手势需要通过本地服务或 HTTPS 开启。
- **项目依赖**：无需 npm 安装或构建。第三方库和模型随各 demo 保存在本地，浏览器可直接加载。

> 这里的“静态站点”只指部署方式：没有服务器端逻辑和构建流程。页面本身可以包含 Canvas、WebGL、Web Audio、摄像头手势等丰富的动态交互。

## 目录结构

```text
pocket-lab/
├─ index.html              # 首页展厅，列出所有 demo
├─ AGENTS.md               # Codex 的长期约定
├─ README.md               # 项目说明（本文件）
├─ ideas.md                # 点子池
├─ log.md                  # 练习记录
└─ demos/
   ├─ 01-christmas-tree/    # 掌中圣诞树（待开始）
   ├─ 02-winter-wishes/    # 冬日心愿（可体验）
   │  ├─ index.html        # 作品入口
   │  ├─ preview.png       # 作品预览
   │  ├─ README.md         # 使用说明
   │  ├─ photos/          # 内置示例图片
   │  ├─ vendor/          # 本地第三方库和手势识别模型
   │  └─ ...              # 样式和交互脚本
   └─ ...
```

## 当前作品

| 编号 | 作品 | 状态 | 入口 |
| --- | --- | --- | --- |
| 01 | 掌中圣诞树 | 待开始 | [demos/01-christmas-tree/](demos/01-christmas-tree/index.html) |
| 02 | 冬日心愿 | 可体验 | [打开作品](demos/02-winter-wishes/index.html) · [使用说明](demos/02-winter-wishes/README.md) |

「冬日心愿」使用 Three.js 实现粒子圣诞树与照片星环的切换，支持拖拽、键盘、触摸和 MediaPipe 摄像头手势。需要支持 WebGL 的浏览器，照片和摄像头画面均在本机处理。

## 如何新增一个 demo

1. 在 `demos/` 下新建 `NN-短横线英文名/`，编号顺延。
2. 放入 `index.html`、`preview.png`、`README.md`，提供返回展厅的链接。
3. 在根目录 `index.html` 的 `DEMOS` 数组里加一条记录。
4. 在 `log.md` 记一行，更新本文件的“当前作品”表。
5. 在浏览器验证桌面和手机布局、键盘及交互，检查控制台；验收通过后执行 `git add` 和 `git commit -m "demo: 名称"`。

## 约定

每个 demo 优先使用原生 HTML/CSS/JS、单文件、零构建；动态交互可以使用 Canvas、WebGL、Web Audio、手势识别等能力，确需第三方库时放本地 `vendor/`。完整规则见 [AGENTS.md](AGENTS.md)，选题见 [ideas.md](ideas.md)，练习记录见 [log.md](log.md)。

## 在线发布（可选）

推送到 GitHub 后，可在仓库的 **Settings → Pages** 中选择 `main` 分支的根目录，发布为：

`https://zhiyaoguo.github.io/pocket-lab/`
