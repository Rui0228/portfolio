/* One 2D image layer, perspective tilt only. Shared controls work for any room
   in OKI_ROOMS; anchors stay in that image's normalized coordinate system. */
(() => {
  const home = document.querySelector('#home'), room = document.querySelector('#world');
  const stage = room.querySelector('.room-stage'), layer = room.querySelector('.room-layer');
  const image = layer.querySelector('img'), resetButton = room.querySelector('.room-reset');
  const pointers = new Map();
  let config, zoom = 1, x = 0, y = 0, yaw = 0, pitch = 0;
  let width = 0, height = 0, gesture = null, suppressClickUntil = 0, moved = false;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function limits() {
    return { x: Math.max(0, (width * zoom - stage.clientWidth) / 2), y: Math.max(0, (height * zoom - stage.clientHeight) / 2) };
  }
  function render() {
    if (zoom < 1.005) { zoom = 1; x = y = 0; }
    const max = limits(); x = clamp(x, -max.x, max.x); y = clamp(y, -max.y, max.y);
    layer.style.transform = `translate3d(${x}px,${y}px,0) rotateX(${config.view.rotateX + pitch}deg) rotateY(${config.view.rotateY + yaw}deg) scale(${zoom})`;
    resetButton.hidden = zoom === 1;
    room.querySelector('.room-zoom').textContent = zoom.toFixed(2).replace(/0$/, '') + '×';
    stage.dataset.zoomed = String(zoom > 1);
  }
  function reset() {
    window.OkiFurniture?.close();
    pointers.clear(); gesture = null;
    zoom = 1; x = y = yaw = pitch = 0;
    layer.classList.add('settling'); render();
  }
  function fit() {
    if (!config || room.hidden) return;
    const scale = Math.min(stage.clientWidth / (image.naturalWidth || config.imageSize.width), stage.clientHeight / (image.naturalHeight || config.imageSize.height)) * config.view.fit;
    width = (image.naturalWidth || config.imageSize.width) * scale;
    height = (image.naturalHeight || config.imageSize.height) * scale;
    layer.style.width = width + 'px'; layer.style.height = height + 'px';
    layer.style.marginLeft = -width / 2 + 'px'; layer.style.marginTop = -height / 2 + 'px';
    render();
  }
  function setRoom(id = 'livingRoom') {
    if (!window.OKI_ROOMS[id]) return;
    config = window.OKI_ROOMS[id];
    window.OkiFurniture?.populate(config);
    image.src = config.image;
    image.alt = config.title + '：紫澈坐在沙发上，暖光照进客厅';
    room.querySelector('h1').textContent = config.title;
    stage.style.perspective = config.view.perspective + 'px';
    reset(); fit();
  }
  image.addEventListener('load', () => { room.querySelector('.room-error').hidden = true; fit(); });
  image.addEventListener('error', () => { room.querySelector('.room-error').hidden = false; });
  new ResizeObserver(fit).observe(stage);
  function centre(points) { return { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }; }
  function distance(points) { return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y); }
  function rebase(locked = false) {
    const points = [...pointers.values()];
    if (points.length === 2) {
      yaw = pitch = 0;
      const mid = centre(points), rect = stage.getBoundingClientRect();
      gesture = { mode: 'pinch', distance: Math.max(1, distance(points)), zoom,
        anchorX: (mid.x - rect.left - rect.width / 2 - x) / zoom,
        anchorY: (mid.y - rect.top - rect.height / 2 - y) / zoom };
      render();
    } else if (points.length === 1) {
      gesture = { mode: zoom > 1 ? 'pan' : locked ? 'locked' : 'tilt', start: points[0], x, y };
    } else gesture = null;
  }
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    e.preventDefault();
    const target = e.target.closest('.room-object,.placement-target') || stage;
    target.focus({ preventScroll: true });
    if (!pointers.size) moved = false;
    else { moved = true; suppressClickUntil = performance.now() + 500; window.OkiFurniture?.close(); }
    layer.classList.remove('settling');
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY });
    target.setPointerCapture(e.pointerId); rebase();
  });
  stage.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    const point = pointers.get(e.pointerId);
    if (Math.hypot(e.clientX - point.startX, e.clientY - point.startY) > 8) {
      moved = true; suppressClickUntil = performance.now() + 500; window.OkiFurniture?.close();
    }
    pointers.set(e.pointerId, { ...point, x: e.clientX, y: e.clientY });
    if (gesture.mode === 'pinch') {
      const points = [...pointers.values()]; if (points.length !== 2) return;
      const mid = centre(points), rect = stage.getBoundingClientRect();
      zoom = clamp(gesture.zoom * distance(points) / gesture.distance, config.view.minZoom, config.view.maxZoom);
      x = mid.x - rect.left - rect.width / 2 - gesture.anchorX * zoom;
      y = mid.y - rect.top - rect.height / 2 - gesture.anchorY * zoom;
      yaw = pitch = 0;
    } else if (gesture.mode === 'pan') {
      x = gesture.x + e.clientX - gesture.start.x;
      y = gesture.y + e.clientY - gesture.start.y;
    } else if (gesture.mode === 'tilt') {
      yaw = clamp((e.clientX - gesture.start.x) / stage.clientWidth * 24, -config.view.maxYaw, config.view.maxYaw);
      pitch = clamp(-(e.clientY - gesture.start.y) / stage.clientHeight * 8, -config.view.maxPitch, config.view.maxPitch);
    }
    render();
  });
  function release(e) {
    if (!pointers.has(e.pointerId)) return;
    if (moved || e.type === 'pointercancel') suppressClickUntil = performance.now() + 500;
    const wasMulti = pointers.size > 1 || gesture?.mode === 'pinch';
    pointers.delete(e.pointerId);
    if (!pointers.size) {
      yaw = pitch = 0; gesture = null; layer.classList.add('settling'); render();
    } else rebase(wasMulti);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => stage.addEventListener(event, release));
  function zoomAt(next, clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    const localX = clientX - rect.left - rect.width / 2, localY = clientY - rect.top - rect.height / 2;
    next = clamp(next, config.view.minZoom, config.view.maxZoom);
    x = localX - (localX - x) * next / zoom;
    y = localY - (localY - y) * next / zoom;
    zoom = next; yaw = pitch = 0; render();
  }
  stage.addEventListener('wheel', e => {
    e.preventDefault(); if (pointers.size) return;
    suppressClickUntil = performance.now() + 300; window.OkiFurniture?.close();
    layer.classList.remove('settling');
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1);
    zoomAt(zoom * Math.exp(-delta * .0015), e.clientX, e.clientY);
  }, { passive: false });
  stage.addEventListener('keydown', e => {
    if (!['+', '=', '-', '0', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); window.OkiFurniture?.close();
    if (e.key === '0') return reset();
    if (['+', '=', '-'].includes(e.key)) {
      const r = stage.getBoundingClientRect();
      return zoomAt(zoom + (e.key === '-' ? -.1 : .1), r.x + r.width / 2, r.y + r.height / 2);
    }
    layer.classList.remove('settling');
    if (zoom > 1) {
      x += e.key === 'ArrowLeft' ? 20 : e.key === 'ArrowRight' ? -20 : 0;
      y += e.key === 'ArrowUp' ? 20 : e.key === 'ArrowDown' ? -20 : 0;
    } else {
      yaw = e.key === 'ArrowLeft' ? -config.view.maxYaw : e.key === 'ArrowRight' ? config.view.maxYaw : 0;
      pitch = e.key === 'ArrowUp' ? config.view.maxPitch : e.key === 'ArrowDown' ? -config.view.maxPitch : 0;
    }
    render();
  });
  stage.addEventListener('keyup', e => { if (e.key.startsWith('Arrow') && zoom === 1) { yaw = pitch = 0; layer.classList.add('settling'); render(); } });
  resetButton.onclick = reset;
  function route() {
    const entering = location.hash === '#world';
    home.hidden = entering; room.hidden = !entering;
    if (entering) { reset(); fit(); room.querySelector('.world-back').focus({ preventScroll: true }); }
    else { reset(); if (document.activeElement && room.contains(document.activeElement)) document.querySelector('.door').focus({ preventScroll: true }); }
  }
  window.openOkiWorld = () => { if (location.hash === '#world') route(); else location.hash = 'world'; };
  window.addEventListener('hashchange', route);
  window.addEventListener('blur', () => { pointers.clear(); gesture = null; yaw = pitch = 0; layer.classList.add('settling'); render(); });
  // Reuse this controller by selecting another config, without adding an engine.
  window.OkiRoomPreview = { setRoom, reset, get canActivate() { return !pointers.size && performance.now() >= suppressClickUntil; }, get view() { return { zoom, x, y, yaw, pitch, width, height, limits: limits() }; } };
  setRoom(); route();
})();
