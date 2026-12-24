/* ==========================================================================
   PERDIR 2027 — SPLINE 3D VIEWER + INTERACTIVE 3D SCULPTURE ENGINE (REACT)
   Supports official <spline-viewer> (.splinecode URLs) + real-time 3D engine
   ========================================================================== */
(function (global) {
  'use strict';

  const React = global.React;
  const { useState, useEffect, useRef } = React;
  const h = React.createElement;

  const SPLINE_VIEWER_CDN = 'https://unpkg.com/@splinetool/viewer/build/spline-viewer.js';
  let splineScriptPromise = null;

  function ensureSplineViewerScript() {
    if (customElements.get('spline-viewer')) return Promise.resolve();
    if (splineScriptPromise) return splineScriptPromise;
    splineScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = SPLINE_VIEWER_CDN;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Impossible de charger @splinetool/viewer'));
      document.head.appendChild(s);
    });
    return splineScriptPromise;
  }

  /**
   * Built-in real-time 3D Canvas Sculpture (Spline-style glossy glass icosahedron,
   * orbiting rings, interactive drag/mouse tilt, and camera presets)
   */
  function Interactive3DSculpture({ preset = 'orbit', paused = false }) {
    const canvasRef = useRef(null);
    const dragRef = useRef({ active: false, x: 0, y: 0, rotX: 0.35, rotY: 0.4, vx: 0, vy: 0.009 });

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let rafId = null;
      let t = 0;

      // Golden ratio icosahedron vertices
      const phi = (1 + Math.sqrt(5)) / 2;
      const rawVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ].map(([x, y, z]) => {
        const len = Math.hypot(x, y, z);
        return [x / len, y / len, z / len];
      });

      const faces = [
        [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
        [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
        [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
        [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
      ];

      // Floating orbital satellites (representing the 6 PERDIR pillars)
      const satellites = [
        { r: 1.58, speed: 1.0, phase: 0, tilt: 0.38, color: '#3b82f6', size: 8 },
        { r: 1.72, speed: -0.75, phase: 1.1, tilt: -0.52, color: '#06b6d4', size: 7 },
        { r: 1.48, speed: 1.25, phase: 2.3, tilt: 0.85, color: '#f59e0b', size: 9 },
        { r: 1.85, speed: 0.65, phase: 3.4, tilt: -0.25, color: '#10b981', size: 7 },
        { r: 1.62, speed: -0.95, phase: 4.6, tilt: 0.62, color: '#8b5cf6', size: 8 },
        { r: 1.54, speed: 0.88, phase: 5.5, tilt: -0.78, color: '#f43f5e', size: 6.5 }
      ];

      function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(280, rect.width * dpr);
        canvas.height = Math.max(260, rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener('resize', resize);

      function rotate3D([x, y, z], rx, ry) {
        // Rotate Y
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        // Rotate X
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        return [x1, y2, z2];
      }

      function render() {
        const w = canvas.width / Math.min(window.devicePixelRatio || 1, 2);
        const hgt = canvas.height / Math.min(window.devicePixelRatio || 1, 2);
        ctx.clearRect(0, 0, w, hgt);

        const d = dragRef.current;
        if (!paused) {
          t += 0.016;
          if (!d.active) {
            const speedMult = preset === 'pulse' ? 1.55 : preset === 'zen' ? 0.45 : 1.0;
            d.rotY += 0.0085 * speedMult + d.vy * 0.4;
            d.rotX += Math.sin(t * 0.7) * 0.002 * speedMult + d.vx * 0.4;
            d.vx *= 0.94;
            d.vy *= 0.94;
          }
        }

        const cx = w / 2;
        const cy = hgt / 2;
        const pulseScale = preset === 'pulse' ? 1 + Math.sin(t * 3.1) * 0.08 : 1 + Math.sin(t * 1.4) * 0.03;
        const baseScale = Math.min(w, hgt) * 0.25 * pulseScale;

        // Ambient 3D studio radial light
        const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseScale * 2.1);
        glow.addColorStop(0, 'rgba(99, 102, 241, 0.34)');
        glow.addColorStop(0.5, 'rgba(6, 182, 212, 0.12)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, hgt);

        // Draw 3D orbital rings
        [1.58, 1.85].forEach((ringR, idx) => {
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.12) {
            const px = Math.cos(a) * ringR;
            const py = Math.sin(a) * ringR * (idx === 0 ? 0.35 : -0.45);
            const pz = Math.sin(a) * ringR * 0.75;
            const [rx, ry, rz] = rotate3D([px, py, pz], d.rotX + (idx ? 0.6 : -0.3), d.rotY * (idx ? -0.6 : 0.7));
            const persp = 4.2 / (4.2 - rz);
            const sx = cx + rx * baseScale * persp;
            const sy = cy + ry * baseScale * persp;
            if (a === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = idx === 0 ? 'rgba(99, 102, 241, 0.38)' : 'rgba(6, 182, 212, 0.28)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        });

        // Transform icosahedron faces & depth-sort (painter's algorithm)
        const transformed = rawVerts.map((v) => rotate3D(v, d.rotX, d.rotY));
        const lightDir = [0.45, -0.55, 0.7];

        const drawQueue = [];
        faces.forEach((f) => {
          const p0 = transformed[f[0]];
          const p1 = transformed[f[1]];
          const p2 = transformed[f[2]];
          const avgZ = (p0[2] + p1[2] + p2[2]) / 3;

          // Surface normal
          const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
          const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
          let nx = uy * vz - uz * vy;
          let ny = uz * vx - ux * vz;
          let nz = ux * vy - uy * vx;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen; ny /= nLen; nz /= nLen;

          const diffuse = Math.max(0.15, nx * lightDir[0] + ny * lightDir[1] + nz * lightDir[2]);
          const spec = Math.pow(Math.max(0, diffuse), 5);

          drawQueue.push({ type: 'face', z: avgZ, pts: [p0, p1, p2], diffuse, spec });
        });

        // Add orbital satellites to depth queue
        satellites.forEach((sat) => {
          const ang = t * sat.speed + sat.phase;
          const sx0 = Math.cos(ang) * sat.r;
          const sy0 = Math.sin(ang * 0.9) * sat.r * Math.sin(sat.tilt);
          const sz0 = Math.sin(ang) * sat.r * Math.cos(sat.tilt);
          const pos = rotate3D([sx0, sy0, sz0], d.rotX * 0.7, d.rotY * 0.5);
          drawQueue.push({ type: 'sat', z: pos[2], pos, sat });
        });

        drawQueue.sort((a, b) => a.z - b.z);

        drawQueue.forEach((item) => {
          if (item.type === 'face') {
            ctx.beginPath();
            item.pts.forEach((p, idx) => {
              const persp = 4.2 / (4.2 - p[2]);
              const sx = cx + p[0] * baseScale * persp;
              const sy = cy + p[1] * baseScale * persp;
              if (idx === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            });
            ctx.closePath();

            const r = Math.round(45 + item.diffuse * 68 + item.spec * 120);
            const g = Math.round(78 + item.diffuse * 105 + item.spec * 110);
            const b = Math.round(185 + item.diffuse * 65 + item.spec * 50);
            ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, 0.78)`;
            ctx.fill();
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.28 + item.spec * 0.55})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          } else {
            const p = item.pos;
            const persp = 4.2 / (4.2 - p[2]);
            const sx = cx + p[0] * baseScale * persp;
            const sy = cy + p[1] * baseScale * persp;
            const rad = item.sat.size * persp;

            const orbGrad = ctx.createRadialGradient(sx - rad * 0.3, sy - rad * 0.3, 1, sx, sy, rad * 1.4);
            orbGrad.addColorStop(0, '#ffffff');
            orbGrad.addColorStop(0.35, item.sat.color);
            orbGrad.addColorStop(1, 'rgba(15, 23, 42, 0.1)');

            ctx.beginPath();
            ctx.arc(sx, sy, rad, 0, Math.PI * 2);
            ctx.fillStyle = orbGrad;
            ctx.fill();
          }
        });

        rafId = requestAnimationFrame(render);
      }

      rafId = requestAnimationFrame(render);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, [preset, paused]);

    const onPointerDown = (e) => {
      dragRef.current.active = true;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      dragRef.current.rotY += dx * 0.012;
      dragRef.current.rotX += dy * 0.012;
      dragRef.current.vy = dx * 0.002;
      dragRef.current.vx = dy * 0.002;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
    };
    const onPointerUp = () => { dragRef.current.active = false; };

    return h('canvas', {
      ref: canvasRef,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerLeave: onPointerUp,
      style: { width: '100%', height: '100%', display: 'block', cursor: 'grab', touchAction: 'none' },
      title: 'Glissez avec la souris pour faire pivoter la sculpture 3D'
    });
  }

  /**
   * Main React Component: Spline3DStudio
   * Renders official <spline-viewer> when a .splinecode URL is provided,
   * or the interactive 3D sculpture with full controls & MCP readiness panel.
   */
  function Spline3DStudio() {
    const store = global.ReactMotion.usePerdirStore();
    const [urlInput, setUrlInput] = useState(store.splineSceneUrl || '');
    const [preset, setPreset] = useState('orbit');
    const [viewerReady, setViewerReady] = useState(false);
    const [viewerError, setViewerError] = useState('');

    const activeSplineUrl = (store.splineSceneUrl || '').trim();
    const isCustomSpline = /^https?:\/\/.+\.splinecode(\?.*)?$/i.test(activeSplineUrl);

    useEffect(() => {
      if (!isCustomSpline) {
        setViewerReady(false);
        setViewerError('');
        return;
      }
      setViewerError('');
      ensureSplineViewerScript()
        .then(() => setViewerReady(true))
        .catch((err) => setViewerError(err.message));
    }, [isCustomSpline, activeSplineUrl]);

    const applySplineUrl = (e) => {
      e.preventDefault();
      const cleaned = urlInput.trim();
      if (cleaned && !/^https?:\/\/.+\.splinecode(\?.*)?$/i.test(cleaned)) {
        global.PerdirStore.toast('⚠️ L’URL doit pointer vers un fichier .splinecode (ex: https://prod.spline.design/.../scene.splinecode)');
        return;
      }
      global.PerdirStore.update({ splineSceneUrl: cleaned });
      global.PerdirStore.toast(cleaned ? '🧊 Scène Spline 3D chargée !' : '🔄 Retour à la sculpture 3D interactive intégrée');
    };

    return h(
      'div',
      { className: 'card', style: { overflow: 'hidden' } },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '0.9rem' } },
        h(
          'div',
          null,
          h('span', { className: 'badge badge-indigo', style: { marginBottom: '0.35rem' } }, isCustomSpline ? '🧊 Spline Viewer Actif (@splinetool/viewer)' : '🧊 Studio 3D Spline • Prêt pour MCP Spline'),
          h('h2', { style: { fontSize: '1.15rem' } }, 'Scène 3D Interactive — Spline Design & Sculpture PERDIR')
        ),
        !isCustomSpline &&
          h(
            'div',
            { className: 'pill-group' },
            [
              ['orbit', '🌀 Orbite'],
              ['pulse', '⚡ Impulsion'],
              ['zen', '🌿 Zen']
            ].map(([id, lbl]) =>
              h('button', { key: id, type: 'button', className: `filter-pill ${preset === id ? 'active' : ''}`, onClick: () => setPreset(id) }, lbl)
            )
          )
      ),

      /* 3D STAGE */
      h(
        'div',
        {
          style: {
            position: 'relative',
            height: 310,
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid var(--border-strong)',
            background: 'radial-gradient(circle at 50% 45%, rgba(30, 41, 82, 0.85), rgba(6, 10, 19, 0.96))',
            marginBottom: '1rem'
          }
        },
        isCustomSpline && viewerReady
          ? h('spline-viewer', { url: activeSplineUrl, style: { width: '100%', height: '100%', display: 'block' } })
          : h(Interactive3DSculpture, { preset, paused: !store.animationsEnabled }),

        h(
          'div',
          {
            style: {
              position: 'absolute',
              bottom: 10,
              left: 12,
              right: 12,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pointerEvents: 'none',
              fontSize: '0.74rem',
              color: 'rgba(226, 232, 240, 0.82)'
            }
          },
          h('span', null, isCustomSpline ? `Scène active : ${activeSplineUrl.slice(0, 52)}...` : '🖱️ Glissez pour faire pivoter le prisme 3D (6 satellites = 6 blocs PERDIR)'),
          viewerError && h('span', { style: { color: '#fb7185' } }, viewerError)
        )
      ),

      /* SPLINE URL CONNECTOR */
      h(
        'form',
        { onSubmit: applySplineUrl, style: { display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' } },
        h('input', {
          type: 'url',
          className: 'text-input',
          style: { flex: 1, minWidth: 250, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' },
          placeholder: 'Collez une URL Spline (https://prod.spline.design/.../scene.splinecode)',
          value: urlInput,
          onChange: (e) => setUrlInput(e.target.value)
        }),
        h('button', { type: 'submit', className: 'btn btn-primary btn-sm' }, '🧊 Charger la scène Spline'),
        isCustomSpline &&
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: () => {
                setUrlInput('');
                global.PerdirStore.update({ splineSceneUrl: '' });
              }
            },
            '↺ Sculpture intégrée'
          )
      )
    );
  }

  global.Spline3DStudio = Spline3DStudio;
})(window);
