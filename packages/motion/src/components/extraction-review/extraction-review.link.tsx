import { stageCoordinates, watchLayout } from "./extraction-review.wires.js";
/**
 * ExtractionReview 的字段—详情连线：将选中的已抽取字段连到右侧详情卡片。
 */
import { useEffect, useState, type RefObject } from "react";
import { exrTone, type ExrTone } from "./extraction-review.model.js";
import type { ReviewField } from "./extraction-review.types.js";

interface ExrLinkGeometry {
  width: number;
  height: number;
  d?: string;
  tone?: ExrTone;
  fieldId?: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
}

interface LinkRefs {
  mainRef: RefObject<HTMLDivElement | null>;
  outCardRef: RefObject<HTMLDivElement | null>;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
  detailRef: RefObject<HTMLDivElement | null>;

  fields: readonly ReviewField[];
  filledCount: number;
  selectedId: string | null;
}
function measureLink(
  main: HTMLElement,
  { outCardRef, detailRef, fieldRefs, selectedId, fields, filledCount }: LinkRefs,
): ExrLinkGeometry {
  const { width, height, local } = stageCoordinates(main);
  const blank = { width, height };
  if (!selectedId) return blank;
  const fieldEl = fieldRefs.current.get(selectedId);
  const out = outCardRef.current;
  const detail = detailRef.current;
  const index = fields.findIndex((field) => field.id === selectedId);
  if (index < 0 || index >= filledCount || !fieldEl || !out || !detail) return blank;
  const x1 = local(out).right;
  const y1 = local(fieldEl).cy;
  const { left: x2, cy: y2 } = local(detail);
  if (x2 <= x1) return blank;
  const mid = (x1 + x2) / 2;
  const d =
    "M" + x1 + " " + y1 + " C" + mid + " " + y1 + " " + mid + " " + y2 + " " + x2 + " " + y2;
  return { width, height, x1, y1, x2, y2, fieldId: selectedId, tone: exrTone(index), d };
}
export function useExrLink({
  mainRef,
  outCardRef,
  detailRef,
  fieldRefs,
  selectedId,
  fields,
  filledCount,
}: LinkRefs) {
  const [geometry, setGeometry] = useState<ExrLinkGeometry>({ width: 0, height: 0 });
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    return watchLayout(main, [outCardRef.current, detailRef.current], () => {
      const next = measureLink(main, {
        mainRef,
        outCardRef,
        detailRef,
        fieldRefs,
        selectedId,
        fields,
        filledCount,
      });
      setGeometry((prev) =>
        prev.width === next.width &&
        prev.height === next.height &&
        prev.d === next.d &&
        prev.fieldId === next.fieldId
          ? prev
          : next,
      );
    });
  }, [mainRef, outCardRef, detailRef, fieldRefs, selectedId, fields, filledCount]);
  return geometry;
}
export const ExrLinkLayer = ({ geometry, docId }: { geometry: ExrLinkGeometry; docId: string }) => (
  <svg
    className="pointer-events-none absolute inset-0 z-[2] overflow-visible @max-[860px]/exr:hidden"
    width={geometry.width}
    height={geometry.height}
    viewBox={`0 0 ${geometry.width} ${geometry.height}`}
    aria-hidden="true"
  >
    {geometry.d &&
    geometry.x1 !== undefined &&
    geometry.y1 !== undefined &&
    geometry.x2 !== undefined &&
    geometry.y2 !== undefined ? (
      <g key={`${docId}-${geometry.fieldId}`} data-tone={geometry.tone}>
        <path data-exr-link-path="" data-draw="" data-hot="" pathLength={1} d={geometry.d} />
        <circle data-exr-port="" data-hot="" cx={geometry.x1} cy={geometry.y1} r={3} />
        <circle data-exr-port="" data-hot="" cx={geometry.x2} cy={geometry.y2} r={3} />
      </g>
    ) : null}
  </svg>
);
