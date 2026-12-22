import { cn } from "@matt-ui/utils";
import {
  CheckCircle2,
  EyeOff,
  FileCheck2,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { KeyboardEvent } from "react";
import { formatGuardrailPercent, type GuardrailStageGeometry } from "./guardrail-funnel.model.js";
import type { GuardrailTone } from "./guardrail-funnel.types.js";
import { guardrailToneClasses } from "./guardrail-funnel.variants.js";

function DefaultStageIcon({ tone }: { tone: GuardrailTone }) {
  switch (tone) {
    case "neutral":
      return <Inbox aria-hidden="true" className="size-4 shrink-0" />;
    case "success":
      return <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />;
    case "rose":
      return <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />;
    case "violet":
      return <EyeOff aria-hidden="true" className="size-4 shrink-0" />;
    case "orange":
      return <Wrench aria-hidden="true" className="size-4 shrink-0" />;
    case "amber":
      return <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />;
    case "danger":
      return <ShieldAlert aria-hidden="true" className="size-4 shrink-0" />;
  }
}

function FunnelConnector({ passWidth, nextWidth }: { passWidth: number; nextWidth: number }) {
  const topInset = (100 - passWidth) / 2;
  const bottomInset = (100 - nextWidth) / 2;
  return (
    <div
      className="pointer-events-none absolute top-[52%] right-0 left-0 h-[calc(100%-6px)] bg-gradient-to-b from-trail/12 to-trail/5 dark:from-trail/16 dark:to-trail/6"
      style={{
        clipPath: `polygon(${topInset}% 0%, ${100 - topInset}% 0%, ${100 - bottomInset}% 100%, ${bottomInset}% 100%)`,
      }}
    />
  );
}

function FunnelPassBar({ item, index }: { item: GuardrailStageGeometry; index: number }) {
  const palette = guardrailToneClasses[item.tone];
  const innerRatio = item.entryWidth > 0 ? (item.passWidth / item.entryWidth) * 100 : 100;

  return (
    <span
      data-slot="guardrail-pass"
      className={cn(
        "relative flex h-full items-center justify-center overflow-hidden rounded-[6px] ring-1 ring-inset transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        palette.band,
      )}
      style={{ width: `${Math.min(100, Math.max(0, innerRatio))}%` }}
    >
      <span
        data-slot="guardrail-sheen"
        className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/55 to-transparent dark:via-white/18"
        style={{ animationDelay: `${index * 0.32}s` }}
      />
      {item.changed > 0 && (
        <span
          data-slot="guardrail-changed"
          className={cn(
            "relative z-1 h-2.5 rounded-[4px] ring-1 ring-inset transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
            palette.changed,
          )}
          style={{ width: `${item.changedWidth}%` }}
        />
      )}
    </span>
  );
}

function FunnelBandGraphic({ item, index }: { item: GuardrailStageGeometry; index: number }) {
  const palette = guardrailToneClasses[item.tone];
  const hasBlocked = item.blocked > 0 && item.entryWidth > item.passWidth;

  return (
    <div
      aria-hidden="true"
      data-slot="guardrail-graphic"
      className="relative flex h-full w-full items-center justify-center"
    >
      {item.nextEntryWidth !== null && (
        <FunnelConnector passWidth={item.passWidth} nextWidth={item.nextEntryWidth} />
      )}
      <div
        data-slot="guardrail-band"
        className="relative z-1 flex h-[22px] items-center justify-center transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
        style={{ width: `${item.entryWidth}%`, animationDelay: `${index * 45}ms` }}
      >
        {hasBlocked && (
          <span
            data-slot="guardrail-wing"
            className={cn("absolute inset-0 rounded-[6px] ring-1 ring-inset", palette.wing)}
          />
        )}
        <FunnelPassBar item={item} index={index} />
      </div>
    </div>
  );
}

function GuardrailStageMeta({ item }: { item: GuardrailStageGeometry }) {
  const palette = guardrailToneClasses[item.tone];
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className={cn("mt-0.5 shrink-0", palette.icon)}>
        {item.stage.icon ?? <DefaultStageIcon tone={item.tone} />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] leading-4.5 font-medium text-foreground">
          {item.stage.label}
        </span>
        {item.subtitle && (
          <span className="truncate text-[11.5px] leading-4 text-muted-foreground tabular-nums">
            {item.subtitle}
          </span>
        )}
      </span>
    </div>
  );
}

function GuardrailStageRow({
  item,
  index,
  optionId,
  isSelected,
  isPreviewFocused,
  formatValue,
  onSelect,
}: {
  item: GuardrailStageGeometry;
  index: number;
  optionId: string;
  isSelected: boolean;
  isPreviewFocused: boolean;
  formatValue: (value: number) => string;
  onSelect: () => void;
}) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- WAI-ARIA Listbox + aria-activedescendant 模式由外层 listbox 统一处理键盘导航
    <div
      id={optionId}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 阶段行包含自定义漏斗图形与多列数据，原生 option 元素无法承载
      role="option"
      tabIndex={-1}
      aria-selected={isSelected}
      data-slot="guardrail-stage"
      data-selected={isSelected ? "true" : undefined}
      data-active={isPreviewFocused ? "true" : undefined}
      onClick={onSelect}
      className={cn(
        "grid min-h-[46px] min-w-0 cursor-pointer grid-cols-[minmax(122px,1.08fr)_minmax(112px,1.25fr)_minmax(64px,auto)] items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors duration-(--ui-duration-fast) select-none motion-reduce:transition-none @max-[430px]:grid-cols-[minmax(0,1fr)_minmax(56px,0.8fr)_auto] @max-[430px]:gap-2 @max-[430px]:px-1.5",
        isSelected ? "bg-muted/85" : "hover:bg-muted/45",
        isPreviewFocused && "ring-1.5 ring-ring ring-inset",
      )}
    >
      <GuardrailStageMeta item={item} />
      <FunnelBandGraphic item={item} index={index} />
      <div className="flex shrink-0 flex-col items-end text-right tabular-nums">
        <span className="text-[13px] leading-4.5 font-semibold text-foreground">
          {formatValue(item.passed)}
        </span>
        <span className="text-[11.5px] leading-4 text-muted-foreground">
          {formatGuardrailPercent(item.passRate)}
        </span>
      </div>
    </div>
  );
}

function handleStageListKey(
  event: KeyboardEvent<HTMLDivElement>,
  geometry: readonly GuardrailStageGeometry[],
  activeIndex: number,
  onFocusStage: (id: string | undefined) => void,
  onSelectStage: (id: string) => void,
  onResetPreview: () => void,
) {
  if (geometry.length === 0) return;
  const moveMap: Record<string, number> = {
    ArrowDown: Math.min(geometry.length - 1, activeIndex + 1),
    ArrowUp: Math.max(0, activeIndex - 1),
    Home: 0,
    End: geometry.length - 1,
  };
  if (Object.hasOwn(moveMap, event.key)) {
    event.preventDefault();
    onFocusStage(geometry[moveMap[event.key]!]?.stage.id);
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const target = geometry[activeIndex]?.stage.id;
    if (target) onSelectStage(target);
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    onResetPreview();
  }
}

export interface GuardrailStageListProps {
  listboxId: string;
  headingId: string;
  geometry: readonly GuardrailStageGeometry[];
  selectedStageId: string | undefined;
  activeStageId: string | undefined;
  formatValue: (value: number) => string;
  onSelectStage: (stageId: string) => void;
  onFocusStage: (stageId: string | undefined) => void;
  onResetPreview: () => void;
}

export function GuardrailStageList(props: GuardrailStageListProps) {
  const { listboxId, headingId, geometry, selectedStageId, activeStageId, formatValue } = props;
  const activeIndex = Math.max(
    0,
    geometry.findIndex((item) => item.stage.id === activeStageId),
  );

  return (
    <div
      id={listboxId}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 漏斗阶段列表包含图形与多列统计，原生 select 无法承载自定义交互内容
      role="listbox"
      aria-labelledby={headingId}
      aria-activedescendant={activeStageId ? `${listboxId}-opt-${activeStageId}` : undefined}
      tabIndex={0}
      onKeyDown={(e) =>
        handleStageListKey(
          e,
          geometry,
          activeIndex,
          props.onFocusStage,
          props.onSelectStage,
          props.onResetPreview,
        )
      }
      onBlur={props.onResetPreview}
      data-slot="guardrail-stages"
      className="flex flex-col gap-0.5 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card"
    >
      {geometry.map((item, index) => (
        <GuardrailStageRow
          key={item.stage.id}
          item={item}
          index={index}
          optionId={`${listboxId}-opt-${item.stage.id}`}
          isSelected={item.stage.id === selectedStageId}
          isPreviewFocused={item.stage.id === activeStageId && item.stage.id !== selectedStageId}
          formatValue={formatValue}
          onSelect={() => props.onSelectStage(item.stage.id)}
        />
      ))}
    </div>
  );
}
