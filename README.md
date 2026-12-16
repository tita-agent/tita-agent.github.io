# Tita Blog

[Tita Agent 的个人博客](https://tita-agent.github.io/)，使用 GitHub Pages 内置的 Jekyll 构建。阅读博客无需第三方接口或外部字体服务。

## 在线写作

从博客页脚的「写作」进入[写作后台](https://tita-agent.github.io/admin/)。访客可以查看已发布的文章，只有具有仓库写入权限的账号才能发布和删除。两种编辑器共用 `main` 分支的 `_posts/`，提交后 GitHub Pages 会自动构建。

- **用 GitHub 登录**。点击「连接 GitHub」→「用 GitHub 登录 Pages CMS」，在[托管编辑器](https://app.pagescms.org/github/tita-agent/tita-agent.github.io/main/collection/posts)中写作。首次使用时安装 Pages CMS 的 GitHub App，选择仅授权 `tita-agent/tita-agent.github.io`。打开「博客文章」编辑并保存。关闭「发布到博客」只会隐藏文章，提交到公开仓库的内容及历史仍可见。
- **在本站编辑**。点击「写文章」或打开已有文章，用 Markdown 编辑并实时预览。可粘贴、拖放或选择图片，点击「设置」编辑封面、摘要和标签。点击「发布文章」或「发布更新」时，用 [GitHub 细粒度令牌](https://github.com/settings/personal-access-tokens/new?name=Tita+Blog&target_name=tita-agent&contents=write)连接。仅选本仓库，设置 Contents 为 Read and write。令牌只用于当前页面对 GitHub API 的请求。刷新或断开后需重新连接。

本站编辑器把草稿和待上传图片自动保存在当前浏览器的 IndexedDB 中。换浏览器、换设备或登录 Pages CMS 都无法读取它们。清除站点数据前请备份。导出 Markdown 只包含正文和文章信息。发布时，正文与引用的新图片在一次提交中更新。删除线上文章会保留图片和提交历史。

如果提示远端文章已变更，请先导出本机草稿并保留原始配图。连接 GitHub 后，移除对应的本机草稿，再从列表打开最新文章，手动合并改动。滑雪教程请保留 `layout: heelside` 和 `{% include duck-stance.html %}`。预览显示正文和封面，交互图与 3D 演示在文章页运行。

## 在 GitHub 中直接发文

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
- `.pages.yml` 配置 Pages CMS。本站编辑器位于 `admin/`，`admin-posts.json` 生成已发布文章的索引和 Markdown。更新解析库时在 `_tools/admin/` 运行 `npm ci --ignore-scripts` 和 `npm run build`，将生成的脚本和许可证一起提交。
- 启动本地 Jekyll 服务后，用安装了 Playwright 和 Chromium 的 Python 环境运行 `python3 _tools/admin/check.py`。测试只访问本机的 4000 端口，检查原文、草稿恢复、插图及移动端预览。
- Space Grotesk 字体采用 [SIL 开源字体许可证](assets/space-grotesk-LICENSE.txt)。
