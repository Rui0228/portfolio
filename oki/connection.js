/* No device service is installed. Manual demo outcomes are independent of the
   transfer video. Optional adapter.connect({ signal, device }) returns a Promise
   resolving only when connected; rejection reports failure. */
(() => {
  const home = document.querySelector('#home');
  const curtain = document.querySelector('.connection-curtain');
  let request = null, serial = 0, retractTimer, effect = null, bubbleTimer;
  const returnBubble = document.querySelector('.return-bubble');
  function hideReturnBubble() { clearTimeout(bubbleTimer); returnBubble.hidden = true; }
  function announceReturn() {
    hideReturnBubble();
    returnBubble.hidden = false;
    bubbleTimer = setTimeout(hideReturnBubble, 4000);
  }
  function retract() {
    clearTimeout(retractTimer);
    curtain.classList.add('retracting');
    home.classList.remove('is-connecting', 'transfer-light');
    retractTimer = setTimeout(() => curtain.classList.remove('retracting'), 1150);
  }
  function stopEffect() {
    hideReturnBubble();
    if (effect) effect.timers.forEach(clearTimeout);
    effect = null;
    window.OkiTransfer.reset();
    retract();
  }
  function startEffect() {
    hideReturnBubble();
    if (effect) effect.timers.forEach(clearTimeout);
    window.OkiTransfer.reset();
    clearTimeout(retractTimer);
    curtain.classList.remove('retracting');
    home.classList.remove('transfer-light');
    home.classList.add('is-connecting');
    const next = { timers: [], done: false };
    effect = next;
    const complete = () => {
      if (effect !== next) return;
      next.done = true;
      retract();
      // Hold the fully empty stage for 2.5 seconds after video completion.
      next.timers.push(setTimeout(() => {
        if (effect !== next || window.getOkiStatus().device.status === 'online') return;
        if (request?.demo) {
          // A manual demo has no real transport to leave hanging. Finish it as
          // unsuccessful so the user can retry; never simulate device success.
          result('returned', request.token);
        } else {
          // A real adapter may still resolve later; returning is visual feedback,
          // not an invented transport error or a new connection request.
          window.OkiTransfer.reset();
          window.setOkiStatus({ device: { status: 'notConnected' } });
        }
        announceReturn();
      }, 2500));
    };
    // These delays stage light only; they never decide the device outcome.
    next.timers.push(setTimeout(() => {
      if (effect === next) home.classList.add('transfer-light');
    }, 300));
    next.timers.push(setTimeout(() => {
      if (effect !== next) return;
      window.OkiTransfer.start({ onComplete: complete, onError: () => { if (effect !== next) return; next.done = true; retract(); } });
    }, 1300));
  }
  function result(kind, token) {
    if (!request || request.token !== token) return;
    const previous = request.previous, demo = request.demo;
    request.abort.abort();
    request = null;
    if (kind === 'cancel') window.setOkiStatus({ device: { ...previous, demo: Boolean(previous.demo) } });
    else window.setOkiStatus({ device: { status: kind === 'success' ? 'online' : kind === 'returned' ? 'notConnected' : 'failed', demo } });
    document.querySelector('.connect').removeAttribute('aria-busy');
    // Success leaves the visual demo running (or the stage empty). Failure and
    // cancellation restore idle, including when the character already vanished.
    if (kind === 'returned') {
      if (effect) effect.timers.forEach(clearTimeout);
      effect = null;
      window.OkiTransfer.reset();
      hideReturnBubble();
    } else if (kind !== 'success') stopEffect();
    else hideReturnBubble();
    if (dialog.open) dialog.close();
  }
  function button(text, action, id) {
    const b = document.createElement('button');
    b.textContent = text;
    b.dataset.connectionAction = id;
    b.onclick = action;
    panel.append(b);
  }
  function note(text) {
    const p = document.createElement('p');
    p.className = 'demo-connection-note';
    p.textContent = text;
    panel.append(p);
  }
  function begin() {
    if (request || (effect && !effect.done)) return;
    const adapter = window.OKI_DEVICE_ADAPTER;
    const demo = !adapter || typeof adapter.connect !== 'function';
    const previous = window.getOkiStatus().device;
    const token = ++serial;
    request = { token, previous, demo, abort: new AbortController() };
    dialog.close();
    document.querySelector('.connect').setAttribute('aria-busy', 'true');
    window.setOkiStatus({ device: { status: 'connecting', demo, connectionAttempted: true } });
    startEffect();
    if (!demo) {
      try {
        Promise.resolve(adapter.connect({ signal: request.abort.signal, device: previous }))
          .then(() => result('success', token), () => result('failure', token));
      } catch { result('failure', token); }
    }
  }
  window.openOkiConnection = (origin) => {
    if (request) {
      if (origin === 'primary') return;
      show('连接进度');
      if (request.demo) {
        note('演示连接 · 未接真实设备。可手动选择连接结果；消失后停顿 2.5 秒仍未成功，紫澈将返回并显示未连接成功。');
        button('演示：连接成功', () => result('success', request?.token), 'success');
        button('演示：连接失败', () => result('failure', request?.token), 'failure');
      } else note('正在等待设备结果。人物传送是独立演示，不代表角色已同步到设备。');
      button('取消连接', () => result('cancel', request?.token), 'cancel');
      return;
    }
    if (effect && !effect.done) return;
    const device = window.getOkiStatus().device;
    show(device.status === 'unbound' ? '绑定实体' : '连接实体');
    const demo = typeof window.OKI_DEVICE_ADAPTER?.connect !== 'function';
    if (demo) note('演示模式 · 当前没有真实设备数据。确认后播放旋转消失演示；若消失后停顿 2.5 秒仍未连接成功，紫澈将返回。设备状态行可选择演示结果。');
    else note('确认设备已开启并完成所需绑定操作，然后发起连接。旋转消失为独立视觉演示，不代表角色同步。');
    button(demo ? '发出演示连接请求' : '确认并连接', begin, 'begin');
  };
  window.cancelOkiConnection = () => { if (request) result('cancel', request.token); };
})();


