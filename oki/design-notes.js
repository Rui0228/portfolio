(() => {
 const groups = document.querySelectorAll('.oki-notes');
 const device = document.querySelector('.device');
 const frame = document.querySelector('.device-screen iframe');
 let frameReady = false;
 function update() {
  const rect = device.getBoundingClientRect();
  const width = Math.min(280, Math.floor(Math.min(rect.left, innerWidth - rect.right) - 64));
  let home = false, world = false;
  if(frameReady) { try { home = ['', '#home'].includes(frame.contentWindow.location.hash); world = frame.contentWindow.location.hash === '#world'; } catch {} }
  groups.forEach(notes => {
  const active = notes.classList.contains('world-notes') ? world : home;
  notes.hidden = !active || innerWidth < 1100 || innerHeight < 680 || width < 220;
  for(const [key, value] of Object.entries({ 'phone-left':rect.left, 'phone-right':rect.right, 'phone-top':rect.top, 'phone-bottom':rect.bottom, 'phone-height':rect.height, 'note-width':width })) notes.style.setProperty('--'+key,value+'px');
  });
 }
 frame.addEventListener('load', () => {
  frameReady = true;
  frame.contentWindow.addEventListener('hashchange', update);
  update();
 });
 window.addEventListener('resize', update);
 new ResizeObserver(update).observe(document.querySelector('.device-stage'));
 update();
})();
