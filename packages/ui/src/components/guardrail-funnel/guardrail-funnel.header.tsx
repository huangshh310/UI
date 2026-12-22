import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type { GuardrailRangeOption, GuardrailSurface } from "./guardrail-funnel.types.js";
import { guardrailSurfaceClasses } from "./guardrail-funnel.variants.js";

const AGENT_PIXELS = [
  { x: 1, y: 1, delay: "0s" },
  { x: 5, y: 1, delay: "0.4s" },
  { x: 9, y: 1, delay: "0.9s" },
  { x: 1, y: 5, delay: "0.6s" },
  { x: 5, y: 5, delay: "0.2s" },
  { x: 9, y: 5, delay: "1.1s" },
  { x: 3, y: 9, delay: "0.8s" },
  { x: 7, y: 9, delay: "0.3s" },
];

function GuardrailAgentBadge({ agent, live }: { agent: string; live: boolean }) {
  return (
    <span
      data-slot="guardrail-agent"
      className="inline-flex max-w-[180px] items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-[12px] leading-4 font-medium text-muted-foreground ring-1 ring-border/70"
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 fill-trail-strong">
        {AGENT_PIXELS.map((dot, index) => (
          <rect
            key={index}
            x={dot.x}
            y={dot.y}
            width={2.2}
            height={2.2}
            rx={0.5}
            data-slot="guardrail-agent-pixel"
            data-live={live ? "true" : undefined}
            style={live ? { animationDelay: dot.delay } : undefined}
          />
        ))}
      </svg>
      <span className="truncate">{agent}</span>
    </span>
  );
}

function GuardrailRangeSwitch({
  ranges,
  rangeGroupLabel,
  selectedRangeId,
  surface,
  onSelectRange,
}: {
  ranges: readonly GuardrailRangeOption[];
  rangeGroupLabel: string;
  selectedRangeId?: string;
  surface: GuardrailSurface;
  onSelectRange: (rangeId: string) => void;
}) {
  const surfaceStyle = guardrailSurfaceClasses[surface];
  return (
    <div
      role="radiogroup"
      aria-label={rangeGroupLabel}
      data-slot="guardrail-ranges"
      className={surfaceStyle.rangeTrack}
    >
      {ranges.map((item) => {
        const checked = item.id === selectedRangeId;
        return (
          <button
            key={item.id}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段胶囊时间切换器，原生 radio 输入框无法直接呈现无圆点分段按钮
            role="radio"
            aria-checked={checked}
            onClick={() => onSelectRange(item.id)}
            className={cn(
              "m-0 inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2 font-sans text-[12px] leading-4 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              checked ? surfaceStyle.rangeActive : surfaceStyle.rangeIdle,
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface GuardrailHeaderProps {
  headingId: string;
  title: ReactNode;
  agent?: string;
  live: boolean;
  liveLabel: string;
  rangeGroupLabel: string;
  surface: GuardrailSurface;
  ranges?: readonly GuardrailRangeOption[];
  selectedRangeId?: string;
  onSelectRange: (rangeId: string) => void;
}

function GuardrailLiveBadge({ liveLabel }: { liveLabel: string }) {
  return (
    <span
      data-slot="guardrail-live"
      className="inline-flex items-center gap-1.5 text-[12px] leading-4 font-medium text-muted-foreground"
    >
      <span
        data-slot="guardrail-live-dot"
        aria-hidden="true"
        className="size-1.5 rounded-full bg-kept"
      />
      <span className="@max-[430px]:sr-only">{liveLabel}</span>
    </span>
  );
}

export function GuardrailHeader(props: GuardrailHeaderProps) {
  const {
    headingId,
    title,
    agent,
    live,
    liveLabel,
    rangeGroupLabel,
    surface,
    ranges,
    selectedRangeId,
  } = props;

  return (
    <header
      data-slot="guardrail-header"
      className="mb-3 flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2
          id={headingId}
          className="m-0 truncate text-[15px] leading-5 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        {agent && <GuardrailAgentBadge agent={agent} live={live} />}
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {live && <GuardrailLiveBadge liveLabel={liveLabel} />}
        {ranges && ranges.length > 0 && (
          <GuardrailRangeSwitch
            ranges={ranges}
            rangeGroupLabel={rangeGroupLabel}
            selectedRangeId={selectedRangeId}
            surface={surface}
            onSelectRange={props.onSelectRange}
          />
        )}
      </div>
    </header>
  );
}
