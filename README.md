# pocket-lab · 口袋实验室

把好玩的小东西，一个一个装进口袋。

一个用来持续练习 vibe coding 的小作品集。`demos/` 下的每个文件夹都是一个独立小作品；根目录的 `index.html` 是它们的展厅。

## 快速开始

- **直接打开**：双击根目录的 `index.html`。项目是纯静态的，不需要安装依赖。
- **本地服务**（涉及摄像头、麦克风的 demo 需要 `localhost` 或 HTTPS）：

```powershell
py -m http.server 8000
```

然后访问 <http://localhost:8000/>。

## 目录结构

```text
pocket-lab/
├─ index.html              # 首页展厅，列出所有 demo
├─ AGENTS.md               # Codex 的长期约定
├─ README.md               # 项目说明（本文件）
├─ ideas.md                # 点子池
├─ log.md                  # 练习记录
└─ demos/
   ├─ 01-christmas-tree/   # 掌中圣诞树（待开始）
   │  ├─ index.html
   │  ├─ preview.png
   │  └─ README.md
   └─ ...
```

## 当前作品

| 编号 | 作品 | 状态 | 入口 |
| --- | --- | --- | --- |
| 01 | 掌中圣诞树 | 待开始 | [demos/01-christmas-tree/](demos/01-christmas-tree/index.html) |

## 如何新增一个 demo

1. 在 `demos/` 下新建 `NN-短横线英文名/`，编号顺延。
2. 放入 `index.html`、`preview.png`、`README.md`。
3. 在根目录 `index.html` 的 `DEMOS` 数组里加一条记录。
4. 在 `log.md` 记一行，更新本文件的“当前作品”表。
5. 检查通过后提交：`git commit -m "demo: 名称"`。

## 约定

每个 demo 优先使用原生 HTML/CSS/JS、单文件、零构建、零外部依赖。完整规则见 [AGENTS.md](AGENTS.md)，选题见 [ideas.md](ideas.md)，练习记录见 [log.md](log.md)。

## 在线发布（可选）

推送到 GitHub 后，可在仓库的 **Settings → Pages** 中选择 `main` 分支的根目录，发布为：

`https://<你的用户名>.github.io/pocket-lab/`
