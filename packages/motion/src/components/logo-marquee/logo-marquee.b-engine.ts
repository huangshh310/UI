import {
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { clampNumber, wrapLoopOffset } from "./logo-marquee.a-model.js";
import {
  advanceDragMove,
  attachInViewObserver,
  beginPointerTrack,
  computeFocusNudge,
  createInitialPhysics,
  DRAG_THRESHOLD_PX,
  type EnginePhysics,
  isKeyboardFocusTarget,
  KEYBOARD_STEP_PX,
  MAX_COPIES,
  releaseDragInertia,
  stepPhysicsFrame,
  tryCapturePointer,
  tryReleasePointer,
} from "./logo-marquee.b-physics.js";

function useMarqueeMeasure(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  trackRef: MutableRefObject<HTMLDivElement | null>,
  firstSetRef: MutableRefObject<HTMLUListElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): number {
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    if (reducedMotion) {
      if (trackRef.current) trackRef.current.style.transform = "";
      return;
    }
    const view = viewRef.current;
    const firstSet = firstSetRef.current;
    if (!view || !firstSet) return;

    const measure = () => {
      const w = firstSet.getBoundingClientRect().width;
      stateRef.current.w = w;
      if (w <= 1) return;
      stateRef.current.x = wrapLoopOffset(stateRef.current.x, w);
      setCopies(clampNumber(Math.ceil(view.clientWidth / w) + 1, 2, MAX_COPIES));
      applyTransform();
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    ro.observe(firstSet);
    return () => ro.disconnect();
  }, [applyTransform, firstSetRef, reducedMotion, stateRef, trackRef, viewRef]);

  return copies;
}

function useMarqueeRafLoop(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): void {
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;

    const tick = (now: number) => {
      rafId = 0;
      const s = stateRef.current;
      if (!s.inView || document.hidden) {
        lastTs = 0;
        return;
      }
      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0;
      lastTs = now;
      if (dt > 0) {
        stepPhysicsFrame(s, dt);
        applyTransform();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0 || !stateRef.current.inView || document.hidden) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTs = 0;
    };
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
    document.addEventListener("visibilitychange", onVisibility);
    const io = attachInViewObserver(viewRef.current, (visible) => {
      stateRef.current.inView = visible;
      if (visible) startLoop();
      else stopLoop();
    });
    startLoop();
    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [applyTransform, reducedMotion, stateRef, viewRef]);
}

function useMarqueeDragHandlers(
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
) {
  const [dragging, setDragging] = useState(false);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.button !== 0) return;
      beginPointerTrack(stateRef.current, event.pointerId, event.clientX);
    },
    [reducedMotion, stateRef],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (!s.pointerDown || event.pointerId !== s.pointerId) return;
      if (!s.dragging && Math.abs(event.clientX - s.startX) > DRAG_THRESHOLD_PX) {
        s.dragging = true;
        s.nudgeRemaining = 0;
        setDragging(true);
        tryCapturePointer(event.currentTarget, event.pointerId);
      }
      if (!s.dragging) return;
      advanceDragMove(s, event.clientX);
      applyTransform();
    },
    [applyTransform, stateRef],
  );

  const finishDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (!s.pointerDown || event.pointerId !== s.pointerId) return;
      s.pointerDown = false;
      if (!s.dragging) return;
      s.dragging = false;
      setDragging(false);
      releaseDragInertia(s);
      tryReleasePointer(event.currentTarget, event.pointerId);
    },
    [stateRef],
  );

  return { dragging, onPointerDown, onPointerMove, finishDrag };
}

function useMarqueeA11yHandlers(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  reducedMotion: boolean,
) {
  const onFocus = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!isKeyboardFocusTarget(event.target)) return;
      stateRef.current.focusPaused = true;
      if (reducedMotion || event.target === event.currentTarget) return;
      const view = viewRef.current;
      if (!view || !(event.target instanceof HTMLElement)) return;
      stateRef.current.nudgeRemaining += computeFocusNudge(
        view.getBoundingClientRect(),
        event.target.getBoundingClientRect(),
      );
    },
    [reducedMotion, stateRef, viewRef],
  );

  const onBlur = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        stateRef.current.focusPaused = false;
      }
    },
    [stateRef],
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (reducedMotion || event.target !== event.currentTarget) return;
      const step =
        event.key === "ArrowLeft"
          ? -KEYBOARD_STEP_PX
          : event.key === "ArrowRight"
            ? KEYBOARD_STEP_PX
            : 0;
      if (step === 0) return;
      event.preventDefault();
      stateRef.current.nudgeRemaining += step;
    },
    [reducedMotion, stateRef],
  );

  return { onFocus, onBlur, onKeyDown };
}

function useMarqueeHoverHandlers(stateRef: MutableRefObject<EnginePhysics>) {
  const onPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch") stateRef.current.hoverPaused = true;
    },
    [stateRef],
  );
  const onPointerLeave = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch") stateRef.current.hoverPaused = false;
    },
    [stateRef],
  );
  const onClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (performance.now() > stateRef.current.suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    [stateRef],
  );

  return { onPointerEnter, onPointerLeave, onClickCapture };
}

export interface MarqueeRowEngineOptions {
  speed: number;
  dirSign: 1 | -1;
  pauseOnHover: boolean;
  reducedMotion: boolean;
}

export function useMarqueeRowEngine(options: MarqueeRowEngineOptions) {
  const { speed, dirSign, pauseOnHover, reducedMotion } = options;
  const baseVelocity = Math.max(0, speed) * dirSign;

  const viewRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLUListElement | null>(null);
  const stateRef = useRef<EnginePhysics>(createInitialPhysics(baseVelocity, pauseOnHover));

  useEffect(() => {
    stateRef.current.baseVelocity = baseVelocity;
    stateRef.current.pauseOnHover = pauseOnHover;
  }, [baseVelocity, pauseOnHover]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(${-stateRef.current.x}px, 0, 0)`;
  }, []);

  const copies = useMarqueeMeasure(
    viewRef,
    trackRef,
    firstSetRef,
    stateRef,
    applyTransform,
    reducedMotion,
  );
  useMarqueeRafLoop(viewRef, stateRef, applyTransform, reducedMotion);
  const { dragging, onPointerDown, onPointerMove, finishDrag } = useMarqueeDragHandlers(
    stateRef,
    applyTransform,
    reducedMotion,
  );
  const a11y = useMarqueeA11yHandlers(viewRef, stateRef, reducedMotion);
  const hover = useMarqueeHoverHandlers(stateRef);

  return {
    viewRef,
    trackRef,
    firstSetRef,
    copies,
    dragging,
    handlers: {
      ...a11y,
      ...hover,
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
}
