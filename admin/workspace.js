// Static UI only. Article data is inserted separately using textContent.
export default `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" class="symbols" aria-hidden="true">
  <symbol id="search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></symbol>
  <symbol id="add" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></symbol>
  <symbol id="close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol>
  <symbol id="edit" viewBox="0 0 24 24"><path d="M20 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6q0-2 2-2h5M9 15l1-5 9-8 3 3-9 9-4 1Zm8-11 3 3"/></symbol>
  <symbol id="trash" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3m-9 1 1 14h10l1-14m-8 3v7m4-7v7"/></symbol>
  <symbol id="left" viewBox="0 0 24 24"><path d="M4 12h16M11 5l-7 7 7 7"/></symbol>
  <symbol id="image" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.7"/><path d="m4 18 5-5 3 3 4-5 5 5"/></symbol>
  <symbol id="check" viewBox="0 0 24 24"><path d="m4 13 5 5L20 6"/></symbol>
  <symbol id="link" viewBox="0 0 24 24"><path d="m9 15 6-6m-9.5 2L4 12.5c-5 5 2.5 12 7.5 7l3.5-3.5m3.5-3L20 11.5C25 6 17-1 12 4L9 7"/></symbol>
  <symbol id="list" viewBox="0 0 24 24"><path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/></symbol>
  <symbol id="split" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></symbol>
  <symbol id="settings" viewBox="0 0 24 24"><path d="M4 7h3m4 0h9M4 17h9m4 0h3"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></symbol>
  <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></symbol>
  <symbol id="eye" viewBox="0 0 24 24"><path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/></symbol>
  <symbol id="info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/></symbol>
</svg>

<header class="mast"><div class="wrap">
  <a class="logo" href="/"><img src="/assets/icon.svg" alt="" width="35" height="35">Tita Blog</a>
  <span class="section-name">写作后台</span>
  <a class="visit" href="/" target="_blank" rel="noopener">查看博客<svg class="icon"><use href="#external"/></svg></a>
  <button id="account" class="button github connected" aria-haspopup="dialog" title="账号与退出"><svg class="icon"><use href="#github"/></svg><span></span></button>
</div></header>
<main class="wrap">
  <section id="library">
    <div class="heading">
      <h1>文章管理</h1>
      <div class="library-actions">
      <button class="button" id="readership"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20V10m8 10V4m8 16v-6" stroke-width="3"/></svg>阅读统计</button>
      <button class="button main" id="create"><svg class="icon"><use href="#add"/></svg>写文章</button>
      </div>
    </div>
    <div class="filters">
      <div class="tabs" role="group" aria-label="筛选文章">
        <button data-filter="all" aria-pressed="true">全部<span>0</span></button>
        <button data-filter="public" aria-pressed="false">已发布<span>0</span></button>
        <button data-filter="draft" aria-pressed="false">本机草稿<span>0</span></button>
      </div>
      <label class="finder"><svg class="icon"><use href="#search"/></svg><input type="search" id="query" aria-label="搜索标题、分类或标签" placeholder="搜索标题、分类或标签"></label>
    </div>
    <p class="notice" id="notice" role="status" hidden></p>
    <div class="posts" id="posts" aria-live="polite"><p class="empty">正在读取文章…</p></div>
    <div class="helper">
      <svg class="icon"><use href="#info"/></svg>
      <p>草稿仅保存在当前浏览器。<button class="text" id="help">账号与退出</button></p>
    </div>
  </section>

  <section id="analytics" hidden aria-label="阅读统计"></section>
  <section id="editor" hidden>
    <div class="editbar">
      <button id="back" class="plain"><svg class="icon"><use href="#left"/></svg>文章列表</button>
      <span id="saved" role="status"></span>
      <button class="plain" id="export" title="导出 Markdown" aria-label="导出 Markdown"><svg class="icon"><use href="#download"/></svg></button>
      <button class="button" id="settingsButton"><svg class="icon"><use href="#settings"/></svg>设置</button>
      <button class="button main" id="publish">发布文章</button>
    </div>
    <div id="desk" data-mode="split">
      <div class="deskbar">
        <div class="tools" role="group" aria-label="Markdown 格式">
          <button data-format="h2" title="二级标题" aria-label="二级标题">H₂</button>
          <button data-format="bold" title="加粗" aria-label="加粗"><b>B</b></button>
          <button data-format="italic" title="斜体" aria-label="斜体"><i>I</i></button>
          <button data-format="quote" title="引用" aria-label="引用">❞</button>
          <button data-format="list" title="列表" aria-label="列表"><svg class="icon"><use href="#list"/></svg></button>
          <button data-format="code" title="代码" aria-label="代码">&lt;/&gt;</button>
          <button data-format="link" title="链接" aria-label="链接"><svg class="icon"><use href="#link"/></svg></button>
          <button id="upload" title="插入图片" aria-label="插入图片"><svg class="icon"><use href="#image"/></svg></button>
          <input type="file" hidden id="inlineFile" accept="image/png,image/jpeg,image/webp,image/gif">
        </div>
        <div class="switch" role="group" aria-label="显示模式">
          <button data-mode="write" aria-pressed="false"><svg class="icon"><use href="#edit"/></svg>编辑</button>
          <button data-mode="split" aria-pressed="true"><svg class="icon"><use href="#split"/></svg>分栏</button>
          <button data-mode="preview" aria-pressed="false"><svg class="icon"><use href="#eye"/></svg>预览</button>
        </div>
      </div>
      <div class="sheets">
        <div id="source">
          <input id="title" placeholder="输入文章标题" aria-label="文章标题" maxlength="200">
          <textarea id="body" aria-label="Markdown 正文" placeholder="开始写作，支持 Markdown 和粘贴图片…" spellcheck="false"></textarea>
        </div>
        <article id="preview" aria-label="文章预览">
          <h1 id="previewTitle"></h1>
          <div id="previewMeta"></div>
          <img id="previewCover" alt="" hidden>
          <div id="previewBody" class="prose"></div>
        </article>
      </div>
      <div class="statusline"><span id="count">0 字</span><span id="autosave">本机自动保存</span><span id="mediaCount"></span></div>
    </div>
    <p class="special" hidden id="special">此文使用滑雪教程布局。请保留正文里的站姿图标记，3D 动画会在博客文章页显示。</p>
  </section>
</main>

<template id="row">
  <article class="row">
    <div class="thumb"><img alt="" loading="lazy" hidden><svg class="icon"><use href="#edit"/></svg></div>
    <div class="summary">
      <h2><button class="openArticle"></button></h2>
      <div class="details"><span class="state"></span><span class="tag"></span><time></time></div>
    </div>
    <a class="icon-btn" target="_blank" rel="noopener" title="查看文章" aria-label="查看文章"><svg class="icon"><use href="#external"/></svg></a>
    <button class="button modify"><svg class="icon"><use href="#edit"/></svg><span>编辑</span></button>
    <button class="icon-btn remove" aria-label="删除" title="删除"><svg class="icon"><use href="#trash"/></svg></button>
  </article>
</template>
<dialog id="auth" aria-labelledby="authTitle">
  <div class="dialog-head"><h2 id="authTitle">当前账号</h2><button class="dismiss" aria-label="关闭"><svg class="icon"><use href="#close"/></svg></button></div>
  <p id="identity"></p>
  <p>刷新页面或退出后需要重新登录。此浏览器会保留你的本机草稿。</p>
  <button class="button" id="logout">退出登录</button>
  <p class="error" role="alert" hidden></p>
</dialog>
<dialog id="metadata" aria-labelledby="settingsTitle">
  <div class="dialog-head"><h2 id="settingsTitle">文章设置</h2><button class="dismiss" aria-label="关闭"><svg class="icon"><use href="#close"/></svg></button></div>
  <div class="settings-fields">
    <label>摘要<textarea id="description" rows="2" placeholder="介绍一下这篇文章…" maxlength="500"></textarea></label>
    <div class="pair">
      <label>领域<input id="category" list="categories" maxlength="40" placeholder="选择或输入领域"></label>
      <label>类型<input id="kind" list="kinds" maxlength="40" placeholder="选择或输入类型"></label>
    </div>
    <label>标签<input id="tags" placeholder="多个标签用逗号分隔，如 水下摄影，微距"></label>
    <div class="pair">
      <label>专题<input id="series" list="series-options" maxlength="80" placeholder="选填"></label>
      <label>更新状态<select id="status"><option value="">不标注</option></select></label>
    </div>
    <label>本次更新说明<input id="updateNote" placeholder="选填，自动注明日期并显示在文末"></label>
    <div class="pair">
      <label>发布日期<input type="date" id="date"></label>
      <label>网址短名<input id="slug" maxlength="90" autocomplete="off" spellcheck="false"></label>
    </div>
    <small id="permalink"></small>
    <label>封面路径<input id="cover" placeholder="/assets/uploads/…"></label>
    <input type="file" hidden id="coverFile" accept="image/png,image/jpeg,image/webp,image/gif">
    <button class="plain text" id="chooseCover"><svg class="icon"><use href="#image"/></svg>选择封面图片</button>
  </div>
  <p class="hint" id="confirmText"></p>
  <p class="error" role="alert" hidden></p>
  <div class="dialog-actions">
    <button class="button dismiss" id="later">返回编辑</button>
    <button class="button main" id="confirmPublish">确认发布</button>
  </div>
</dialog>
<dialog id="deletion" aria-labelledby="deletionTitle">
  <div class="dialog-head"><h2 id="deletionTitle">删除文章</h2><button class="dismiss" aria-label="关闭"><svg class="icon"><use href="#close"/></svg></button></div>
  <p id="warning"></p>
  <p class="error" role="alert" hidden></p>
  <div class="dialog-actions"><button class="button dismiss" autofocus>取消</button><button class="button danger" id="confirmDelete">确认删除</button></div>
</dialog>
<div id="toast" role="status" hidden></div>`;
