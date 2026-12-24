import { clampNumber, wrapLoopOffset } from "./logo-marquee.a-model.js";

export const DRAG_THRESHOLD_PX = 4;
export const MAX_COAST_VELOCITY = 2400;
export const STALE_POINTER_MS = 80;
export const KEYBOARD_STEP_PX = 160;
export const MAX_COPIES = 12;

export interface EnginePhysics {
  x: number;
  v: number;
  w: number;
  nudgeRemaining: number;
  coasting: boolean;
  hoverPaused: boolean;
  focusPaused: boolean;
  inView: boolean;
  dragging: boolean;
  pointerDown: boolean;
  pointerId: number;
  startX: number;
  lastX: number;
  lastMoveTs: number;
  dragVelocity: number;
  suppressClickUntil: number;
  baseVelocity: number;
  pauseOnHover: boolean;
}

export const createInitialPhysics = (
  baseVelocity: number,
  pauseOnHover: boolean,
): EnginePhysics => ({
  x: 0,
  v: baseVelocity,
  w: 0,
  nudgeRemaining: 0,
  coasting: false,
  hoverPaused: false,
  focusPaused: false,
  inView: true,
  dragging: false,
  pointerDown: false,
  pointerId: -1,
  startX: 0,
  lastX: 0,
  lastMoveTs: 0,
  dragVelocity: 0,
  suppressClickUntil: 0,
  baseVelocity,
  pauseOnHover,
});

const resolveDampingTau = (paused: boolean, coasting: boolean): number => {
  if (paused) return 0.32;
  return coasting ? 0.55 : 0.7;
};

const consumeNudgeDelta = (s: EnginePhysics, dt: number): number => {
  if (Math.abs(s.nudgeRemaining) <= 0.25) {
    s.nudgeRemaining = 0;
    return 0;
  }
  const step = s.nudgeRemaining * (1 - Math.exp(-dt / 0.14));
  s.nudgeRemaining -= step;
  return step;
};

export const stepPhysicsFrame = (s: EnginePhysics, dt: number): void => {
  if (s.w <= 0 || s.dragging) return;
  const paused = s.pauseOnHover && (s.hoverPaused || s.focusPaused);
  const target = paused ? 0 : s.baseVelocity;
  const tau = resolveDampingTau(paused, s.coasting);
  s.v += (target - s.v) * (1 - Math.exp(-dt / tau));
  if (s.coasting && Math.abs(s.v - target) < 4) s.coasting = false;
  const delta = s.v * dt + consumeNudgeDelta(s, dt);
  s.x = wrapLoopOffset(s.x + delta, s.w);
};

export const beginPointerTrack = (s: EnginePhysics, pointerId: number, clientX: number): void => {
  s.pointerDown = true;
  s.pointerId = pointerId;
  s.startX = clientX;
  s.lastX = clientX;
  s.lastMoveTs = performance.now();
  s.dragVelocity = 0;
};

export const advanceDragMove = (s: EnginePhysics, clientX: number): void => {
  const now = performance.now();
  const dx = clientX - s.lastX;
  const dt = Math.max((now - s.lastMoveTs) / 1000, 0.004);
  s.lastX = clientX;
  s.lastMoveTs = now;
  s.x = wrapLoopOffset(s.x - dx, s.w);
  const instantV = clampNumber(-dx / dt, -MAX_COAST_VELOCITY, MAX_COAST_VELOCITY);
  s.dragVelocity = s.dragVelocity * 0.65 + instantV * 0.35;
};

export const releaseDragInertia = (s: EnginePhysics): void => {
  const now = performance.now();
  const stale = now - s.lastMoveTs > STALE_POINTER_MS;
  s.v = stale ? 0 : clampNumber(s.dragVelocity, -MAX_COAST_VELOCITY, MAX_COAST_VELOCITY);
  s.coasting = !stale && Math.abs(s.v) > 8;
  s.suppressClickUntil = now + 120;
};

export const computeFocusNudge = (viewRect: DOMRect, targetRect: DOMRect): number => {
  const pad = Math.min(viewRect.width * 0.2, 120);
  if (targetRect.left < viewRect.left + pad) return targetRect.left - (viewRect.left + pad);
  if (targetRect.right > viewRect.right - pad) return targetRect.right - (viewRect.right - pad);
  return 0;
};

export const tryCapturePointer = (el: HTMLDivElement, pointerId: number): void => {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // 忽略合成指针事件的捕获异常
  }
};

export const tryReleasePointer = (el: HTMLDivElement, pointerId: number): void => {
  try {
    if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
  } catch {
    // 忽略已释放的指针捕获异常
  }
};

export const isKeyboardFocusTarget = (target: EventTarget): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return false;
  }
};

export const attachInViewObserver = (
  view: HTMLDivElement | null,
  onToggle: (visible: boolean) => void,
): IntersectionObserver | undefined => {
  if (!view || typeof IntersectionObserver === "undefined") return undefined;
  const io = new IntersectionObserver((entries) => {
    onToggle(entries.some((entry) => entry.isIntersecting));
  });
  io.observe(view);
  return io;
};
