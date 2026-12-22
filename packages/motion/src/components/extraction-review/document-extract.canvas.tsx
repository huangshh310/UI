/**
 * DocumentExtractionReview 的左侧源文档缩放画布与 SVG 折线连线层。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { DeWireGeometry } from "./document-extract.hooks.js";
import type { DeWireTone } from "./document-extract.model.js";
import type { DocumentExtractField, DocumentExtractPage } from "./document-extract.types.js";
import {
  deBoxClass,
  dePaper,
  dePaperCaption,
  deTray,
  type DeBoxVisualState,
} from "./document-extract.variants.js";

interface DocumentCanvasProps {
  page: DocumentExtractPage;
  fields: readonly DocumentExtractField[];
  boxStates: Readonly<Record<string, DeBoxVisualState>>;
  pointedId: string | null;
  trayRef: RefObject<HTMLDivElement | null>;
  onRegisterBox: (fieldId: string, el: HTMLElement | null) => void;
  ariaLabel: string;
}

function usePaperScale(paperRef: RefObject<HTMLDivElement | null>, pageWidth: number): number {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = paperRef.current;
    if (!el || pageWidth <= 0) return;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) {
        const next = width / pageWidth;
        setScale((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
      }
    };

    const raf = requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [paperRef, pageWidth]);

  return scale;
}

interface DocumentBoxesLayerProps {
  fields: readonly DocumentExtractField[];
  boxStates: Readonly<Record<string, DeBoxVisualState>>;
  pointedId: string | null;
  onRegisterBox: (fieldId: string, el: HTMLElement | null) => void;
}

function DocumentBoxesLayer({
  fields,
  boxStates,
  pointedId,
  onRegisterBox,
}: DocumentBoxesLayerProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {fields.map((field) => {
        if (!field.rect) return null;
        const state = boxStates[field.id] ?? "idle";
        return (
          <div
            key={field.id}
            ref={(el) => onRegisterBox(field.id, el)}
            data-extract-box={field.id}
            data-box-state={state}
            data-pointed={pointedId === field.id ? "true" : undefined}
            className={cn(
              "absolute rounded-[3px] transition-colors duration-(--ui-duration-fast)",
              deBoxClass(state),
            )}
            style={{
              left: `${field.rect.x}%`,
              top: `${field.rect.y}%`,
              width: `${field.rect.width}%`,
              height: `${field.rect.height}%`,
            }}
          />
        );
      })}
    </div>
  );
}

export function DocumentCanvas({
  page,
  fields,
  boxStates,
  pointedId,
  trayRef,
  onRegisterBox,
  ariaLabel,
}: DocumentCanvasProps) {
  const paperRef = useRef<HTMLDivElement | null>(null);
  const scale = usePaperScale(paperRef, page.width);
  const aspectStyle: CSSProperties = {
    aspectRatio: `${page.width} / ${page.height}`,
    maxWidth: page.width,
  };
  const innerStyle: CSSProperties = {
    width: page.width,
    height: page.height,
    transform: `scale(${scale})`,
    transformOrigin: "0 0",
  };

  return (
    <div
      ref={trayRef}
      data-slot="document-extract-canvas"
      aria-label={ariaLabel}
      className={deTray}
    >
      <div ref={paperRef} className={dePaper} style={aspectStyle}>
        <div className="pointer-events-none absolute top-0 left-0 select-none" style={innerStyle}>
          {page.node}
        </div>
        <DocumentBoxesLayer
          fields={fields}
          boxStates={boxStates}
          pointedId={pointedId}
          onRegisterBox={onRegisterBox}
        />
      </div>
      {page.caption && <p className={dePaperCaption}>{page.caption}</p>}
    </div>
  );
}

function wireStrokeColor(tone: DeWireTone): string {
  if (tone === "risk") return "var(--ui-destructive)";
  if (tone === "warn") return "var(--ui-warning)";
  return "var(--ui-trail)";
}

export function DocumentWireOverlay({ wire }: { wire: DeWireGeometry | null }) {
  if (!wire) return null;
  const stroke = wireStrokeColor(wire.tone);

  return (
    <svg
      aria-hidden="true"
      data-slot="document-extract-wire"
      data-wire-tone={wire.tone}
      width={wire.width}
      height={wire.height}
      viewBox={`0 0 ${wire.width} ${wire.height}`}
      className="pointer-events-none absolute inset-0 z-10 overflow-visible"
    >
      <path
        d={wire.d}
        fill="none"
        stroke={stroke}
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={wire.x1} cy={wire.y1} r={2.5} fill={stroke} />
      <circle cx={wire.x2} cy={wire.y2} r={2} fill={stroke} />
    </svg>
  );
}
