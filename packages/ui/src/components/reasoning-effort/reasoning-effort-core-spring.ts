/**
 * ReasoningEffort 共享 60fps 阻尼弹簧物理引擎与能量色阶插值工具。
 * 供 dial / spectrum / orbit / matrix 等特色选择器共用，自动响应 prefers-reduced-motion。
 */

export interface EffortSpring {
  value: number;
  velocity: number;
  target: number;
}

export const createEffortSpring = (initial: number): EffortSpring => ({
  value: initial,
  velocity: 0,
  target: initial,
});

export const stepSpring = (
  s: EffortSpring,
  dt: number,
  stiffness = 260,
  damping = 22,
  reduced = false,
): boolean => {
  if (reduced) {
    s.value = s.target;
    s.velocity = 0;
    return true;
  }
  const accel = (s.target - s.value) * stiffness - s.velocity * damping;
  s.velocity += accel * dt;
  s.value += s.velocity * dt;
  return Math.abs(s.target - s.value) < 0.001 && Math.abs(s.velocity) < 0.002;
};

export const EFFORT_RGB_STOPS: readonly [number, number, number][] = [
  [56, 189, 248],
  [59, 130, 246],
  [139, 92, 246],
  [217, 70, 239],
];

export const sampleEffortRgb = (pos: number, count = 4): [number, number, number] => {
  const maxStop = EFFORT_RGB_STOPS.length - 1;
  const scaled = count <= 1 ? 0 : (pos / (count - 1)) * maxStop;
  const clamped = Math.max(0, Math.min(maxStop, scaled));
  const lo = Math.floor(clamped);
  const hi = Math.min(maxStop, lo + 1);
  const t = clamped - lo;
  const a = EFFORT_RGB_STOPS[lo]!;
  const b = EFFORT_RGB_STOPS[hi]!;
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
};

export const rgbCss = (rgb: [number, number, number], alpha = 1): string =>
  alpha >= 1
    ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

export const setupHidpiCanvas = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};

export const observeCanvasBox = (
  canvas: HTMLCanvasElement,
  fallbackW: number,
  fallbackH: number,
) => {
  const measure = () => {
    const rect = canvas.getBoundingClientRect();
    return {
      w: Math.max(240, Math.round(rect.width || fallbackW)),
      h: Math.max(64, Math.round(rect.height || fallbackH)),
    };
  };
  let box = measure();
  const ro =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          box = measure();
        })
      : null;
  ro?.observe(canvas);
  return {
    get: () => box,
    disconnect: () => ro?.disconnect(),
  };
};

const attachLoopPauseObservers = (
  canvas: HTMLCanvasElement,
  onVisibilityChange: (inView: boolean, docVisible: boolean) => void,
) => {
  let inView = true;
  let docVisible = typeof document === "undefined" || !document.hidden;
  const io =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          inView = entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true;
          onVisibilityChange(inView, docVisible);
        })
      : null;
  io?.observe(canvas);
  const onDoc = () => {
    docVisible = !document.hidden;
    onVisibilityChange(inView, docVisible);
  };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onDoc);
  return () => {
    io?.disconnect();
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onDoc);
  };
};

export const startEffortCanvasLoop = (
  canvas: HTMLCanvasElement,
  onFrame: (dt: number, now: number, reduced: boolean) => void,
) => {
  const reduced = prefersReducedMotion();
  let active = true;
  let raf = 0;
  let visible = typeof document === "undefined" || !document.hidden;
  let last = performance.now();

  const stop = () => {
    if (raf !== 0) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const schedule = () => {
    if (active && !reduced && visible && raf === 0) raf = window.requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    raf = 0;
    if (!active) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    onFrame(dt, now, reduced);
    schedule();
  };

  const detach = attachLoopPauseObservers(canvas, (inView, docVisible) => {
    visible = inView && docVisible;
    if (visible) {
      last = performance.now();
      schedule();
    } else {
      stop();
    }
  });
  tick(last);
  return () => {
    active = false;
    stop();
    detach();
  };
};

export const resolveRadioArrowIndex = (key: string, idx: number, len: number): number | null => {
  if (len <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % len;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + len) % len;
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  return null;
};

export const handleRadioArrowKey = <T extends { value: V }, V>(
  event: { key: string; preventDefault: () => void },
  idx: number,
  options: readonly T[],
  disabled: boolean,
  onSelect: (value: V) => void,
  refs: { current: (HTMLButtonElement | null)[] },
) => {
  if (disabled) return;
  const nextIdx = resolveRadioArrowIndex(event.key, idx, options.length);
  if (nextIdx === null) return;
  event.preventDefault();
  const next = options[nextIdx];
  if (next) onSelect(next.value);
  refs.current[nextIdx]?.focus();
};

export const DIAL_CENTER = 86;
export const DIAL_ARC_R = 68;
export const DIAL_MIN_DEG = -135;
export const DIAL_MAX_DEG = 135;
export const DIAL_SPAN_DEG = DIAL_MAX_DEG - DIAL_MIN_DEG;
export const DIAL_ARC_LEN = (DIAL_ARC_R * Math.PI * DIAL_SPAN_DEG) / 180;
export const DIAL_TICK_COUNT = 37;

export const dialPolar = (deg: number, radius: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: DIAL_CENTER + radius * Math.cos(rad), y: DIAL_CENTER + radius * Math.sin(rad) };
};

export const DIAL_FULL_ARC = (() => {
  const start = dialPolar(DIAL_MIN_DEG, DIAL_ARC_R);
  const end = dialPolar(DIAL_MAX_DEG, DIAL_ARC_R);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${DIAL_ARC_R} ${DIAL_ARC_R} 0 1 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
})();

export const ORBIT_SHELL_RADII = [20, 35, 50, 65] as const;

export const orbitIndexFromPointer = (
  rect: DOMRect,
  clientX: number,
  clientY: number,
  count: number,
): number => {
  const dist = Math.hypot(
    clientX - (rect.left + rect.width / 2),
    clientY - (rect.top + rect.height / 2),
  );
  const scale = rect.width > 0 ? 156 / rect.width : 1;
  const r = dist * scale;
  let best = 0;
  let bestDiff = Infinity;
  const n = Math.min(count, ORBIT_SHELL_RADII.length);
  for (let i = 0; i < n; i += 1) {
    const diff = Math.abs(r - ORBIT_SHELL_RADII[i]!);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return best;
};

export const dialPosFromPointer = (
  rect: DOMRect,
  clientX: number,
  clientY: number,
  count: number,
) => {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rawDeg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
  const normalized = rawDeg > 180 ? rawDeg - 360 : rawDeg;
  const clamped = Math.min(DIAL_MAX_DEG, Math.max(DIAL_MIN_DEG, normalized));
  const ratio = (clamped - DIAL_MIN_DEG) / DIAL_SPAN_DEG;
  return ratio * Math.max(1, count - 1);
};
