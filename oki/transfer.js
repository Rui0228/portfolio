/* Video-only transfer animation: source 704x1248, 1.25s, alpha shoe baseline y1105.
   It shares the exact idle/wave media box; no CSS character transforms or fades. */
(() => {
  const character = document.querySelector('.character');
  const video = character.querySelector('.transfer-video');
  const wave = character.querySelector('.wave-video');
  const home = document.querySelector('#home');
  let generation = 0, lifetime = null, phase = 'idle';
  function setPhase(value) {
    phase = value;
    character.dataset.transfer = value;
    character.disabled = value !== 'idle';
    home.classList.toggle('transfer-empty', value === 'empty');
  }
  function reset() {
    generation++;
    lifetime?.abort();
    lifetime = null;
    video.pause();
    wave.pause();
    character.classList.remove('playing');
    setPhase('idle');
  }
  function waitForFrame(signal) {
    return new Promise((resolve, reject) => {
      let frameId, timer;
      const clean = () => {
        clearTimeout(timer);
        if (frameId !== undefined) video.cancelVideoFrameCallback?.(frameId);
        video.removeEventListener('playing', presented);
        video.removeEventListener('error', failed);
        signal.removeEventListener('abort', aborted);
      };
      const done = () => { clean(); resolve(); };
      const failed = () => { clean(); reject(new Error('Transfer frame unavailable')); };
      const aborted = () => { clean(); reject(new DOMException('Cancelled', 'AbortError')); };
      const presented = () => { if (video.readyState >= 2) done(); };
      timer = setTimeout(failed, 6000);
      video.addEventListener('error', failed, { once: true });
      signal.addEventListener('abort', aborted, { once: true });
      if (video.requestVideoFrameCallback) frameId = video.requestVideoFrameCallback(done);
      else video.addEventListener('playing', presented, { once: true });
    });
  }
  function start({ onComplete, onError } = {}) {
    reset();
    const token = generation;
    const controller = new AbortController();
    lifetime = controller;
    const current = () => generation === token && !controller.signal.aborted;
    setPhase('preparing');
    let finished = false;
    function fail() {
      if (!current() || finished) return;
      finished = true;
      reset();
      onError?.();
    }
    video.addEventListener('error', fail, { once: true, signal: controller.signal });
    video.addEventListener('ended', () => {
      if (!current() || finished) return;
      finished = true;
      video.pause();
      setPhase('empty');
      // Keep idle hidden even after the video element is reset or loses its frame.
      controller.abort();
      lifetime = null;
      onComplete?.();
    }, { once: true, signal: controller.signal });
    video.loop = false;
    video.playbackRate = 1;
    video.currentTime = 0;
    const frame = waitForFrame(controller.signal);
    let play;
    try { play = video.play(); } catch { fail(); }
    Promise.all([play, frame]).then(() => {
      if (current() && !finished) setPhase('spinning');
    }).catch(() => { if (current()) fail(); });
  }
  window.OkiTransfer = { start, reset, get phase() { return phase; } };
})();
