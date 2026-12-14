/**
 * ExtractionReview 的原文—字段连线：按真实布局测量并生成 SVG 贝塞尔路径。
 */
import { useEffect, useState, type RefObject } from "react";
import { exrFieldKind, exrTone, type ExrTone } from "./extraction-review.model.js";
import type { ReviewField } from "./extraction-review.types.js";

export interface ExrWire {
  id: string;
  tone: ExrTone;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface ExrWireGeometry {
  width: number;
  height: number;
  wires: ExrWire[];
}

const exrClamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const exrSameGeometry = (a: ExrWireGeometry, b: ExrWireGeometry) =>
  a.width === b.width &&
  a.height === b.height &&
  a.wires.length === b.wires.length &&
  a.wires.every((wire, index) => {
    const other = b.wires[index];
    return (
      other !== undefined &&
      wire.id === other.id &&
      wire.x1 === other.x1 &&
      wire.y1 === other.y1 &&
      wire.x2 === other.x2 &&
      wire.y2 === other.y2
    );
  });

interface WireRefs {
  stageRef: RefObject<HTMLDivElement | null>;
  docRef: RefObject<HTMLDivElement | null>;
  outRef: RefObject<HTMLDivElement | null>;
  quoteRefs: RefObject<Map<string, HTMLElement>>;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;

  fields: readonly ReviewField[];
  filledCount: number;
}
export function stageCoordinates(stage: HTMLElement) {
  const stageRect = stage.getBoundingClientRect();
  const width = stage.offsetWidth || stageRect.width;
  const height = stage.offsetHeight || stageRect.height;
  const sx = stageRect.width / width || 1;
  const sy = stageRect.height / height || 1;
  const local = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return {
      left: (rect.left - stageRect.left) / sx,
      right: (rect.right - stageRect.left) / sx,
      top: (rect.top - stageRect.top) / sy,
      bottom: (rect.bottom - stageRect.top) / sy,
      cy: (rect.top + rect.height / 2 - stageRect.top) / sy,
      h: rect.height / sy,
    };
  };
  return { width, height, local };
}
function collectWires(stage: HTMLElement, refs: WireRefs): ExrWireGeometry {
  const { width, height, local } = stageCoordinates(stage);
  const { docRef, outRef, fields, filledCount, quoteRefs, fieldRefs } = refs;
  const docEl = docRef.current;
  const outEl = outRef.current;
  if (!docEl || !outEl) return { width, height, wires: [] };
  const docBox = local(docEl);
  const outBox = local(outEl);
  const x1 = docBox.right;
  const x2 = outBox.left;
  const wires: ExrWire[] = [];
  if (x2 > x1) {
    fields.forEach((field, index) => {
      if (index >= filledCount || exrFieldKind(field) !== "input") return;
      const quoteEl = quoteRefs.current.get(field.id);
      const fieldEl = fieldRefs.current.get(field.id);
      if (!quoteEl || !fieldEl) return;
      const quoteBox = local(quoteEl);
      const fieldBox = local(fieldEl);
      const y1 = exrClamp(
        quoteBox.top + Math.min(quoteBox.h / 2, 10),
        docBox.top + 8,
        docBox.bottom - 8,
      );
      const y2 = exrClamp(fieldBox.cy, outBox.top + 8, outBox.bottom - 8);
      const mid = (x1 + x2) / 2;
      wires.push({
        id: field.id,
        tone: exrTone(index),
        x1,
        y1,
        x2,
        y2,
        d: `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`,
      });
    });
  }
  return { width, height, wires };
}
export function watchLayout(
  root: HTMLElement,
  targets: (HTMLElement | null)[],
  measure: () => void,
) {
  let alive = true;
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
  observer?.observe(root);
  for (const el of targets) if (el) observer?.observe(el);
  void document.fonts?.ready.then(() => {
    if (alive) measure();
  });
  root.addEventListener("scroll", measure, true);
  window.addEventListener("resize", measure);
  measure();
  return () => {
    alive = false;
    observer?.disconnect();
    root.removeEventListener("scroll", measure, true);
    window.removeEventListener("resize", measure);
  };
}
export function useExrWires({
  stageRef,
  docRef,
  outRef,
  fields,
  filledCount,
  quoteRefs,
  fieldRefs,
}: WireRefs) {
  const [geometry, setGeometry] = useState<ExrWireGeometry>({ width: 0, height: 0, wires: [] });
  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    return watchLayout(root, [docRef.current, outRef.current], () => {
      const next = collectWires(root, {
        stageRef,
        docRef,
        outRef,
        fields,
        filledCount,
        quoteRefs,
        fieldRefs,
      });
      setGeometry((prev) => (exrSameGeometry(prev, next) ? prev : next));
    });
  }, [stageRef, docRef, outRef, fields, filledCount, quoteRefs, fieldRefs]);
  return geometry;
}
export const ExrWireLayer = ({
  width,
  height,
  wires,
  selectedId,
  docId,
}: {
  width: number;
  height: number;
  wires: readonly ExrWire[];
  selectedId: string | null;
  docId: string;
}) => (
  <svg
    className="pointer-events-none absolute inset-0 z-[2] overflow-visible @max-[639px]/exr:hidden"
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    aria-hidden="true"
  >
    {wires.map((wire) => {
      const hot = selectedId === wire.id;
      return (
        <g key={`${docId}-${wire.id}`} data-tone={wire.tone}>
          <path
            data-exr-wire=""
            data-draw=""
            data-hot={hot ? "" : undefined}
            pathLength={1}
            d={wire.d}
          />
          <circle
            data-exr-port=""
            data-hot={hot ? "" : undefined}
            cx={wire.x1}
            cy={wire.y1}
            r={3}
          />
          <circle
            data-exr-port=""
            data-hot={hot ? "" : undefined}
            cx={wire.x2}
            cy={wire.y2}
            r={3}
          />
        </g>
      );
    })}
  </svg>
);
