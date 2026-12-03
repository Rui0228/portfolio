(() => {
  const projects = [{ title: 'OKI · UI 交互设计', subtitle: 'AI 陪伴机器人 · 可点击原型', href: '/oki/' }];
  const root = document.querySelector('#drafts');
  const toggle = root.querySelector('.drafts-toggle');
  const panel = root.querySelector('.drafts-panel');
  const backdrop = root.querySelector('.drafts-backdrop');
  const close = root.querySelector('.drafts-close');
  projects.forEach(project => {
    const link = document.createElement('a'); link.className = 'drafts-project'; link.href = project.href;
    const text = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = project.title;
    const subtitle = document.createElement('small'); subtitle.textContent = project.subtitle;
    const action = document.createElement('span'); action.className = 'drafts-action'; action.textContent = '打开原型';
    text.append(title, subtitle); link.append(text, action); root.querySelector('#drafts-projects').append(link);
  });
  function setOpen(open, restore = false) {
    panel.hidden = !open; backdrop.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
    if (open) close.focus(); else if (restore) toggle.focus();
  }
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false, true));
  document.addEventListener('click', event => { if (!root.contains(event.target) || event.target === backdrop) setOpen(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) setOpen(false, true); });
  root.addEventListener('focusout', event => { if (event.relatedTarget && !root.contains(event.relatedTarget)) setOpen(false); });
})();
