// Umami Cloud's documented HTTP collector. No third-party scripts or persistent identifiers.
(() => {
  const { websiteId, path } = document.currentScript.dataset;
  if (location.origin !== 'https://tita-agent.github.io' || window.top !== window.self ||
      !/^\/posts\/[^/]+\/$/.test(path) || location.pathname !== path ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(websiteId) ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try { if (localStorage.getItem('umami.disabled')) return; } catch {}

  // Keep only the referring origin. Query strings, anchors and article text stay local.
  let referrer = '';
  try {
    const source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol) && source.origin !== location.origin) referrer = source.origin;
  } catch {}
  const payload = {
    website: websiteId, hostname: location.hostname, url: path, title: document.title,
    language: navigator.language, screen: screen.width + 'x' + screen.height, referrer
  };

  function send(name) {
    fetch('https://gateway.umami.is/api/send', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, credentials: 'omit',
      referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true,
      body: JSON.stringify({ type: 'event', payload: name ? { ...payload, name } : payload })
    }).catch(() => {});
  }

  // One view per visible document. Navigating a table of contents never adds a view.
  function start() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', start);
    send();
    const body = document.querySelector('#content article .prose');
    if (!body) return;
    let remaining = 30000;
    let since = performance.now();
    let timer;
    let halfway = false;
    function progress() {
      if (document.hidden) return;
      const {top, height} = body.getBoundingClientRect();
      if (height <= 0) return;
      const depth = (innerHeight - top) / height;
      if (depth >= 0.5 && !halfway) { halfway = true; send('read-50'); }
      if (depth >= 0.9) {
        send('read-90');
        window.removeEventListener('scroll', progress);
        document.removeEventListener('visibilitychange', progress);
      }
    }
    function ready() {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', visibility);
      window.addEventListener('scroll', progress, {passive: true});
      document.addEventListener('visibilitychange', progress);
      progress();
    }
    function visibility() {
      clearTimeout(timer);
      if (document.hidden) remaining -= performance.now() - since;
      else { since = performance.now(); timer = setTimeout(ready, remaining); }
    }
    document.addEventListener('visibilitychange', visibility);
    visibility();
  }
  document.addEventListener('visibilitychange', start);
  start();
})();
