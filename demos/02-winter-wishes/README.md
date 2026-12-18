# 02 · 冬日心愿

- **做了什么**　拖动旋转圣诞树，点照片放大，点树顶星星看祝福。内置 9 张原创示例图。支持方向键、回车、Esc 和摄像头手势，张掌展开星环、食指选图、轻捏放大、握拳聚回。点「祝福卡」写祝福、附上可选礼物、预览并生成链接。Web Crypto 在本机用 PBKDF2-SHA256（60 万次）和 AES-256-GCM 加密正文、署名和礼物，每次使用随机盐和 IV。链接的 `#gift=` 中仅收件人和提示公开可读，页面不保存口令或明文草稿。
- **怎么打开**　在仓库根目录运行 `python -m http.server 51893 --bind 127.0.0.1`，从 [Pocket Lab](http://127.0.0.1:51893/) 点「02 · 冬日心愿」。双击本目录 `index.html` 可用鼠标、触摸和键盘，直接打开时相片以网页图层显示。无需安装依赖。本地附带 [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1)（[MIT](vendor/three/LICENSE)）及 [MediaPipe 0.10.21 与 Hand Landmarker FP16 v1](vendor/mediapipe/SOURCES.md)（[Apache-2.0](vendor/mediapipe/LICENSE)）。
- **已知限制**　祝福正文最多 400 个字符，口令 6–128 个字符。请用「验证口令」试读，口令另发，遗失无法找回。本机链接仅供自测，跨设备分享需在双方可访问的 HTTPS 页面生成，注意长链接可能被聊天软件截断。链接不含照片。场景需要 WebGL，手势需要本机回环地址或 HTTPS、摄像头权限和 WebAssembly SIMD，首次加载约 18 MB 本地资源。照片和视频帧仅在本机处理。可替换前 20 张 JPG、PNG、WebP，单张不超过 32 MB，长边压缩到 1280 像素以内。自选相册保存在当前浏览器、当前地址的 IndexedDB 中，存储受限时仅本次有效。
