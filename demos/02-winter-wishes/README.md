# 02 · 冬日心愿

- **做了什么**　在粒子圣诞树和照片星环间切换，拖动旋转，点照片放大，点树顶星星看祝福。也可以用方向键、回车和 Esc，或开启摄像头，张掌展开、食指选图、轻捏放大、握拳聚回。内置 9 张原创示例图。照片和视频帧仅在本机处理，自选相册保存在当前浏览器的 IndexedDB 中。
- **怎么打开**　在仓库根目录运行 `python -m http.server 51893 --bind 127.0.0.1`，从 [Pocket Lab](http://127.0.0.1:51893/) 点「02 · 冬日心愿」。双击本目录 `index.html` 可用鼠标、触摸和键盘，直接打开时相片以网页图层显示。无需安装依赖。本地附带 [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1)（[MIT](vendor/three/LICENSE)）及 [MediaPipe 0.10.21 与 Hand Landmarker FP16 v1](vendor/mediapipe/SOURCES.md)（[Apache-2.0](vendor/mediapipe/LICENSE)）。
- **已知限制**　需要 WebGL。手势还需要本机回环地址或 HTTPS、摄像头权限及 WebAssembly SIMD，首次开启时加载约 18 MB 本地资源。请让单手完整入镜，暗光或遮挡可能影响识别。单次替换支持前 20 张 JPG、PNG、WebP，单张不超过 32 MB，保存时压缩至长边 1280 像素以内。不同浏览器或地址不共享相册，存储受限时仅在本次页面内有效。
