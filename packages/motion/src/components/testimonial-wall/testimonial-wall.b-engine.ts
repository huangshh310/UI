import {
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  advanceWallDrag,
  clampVal,
  computeVerticalFocusNudge,
  createColumnPhysics,
  isWallKeyboardFocus,
  mountWallRafLoop,
  releaseWallDrag,
  startWallDragTrack,
  tryWallCapture,
  tryWallRelease,
  WALL_DRAG_THRESHOLD,
  WALL_MAX_COPIES,
  type WallColumnPhysics,
  wrapVerticalOffset,
} from "./testimonial-wall.b-physics.js";

function useWallMeasure(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  trackRef: MutableRefObject<HTMLDivElement | null>,
  firstSetRef: MutableRefObject<HTMLUListElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): number {
  const [copies, setCopies] = useState(3);

  useEffect(() => {
    if (reducedMotion) {
      if (trackRef.current) trackRef.current.style.transform = "";
      return;
    }
    const view = viewRef.current;
    const firstSet = firstSetRef.current;
    if (!view || !firstSet) return;

    const measure = () => {
      const h = firstSet.getBoundingClientRect().height;
      stateRef.current.h = h;
      if (h <= 1) return;
      if (!stateRef.current.phaseInitialized) {
        stateRef.current.phaseInitialized = true;
        stateRef.current.y = wrapVerticalOffset(h * stateRef.current.phaseRatio, h);
      } else {
        stateRef.current.y = wrapVerticalOffset(stateRef.current.y, h);
      }
      setCopies(clampVal(Math.ceil(view.clientHeight / h) + 2, 3, WALL_MAX_COPIES));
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

function useWallRafLoop(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
) {
  useEffect(() => {
    if (reducedMotion) return;
    return mountWallRafLoop(viewRef.current, () => stateRef.current, applyTransform);
  }, [applyTransform, reducedMotion, stateRef, viewRef]);
}

function handleDragMove(
  s: WallColumnPhysics,
  event: ReactPointerEvent<HTMLDivElement>,
  notifyDrag: (active: boolean) => void,
  applyTransform: () => void,
) {
  if (!s.pointerDown || event.pointerId !== s.pointerId) return;
  if (!s.dragging && Math.abs(event.clientY - s.startY) > WALL_DRAG_THRESHOLD) {
    s.dragging = true;
    s.nudgeRemaining = 0;
    notifyDrag(true);
    tryWallCapture(event.currentTarget, event.pointerId);
  }
  if (!s.dragging) return;
  advanceWallDrag(s, event.clientY);
  applyTransform();
}

function handleDragEnd(
  s: WallColumnPhysics,
  event: ReactPointerEvent<HTMLDivElement>,
  notifyDrag: (active: boolean) => void,
) {
  if (event.pointerType === "touch") {
    s.touchPaused = false;
    return;
  }
  if (!s.pointerDown || event.pointerId !== s.pointerId) return;
  s.pointerDown = false;
  if (!s.dragging) return;
  s.dragging = false;
  notifyDrag(false);
  releaseWallDrag(s);
  tryWallRelease(event.currentTarget, event.pointerId);
}

function useWallPointerScrub(
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
  onDraggingChange?: (dragging: boolean) => void,
) {
  const [dragging, setDragging] = useState(false);
  const notifyDrag = useCallback(
    (active: boolean) => {
      setDragging(active);
      onDraggingChange?.(active);
    },
    [onDraggingChange],
  );
  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      if (event.pointerType === "touch") {
        stateRef.current.touchPaused = true;
        return;
      }
      if (event.button === 0) startWallDragTrack(stateRef.current, event.pointerId, event.clientY);
    },
    [reducedMotion, stateRef],
  );
  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) =>
      handleDragMove(stateRef.current, event, notifyDrag, applyTransform),
    [applyTransform, notifyDrag, stateRef],
  );
  const finishPointer = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) =>
      handleDragEnd(stateRef.current, event, notifyDrag),
    [notifyDrag, stateRef],
  );

  return { dragging, onPointerDown, onPointerMove, finishPointer };
}

function useWallFocusHover(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  reducedMotion: boolean,
) {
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
  const onFocus = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!isWallKeyboardFocus(event.target)) return;
      stateRef.current.focusPaused = true;
      const view = viewRef.current;
      if (reducedMotion || !view || !(event.target instanceof HTMLElement)) return;
      stateRef.current.nudgeRemaining += computeVerticalFocusNudge(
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
  const onClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (performance.now() > stateRef.current.suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    [stateRef],
  );

  return { onPointerEnter, onPointerLeave, onFocus, onBlur, onClickCapture };
}

export interface WallColumnEngineOptions {
  speed: number;
  dirSign: 1 | -1;
  phaseRatio: number;
  pauseOnHover: boolean;
  reducedMotion: boolean;
  onDraggingChange?: (dragging: boolean) => void;
}

export function useWallColumnEngine(options: WallColumnEngineOptions) {
  const { speed, dirSign, phaseRatio, pauseOnHover, reducedMotion, onDraggingChange } = options;
  const baseVelocity = Math.max(0, speed) * dirSign;

  const viewRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLUListElement | null>(null);
  const stateRef = useRef<WallColumnPhysics>(
    createColumnPhysics(baseVelocity, phaseRatio, pauseOnHover),
  );

  useEffect(() => {
    stateRef.current.baseVelocity = baseVelocity;
    stateRef.current.pauseOnHover = pauseOnHover;
  }, [baseVelocity, pauseOnHover]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(0, ${-stateRef.current.y}px, 0)`;
  }, []);

  const copies = useWallMeasure(
    viewRef,
    trackRef,
    firstSetRef,
    stateRef,
    applyTransform,
    reducedMotion,
  );
  useWallRafLoop(viewRef, stateRef, applyTransform, reducedMotion);
  const scrub = useWallPointerScrub(stateRef, applyTransform, reducedMotion, onDraggingChange);
  const focusHover = useWallFocusHover(viewRef, stateRef, reducedMotion);

  return {
    viewRef,
    trackRef,
    firstSetRef,
    copies,
    dragging: scrub.dragging,
    handlers: {
      ...focusHover,
      onPointerDown: scrub.onPointerDown,
      onPointerMove: scrub.onPointerMove,
      onPointerUp: scrub.finishPointer,
      onPointerCancel: scrub.finishPointer,
    },
  };
}
