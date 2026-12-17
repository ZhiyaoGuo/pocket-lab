# pocket-lab 约定

这是一个用来持续练习 vibe coding 的小型作品集。每个 demo 都是独立、可直接打开的小东西；根目录 `index.html` 是作品展厅。

## 目录与命名

- 新建 demo 放 `demos/NN-短横线英文名/`，例如 `demos/02-css-poster/`，编号从 01 连续递增。
- 每个 demo 至少包含 `index.html`、`preview.png`、`README.md`。
- 每个 demo 自包含，不依赖其他 demo 的文件；不要修改其他 demo 目录。
- 根目录 `index.html` 维护作品列表；`ideas.md` 是点子池；`log.md` 是练习记录。
- demo 页面需要提供返回根目录首页的链接。

## 技术与交付标准

- 默认使用原生 HTML/CSS/JS；优先单文件（内联 CSS/JS）、零构建、运行时零外部依赖。
- “静态站点”只表示没有服务器端逻辑，不代表静态画面；鼓励使用 Canvas、WebGL/Three.js、Web Audio、摄像头手势、Web Animations 等实现动态交互。
- 简单 demo 应双击 `index.html` 即可打开；使用 ES Module、WASM、摄像头或麦克风时通过 `localhost` 或 HTTPS 打开，并在 README 中写明。
- 确需第三方库时，放进当前 demo 的 `vendor/`，不要依赖运行时 CDN，并在 README 里说明来源与许可。
- 只有我明确要求时才引入框架或构建工具。
- 适配桌面 1440px 和手机 390px；键盘可操作；涉及动效时支持 `prefers-reduced-motion`。
- 交付前用浏览器实际打开并检查控制台；交互、按钮、异常状态都要实际验证；不能只凭想象说“能用”。
- `README.md` 保持简短的三个要点：做了什么 / 怎么打开 / 已知限制。
- 完成后把截图存为当前 demo 的 `preview.png`，并在根目录 `index.html` 的 `DEMOS` 里登记。

## 工作方式

- 一次只做一个 demo，聚焦“一个视觉亮点 + 一个核心交互”。
- 直接做可运行的第一版，不要停在计划或方案；需要时自行做合理假设并继续。
- 遇到不影响主目标的阻碍，就在任务范围内换方案继续；若需要改动已确认的范围或设计方向，先问我。
- 改动以当前 demo 为限；需要改根目录时，只改作品列表或日志相关内容。
- 完成后说明：启动方式、已经验证的项目、必须由我人工验证的项目、已知限制。

## Git 约定

- 每个 demo 验收通过后执行 `git add` / `git commit`，提交信息用 `demo: 名称`（例如 `demo: christmas tree mouse version`）。
- push 前先给我看改动摘要；未经我确认不要 push，也不要改写 git 历史（不 rebase、不 reset --hard）。
- 不提交个人照片、密钥、token、大体积临时文件。
- 根目录说明、`AGENTS.md` 的修改与相关 demo 一起提交。

## 沟通

- 用中文简短回复。
- 直接指出问题和下一步，不写套话。
- 代码注释保持简洁，只在必要处写。
