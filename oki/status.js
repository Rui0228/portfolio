(() => {
  let state = structuredClone(window.OKI_STATUS_CONFIG);
  const reminderRow = document.querySelector('.reminder-status');
  const deviceRow = document.querySelector('.device-status');
  const deviceLabels = { online: '实体在线', offline: '实体离线', connecting: '连接中…', unbound: '未绑定', failed: '未连接成功', notConnected: '未连接成功' };
  function pending() {
    return state.reminders.filter(r => !r.completed && Number.isFinite(Date.parse(r.dueAt)))
      .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  }
  function dateKey(date) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: state.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  }
  function reminderTime(value) {
    const date = new Date(value), now = new Date();
    const time = new Intl.DateTimeFormat('zh-CN', { timeZone: state.timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    if (dateKey(date) === dateKey(now)) return time;
    const tomorrow = new Date(now.getTime() + 86400000);
    if (dateKey(date) === dateKey(tomorrow)) return '明天 ' + time;
    const day = new Intl.DateTimeFormat('zh-CN', { timeZone: state.timeZone, month: 'numeric', day: 'numeric', ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) }).format(date);
    return day + ' ' + time;
  }
  function renderStatus() {
    const reminders = pending(), summary = reminderRow.querySelector('.status-copy');
    summary.replaceChildren();
    const label = document.createElement('span');
    label.textContent = reminders.length ? reminders.length + ' 项待提醒' : '无待办提醒';
    summary.append(label);
    if (reminders.length) {
      const time = document.createElement('time');
      time.dateTime = reminders[0].dueAt;
      time.textContent = '· ' + reminderTime(reminders[0].dueAt);
      summary.append(time);
    }
    const status = Object.hasOwn(deviceLabels, state.device.status) ? state.device.status : 'unbound';
    deviceRow.dataset.state = status;
    const copy = deviceRow.querySelector('.status-copy'); copy.textContent = deviceLabels[status]; if (state.device.demo) { const badge = document.createElement('small'); badge.textContent = '演示'; copy.append(badge); }
  }
  reminderRow.onclick = () => {
    const reminders = pending();
    show(reminders.length ? '最近提醒' : '提醒');
    const text = document.createElement('p');
    text.textContent = reminders.length ? reminders[0].title + ' · ' + reminderTime(reminders[0].dueAt) : '暂无待办提醒。';
    panel.append(text);
  };
  deviceRow.onclick = () => { if (state.device.status === 'connecting' || state.device.status === 'failed' || state.device.status === 'notConnected') { window.openOkiConnection(); return; }
    const bound = state.device.status !== 'unbound';
    show(bound ? '设备详情' : '绑定实体');
    const text = document.createElement('p');
    text.textContent = bound ? state.device.name + ' · ' + (deviceLabels[state.device.status] || '未绑定') : '还没有绑定实体。连接你的 OKI，让陪伴来到身边。';
    panel.append(text);
    if (!bound) {
      const bind = document.createElement('button');
      bind.textContent = '连接实体';
      bind.onclick = () => { dialog.close(); document.querySelector('.connect').click(); };
      panel.append(bind);
    }
  };
  // Single integration point for future data updates and prototype verification.
  window.setOkiStatus = patch => {
    state = { ...state, ...patch, device: { ...state.device, ...patch.device } };
    renderStatus();
  };
  window.getOkiStatus = () => structuredClone(state);
  renderStatus();
  // Refresh relative dates when the page returns to the foreground.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderStatus(); });
})();



