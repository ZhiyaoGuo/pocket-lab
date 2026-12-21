# 02 · 冬日心愿 V2.0

- **做了什么**　拖动圣诞树、点亮树顶星星，展开相册后可点击照片或用方向键、回车和 Esc 浏览。「祝福卡」生成独立的 `#gift=` 链接并自动存入「我的祝福」，可复制、解锁预览、编辑或确认删除。收礼人点礼盒输入口令，拆开信件，有隐藏礼物时可保存 PNG 兑换券。支持 Esc 跳过、重播和减少动态效果。
- **怎么打开**　在仓库根目录运行 `python -m http.server 51893 --bind 127.0.0.1`，打开[冬日心愿](http://127.0.0.1:51893/demos/02-winter-wishes/)。跨设备分享请先将根首页及整个 demo 按原路径放在 HTTPS 静态站点，保留 `photos/` 和 `vendor/`，正确提供 JS、MJS、WASM 和模型文件，再在该地址复制链接，口令另发。内置 [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1)（[MIT](vendor/three/LICENSE)）和 [MediaPipe 0.10.21 与手部模型](vendor/mediapipe/SOURCES.md)（[Apache-2.0](vendor/mediapipe/LICENSE)）。
- **已知限制**　正文上限 400 字，口令 6–128 字符。Web Crypto 使用 PBKDF2-SHA256（60 万次）、AES-256-GCM 和随机盐、IV，链接仅公开收件人和提示。卡片与相册分库存于当前浏览器同一站点的 IndexedDB，不保存口令或明文正文。清除站点数据会丢失记录，存储受限时请自行保留链接。`.wwb` 加密备份（最多 16 MB）不含照片，导入按链接去重，仍需原卡口令。备份和卡片口令均无法找回。编辑后须重新分享，编辑或删除都无法撤回旧链接。收礼页不读取相册或摄像头。手势需本机回环地址或 HTTPS、摄像头授权及 WASM SIMD，首次按需加载约 18 MB 本地资源。相册最多 20 张 JPG、PNG、WebP，单张限 32 MB，长边压至 1280 像素以内。
