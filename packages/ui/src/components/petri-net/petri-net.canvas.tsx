import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { type CSSProperties, type Dispatch, useCallback, useId } from "react";
import type { PetriLayout, PetriPoint } from "./petri-net.layout.js";
import type { PetriAction, PetriState, PetriStepModel, PetriSurface } from "./petri-net.model.js";
import { PetriStep } from "./petri-net.step.js";
import type { PetriNetLabels, PetriPlace } from "./petri-net.types.js";
import { petriSurfaces } from "./petri-net.variants.js";

interface PetriBoardProps {
  layout: PetriLayout;
  state: PetriState;
  steps: Map<string, PetriStepModel>;
  surface: PetriSurface;
  labels: PetriNetLabels;
  dispatch: Dispatch<PetriAction>;
  pace: number;
  allowManualFire: boolean;
}

function PetriArcs({
  layout,
  state,
  surface,
}: Pick<PetriBoardProps, "layout" | "state" | "surface">) {
  const arrow = useId();
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full fill-none text-foreground/20">
      <defs>
        <marker id={arrow} markerWidth="4" markerHeight="5" refX="3" refY="2.5" orient="auto">
          <path d="M0 0 L4 2.5 L0 5 Z" fill="currentColor" />
        </marker>
      </defs>
      {layout.arcs.map(({ step, path, phase, place }) => {
        const moving = state.active.get(step) === phase;
        return (
          <g key={`${phase}-${step.length}-${step}-${place}`}>
            <path
              d={path}
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray={surface === "classic" ? "4 3" : undefined}
              markerEnd={`url(#${arrow})`}
              className={moving ? "text-trail/65" : undefined}
            />
            {moving && (
              <rect
                data-slot="petri-flow"
                width="5"
                height="5"
                rx="1"
                className="fill-trail-strong"
                style={{ offsetPath: `path('${path}')`, offsetDistance: "50%" }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PetriTokens({ count }: { count: number }) {
  if (count > 4) return <span className="text-[12px] font-medium tabular-nums">{count}</span>;
  return (
    <span
      style={{ color: "var(--ui-pn-token, currentColor)" }}
      className="flex max-w-[13px] flex-wrap justify-center gap-[3px]"
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="size-[5px] shrink-0 bg-current" />
      ))}
    </span>
  );
}

interface PetriPlaceProps {
  place: PetriPlace;
  count: number;
  center: PetriPoint;
  labels: PetriNetLabels;
}

function PetriPlaceNode({ place, count, center, labels }: PetriPlaceProps) {
  const title = labels.placeTitle(place.label, count);
  return (
    <figure
      title={title}
      aria-label={title}
      data-slot="petri-place"
      style={{ left: center.x, top: center.y }}
      className="absolute m-0 flex size-[28px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-card text-foreground shadow-xs ring-1 ring-border"
    >
      {place.kind === "end" ? (
        <span
          className={cn(
            "flex size-[20px] items-center justify-center rounded-full ring-1 ring-inset",
            count > 0 ? "bg-kept/10 text-success ring-kept/40" : "ring-border",
          )}
        >
          {count > 0 && <Check aria-hidden="true" className="size-3.5 stroke-[2.5]" />}
        </span>
      ) : (
        <PetriTokens count={count} />
      )}
      <figcaption className="absolute top-[34px] max-w-[88px] truncate text-center text-[12px] leading-4 text-muted-foreground">
        {place.label}
      </figcaption>
    </figure>
  );
}

// 缩放整个坐标系，保持文字、圆形库所、连线和点击区域同步。低于 62% 改用横向滚动。
function usePetriZoom(width: number) {
  return useCallback(
    (board: HTMLDivElement | null) => {
      const viewport = board?.parentElement;
      if (!board || !viewport || !width) return;
      const fit = () => {
        const scale = Math.min(1, Math.max(0.62, viewport.clientWidth / width));
        board.style.zoom = String(scale);
      };
      fit();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(fit);
      observer.observe(viewport);
      return () => observer.disconnect();
    },
    [width],
  );
}

export function PetriBoard(props: PetriBoardProps) {
  const { layout, steps, state, surface, labels, pace, dispatch, allowManualFire } = props;
  const fit = usePetriZoom(layout.width);
  const style = { width: layout.width, height: layout.height, "--ui-petri-pace": `${pace}ms` };
  if (!layout.width) {
    return <p className="m-0 p-5 text-center text-muted-foreground">{labels.empty}</p>;
  }
  return (
    <fieldset
      data-slot="petri-board"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏时键盘用户需横向滚动画布
      tabIndex={0}
      aria-label={labels.boardAria}
      className={cn(
        "m-0 min-w-0 overflow-x-auto overscroll-x-contain border-0 p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        petriSurfaces[surface].board,
      )}
    >
      <div className="relative mx-auto" style={style as CSSProperties} ref={fit}>
        <PetriArcs layout={layout} state={state} surface={surface} />
        {Array.from(layout.byId, ([id, place]) => (
          <PetriPlaceNode
            key={id}
            center={layout.center(place)}
            place={place}
            count={state.tokens.get(id) ?? 0}
            labels={labels}
          />
        ))}
        {Array.from(steps, ([id, step]) => (
          <PetriStep
            key={id}
            step={step}
            surface={surface}
            layout={layout}
            state={state}
            labels={labels}
            onStart={allowManualFire ? () => dispatch({ type: "start", step }) : undefined}
          />
        ))}
      </div>
    </fieldset>
  );
}
