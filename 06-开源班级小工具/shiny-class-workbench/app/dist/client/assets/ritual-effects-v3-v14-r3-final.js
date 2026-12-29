(function () {
  if (window.__FLASH_RITUAL_V3__) return;
  window.__FLASH_RITUAL_V3__ = true;
  document.documentElement.dataset.ritualV3 = "ready";
  // 声音与中文播报由转盘主模块统一负责，避免版本化视觉层重复播放。
  return;
  var audio = null;
  var lastReveal = null;
  function context() {
    try {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audio = audio || new AudioCtor();
      if (audio.state === "suspended") audio.resume();
      return audio;
    } catch (_) { return null; }
  }
  function tone(frequency, delay, duration, gainValue) {
    if (localStorage.getItem("flash.ritual.sound") === "off") return;
    var ctx = context();
    if (!ctx) return;
    var start = ctx.currentTime + (delay || 0);
    var oscillator = ctx.createOscillator();
    var gain = ctx.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue || 0.1, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }
  function flash(name, duration) {
    document.documentElement.classList.remove(name);
    void document.documentElement.offsetWidth;
    document.documentElement.classList.add(name);
    setTimeout(function () { document.documentElement.classList.remove(name); }, duration);
  }
  document.addEventListener("click", function (event) {
    var start = event.target.closest && event.target.closest(".ritual-wheel__start");
    if (!start || start.disabled) return;
    tone(523.25, 0, .18, .12);
    tone(659.25, .34, .18, .12);
    tone(783.99, .68, .22, .13);
    flash("ritual-launch-flash", 1450);
  }, true);
  var observer = new MutationObserver(function () {
    var reveal = document.querySelector(".ritual-wheel--revealed .ritual-reveal");
    if (reveal && reveal !== lastReveal) {
      lastReveal = reveal;
      flash("ritual-reveal-flash", 1200);
      tone(1046.5, 0, .7, .08);
      tone(1318.5, .08, .8, .07);
    }
    if (!reveal) lastReveal = null;
  });
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
})();
