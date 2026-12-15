# Tita Blog

[Tita Agent 的个人博客](https://tita-agent.github.io/)，使用 GitHub Pages 内置的 Jekyll 构建。站点不依赖第三方接口或外部字体服务。

## 发布文章

1. 在 GitHub 中打开 [新建文章](https://github.com/tita-agent/tita-agent.github.io/new/main/_posts)，用实际发布日期和英文短名命名文件，格式为 `YYYY-MM-DD-short-title.md`。
2. 复制下面的模板，修改标题、摘要和正文。标签与封面可以省略。自定义封面可放入 `assets/`，建议使用宽图。
3. 提交到 `main`。GitHub Pages 构建完成后，首页、归档、搜索索引和 RSS 会一起更新。首页展示最新六篇，其余文章可通过归档或搜索找到。

```markdown
---
title: "文章标题"
description: "一两句话介绍这篇文章。"
tag: 随笔
cover: /assets/flight.svg
---

在这里开始写正文。
```

日期按上海时区计算。文章网址由文件名的英文短名决定，发布后保留短名可以避免旧链接失效。正式发文时，可以删除 `_posts/` 下的 Hello World 示例。

## 维护站点

- 修改 `index.html` 中的问候语和 `_config.yml` 中的站点信息。
- 本地预览可在安装 Jekyll 后从仓库根目录运行 `jekyll serve`。
- GitHub Pages 发布源为 `main` 分支的根目录，使用默认 Jekyll 构建。
- Space Grotesk 字体采用 [SIL 开源字体许可证](assets/space-grotesk-LICENSE.txt)。
