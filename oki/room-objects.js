(() => {
  const room = document.querySelector('#world'), stage = room.querySelector('.room-stage');
  const layer = room.querySelector('.room-layer');
  const menu = document.createElement('div');
  menu.className = 'object-menu'; menu.hidden = true; menu.setAttribute('role', 'menu'); room.append(menu);
  let selected = null, frame;
  function close(focus = false) {
    cancelAnimationFrame(frame); menu.hidden = true;
    if (selected) { selected.setAttribute('aria-expanded', 'false'); if (focus) selected.focus({ preventScroll: true }); }
    selected = null;
  }
  function position() {
    if (!selected || menu.hidden) return;
    const r = selected.getBoundingClientRect(), base = room.getBoundingClientRect(), bounds = stage.getBoundingClientRect();
    const w = menu.offsetWidth, h = menu.offsetHeight, gap = 9;
    const candidates = [
      { left: r.right + gap, top: r.top },
      { left: r.left - w - gap, top: r.top },
      { left: bounds.right - w - 8, top: r.top },
      { left: bounds.left + 8, top: r.top },
      { left: r.left + r.width / 2 - w / 2, top: r.top - h - gap },
      { left: r.left + r.width / 2 - w / 2, top: r.bottom + gap }
    ];
    const obstacles = [...layer.querySelectorAll('.room-object')].filter(b => b !== selected).map(b => b.getBoundingClientRect());
    let best;
    for (const candidate of candidates) {
      candidate.left = Math.max(bounds.left + 8, Math.min(bounds.right - w - 8, candidate.left));
      candidate.top = Math.max(bounds.top + 8, Math.min(bounds.bottom - h - 8, candidate.top));
      candidate.score = obstacles.reduce((sum, o) => sum + Math.max(0, Math.min(candidate.left + w, o.right + 5) - Math.max(candidate.left, o.left - 5)) * Math.max(0, Math.min(candidate.top + h, o.bottom + 5) - Math.max(candidate.top, o.top - 5)), 0);
      if (!best || candidate.score < best.score) best = candidate;
    }
    const { left, top } = best;
    menu.style.left = left - base.left + 'px'; menu.style.top = top - base.top + 'px';
    frame = requestAnimationFrame(position);
  }
  function demo(title, text) {
    show(title);
    const p = document.createElement('p'); p.textContent = text; panel.append(p);
  }
  function addReminder() {
    show('添加提醒');
    const form = document.createElement('form');
    form.innerHTML = '<label>提醒内容<input name="title" required maxlength="80" placeholder="想提醒自己什么？"></label><label>提醒时间<input name="dueAt" type="datetime-local" required></label><p class="demo-connection-note">原型演示，仅保存在当前会话。</p><button type="submit">保存提醒</button>';
    form.onsubmit = e => {
      e.preventDefault(); const title = form.elements.title.value.trim(), date = new Date(form.elements.dueAt.value);
      if (!title || !Number.isFinite(date.getTime())) return;
      const state = window.getOkiStatus();
      window.setOkiStatus({ reminders: [...state.reminders, { id: crypto.randomUUID(), title, dueAt: date.toISOString(), completed: false }] });
      demo('提醒已保存', title + '。可从壁挂架或首页提醒入口查看。');
    };
    panel.append(form);
  }
  const actions = {
    reminders: () => document.querySelector('.reminder-status').click(),
    'add-reminder': addReminder,
    photo: () => demo('拍照', '拍照交互演示已打开。本轮不调用摄像头，也不申请硬件权限。'),
    album: () => demo('相册', '还没有照片。此处为相册演示入口。'),
    drawing: () => demo('画板', '已打开画板演示入口，后续可在这里开始创作。'),
    'draw-together': () => demo('和紫澈一起画', '已邀请紫澈一起画。这是协作绘画的交互演示。'),
    music: () => demo('播放音乐', '音乐播放演示入口已打开，当前未接入音源。'),
    playlist: () => demo('歌单', '歌单暂时为空。此处为歌单演示入口。')
  };
  function art(item) {
    const wrap=document.createElement('span');wrap.className='skill-art';
    const crop=item.crop||[0,0,1254,1254];wrap.style.aspectRatio=crop[2]+'/'+crop[3];
    const img=document.createElement('img');img.src=item.asset;img.alt='';img.draggable=false;
    img.style.cssText=`width:${1254/crop[2]*100}%;height:auto;left:${-crop[0]/crop[2]*100}%;top:${-crop[1]/crop[3]*100}%;`;
    wrap.append(img);return wrap;
  }
  Object.assign(actions,{
    accounting:()=>demo('随手记账','记账功能演示：可以在后续版本记录日常收支。'),
    'parcel-tracking':()=>demo('查快递','快递查询演示，当前未连接物流服务。'),
    recipe:()=>demo('今天吃什么','菜谱推荐演示，和紫澈一起挑选今天的菜单。'),
    weather:()=>demo('查看天气','天气功能演示，未请求定位或连接实时天气服务。'),
    nearby:()=>demo('附近探店','探店功能演示，未申请定位权限。'),
    relax:()=>demo('放松模式','放松模式演示：和紫澈一起休息片刻。')
  });
  function open(button, item) {
    if (selected === button) return close();
    close(); selected = button; selected.setAttribute('aria-expanded', 'true');
    menu.replaceChildren(); menu.setAttribute('aria-label', item.name + '操作');
    for (const entry of item.actions) {
      const b = document.createElement('button'); b.type = 'button'; b.role = 'menuitem';
      b.textContent = entry.label; b.dataset.action = entry.id;
      b.onclick = () => { close(); actions[entry.id]?.(); };
      menu.append(b);
    }
    const takeBack=document.createElement('button');takeBack.role='menuitem';takeBack.textContent='收回技能柜';takeBack.dataset.action='withdraw';
    takeBack.onclick=()=>{close();if(!window.OkiRoomState.withdraw(item.id))demo('暂时无法保存','浏览器存储不可用，请稍后重试。')};menu.append(takeBack);
    menu.hidden = false; position(); menu.querySelector('button')?.focus({ preventScroll: true });
  }
  function populate(config) {
    close(); layer.querySelectorAll('.room-object').forEach(b => b.remove());
    for (const item of config.objects || []) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'room-object';
      b.dataset.object = item.id; b.dataset.surface = item.surface;
      b.setAttribute('aria-label', item.name); b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
      b.style.left = item.x * 100 + '%'; b.style.top = item.y * 100 + '%'; b.style.width = item.width * 100 + '%';
      b.style.transform = `translate(-50%,-100%) rotate(${item.rotate || 0}deg)`;
      b.append(art(item));
      b.onclick = () => { if (window.OkiRoomPreview?.canActivate && !window.OkiCabinet?.isPlacing) open(b, item); };
      layer.append(b);
    }
    window.OkiCabinet?.mount(config);
  }
  document.addEventListener('pointerdown', e => {
    if (!menu.hidden && !menu.contains(e.target) && !e.target.closest('.room-object')) close();
  });
  menu.addEventListener('keydown', e => {
    const buttons = [...menu.querySelectorAll('button')], index = buttons.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); buttons[(index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus(); }
    else if (e.key === 'Tab') close();
  });
  window.addEventListener('hashchange', () => close());
  window.OkiFurniture = { populate, close, art, useAction: id => actions[id]?.() };
})();
