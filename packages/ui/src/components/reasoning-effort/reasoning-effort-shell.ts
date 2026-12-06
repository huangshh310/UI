/**
 * ReasoningEffort stepped 形态的纯数学几何引擎与 rAF 缓动状态机：
 * 计算与胶囊轨道无缝融为一体的液态肩峰 SVG 路径、端帽切线角补偿与递增刻度坐标。
 */
import { useEffect, useRef, useState } from "react";

export const STEPPED_W = 248;
export const STEPPED_BUMP_H = 22;
export const STEPPED_TRACK_H = 34;
export const STEPPED_H = STEPPED_BUMP_H + STEPPED_TRACK_H;
export const STEPPED_R = STEPPED_TRACK_H / 2;
export const STEPPED_PAD = 2.5;
export const THUMB_REST_W = STEPPED_TRACK_H - STEPPED_PAD * 2;
export const THUMB_DRAG_W = THUMB_REST_W + 7;
export const TICK_HEIGHTS = [5, 6.8, 8.6, 10.4] as const;

const f = (n: number) => n.toFixed(2);

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export const stopCenterX = (index: number, count: number) => {
  const span = STEPPED_W - STEPPED_R * 2;
  const t = count <= 1 ? 0 : index / (count - 1);
  return STEPPED_R + span * t;
};

export interface ShellGeometry {
  path: string;
  labelX: number;
  bumpTop: number;
}

const buildFlatPillPath = () => {
  const r = STEPPED_R;
  const yTop = STEPPED_BUMP_H;
  const yBot = STEPPED_H;
  return (
    `M ${f(r)} ${f(yTop)} L ${f(STEPPED_W - r)} ${f(yTop)} ` +
    `A ${f(r)} ${f(r)} 0 0 1 ${f(STEPPED_W - r)} ${f(yBot)} ` +
    `L ${f(r)} ${f(yBot)} A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(yTop)} Z`
  );
};

const computeFootPoint = (edgeX: number, capCx: number, cy: number, phi: number, sign: -1 | 1) => {
  if (phi <= 0.001) return { x: edgeX, y: STEPPED_BUMP_H, onCap: false };
  return {
    x: capCx + sign * STEPPED_R * Math.sin(phi),
    y: cy - STEPPED_R * Math.cos(phi),
    onCap: true,
  };
};

export const buildSteppedShell = (
  thumbCenter: number,
  open: number,
  plateauW: number,
): ShellGeometry => {
  if (open <= 0.002) {
    return { path: buildFlatPillPath(), labelX: thumbCenter, bumpTop: STEPPED_BUMP_H };
  }

  const r = STEPPED_R;
  const cxR = STEPPED_W - r;
  const cy = STEPPED_BUMP_H + r;
  const yPeak = STEPPED_BUMP_H - STEPPED_BUMP_H * open + 0.5;
  const halfP = Math.max(22, plateauW / 2);
  const shoulder = 13 + 7 * open;
  const center = Math.min(STEPPED_W - halfP - 8, Math.max(halfP + 8, thumbCenter));

  const phiL = 0.56 * smoothstep(r + 14, r - 14, center - halfP - shoulder);
  const phiR = 0.56 * smoothstep(cxR - 14, cxR + 14, center + halfP + shoulder);
  const fL = computeFootPoint(Math.max(r, center - halfP - shoulder), r, cy, phiL, -1);
  const fR = computeFootPoint(Math.min(cxR, center + halfP + shoulder), cxR, cy, phiR, 1);

  const pLx = center - halfP;
  const pRx = center + halfP;
  const sL = Math.max(8, pLx - fL.x);
  const sR = Math.max(8, fR.x - pRx);

  const start = fL.onCap
    ? `M ${f(fL.x)} ${f(fL.y)}`
    : `M ${f(r)} ${f(STEPPED_BUMP_H)} L ${f(fL.x)} ${f(STEPPED_BUMP_H)}`;
  const endR = fR.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`
    : `L ${f(cxR)} ${f(STEPPED_BUMP_H)} A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`;
  const endL = fL.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(fL.x)} ${f(fL.y)}`
    : `A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(STEPPED_BUMP_H)}`;

  const path =
    `${start} ` +
    `C ${f(fL.x + sL * 0.52)} ${f(fL.y)}, ${f(pLx - sL * 0.42)} ${f(yPeak)}, ${f(pLx)} ${f(yPeak)} ` +
    `L ${f(pRx)} ${f(yPeak)} ` +
    `C ${f(pRx + sR * 0.42)} ${f(yPeak)}, ${f(fR.x - sR * 0.52)} ${f(fR.y)}, ${f(fR.x)} ${f(fR.y)} ` +
    `${endR} L ${f(r)} ${f(STEPPED_H)} ${endL} Z`;

  return { path, labelX: center, bumpTop: yPeak };
};

export const posFromClientX = (rect: DOMRect, clientX: number, count: number) => {
  const rel = ((clientX - rect.left) / Math.max(1, rect.width)) * STEPPED_W;
  const span = STEPPED_W - STEPPED_R * 2;
  const ratio = Math.min(1, Math.max(0, (rel - STEPPED_R) / span));
  return ratio * Math.max(1, count - 1);
};

export interface SteppedAnim {
  pos: number;
  open: number;
  reveal: number;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export const useSteppedMotion = (targetIdx: number, dragging: boolean, engaged: boolean) => {
  const [anim, setAnim] = useState<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });
  const stateRef = useRef<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });

  useEffect(() => {
    if (dragging) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const targetOpen = engaged ? 1 : 0;
    const start = { ...stateRef.current };
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = reduced ? 999 : now - t0;
      const pT = Math.min(1, dt / 220);
      const oT = Math.min(1, dt / 210);
      const rT = engaged ? Math.min(1, Math.max(0, (dt - 55) / 135)) : Math.min(1, dt / 95);
      const next: SteppedAnim = {
        pos: start.pos + (targetIdx - start.pos) * easeOutCubic(pT),
        open: start.open + (targetOpen - start.open) * easeOutCubic(oT),
        reveal: start.reveal + (targetOpen - start.reveal) * easeOutCubic(rT),
      };
      stateRef.current = next;
      setAnim(next);
      if (pT < 1 || oT < 1 || rT < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [targetIdx, dragging, engaged]);

  const setDragPos = (nextPos: number) => {
    const next = { pos: nextPos, open: 1, reveal: 1 };
    stateRef.current = next;
    setAnim(next);
  };

  return { anim, setDragPos };
};
