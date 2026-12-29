// One small bitmap, at most 24 paints/second; elapsed time never depends on frame count.
export function startLiteWheel(host, start, stop, duration = 5800) {
  const frame = host?.querySelector('.ritual-wheel__frame');
  const disc = frame?.querySelector('.ritual-wheel__disc');
  if (!disc) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  canvas.className = 'ritual-wheel__lite';
  canvas.setAttribute('aria-hidden', 'true');
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = 512;
  let ctx, bitmap, ready = false, cancelled = false, raf = 0, last = -Infinity;
  let interval = 1000 / 24, paints = 0;
  const began = performance.now();
  frame.dataset.liteWheel = 'fallback';
  disc.style.transform = `rotate(${start}deg)`;
  try { ctx = canvas.getContext('2d'); bitmap = buffer.getContext('2d'); } catch {}
  function prepare() {
    frame.dataset.wheelReady = [!!ctx, !!bitmap, disc.complete, disc.naturalWidth].join(',');
    if (cancelled || ready || !ctx || !bitmap || !disc.naturalWidth) return;
    try {
      const ratio = Math.min(512 / disc.naturalWidth, 512 / disc.naturalHeight);
      const w = disc.naturalWidth * ratio, h = disc.naturalHeight * ratio;
      bitmap.drawImage(disc, (512-w)/2, (512-h)/2, w, h);
      frame.appendChild(canvas);
      ready = true;
      frame.dataset.liteWheel = 'canvas';
    } catch (error) { frame.dataset.wheelError = error.message; /* Keep the visible image and advance its transform if Canvas is unavailable. */ }
  }
  disc.addEventListener('load', prepare);
  prepare();
  function paint(now) {
    if (cancelled) return;
    const progress = Math.max(0, Math.min(1, (now-began)/duration));
    if (now-last >= interval || progress === 1) {
      last = now;
      const angle = start + (stop-start) * (1-Math.pow(1-progress, 3));
      const before = performance.now();
      if (ready) {
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,512,512);
        ctx.translate(256,256);
        ctx.rotate(angle*Math.PI/180);
        ctx.drawImage(buffer,-256,-256);
      } else disc.style.transform = `rotate(${angle}deg)`;
      if (performance.now()-before > 18) interval = 1000 / 18;
      frame.dataset.wheelPaints = String(++paints);
      frame.dataset.wheelAngle = String(angle);
    }
    if (progress < 1) raf = setTimeout(() => paint(performance.now()), interval);
  }
  paint(began);
  return () => {
    cancelled = true;
    clearTimeout(raf);
    disc.removeEventListener('load', prepare);
    canvas.remove();
    disc.style.removeProperty('transform');
    delete frame.dataset.liteWheel;
  };
}

