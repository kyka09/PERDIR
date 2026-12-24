/* ==========================================================================
   PERDIR 2027 — REACT 18 MOTION & SPRING PHYSICS ANIMATION LIBRARY
   Works natively with React 18 UMD (no JSX transpilation / zero CORS issues)
   ========================================================================== */
(function (global) {
  'use strict';

  const React = global.React;
  const { useState, useEffect, useRef } = React;
  const h = React.createElement;

  /**
   * Hook: Smooth spring-interpolated number using requestAnimationFrame
   */
  function useSpringNumber(target, stiffness = 0.14, damping = 0.78) {
    const [val, setVal] = useState(0);
    const stateRef = useRef({ value: 0, velocity: 0 });

    useEffect(() => {
      const enabled = global.PerdirStore ? global.PerdirStore.get().animationsEnabled : true;
      if (!enabled) {
        stateRef.current.value = target;
        setVal(target);
        return;
      }
      let raf;
      function step() {
        const s = stateRef.current;
        const force = (target - s.value) * stiffness;
        s.velocity = (s.velocity + force) * damping;
        s.value += s.velocity;
        if (Math.abs(target - s.value) < 0.08 && Math.abs(s.velocity) < 0.08) {
          s.value = target;
          setVal(target);
          return;
        }
        setVal(s.value);
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    }, [target, stiffness, damping]);

    return val;
  }

  /**
   * Component: SpringReveal — Smooth staggered entrance when scrolled into view
   */
  function SpringReveal({ children, delay = 0, y = 26, className = '', style = {} }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
      const el = ref.current;
      const fallbackTimer = setTimeout(() => setVisible(true), 420 + delay);
      if (!el || typeof IntersectionObserver === 'undefined') {
        setVisible(true);
        return () => clearTimeout(fallbackTimer);
      }
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setVisible(true);
            obs.disconnect();
          }
        },
        { threshold: 0.01, rootMargin: '120px 0px' }
      );
      obs.observe(el);
      return () => {
        clearTimeout(fallbackTimer);
        obs.disconnect();
      };
    }, [delay]);

    return h(
      'div',
      {
        ref,
        className,
        style: {
          opacity: visible ? 1 : 0,
          transform: visible ? 'translate3d(0, 0, 0) scale(1)' : `translate3d(0, ${y}px, 0) scale(0.985)`,
          transition: `opacity 0.62s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
          willChange: 'opacity, transform',
          ...style
        }
      },
      children
    );
  }

  /**
   * Component: TiltCard3D — Interactive React 3D perspective card with specular sheen
   */
  function TiltCard3D({ children, className = 'card card-hover', style = {}, maxTilt = 6, onClick }) {
    const ref = useRef(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

    function handleMove(e) {
      const enabled = global.PerdirStore ? global.PerdirStore.get().animationsEnabled : true;
      if (!enabled || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      setTilt({
        rx: (0.5 - py) * maxTilt * 2,
        ry: (px - 0.5) * maxTilt * 2,
        gx: Math.round(px * 100),
        gy: Math.round(py * 100),
        hovered: true
      });
    }

    function handleLeave() {
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    }

    return h(
      'div',
      {
        ref,
        className,
        onClick,
        onMouseMove: handleMove,
        onMouseLeave: handleLeave,
        style: {
          position: 'relative',
          transform: tilt.hovered
            ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-4px)`
            : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)',
          transition: tilt.hovered
            ? 'transform 0.08s ease-out, border-color 0.2s ease, box-shadow 0.2s ease'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease',
          overflow: 'hidden',
          ...style
        }
      },
      tilt.hovered &&
        h('div', {
          'aria-hidden': 'true',
          style: {
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(99, 102, 241, 0.14), transparent 70%)`
          }
        }),
      children
    );
  }

  /**
   * Component: AnimatedRing — Spring-animated SVG circular progress ring
   */
  function AnimatedRing({ percent, size = 76, strokeWidth = 6, label }) {
    const animated = useSpringNumber(percent, 0.12, 0.76);
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (circumference * Math.max(0, Math.min(100, animated))) / 100;
    const gradId = `ringGrad_${size}`;

    return h(
      'div',
      { className: 'ring-wrap', style: { width: size, height: size } },
      h(
        'svg',
        { viewBox: `0 0 ${size} ${size}`, width: size, height: size },
        h(
          'defs',
          null,
          h(
            'linearGradient',
            { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
            h('stop', { offset: '0%', stopColor: '#3b82f6' }),
            h('stop', { offset: '100%', stopColor: '#10b981' })
          )
        ),
        h('circle', { className: 'ring-bg', cx: size / 2, cy: size / 2, r: radius, strokeWidth }),
        h('circle', {
          className: 'ring-fg',
          cx: size / 2,
          cy: size / 2,
          r: radius,
          strokeWidth,
          stroke: `url(#${gradId})`,
          strokeDasharray: circumference,
          strokeDashoffset: offset
        })
      ),
      h(
        'div',
        { className: 'ring-center', style: { fontSize: size >= 90 ? '1rem' : '0.84rem' } },
        label != null ? label : `${Math.round(animated)}%`
      )
    );
  }

  /**
   * Component: FlipDigit — Animated digit block that pulses/flips on value change
   */
  function FlipDigit({ value, label }) {
    const [tick, setTick] = useState(false);
    const prevRef = useRef(value);

    useEffect(() => {
      if (prevRef.current !== value) {
        prevRef.current = value;
        setTick(true);
        const t = setTimeout(() => setTick(false), 320);
        return () => clearTimeout(t);
      }
    }, [value]);

    return h(
      'div',
      { className: 'cd-box' },
      h('span', { className: `cd-num ${tick ? 'flip-anim' : ''}` }, value),
      h('span', { className: 'cd-lbl' }, label)
    );
  }

  /**
   * Component: AnimatedAccordion — Smooth height-animated React collapsible panel
   */
  function AnimatedAccordion({ isOpen, children }) {
    const contentRef = useRef(null);
    const [maxH, setMaxH] = useState(isOpen ? '2000px' : '0px');

    useEffect(() => {
      if (isOpen && contentRef.current) {
        setMaxH(`${contentRef.current.scrollHeight + 40}px`);
      } else {
        setMaxH('0px');
      }
    }, [isOpen, children]);

    return h(
      'div',
      {
        style: {
          maxHeight: maxH,
          overflow: 'hidden',
          transition: 'max-height 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease',
          opacity: isOpen ? 1 : 0,
          borderTop: isOpen ? '1px solid var(--border-subtle)' : '1px solid transparent'
        }
      },
      h('div', { ref: contentRef }, children)
    );
  }

  /**
   * Hook: Reactive subscription to PerdirStore
   */
  function usePerdirStore() {
    const [st, setSt] = useState(() => global.PerdirStore.get());
    useEffect(() => global.PerdirStore.subscribe((next) => setSt({ ...next })), []);
    return st;
  }

  /**
   * Hook: Live countdown to 13 Jan 2027 09:00 Paris
   */
  function useExamCountdown() {
    const target = new Date(global.PERDIR_DATA.examDateIso).getTime();
    const calc = () => {
      const diff = Math.max(0, target - Date.now());
      return {
        expired: diff <= 0,
        days: String(Math.floor(diff / 86400000)).padStart(2, '0'),
        hours: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
        mins: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
        secs: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0')
      };
    };
    const [time, setTime] = useState(calc);
    useEffect(() => {
      const id = setInterval(() => setTime(calc()), 1000);
      return () => clearInterval(id);
    }, []);
    return time;
  }

  global.ReactMotion = {
    h,
    useSpringNumber,
    usePerdirStore,
    useExamCountdown,
    SpringReveal,
    TiltCard3D,
    AnimatedRing,
    FlipDigit,
    AnimatedAccordion
  };
})(window);
