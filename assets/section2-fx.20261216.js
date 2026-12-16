/* ALLOYTI homepage section 2 — canvas particle layer.
   Scoped to .origin-statement; pauses when the section is off-screen. */
(function () {
  function init() {
    var sec = document.querySelector('.origin-statement');
    if (!sec || sec.querySelector('.section2-fx')) return;

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var layer = document.createElement('div');
    layer.className = 'section2-fx';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML =
      '<div class="glow a"></div><div class="glow b"></div>' +
      '<div class="grid"></div><div class="scan"></div>' +
      '<canvas></canvas>';
    sec.insertBefore(layer, sec.firstChild);

    if (reduced) return;

    var canvas = layer.querySelector('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1, dots = [], raf = 0, visible = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = sec.clientWidth;
      H = sec.clientHeight;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      dots = [];
      var n = Math.max(36, Math.min(120, Math.floor(W / 22)));
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.6 + 0.5,
          vy: -(Math.random() * 0.32 + 0.10),
          vx: (Math.random() - 0.5) * 0.12,
          a: Math.random() * 0.5 + 0.15,
          ph: Math.random() * Math.PI * 2
        });
      }
    }

    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.y += d.vy;
        d.x += d.vx;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
        if (d.x < -10) d.x = W + 10;
        if (d.x > W + 10) d.x = -10;
        var tw = 0.55 + 0.45 * Math.sin(t * 0.002 + d.ph);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120,205,255,' + (d.a * tw).toFixed(3) + ')';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.vx * 16, d.y - d.vy * 16);
        ctx.strokeStyle = 'rgba(90,180,255,' + (d.a * tw * 0.35).toFixed(3) + ')';
        ctx.lineWidth = d.r;
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.01 });
      io.observe(sec);
    } else {
      visible = true;
      start();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
