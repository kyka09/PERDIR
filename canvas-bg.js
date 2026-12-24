/* ==========================================================================
   PERDIR 2027 — INTERACTIVE CANVAS ENGINE (CONSTELLATION + CONFETTI)
   ========================================================================== */
(function (global) {
  'use strict';

  let bgCanvas, bgCtx, confCanvas, confCtx;
  let particles = [];
  let confetti = [];
  let rafId = null;
  let confettiRunning = false;
  const mouse = { x: -9999, y: -9999 };

  function ensureCanvases() {
    bgCanvas = document.getElementById('bg-canvas');
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.id = 'bg-canvas';
      bgCanvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(bgCanvas);
    }
    bgCtx = bgCanvas.getContext('2d');

    confCanvas = document.getElementById('confetti-canvas');
    if (!confCanvas) {
      confCanvas = document.createElement('canvas');
      confCanvas.id = 'confetti-canvas';
      confCanvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(confCanvas);
    }
    confCtx = confCanvas.getContext('2d');
  }

  function resize() {
    if (!bgCanvas) return;
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    const count = Math.min(76, Math.max(24, Math.floor((window.innerWidth * window.innerHeight) / 21000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.52,
      vy: (Math.random() - 0.5) * 0.52,
      r: Math.random() * 2.2 + 1.1,
      hue: Math.random() > 0.5 ? '99, 102, 241' : '6, 182, 212'
    }));
  }

  function tickBg() {
    const enabled = global.PerdirStore ? global.PerdirStore.get().animationsEnabled : true;
    if (!enabled) {
      bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
      rafId = null;
      return;
    }

    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const maxDist = 138;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > bgCanvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > bgCanvas.height) p.vy *= -1;

      const dxm = mouse.x - p.x;
      const dym = mouse.y - p.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < 165 && dm > 1) {
        p.x += (dxm / dm) * 0.34;
        p.y += (dym / dm) * 0.34;
      }

      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(${p.hue}, ${isLight ? 0.36 : 0.64})`;
      bgCtx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const d = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (d < maxDist) {
          const alpha = (1 - d / maxDist) * (isLight ? 0.14 : 0.22);
          bgCtx.beginPath();
          bgCtx.moveTo(p.x, p.y);
          bgCtx.lineTo(p2.x, p2.y);
          bgCtx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
          bgCtx.lineWidth = 1;
          bgCtx.stroke();
        }
      }
    }

    rafId = requestAnimationFrame(tickBg);
  }

  function launchConfetti(originX, originY) {
    const enabled = global.PerdirStore ? global.PerdirStore.get().animationsEnabled : true;
    if (!enabled) return;
    ensureCanvases();
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
    const colors = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#f43f5e'];
    const cx = originX ?? window.innerWidth * 0.5;
    const cy = originY ?? window.innerHeight * 0.42;

    for (let i = 0; i < 68; i++) {
      confetti.push({
        x: cx + (Math.random() - 0.5) * 180,
        y: cy + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 11 - 4,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.26,
        life: 1
      });
    }

    if (!confettiRunning) {
      confettiRunning = true;
      stepConfetti();
    }
  }

  function stepConfetti() {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    confetti = confetti.filter((c) => c.life > 0.02);
    confetti.forEach((c) => {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.32;
      c.rot += c.vrot;
      c.life -= 0.015;
      confCtx.save();
      confCtx.translate(c.x, c.y);
      confCtx.rotate(c.rot);
      confCtx.globalAlpha = c.life;
      confCtx.fillStyle = c.color;
      confCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.58);
      confCtx.restore();
    });
    if (confetti.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiRunning = false;
    }
  }

  function init() {
    ensureCanvases();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    if (global.PerdirStore) {
      global.PerdirStore.subscribe((st) => {
        if (st.animationsEnabled && !rafId) tickBg();
        if (!st.animationsEnabled && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        }
      });
    }
    if (!global.PerdirStore || global.PerdirStore.get().animationsEnabled) {
      tickBg();
    }
  }

  global.PerdirCanvas = { init, launchConfetti };
})(window);
