# 彩纸汉字乐园

面向 4 至 5 岁儿童的生活识字 PWA。课程包含 12 周、60 个短课次，提供系统普通话朗读、听音找字、周复习、贴纸收藏和家长本地设置。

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
