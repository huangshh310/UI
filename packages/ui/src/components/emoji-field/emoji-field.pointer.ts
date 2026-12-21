/**
 * EmojiField 画布指针拖拽、轻甩测速、悬停反馈与点击命中 Hook。
 */
import { type PointerEvent, type RefObject, useCallback, useRef, useState } from "react";
import { type EfProjectedNode, hitTestEfNode } from "./emoji-field.canvas.js";
import type { EfFieldNode } from "./emoji-field.model.js";

export interface EfCameraState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number | null;
  targetY: number | null;
  dragging: boolean;
}

export interface EfPointerDragInput {
  disabled: boolean;
  camRef: RefObject<EfCameraState>;
  projectedRef: RefObject<EfProjectedNode[]>;
  hoverKeyRef: RefObject<string | null>;
  renderFrame: () => void;
  startLoop: () => void;
  panToNode: (node: EfFieldNode, immediate?: boolean) => void;
  onTapNode: (node: EfFieldNode, sx: number, sy: number) => void;
}

interface EfDragTracker {
  lastX: number;
  lastY: number;
  lastTime: number;
  moved: number;
}

const applyDragDelta = (
  cam: EfCameraState,
  tracker: EfDragTracker,
  clientX: number,
  clientY: number,
) => {
  const now = performance.now();
  const dt = Math.max(4, now - tracker.lastTime) / 16.667;
  const dx = clientX - tracker.lastX;
  const dy = clientY - tracker.lastY;
  tracker.lastX = clientX;
  tracker.lastY = clientY;
  tracker.lastTime = now;
  tracker.moved += Math.hypot(dx, dy);
  cam.x -= dx;
  cam.y -= dy;
  cam.vx = cam.vx * 0.35 + (-dx / dt) * 0.65;
  cam.vy = cam.vy * 0.35 + (-dy / dt) * 0.65;
};

const useEfDragStartAndMove = (
  input: EfPointerDragInput,
  dragRef: RefObject<EfDragTracker>,
  setDragging: (v: boolean) => void,
) => {
  const { disabled, camRef, projectedRef, hoverKeyRef, renderFrame, startLoop } = input;

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (disabled) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      camRef.current.dragging = true;
      camRef.current.targetX = null;
      camRef.current.targetY = null;
      camRef.current.vx = 0;
      camRef.current.vy = 0;
      hoverKeyRef.current = null;
      dragRef.current = {
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
        moved: 0,
      };
      setDragging(true);
      startLoop();
    },
    [camRef, disabled, dragRef, hoverKeyRef, setDragging, startLoop],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (camRef.current.dragging) {
        applyDragDelta(camRef.current, dragRef.current, event.clientX, event.clientY);
        return;
      }
      if (disabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const hit = hitTestEfNode(
        projectedRef.current,
        event.clientX - rect.left,
        event.clientY - rect.top,
      );
      const nextHover = hit ? hit.node.key : null;
      if (nextHover !== hoverKeyRef.current) {
        hoverKeyRef.current = nextHover;
        renderFrame();
      }
    },
    [camRef, disabled, dragRef, hoverKeyRef, projectedRef, renderFrame],
  );

  return { onPointerDown, onPointerMove };
};

export const useEfPointerDrag = (input: EfPointerDragInput) => {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<EfDragTracker>({ lastX: 0, lastY: 0, lastTime: 0, moved: 0 });
  const { onPointerDown, onPointerMove } = useEfDragStartAndMove(input, dragRef, setDragging);
  const { camRef, hoverKeyRef, onTapNode, panToNode, projectedRef, renderFrame, startLoop } = input;

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (!camRef.current.dragging) return;
      camRef.current.dragging = false;
      setDragging(false);
      if (dragRef.current.moved < 6) {
        const rect = event.currentTarget.getBoundingClientRect();
        const hit = hitTestEfNode(
          projectedRef.current,
          event.clientX - rect.left,
          event.clientY - rect.top,
        );
        if (hit) {
          panToNode(hit.node);
          onTapNode(hit.node, hit.sx, hit.sy);
          return;
        }
      }
      startLoop();
    },
    [camRef, onTapNode, panToNode, projectedRef, startLoop],
  );

  const onPointerLeave = useCallback(() => {
    if (hoverKeyRef.current !== null) {
      hoverKeyRef.current = null;
      renderFrame();
    }
  }, [hoverKeyRef, renderFrame]);

  return { dragging, onPointerDown, onPointerMove, onPointerUp, onPointerLeave };
};
