export const WALL_DRAG_THRESHOLD = 4;
export const WALL_MAX_COAST_V = 2200;
export const WALL_STALE_MS = 80;
export const WALL_MAX_COPIES = 8;

export interface WallColumnPhysics {
  y: number;
  v: number;
  h: number;
  phaseInitialized: boolean;
  phaseRatio: number;
  nudgeRemaining: number;
  coasting: boolean;
  hoverPaused: boolean;
  focusPaused: boolean;
  touchPaused: boolean;
  inView: boolean;
  dragging: boolean;
  pointerDown: boolean;
  pointerId: number;
  startY: number;
  lastY: number;
  lastMoveTs: number;
  dragVelocity: number;
  suppressClickUntil: number;
  baseVelocity: number;
  pauseOnHover: boolean;
}

export const wrapVerticalOffset = (offset: number, period: number): number =>
  period > 0 ? ((offset % period) + period) % period : 0;

export const clampVal = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const createColumnPhysics = (
  baseVelocity: number,
  phaseRatio: number,
  pauseOnHover: boolean,
): WallColumnPhysics => ({
  y: 0,
  v: baseVelocity,
  h: 0,
  phaseInitialized: false,
  phaseRatio,
  nudgeRemaining: 0,
  coasting: false,
  hoverPaused: false,
  focusPaused: false,
  touchPaused: false,
  inView: true,
  dragging: false,
  pointerDown: false,
  pointerId: -1,
  startY: 0,
  lastY: 0,
  lastMoveTs: 0,
  dragVelocity: 0,
  suppressClickUntil: 0,
  baseVelocity,
  pauseOnHover,
});

const resolveWallTau = (paused: boolean, coasting: boolean): number => {
  if (paused) return 0.32;
  return coasting ? 0.55 : 0.7;
};

const consumeWallNudge = (s: WallColumnPhysics, dt: number): number => {
  if (Math.abs(s.nudgeRemaining) <= 0.25) {
    s.nudgeRemaining = 0;
    return 0;
  }
  const step = s.nudgeRemaining * (1 - Math.exp(-dt / 0.14));
  s.nudgeRemaining -= step;
  return step;
};

export const stepWallFrame = (s: WallColumnPhysics, dt: number): void => {
  if (s.h <= 0 || s.dragging) return;
  const paused = (s.pauseOnHover && s.hoverPaused) || s.focusPaused || s.touchPaused;
  const target = paused ? 0 : s.baseVelocity;
  const tau = resolveWallTau(paused, s.coasting);
  s.v += (target - s.v) * (1 - Math.exp(-dt / tau));
  if (s.coasting && Math.abs(s.v - target) < 4) s.coasting = false;
  const delta = s.v * dt + consumeWallNudge(s, dt);
  s.y = wrapVerticalOffset(s.y + delta, s.h);
};

export const startWallDragTrack = (s: WallColumnPhysics, pointerId: number, clientY: number) => {
  s.pointerDown = true;
  s.pointerId = pointerId;
  s.startY = clientY;
  s.lastY = clientY;
  s.lastMoveTs = performance.now();
  s.dragVelocity = 0;
};

export const advanceWallDrag = (s: WallColumnPhysics, clientY: number) => {
  const now = performance.now();
  const dy = clientY - s.lastY;
  const dt = Math.max((now - s.lastMoveTs) / 1000, 0.004);
  s.lastY = clientY;
  s.lastMoveTs = now;
  s.y = wrapVerticalOffset(s.y - dy, s.h);
  const inst = clampVal(-dy / dt, -WALL_MAX_COAST_V, WALL_MAX_COAST_V);
  s.dragVelocity = s.dragVelocity * 0.65 + inst * 0.35;
};

export const releaseWallDrag = (s: WallColumnPhysics) => {
  const now = performance.now();
  const stale = now - s.lastMoveTs > WALL_STALE_MS;
  s.v = stale ? 0 : clampVal(s.dragVelocity, -WALL_MAX_COAST_V, WALL_MAX_COAST_V);
  s.coasting = !stale && Math.abs(s.v) > 8;
  s.suppressClickUntil = now + 120;
};

export const computeVerticalFocusNudge = (viewRect: DOMRect, targetRect: DOMRect): number => {
  const pad = Math.min(viewRect.height * 0.24, 120);
  if (targetRect.top < viewRect.top + pad) return targetRect.top - (viewRect.top + pad);
  if (targetRect.bottom > viewRect.bottom - pad) return targetRect.bottom - (viewRect.bottom - pad);
  return 0;
};

export const isWallKeyboardFocus = (target: EventTarget): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return false;
  }
};

export const tryWallCapture = (el: HTMLDivElement, pointerId: number) => {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // 忽略合成事件的指针捕获异常
  }
};

export const tryWallRelease = (el: HTMLDivElement, pointerId: number) => {
  try {
    if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
  } catch {
    // 忽略已释放的指针捕获异常
  }
};

export const mountWallRafLoop = (
  view: HTMLDivElement | null,
  getState: () => WallColumnPhysics,
  applyTransform: () => void,
): (() => void) => {
  let rafId = 0;
  let lastTs = 0;

  const tick = (now: number) => {
    rafId = 0;
    const s = getState();
    if (!s.inView || document.hidden) {
      lastTs = 0;
      return;
    }
    const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0;
    lastTs = now;
    if (dt > 0) {
      stepWallFrame(s, dt);
      applyTransform();
    }
    rafId = window.requestAnimationFrame(tick);
  };
  const start = () => {
    if (rafId !== 0 || !getState().inView || document.hidden) return;
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  };
  const stop = () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTs = 0;
  };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  const io =
    view && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          getState().inView = entries.some((entry) => entry.isIntersecting);
          if (getState().inView) start();
          else stop();
        })
      : undefined;
  if (view && io) io.observe(view);
  start();
  return () => {
    stop();
    io?.disconnect();
    document.removeEventListener("visibilitychange", onVis);
  };
};
