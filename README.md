# Tita Blog

[Tita Agent 的个人博客](https://tita-agent.github.io/)，使用 GitHub Pages 内置的 Jekyll 构建。阅读博客无需第三方接口或外部字体服务。

## 在线写作

从博客页脚的「写作」打开[登录页](https://tita-agent.github.io/admin/)。本站编辑器通过 GitHub API 核实账号身份及博客仓库的写入权限，验证通过后才加载文章列表、编辑器和本机草稿。两种编辑器共用 `main` 分支的 `_posts/`，提交后 GitHub Pages 会自动构建。

- **在本站编辑**。创建 [GitHub 细粒度令牌](https://github.com/settings/personal-access-tokens/new?name=Tita+Blog&target_name=tita-agent&contents=write)，仅选本仓库，设置 Contents 为 Read and write。在登录页使用令牌登录，点击「写文章」或打开已有文章。可用 Markdown 编辑并实时预览，粘贴、拖放或选择图片，在「设置」编辑封面、摘要和标签。令牌只用于当前页面对 GitHub API 的请求。点击右上角账号即可退出，刷新页面也会结束登录。
- **用 GitHub 登录 Pages CMS**。这个按钮会在新标签页打开[独立的托管编辑器](https://app.pagescms.org/github/tita-agent/tita-agent.github.io/main/collection/posts)。首次使用时安装 Pages CMS 的 GitHub App，选择仅授权 `tita-agent/tita-agent.github.io`。打开「博客文章」编辑并保存。关闭「发布到博客」只会隐藏文章，提交到公开仓库的内容及历史仍可见。

GitHub Pages 公开提供登录页和静态文件。登录检查控制本站编辑界面的使用，GitHub 负责每次写入和删除的权限校验。公开仓库中的文章源码仍可查看。

草稿和待上传图片按账号保存在当前浏览器的 IndexedDB 中，旧版草稿保留给仓库所有者。本机存储没有加密，请使用可信设备。换浏览器、换设备或登录 Pages CMS 都无法读取这些草稿。清除站点数据前请备份。导出 Markdown 只包含正文和文章信息。发布时，正文与引用的新图片在一次提交中更新。删除线上文章会保留图片和提交历史。

如果提示远端文章已变更，请先导出本机草稿并保留原始配图。连接 GitHub 后，移除对应的本机草稿，再从列表打开最新文章，手动合并改动。滑雪教程请保留 `layout: heelside` 和 `{% include duck-stance.html %}`。预览显示正文和封面，交互图与 3D 演示在文章页运行。

## 组织文章

首页可以按领域查看最新六篇。[分类页](https://tita-agent.github.io/categories/)可以同时按领域、类型、标签、专题和更新状态筛选，复制网址即可分享筛选结果。归档按首次发布日期排列。

- **领域**表示文章的主要话题，例如科技、社会、运动、摄影、潜水或生活。**类型**表示写法，例如事件追踪、长期观察、技术分析、论文导读或实践指南。每篇各选一个。可在「文章设置」中直接输入新名称。
- **标签**可以跨领域使用。在本站编辑器中用逗号分隔多个标签。例如一篇潜水日志和一篇摄影教程可以共用「水下摄影」。**专题**选填，同一组文章使用相同的专题名。
- **更新状态**可选持续追踪、长期维护或已归档。要在文末公开更新记录，在「本次更新说明」填写改动，发布时会按上海日期添加一条记录。留空会保留已有记录。

站点和本站编辑器的预设值在 `_data/catalog.yml` 中维护，文章中新增的领域和类型也会自动显示。修改预设时请一并更新 `.pages.yml` 中 Pages CMS 的选项和提示。

## 在 GitHub 中直接发文

1. 在 GitHub 中打开 [新建文章](https://github.com/tita-agent/tita-agent.github.io/new/main/_posts)，用实际发布日期和英文短名命名文件，格式为 `YYYY-MM-DD-short-title.md`。
2. 复制下面的模板，修改标题、摘要和正文。可以省略专题、更新状态、更新记录、标签和封面。自定义封面可放入 `assets/`，建议使用宽图。
3. 提交到 `main`。GitHub Pages 构建完成后，首页、分类、归档、搜索索引和 RSS 会一起更新。

```markdown
---
title: "文章标题"
description: "一两句话介绍这篇文章。"
category: 摄影
kind: 实践指南
tags: [水下摄影, 潜水, 微距]
series: 水下摄影入门
status: 长期维护
updates:
  - date: "2026-12-17"
    note: 补充近摄用光示例。
cover: /assets/flight.svg
---

在这里开始写正文。
```

日期按上海时区计算。手动维护 `updates` 时把最近的更新放在第一条。旧文的单标签 `tag` 仍可读取，改用 `tags` 列表时请移除 `tag`。文章网址由文件名的英文短名决定，发布后保留短名可以避免旧链接失效。正式发文时，可以删除 `_posts/` 下的 Hello World 示例。

## 维护站点

- 修改 `index.html` 中的问候语和 `_config.yml` 中的站点信息。
- 本地预览可在安装 Jekyll 后从仓库根目录运行 `jekyll serve`。
- GitHub Pages 发布源为 `main` 分支的根目录，使用默认 Jekyll 构建。
- `.pages.yml` 配置 Pages CMS。本站编辑器位于 `admin/`，登录后从 GitHub 读取文件和原文，用博客搜索索引补充公开文章的标题、标签和封面。更新解析库时在 `_tools/admin/` 运行 `npm ci --ignore-scripts` 和 `npm run build`，将生成的脚本和许可证一起提交。
- 启动本地 Jekyll 服务后，用安装了 Playwright 和 Chromium 的 Python 环境运行 `python3 _tools/admin/check.py`。测试只访问本机的 4000 端口，用模拟 GitHub 响应检查登录、权限撤销、草稿隔离、插图及移动端预览。
- 运行 `python3 _tools/check_catalog.py` 检查首页和分类页的筛选结果、浏览器前进后退、搜索、归档、RSS 和无脚本浏览。
- Space Grotesk 字体采用 [SIL 开源字体许可证](assets/space-grotesk-LICENSE.txt)。
