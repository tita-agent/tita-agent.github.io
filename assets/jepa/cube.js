// A fixed pose repeated for N simulator steps, with no earlier hit.
(() => {
  const host = document.getElementById("jepa-cube");
  if (!host || !host.attachShadow || host.shadowRoot) return;
  const root = host.attachShadow({mode: "open"});
  root.innerHTML = `
    <style>
      :host {display:block;margin-block:26px;container-type:inline-size}
      * {box-sizing:border-box}
      section {color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:20px;font:inherit;font-size:15px;line-height:1.55}
      header,.row,.line {display:flex;align-items:center;justify-content:space-between;gap:8px}
      header {margin-bottom:16px}
      strong {font-size:17px}
      button {display:flex;align-items:center;gap:5px;padding:6px;color:var(--accent);background:none;border:none;font:inherit;font-size:14px;cursor:pointer}
      button:hover {text-decoration:underline}
      :focus-visible {outline:3px solid var(--accent);outline-offset:3px;border-radius:5px}
      .board {display:grid;align-items:center;grid-template-columns:1.12fr 1fr;gap:24px}
      .plan {display:block;width:100%;border-radius:12px;background:var(--soft);color:var(--accent)}
      .plan text {font-size:13px;font-weight:600}
      .controls {display:grid;gap:14px}
      label {display:block;cursor:pointer}
      b {color:var(--accent);font-variant-numeric:tabular-nums}
      input {display:block;width:100%;margin:0;cursor:pointer;height:32px;accent-color:var(--button)}
      .results {display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
      .result {padding:13px 15px;border-radius:12px;background:var(--soft);min-width:0}
      .line {font-weight:650;font-size:16px}
      .flag {color:#9a4514;background:#ffebdc;border-radius:6px;padding:2px 8px;font-size:14px;white-space:nowrap}
      .ok .flag {color:#096143;background:#d9f5e9}
      .why,small {display:block;color:var(--body);font-size:14px;margin-top:6px}
      small {font-size:13px;color:var(--muted);margin-top:14px}
      @container (max-width:540px) {
        section {padding:14px}
        .board {grid-template-columns:1fr;gap:16px}
        .plan {max-height:220px}
        .controls {gap:6px}
        .results {gap:8px;margin-top:10px}
        .result {padding:11px}
        .line {align-items:flex-start;font-size:15px;flex-direction:column;gap:5px}
        .why {font-size:13px}
      }
    </style>
    <section aria-label="方块放置评测示例">
      <header><strong>方块放到位了吗？</strong>
        <button type="button"><svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a7 7 0 1 1 1 6M3 3v5h5"/></svg>重置</button>
      </header>
      <div class="board">
        <svg class="plan" viewBox="0 0 320 232" aria-hidden="true">
          <defs>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse" x="132" y="116">
              <path d="M24 0H0V24" stroke="currentColor" opacity=".16" fill="none"/>
            </pattern>
          </defs>
          <rect width="320" height="232" fill="url(#grid)"/>
          <g transform="translate(132 116)">
            <g stroke="currentColor" stroke-width="1.8" fill="none">
              <circle r="96" stroke-dasharray="5 5"/>
              <circle r="72" fill="currentColor" fill-opacity=".07"/>
              <path d="M-11 0h22M0-11v22" stroke-width="2.4"/>
              <rect x="-22" y="-22" width="44" height="44" stroke-dasharray="4 3" rx="4"/>
              <path d="M-8-96h-37l-6 5M-8-72h-37l-6 5"/>
            </g>
            <g fill="currentColor" text-anchor="end">
              <text x="-56" y="-86">4 cm</text>
              <text x="-56" y="-62">3 cm</text>
            </g>
            <text y="46" text-anchor="middle" fill="var(--body)">目标</text>
            <g id="cube" stroke-linejoin="round">
              <rect x="-21" y="-17" width="44" height="44" rx="5" fill="#172650" opacity=".14"/>
              <rect x="-22" y="-22" width="44" height="44" rx="5" fill="#ffcc48" stroke="#25335b" stroke-width="2.8"/>
              <path d="M-14-14H6" stroke="#fff0ab" stroke-width="4" stroke-linecap="round"/>
            </g>
            <path id="offset" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3"/>
            <circle id="dot" r="4" fill="#25335b" stroke="#fff" stroke-width="1.5"/>
          </g>
        </svg>
        <div class="controls">
          <label><span class="row">中心距离<b></b></span><input type="range" min="0" max="6" step="0.1" value="3.5" aria-label="中心距离"></label>
          <label><span class="row">角度误差<b></b></span><input type="range" min="0" max="45" value="10" aria-label="角度误差"></label>
          <label><span class="row">连续保持<b></b></span><input type="range" min="1" max="5" value="3" aria-label="连续保持步数"></label>
        </div>
      </div>
      <div class="results" aria-live="polite" aria-atomic="true">
        <div class="result"><div class="line">Moderate<span class="flag"></span></div><span class="why"></span></div>
        <div class="result"><div class="line">Strict<span class="flag"></span></div><span class="why"></span></div>
      </div>
      <small>俯视示意。假设此前没有达标，方块以当前姿态保持指定步数。这里只演示平面旋转，实际评测会考虑立方体的 24 种等价朝向。</small>
    </section>`;

  const sliders = [...root.querySelectorAll("input")];
  const values = root.querySelectorAll("b");
  const panels = root.querySelectorAll(".result");
  function verdict(panel, errors, success) {
    panel.classList.toggle("ok", !errors.length);
    panel.querySelector(".flag").textContent = errors.length ? "未通过" : "通过";
    panel.querySelector(".why").textContent = errors.length ? errors.join("，") : success;
  }
  function update() {
    const [cm, angle, steps] = sliders.map(input => input.valueAsNumber);
    const x = cm * 24;
    root.querySelector("#cube").setAttribute("transform", `translate(${x} 0) rotate(${angle})`);
    root.querySelector("#dot").setAttribute("cx", x);
    root.querySelector("#offset").setAttribute("d", `M0 0H${x}`);
    [cm.toFixed(1) + " cm", angle + "°", steps + " 步"].forEach((v, i) => {
      values[i].textContent = v;
      sliders[i].setAttribute("aria-valuetext", v);
    });
    verdict(panels[0], cm > 4 ? ["距离超过 4 cm"] : [], "距离在 4 cm 以内");
    const errors = [];
    if (cm > 3) errors.push("距离超过 3 cm");
    if (angle > 15) errors.push("角度超过 15°");
    if (steps < 3) errors.push("保持不足 3 步");
    verdict(panels[1], errors, "距离和角度连续达标至少 3 步");
  }
  root.addEventListener("input", update);
  root.querySelector("button").addEventListener("click", () => {
    sliders.forEach(input => { input.value = input.defaultValue; });
    update();
  });
  update();
})();
