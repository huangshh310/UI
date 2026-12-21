/**
 * EmojiField 的帧率无关弹簧物理循环与主题调色板同步 Hook。
 */
import { type RefObject, useCallback, useEffect, useRef } from "react";
import {
  drawEfField,
  type EfCanvasPalette,
  type EfProjectedNode,
  readEfCanvasPalette,
} from "./emoji-field.canvas.js";
import { prefersEfReducedMotion } from "./emoji-field.flight.js";
import { type EfFieldNode, findEfNearestNode } from "./emoji-field.model.js";
import { type EfCameraState, useEfPointerDrag } from "./emoji-field.pointer.js";

const stepEfCamera = (cam: EfCameraState, nodes: EfFieldNode[], dt: number): boolean => {
  if (cam.dragging) return true;
  if (cam.targetX !== null && cam.targetY !== null) {
    const dx = cam.targetX - cam.x;
    const dy = cam.targetY - cam.y;
    if (Math.hypot(dx, dy) < 0.3 && Math.hypot(cam.vx, cam.vy) < 0.18) {
      cam.x = cam.targetX;
      cam.y = cam.targetY;
      cam.vx = 0;
      cam.vy = 0;
      return false;
    }
    const damping = Math.pow(0.76, dt);
    cam.vx = (cam.vx + dx * 0.135 * dt) * damping;
    cam.vy = (cam.vy + dy * 0.135 * dt) * damping;
    cam.x += cam.vx * dt;
    cam.y += cam.vy * dt;
    return true;
  }

  const friction = Math.pow(0.935, dt);
  cam.x += cam.vx * dt;
  cam.y += cam.vy * dt;
  cam.vx *= friction;
  cam.vy *= friction;
  if (Math.hypot(cam.vx, cam.vy) < 0.55) {
    const nearest = findEfNearestNode(nodes, cam.x, cam.y);
    if (nearest) {
      cam.targetX = nearest.x;
      cam.targetY = nearest.y;
    }
    return Boolean(nearest);
  }
  return true;
};

const useEfPaletteSync = (
  rootRef: RefObject<HTMLDivElement | null>,
  paletteRef: RefObject<EfCanvasPalette>,
  onRefresh: () => void,
) => {
  useEffect(() => {
    const sync = () => {
      paletteRef.current = readEfCanvasPalette(rootRef.current);
      onRefresh();
    };
    sync();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [onRefresh, paletteRef, rootRef]);
};

export interface UseEfPhysicsParams {
  nodes: EfFieldNode[];
  initialNode: EfFieldNode | null;
  rootRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  disabled: boolean;
  onCenteredNode: (node: EfFieldNode) => void;
  onTapNode: (node: EfFieldNode, sx: number, sy: number) => void;
}

interface EfRenderLoopInput {
  nodes: EfFieldNode[];
  camRef: RefObject<EfCameraState>;
  paletteRef: RefObject<EfCanvasPalette>;
  projectedRef: RefObject<EfProjectedNode[]>;
  lastKeyRef: RefObject<string | null>;
  hoverKeyRef: RefObject<string | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onCenteredNode: (node: EfFieldNode) => void;
}

const useEfFrameRenderer = (input: EfRenderLoopInput, nodesRef: RefObject<EfFieldNode[]>) => {
  const { camRef, paletteRef, projectedRef, lastKeyRef, hoverKeyRef, canvasRef, onCenteredNode } =
    input;
  return useCallback(() => {
    const currentNodes = nodesRef.current;
    const nearest = findEfNearestNode(currentNodes, camRef.current.x, camRef.current.y);
    if (nearest && nearest.key !== lastKeyRef.current) {
      lastKeyRef.current = nearest.key;
      onCenteredNode(nearest);
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    projectedRef.current = drawEfField({
      canvas,
      nodes: currentNodes,
      camX: camRef.current.x,
      camY: camRef.current.y,
      centerKey: nearest?.key ?? null,
      hoverKey: hoverKeyRef.current,
      palette: paletteRef.current,
    });
  }, [
    camRef,
    canvasRef,
    hoverKeyRef,
    lastKeyRef,
    nodesRef,
    onCenteredNode,
    paletteRef,
    projectedRef,
  ]);
};

const useEfRenderLoop = (input: EfRenderLoopInput) => {
  const { nodes, camRef } = input;
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const nodesRef = useRef(nodes);
  const renderFrame = useEfFrameRenderer(input, nodesRef);

  useEffect(() => {
    nodesRef.current = nodes;
    renderFrame();
  }, [nodes, renderFrame]);
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - lastFrameRef.current) / 16.667));
      lastFrameRef.current = now;
      const active = stepEfCamera(camRef.current, nodesRef.current, dt);
      renderFrame();
      rafRef.current = active ? requestAnimationFrame(tick) : null;
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [camRef, renderFrame]);

  return { renderFrame, startLoop };
};

const createInitialCamera = (node: EfFieldNode | null): EfCameraState => {
  const x = node ? node.x : 0;
  const y = node ? node.y : 0;
  return { x, y, vx: 0, vy: 0, targetX: x, targetY: y, dragging: false };
};

export const useEfPhysics = (params: UseEfPhysicsParams) => {
  const { nodes, initialNode, rootRef, canvasRef, disabled, onCenteredNode, onTapNode } = params;
  const camRef = useRef<EfCameraState>(createInitialCamera(initialNode));
  const paletteRef = useRef<EfCanvasPalette>(readEfCanvasPalette(null));
  const projectedRef = useRef<EfProjectedNode[]>([]);
  const lastKeyRef = useRef<string | null>(initialNode ? initialNode.key : null);
  const hoverKeyRef = useRef<string | null>(null);

  const { renderFrame, startLoop } = useEfRenderLoop({
    nodes,
    camRef,
    paletteRef,
    projectedRef,
    lastKeyRef,
    hoverKeyRef,
    canvasRef,
    onCenteredNode,
  });
  useEfPaletteSync(rootRef, paletteRef, renderFrame);

  const panToNode = useCallback(
    (node: EfFieldNode, immediate = false) => {
      camRef.current.vx = 0;
      camRef.current.vy = 0;
      camRef.current.targetX = node.x;
      camRef.current.targetY = node.y;
      if (immediate || prefersEfReducedMotion()) {
        camRef.current.x = node.x;
        camRef.current.y = node.y;
        renderFrame();
        return;
      }
      startLoop();
    },
    [renderFrame, startLoop],
  );

  const pointer = useEfPointerDrag({
    disabled,
    camRef,
    projectedRef,
    hoverKeyRef,
    renderFrame,
    startLoop,
    panToNode,
    onTapNode,
  });
  return { ...pointer, panToNode };
};
