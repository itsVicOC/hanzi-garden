# 彩纸汉字乐园

面向 4 至 5 岁儿童的生活识字 PWA。课程包含 12 周、60 个短课次，提供温柔女老师固定音频、设备语音回退、听音找字、周复习、贴纸收藏和家长本地设置。

在线访问：https://itsvicoc.github.io/hanzi-garden/

## 本地运行

```bash
npm install
npm run dev
```

生产构建与预览：

```bash
npm run build
npm run preview
```

质量检查：

```bash
npm run lint
npm run test
```

应用为纯静态前端，生产代码不调用图片 API。学习资料和进度只保存在当前浏览器的 `localStorage` 中。首次联网加载后，PWA 会缓存课程和图片以供离线使用。

图片生成提示词记录在 `docs/image-prompts.md`，PNG 原稿位于 `output/imagegen/originals`，网页压缩素材位于 `public/assets/generated`。项目和构建产物均不包含 API 密钥。

固定女老师音频由 macOS 系统 `Tingting（中文（中国大陆））` 声音在开发阶段离线生成，网页生产环境不调用 TTS 服务。运行 `npm run audio:generate` 后，音频素材位于 `public/audio/teacher`，首次联网后由 PWA 缓存，家长可在设置中切换为设备中文声音。若当前系统无法导出 Tingting 音频，应用会自动使用设备中文女声，`npm run audio:check` 会阻止发布空或损坏的音频包。
