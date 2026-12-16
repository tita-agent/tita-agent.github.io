(() => {
  const timeline = document.getElementById('timeline');
  if (!timeline) return;
  const toggle = timeline.querySelector('button');
  const events = [...timeline.querySelectorAll('details')];
  const allOpen = () => events.every(event => event.open);
  function syncLabel() {
    toggle.textContent = allOpen() ? '全部收起' : '全部展开';
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = !allOpen();
    events.forEach(event => { event.open = open; });
    syncLabel();
  });
  events.forEach(event => event.addEventListener('toggle', syncLabel));
  syncLabel();
})();
