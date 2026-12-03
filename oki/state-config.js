// Fresh sessions start unbound with no reminders. Keep any state supplied by a
// real integration before this script; never reuse a screenshot/demo outcome.
(() => {
  const existing = window.OKI_STATUS_CONFIG || {};
  window.OKI_STATUS_CONFIG = {
    timeZone: 'Asia/Shanghai',
    ...existing,
    reminders: Array.isArray(existing.reminders) ? existing.reminders : [],
    device: { status: 'unbound', name: 'OKI', connectionAttempted: false, ...existing.device }
  };
})();
