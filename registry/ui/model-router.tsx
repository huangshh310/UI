// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Check, ChevronDown, Loader2 } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const modelRouterSurfaceStyles: Record<
  ModelRouterSurface,
  {
    root: string;
    envBadge: string;
    deltaGood: string;
    deltaBad: string;
    tabActive: string;
    tabIdle: string;
    fallbackBar: string;
    selectBtn: string;
    menu: string;
    menuItem: string;
    revertBtn: string;
    deployBtn: string;
  }
> = {
  clean: {
    root: "bg-card text-foreground",
    envBadge: "rounded-[6px] bg-muted/60 text-muted-foreground",
    deltaGood: "rounded-[5px]",
    deltaBad: "rounded-[5px]",
    tabActive: "rounded-[6px] bg-muted text-foreground",
    tabIdle: "rounded-[6px] bg-transparent text-muted-foreground hover:text-foreground",
    fallbackBar: "rounded-[10px] bg-muted/50",
    selectBtn: "rounded-[7px] bg-card text-foreground hover:bg-muted/70",
    menu: "rounded-[10px] bg-popover text-popover-foreground",
    menuItem: "rounded-[6px]",
    revertBtn: "rounded-[8px] text-muted-foreground hover:bg-muted hover:text-foreground",
    deployBtn: "rounded-[8px] bg-foreground text-background",
  },
  classic: {
    root: "bg-card text-foreground",
    envBadge: "rounded-full bg-muted text-muted-foreground",
    deltaGood: "rounded-full",
    deltaBad: "rounded-full",
    tabActive: "rounded-full bg-muted text-foreground",
    tabIdle: "rounded-full bg-transparent text-muted-foreground hover:text-foreground",
    fallbackBar: "rounded-[14px] bg-muted/65",
    selectBtn: "rounded-full bg-card text-foreground hover:bg-accent/70",
    menu: "rounded-[14px] bg-popover text-popover-foreground",
    menuItem: "rounded-[8px]",
    revertBtn: "rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
    deployBtn: "rounded-full bg-foreground text-background",
  },
};

export const modelRouterStyles = `
[data-slot="model-router"] {
  --mr-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  --mr-morph: cubic-bezier(0.65, 0, 0.35, 1);
  --mr-live: #2fb36a;
  --mr-good: #1a7f45;
  --mr-good-bg: rgba(31, 168, 85, 0.11);
  --mr-bad: #c2341f;
  --mr-bad-bg: rgba(240, 68, 56, 0.11);
  --mr-warn: #e8b000;
  --mr-blue: #0060e2;
  --mr-line: rgba(19, 20, 24, 0.08);
  position: relative;
  width: 100%;
  container-type: inline-size;
  border-radius: 14px;
  padding: 16px 18px 14px;
  font-size: 13px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 0.5px rgba(19, 20, 24, 0.08), 0 1px 1px -1px rgba(19, 20, 24, 0.1), 0 1px 2px 0 rgba(19, 20, 24, 0.05);
}
[data-slot="model-router"][data-surface="classic"] {
  border-radius: 16px;
  padding: 18px 20px 16px;
  font-size: 14px;
  box-shadow: 0 0 0 1px rgba(19, 20, 24, 0.08), 0 1px 2px rgba(19, 20, 24, 0.05);
}
.dark [data-slot="model-router"],
[data-theme="dark"] [data-slot="model-router"] {
  --mr-good: #6fd49a;
  --mr-good-bg: rgba(95, 200, 138, 0.15);
  --mr-bad: #ff8a80;
  --mr-bad-bg: rgba(240, 68, 56, 0.16);
  --mr-blue: #4d8dff;
  --mr-line: rgba(255, 255, 255, 0.1);
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.09), 0 1px 2px rgba(0, 0, 0, 0.45);
}
[data-slot="model-router-env"] {
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-env"] [data-slot="model-router-dot"] {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--mr-live) 18%, transparent);
}
[data-slot="model-router-cost-row"] {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
}
[data-slot="model-router"][data-surface="classic"] [data-slot="model-router-cost-row"] {
  flex-direction: column;
  gap: 10px;
}
[data-slot="model-router-price"] {
  font-size: 22px;
  line-height: 30px;
  letter-spacing: -0.02em;
  font-weight: 600;
}
[data-slot="model-router-delta"][data-dir="down"] { color: var(--mr-good); background: var(--mr-good-bg); }
[data-slot="model-router-delta"][data-dir="up"] { color: var(--mr-bad); background: var(--mr-bad-bg); }
[data-slot="model-router-tab"] { height: 26px; padding: 0 10px; font-size: 12px; max-width: 150px; }
[data-slot="model-router-flow"] { position: relative; width: 100%; margin: 14px 0 6px; }
[data-slot="model-router-flow"] svg { display: block; width: 100%; overflow: visible; }
[data-slot="model-router-route"] { transition: opacity 200ms ease; }
[data-slot="model-router-band"] {
  fill: none;
  stroke: color-mix(in srgb, var(--mr-c) 12%, transparent);
  stroke-linecap: round;
  transition: stroke-width 700ms var(--mr-morph);
}
[data-slot="model-router-line"] {
  fill: none;
  stroke: color-mix(in srgb, var(--mr-c) 38%, transparent);
  stroke-width: 1.25;
}
[data-slot="model-router-end"] {
  fill: var(--mr-c);
  stroke: var(--ui-card, var(--card, #ffffff));
  stroke-width: 1.5;
}
[data-slot="model-router-port"] {
  fill: var(--ui-card, var(--card, #ffffff));
  stroke: var(--ui-muted-foreground, var(--muted-foreground, rgba(0, 0, 0, 0.45)));
  stroke-width: 1.5;
}
[data-slot="model-router-streak"] {
  pointer-events: none;
  filter: drop-shadow(0 0 2.5px color-mix(in srgb, currentColor 70%, transparent));
}
[data-slot="model-router-streak"] > path {
  fill: none;
  stroke-width: 2.75;
  stroke-opacity: 0.14;
  stroke-linecap: butt;
}
[data-slot="model-router-flow"][data-hover="true"] [data-slot="model-router-route"]:not([data-on="true"]) { opacity: 0.3; }
[data-slot="model-router-flow"][data-hover="true"] [data-slot="model-router-label"]:not([data-on="true"]) { opacity: 0.3; }
[data-slot="model-router-table"] { width: 100%; border-collapse: collapse; table-layout: auto; }
[data-slot="model-router-table"] th,
[data-slot="model-router-table"] td {
  padding: 0 0 0 12px;
  font-weight: 400;
  text-align: right;
  white-space: nowrap;
}
[data-slot="model-router-table"] thead th { height: 28px; font-size: 11px; }
[data-slot="model-router-table"] thead th:first-child { font-size: 13px; font-weight: 500; }
[data-slot="model-router-table"] th:first-child { width: 100%; max-width: 0; padding: 0; text-align: left; }
[data-slot="model-router-table"] tbody tr { height: 32px; transition: opacity 200ms ease; }
[data-slot="model-router-table"][data-hover="true"] tbody tr:not([data-on="true"]) { opacity: 0.35; }
[data-slot="model-router-roll"] {
  display: inline-grid;
  vertical-align: bottom;
  overflow: hidden;
  justify-items: end;
}
[data-slot="model-router-price"] [data-slot="model-router-roll"] {
  justify-items: start;
}
[data-slot="model-router-table"] [data-slot="model-router-roll"] {
  min-width: 30px;
}
[data-slot="model-router-roll"] > span {
  grid-area: 1 / 1;
  white-space: nowrap;
}
[data-slot="model-router-share-track"] { width: 28px; height: 4px; border-radius: 2px; overflow: hidden; }
[data-slot="model-router-share-fill"] {
  display: block;
  height: 100%;
  border-radius: 2px;
  transition: width 700ms var(--mr-morph);
}
[data-slot="model-router-fallback"] {
  min-height: 42px;
  padding: 8px 10px;
  margin-top: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-fallback-rules"][data-off="true"] { opacity: 0.5; }
[data-slot="model-router-switch"] {
  width: 28px;
  height: 16px;
  border-radius: 999px;
  transition: background-color 200ms ease;
}
[data-slot="model-router-switch"][aria-checked="true"] { background: var(--mr-blue); }
[data-slot="model-router-switch-thumb"] {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  transition: transform 220ms var(--mr-ease);
}
[data-slot="model-router-switch"][aria-checked="true"] [data-slot="model-router-switch-thumb"] {
  transform: translateX(12px);
}
[data-slot="model-router-select-btn"] {
  height: 26px;
  padding: 0 8px;
  font-size: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-menu"] {
  position: absolute;
  bottom: calc(100% + 6px);
  z-index: var(--ui-z-popover, 500);
  min-width: 224px;
  padding: 4px;
  box-shadow: 0 0 0 0.5px rgba(19, 20, 24, 0.09), 0 2px 6px -1px rgba(19, 20, 24, 0.06), 0 14px 32px -8px rgba(19, 20, 24, 0.18);
}
.dark [data-slot="model-router-menu"],
[data-theme="dark"] [data-slot="model-router-menu"] {
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 16px 40px -8px rgba(0, 0, 0, 0.72);
}
[data-slot="model-router-foot"] { min-height: 30px; margin-top: 12px; }
[data-slot="model-router-deploy"],
[data-slot="model-router-revert"] { height: 30px; padding: 0 12px; font-size: 12px; }
[data-slot="model-router-deploy"][aria-disabled="true"] { opacity: 0.35; cursor: not-allowed; }
[data-slot="model-router-dot"][data-state="live"] { background: var(--mr-live); }
[data-slot="model-router-dot"][data-state="dirty"] { background: var(--mr-warn); }
[data-slot="model-router-dot"][data-state="deploying"] { background: var(--mr-blue); }
@container (max-width: 440px) {
  [data-slot="model-router-cost-row"] { flex-direction: column; gap: 10px; }
  [data-slot="model-router-p95"] { display: none; }
}
@container (max-width: 380px) {
  [data-slot="model-router-select-name"] { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-mr-roll-in {
    from { opacity: 0; transform: translateY(70%); filter: blur(2px); }
  }
  @keyframes matt-mr-roll-out {
    to { opacity: 0; transform: translateY(-70%); filter: blur(2px); }
  }
  @keyframes matt-mr-menu {
    from { opacity: 0; transform: translateY(4px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes matt-mr-pulse {
    50% { opacity: 0.35; }
  }
  @keyframes matt-mr-spin {
    to { transform: rotate(360deg); }
  }
  [data-slot="model-router-roll"] > span[data-in] {
    animation: matt-mr-roll-in 460ms var(--mr-morph) both;
  }
  [data-slot="model-router-roll"] > span[data-out] {
    animation: matt-mr-roll-out 460ms var(--mr-morph) both;
  }
  [data-slot="model-router-menu"] { animation: matt-mr-menu 160ms var(--mr-ease) both; }
  [data-slot="model-router-dot"][data-state="deploying"] { animation: matt-mr-pulse 900ms ease-in-out infinite; }
  [data-slot="model-router-spin"] { animation: matt-mr-spin 800ms linear infinite; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="model-router"] *,
  [data-slot="model-router"] *::before,
  [data-slot="model-router"] *::after {
    animation: none !important;
    transition: none !important;
  }
}`;
export type ModelRouterSurface = "clean" | "classic";

export interface RouterModel {
  id: string;
  name: string;
  provider?: string;
  logo?: ReactNode;
  color?: string;
  /** P95 延迟（单位：秒） */
  p95: number;
  /** 每 1K tokens 价格（单位：美元） */
  cost: number;
}

export interface RouterStrategy {
  id: string;
  label: string;
  /** 按模型 ID 映射的流量权重，组件自动归一化为 100% */
  shares?: Record<string, number>;
}

export interface RouterFallback {
  enabled: boolean;
  from: string;
  to: string;
}

export interface RouterPolicy {
  strategy: string;
  fallback: RouterFallback;
}

export interface ModelRouterProps extends Omit<ComponentProps<"section">, "onChange" | "title"> {
  models: readonly RouterModel[];
  strategies: readonly RouterStrategy[];
  live: RouterPolicy;
  version?: number;
  environment?: string;
  onDeploy?: (policy: RouterPolicy) => void | Promise<void>;
  onChange?: (policy: RouterPolicy) => void;
  title?: string;
  surface?: ModelRouterSurface;
  currencySymbol?: string;
}
function stepStrategyFocus(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  strategies: readonly RouterStrategy[],
  onChange: (id: string) => void,
  btnRefs: React.RefObject<(HTMLButtonElement | null)[]>,
) {
  const delta =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
  if (delta === 0 || strategies.length === 0) return;
  event.preventDefault();
  const nextIndex = (index + delta + strategies.length) % strategies.length;
  const next = strategies[nextIndex];
  if (!next) return;
  onChange(next.id);
  btnRefs.current[nextIndex]?.focus();
}

function StrategyRadioGroup(props: {
  strategies: readonly RouterStrategy[];
  value: string;
  surface: ModelRouterSurface;
  onChange: (id: string) => void;
}) {
  const { strategies, value, surface, onChange } = props;
  const styles = modelRouterSurfaceStyles[surface];
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div role="radiogroup" aria-label="路由策略" className="flex flex-wrap items-center gap-0.5">
      {strategies.map((strategy, index) => {
        const checked = strategy.id === value;
        return (
          <button
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 策略分段控件采用单 Tab 停靠点 button[role=radio]
            role="radio"
            key={strategy.id}
            ref={(node) => {
              btnRefs.current[index] = node;
            }}
            type="button"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-slot="model-router-tab"
            title={strategy.label}
            onClick={() => onChange(strategy.id)}
            onKeyDown={(event) => stepStrategyFocus(event, index, strategies, onChange, btnRefs)}
            className={cn(
              "inline-flex cursor-pointer items-center truncate border-0 font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
              checked ? styles.tabActive : styles.tabIdle,
            )}
          >
            <span className="truncate">{strategy.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function RouterCardHeader(props: {
  headingId: string;
  title: string;
  environment?: string;
  surface: ModelRouterSurface;
}) {
  const styles = modelRouterSurfaceStyles[props.surface];
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 id={props.headingId} className="m-0 truncate text-[13px] font-semibold text-foreground">
        {props.title}
      </h3>
      {props.environment && (
        <span
          data-slot="model-router-env"
          title={props.environment}
          className={cn("inline-flex max-w-40 items-center gap-1.5 truncate", styles.envBadge)}
        >
          <span
            aria-hidden="true"
            data-slot="model-router-dot"
            data-state="live"
            className="inline-block size-1.5 shrink-0 rounded-full"
          />
          <span className="truncate">{props.environment}</span>
        </span>
      )}
    </div>
  );
}

interface RouterCostHeaderProps {
  strategies: readonly RouterStrategy[];
  surface: ModelRouterSurface;
  currencySymbol: string;
  controller: ModelRouterController;
}

interface RouterFooterBarProps {
  environment?: string;
  surface: ModelRouterSurface;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}

function CostDeltaTag({
  delta,
  isDirty,
  surface,
}: {
  delta: number | null;
  isDirty: boolean;
  surface: ModelRouterSurface;
}) {
  const styles = modelRouterSurfaceStyles[surface];
  if (delta === null) {
    return <span>· {isDirty ? "未保存变更" : "线上策略"}</span>;
  }
  return (
    <span
      data-slot="model-router-delta"
      data-dir={delta > 0 ? "up" : "down"}
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium leading-none",
        delta > 0 ? styles.deltaBad : styles.deltaGood,
      )}
    >
      {delta > 0 ? `+${delta}%` : `${delta}%`} 较线上
    </span>
  );
}

function RouterCostHeader(props: RouterCostHeaderProps) {
  const { strategies, surface, currencySymbol, controller } = props;
  const priceText = formatTokenPrice(controller.draftCost, currencySymbol);

  return (
    <div data-slot="model-router-cost-row">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
          <span>综合成本</span>
          <CostDeltaTag
            delta={controller.deltaPercent}
            isDirty={controller.isDirty}
            surface={surface}
          />
        </div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <b data-slot="model-router-price" className="inline-block text-foreground">
            <RollingValue value={priceText} />
          </b>
          <span className="text-[12px] text-muted-foreground">/ 1K tokens</span>
        </div>
      </div>
      <StrategyRadioGroup
        strategies={strategies}
        value={controller.draft.strategy}
        surface={surface}
        onChange={controller.selectStrategy}
      />
    </div>
  );
}

function resolveFootCopy(
  state: RouterDeployState,
  version: number,
  environment: string | undefined,
): { dot: "live" | "dirty" | "deploying"; text: string; button: string } {
  const envSuffix = environment ? ` ${environment}` : "";
  if (state === "deploying") {
    return { dot: "deploying", text: `策略 v${version} · 部署中…`, button: "部署中" };
  }
  if (state === "dirty") {
    return { dot: "dirty", text: `策略 v${version} · 未保存变更`, button: "部署策略" };
  }
  if (state === "deployed") {
    return { dot: "live", text: `策略 v${version} · 已部署至${envSuffix}`, button: "已部署" };
  }
  return { dot: "live", text: `策略 v${version} · 线上运行中${envSuffix}`, button: "部署策略" };
}

function FooterActions(props: {
  buttonLabel: string;
  surface: ModelRouterSurface;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const { buttonLabel, surface, controller, deployBtnRef } = props;
  const styles = modelRouterSurfaceStyles[surface];
  const deployDisabled = !controller.isDirty || controller.deployState === "deploying";

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {controller.isDirty && controller.deployState !== "deploying" && (
        <button
          type="button"
          data-slot="model-router-revert"
          onClick={controller.revert}
          className={cn(
            "inline-flex cursor-pointer items-center border-0 bg-transparent font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            styles.revertBtn,
          )}
        >
          撤销
        </button>
      )}
      <button
        ref={deployBtnRef}
        type="button"
        aria-disabled={deployDisabled}
        data-slot="model-router-deploy"
        onClick={() => void controller.deploy()}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 border-0 font-medium outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring",
          styles.deployBtn,
        )}
      >
        {controller.deployState === "deploying" && (
          <Loader2 aria-hidden="true" data-slot="model-router-spin" className="size-3.5" />
        )}
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
}

function RouterFooterBar(props: RouterFooterBarProps) {
  const { environment, surface, controller, deployBtnRef } = props;
  const copy = resolveFootCopy(controller.deployState, controller.version, environment);

  return (
    <div
      data-slot="model-router-foot"
      className="flex flex-wrap items-center justify-between gap-2 text-[12px]"
    >
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <span
          aria-hidden="true"
          data-slot="model-router-dot"
          data-state={copy.dot}
          className="inline-block size-1.5 shrink-0 rounded-full"
        />
        <span className="truncate" title={copy.text}>
          {copy.text}
        </span>
      </div>
      <FooterActions
        buttonLabel={copy.button}
        surface={surface}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
    </div>
  );
}
interface FallbackMenuOptionProps {
  id: string;
  model: RouterModel;
  index: number;
  selected: boolean;
  active: boolean;
  surface: ModelRouterSurface;
  currencySymbol: string;
  onHover: () => void;
  onPick: () => void;
}

interface FallbackMenuListProps {
  baseId: string;
  heading: string;
  value: string;
  activeIndex: number;
  models: readonly RouterModel[];
  surface: ModelRouterSurface;
  currencySymbol: string;
  alignRight?: boolean;
  listRef: RefObject<HTMLDivElement | null>;
  onHover: (index: number) => void;
  onPick: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

function FallbackMenuOption(props: FallbackMenuOptionProps) {
  const { id, model, index, selected, active, surface, currencySymbol, onHover, onPick } = props;
  const styles = modelRouterSurfaceStyles[surface];
  const color = resolveModelColor(model, index);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- 键盘由父级 listbox 与 aria-activedescendant 管理
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 富内容模型菜单选项
      role="option"
      id={id}
      aria-selected={selected}
      onPointerEnter={onHover}
      onClick={onPick}
      className={cn(
        "flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-[12px]",
        styles.menuItem,
        active && "bg-muted",
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2 truncate font-medium text-foreground">
        <RouterModelLogo model={model} color={color} />
        <span className="truncate">{model.name}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
        <span>{formatTokenPrice(model.cost, currencySymbol)}</span>
        {selected && <Check aria-hidden="true" className="size-3.5 text-trail-strong" />}
      </span>
    </div>
  );
}

function FallbackMenuList({
  baseId,
  heading,
  value,
  activeIndex,
  models,
  surface,
  currencySymbol,
  alignRight,
  listRef,
  onHover,
  onPick,
  onKeyDown,
}: FallbackMenuListProps) {
  const styles = modelRouterSurfaceStyles[surface];

  return (
    <div
      data-slot="model-router-menu"
      className={cn(styles.menu, alignRight ? "right-0" : "left-0")}
    >
      <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">{heading}</div>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 菜单项包含图标、单价与对勾，原生 select 无法承载
        role="listbox"
        ref={listRef}
        tabIndex={0}
        aria-label={heading}
        aria-activedescendant={`${baseId}-opt-${activeIndex}`}
        onKeyDown={onKeyDown}
        className="flex flex-col gap-0.5 outline-none"
      >
        {models.map((model, index) => (
          <FallbackMenuOption
            key={model.id}
            id={`${baseId}-opt-${index}`}
            model={model}
            index={index}
            selected={model.id === value}
            active={index === activeIndex}
            surface={surface}
            currencySymbol={currencySymbol}
            onHover={() => onHover(index)}
            onPick={() => onPick(model.id)}
          />
        ))}
      </div>
    </div>
  );
}
interface FallbackSelectProps {
  label: string;
  heading: string;
  value: string;
  models: readonly RouterModel[];
  surface: ModelRouterSurface;
  currencySymbol: string;
  alignRight?: boolean;
  onSelect: (modelId: string) => void;
}

interface RouterFallbackBarProps {
  models: readonly RouterModel[];
  fallback: RouterFallback;
  surface: ModelRouterSurface;
  currencySymbol: string;
  onToggle: () => void;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
}

interface FallbackTriggerProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  label: string;
  open: boolean;
  model: RouterModel | undefined;
  color: string;
  surface: ModelRouterSurface;
  onToggle: () => void;
  onArrowOpen: () => void;
}

function resolveMenuKey(key: string, current: number, total: number): number | null {
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

function useFallbackMenuEffects(
  open: boolean,
  setOpen: (next: boolean) => void,
  refs: {
    wrapRef: RefObject<HTMLDivElement | null>;
    triggerRef: RefObject<HTMLButtonElement | null>;
    listRef: RefObject<HTMLDivElement | null>;
  },
) {
  useEffect(() => {
    if (!open) return;
    refs.listRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (refs.wrapRef.current && !refs.wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      refs.triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refs.listRef, refs.triggerRef, refs.wrapRef, setOpen]);
}

function FallbackTriggerButton(props: FallbackTriggerProps) {
  const { triggerRef, label, open, model, color, surface, onToggle, onArrowOpen } = props;
  const styles = modelRouterSurfaceStyles[surface];

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-label={`${label}：${model?.name ?? ""}`}
      data-slot="model-router-select-btn"
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          onArrowOpen();
        }
      }}
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-1.5 border-0 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        styles.selectBtn,
      )}
    >
      {model && <RouterModelLogo model={model} color={color} />}
      <span data-slot="model-router-select-name" className="max-w-28 truncate">
        {model?.name}
      </span>
      <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
    </button>
  );
}

function handleFallbackMenuKey(
  event: KeyboardEvent<HTMLDivElement>,
  activeIndex: number,
  models: readonly RouterModel[],
  setActiveIndex: (index: number) => void,
  pickModel: (id: string) => void,
) {
  const moved = resolveMenuKey(event.key, activeIndex, models.length);
  if (moved !== null) {
    event.preventDefault();
    setActiveIndex(moved);
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const target = models[activeIndex];
    if (target) pickModel(target.id);
  }
}

function useFallbackSelectState(
  models: readonly RouterModel[],
  value: string,
  onSelect: (id: string) => void,
  refs: {
    wrapRef: RefObject<HTMLDivElement | null>;
    triggerRef: RefObject<HTMLButtonElement | null>;
    listRef: RefObject<HTMLDivElement | null>;
  },
) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = Math.max(
    0,
    models.findIndex((m) => m.id === value),
  );
  const selectedModel = models[selectedIndex];
  const color = selectedModel ? resolveModelColor(selectedModel, selectedIndex) : "#0190fe";

  useFallbackMenuEffects(open, setOpen, refs);

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };
  const pickModel = (id: string) => {
    onSelect(id);
    setOpen(false);
    refs.triggerRef.current?.focus();
  };

  return { open, setOpen, activeIndex, setActiveIndex, selectedModel, color, openMenu, pickModel };
}

function FallbackModelSelect(props: FallbackSelectProps) {
  const { label, heading, value, models, surface, currencySymbol, alignRight, onSelect } = props;
  const baseId = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const s = useFallbackSelectState(models, value, onSelect, { wrapRef, triggerRef, listRef });

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <FallbackTriggerButton
        triggerRef={triggerRef}
        label={label}
        open={s.open}
        model={s.selectedModel}
        color={s.color}
        surface={surface}
        onToggle={() => (s.open ? s.setOpen(false) : s.openMenu())}
        onArrowOpen={s.openMenu}
      />
      {s.open && (
        <FallbackMenuList
          baseId={baseId}
          heading={heading}
          value={value}
          activeIndex={s.activeIndex}
          models={models}
          surface={surface}
          currencySymbol={currencySymbol}
          alignRight={alignRight}
          listRef={listRef}
          onHover={s.setActiveIndex}
          onPick={s.pickModel}
          onKeyDown={(e) =>
            handleFallbackMenuKey(e, s.activeIndex, models, s.setActiveIndex, s.pickModel)
          }
        />
      )}
    </div>
  );
}

function FallbackSwitch({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="故障回退"
        data-slot="model-router-switch"
        onClick={onToggle}
        className="relative inline-flex shrink-0 cursor-pointer items-center border-0 bg-muted-foreground/30 p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden="true"
          data-slot="model-router-switch-thumb"
          className="pointer-events-none block bg-white shadow-2xs"
        />
      </button>
      <span className="text-[12px] font-medium text-foreground">回退</span>
    </div>
  );
}

function RouterFallbackBar(props: RouterFallbackBarProps) {
  const { models, fallback, surface, currencySymbol, onToggle, onChangeFrom, onChangeTo } = props;
  if (models.length < 2) return null;
  const styles = modelRouterSurfaceStyles[surface];

  return (
    <div
      data-slot="model-router-fallback"
      className={cn("flex items-center justify-between gap-2", styles.fallbackBar)}
    >
      <FallbackSwitch checked={fallback.enabled} onToggle={onToggle} />
      <div
        data-slot="model-router-fallback-rules"
        data-off={fallback.enabled ? undefined : "true"}
        className="flex min-w-0 items-center gap-1.5 transition-opacity duration-200"
      >
        <FallbackModelSelect
          label="当故障模型失败时"
          heading="当该模型失败时"
          value={fallback.from}
          models={models}
          surface={surface}
          currencySymbol={currencySymbol}
          onSelect={onChangeFrom}
        />
        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <FallbackModelSelect
          label="自动切换至"
          heading="自动切换至"
          value={fallback.to}
          models={models}
          surface={surface}
          currencySymbol={currencySymbol}
          alignRight
          onSelect={onChangeTo}
        />
      </div>
    </div>
  );
}
interface RouterFlowProps {
  models: readonly RouterModel[];
  exactShares: Record<string, number>;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

function RouterModelLogo({ model, color }: { model: RouterModel; color: string }) {
  if (model.logo !== undefined) {
    return (
      <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
        {model.logo}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-semibold text-white"
      style={{ backgroundColor: color }}
    >
      {model.name.trim().charAt(0).toUpperCase() || "M"}
    </span>
  );
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(444);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return width;
}

function computeFlowMetrics(width: number, count: number) {
  const rowStep = 30;
  const padY = 24;
  const spanY = Math.max(0, count - 1) * rowStep;
  const height = Math.max(92, padY * 2 + spanY);
  const midY = Math.round(height / 2);
  const labelWidth = Math.min(width < 360 ? 124 : 158, Math.max(84, Math.floor(width * 0.48)));
  const startX = 5;
  const endX = Math.max(startX + 60, width - labelWidth - 12);
  const splitX = startX + Math.round((endX - startX) * 0.26);
  return { rowStep, padY, height, midY, labelWidth, startX, endX, splitX };
}

function measureTrackLength(pathEl: SVGPathElement | undefined, fallback: number): number {
  if (!pathEl || typeof pathEl.getTotalLength !== "function") return fallback;
  const measured = pathEl.getTotalLength();
  return Number.isFinite(measured) && measured > 0 ? measured : fallback;
}

function FlowRoutePaths(props: {
  model: RouterModel;
  index: number;
  share: number;
  path: string;
  endX: number;
  targetY: number;
  active: boolean;
  onLineNode: (node: SVGPathElement | null) => void;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const { model, index, share, path, endX, targetY, active, onLineNode, onEnter, onLeave } = props;
  const color = resolveModelColor(model, index);
  const bandWidth = Number(Math.max(2, 2 + (share / 100) * 16).toFixed(2));
  const routeStyle = { "--mr-c": color } as CSSProperties;

  return (
    <g
      data-slot="model-router-route"
      data-on={active ? "true" : undefined}
      style={routeStyle}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className="cursor-pointer"
    >
      <path d={path} fill="none" stroke="transparent" strokeWidth={18} />
      <path data-slot="model-router-band" d={path} style={{ strokeWidth: bandWidth }} />
      <path ref={onLineNode} data-slot="model-router-line" d={path} />
      <circle data-slot="model-router-end" cx={endX} cy={targetY} r={3.5} />
    </g>
  );
}

function FlowModelLabels(props: {
  models: readonly RouterModel[];
  metrics: ReturnType<typeof computeFlowMetrics>;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}) {
  const { models, metrics, hoveredId, onHoverChange } = props;
  return (
    <>
      {models.map((model, index) => {
        const targetY = models.length === 1 ? metrics.midY : metrics.padY + index * metrics.rowStep;
        const color = resolveModelColor(model, index);
        return (
          <div
            key={model.id}
            data-slot="model-router-label"
            data-on={hoveredId === model.id ? "true" : undefined}
            onPointerEnter={() => onHoverChange(model.id)}
            onPointerLeave={() => onHoverChange(null)}
            style={{
              position: "absolute",
              top: `${targetY}px`,
              left: `${metrics.endX + 12}px`,
              width: `${metrics.labelWidth}px`,
              transform: "translateY(-50%)",
            }}
            title={model.provider ? `${model.name} · ${model.provider}` : model.name}
            className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-foreground transition-opacity duration-200"
          >
            <RouterModelLogo model={model} color={color} />
            <span className="truncate">{model.name}</span>
          </div>
        );
      })}
    </>
  );
}

function buildFlowTracks(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
  m: ReturnType<typeof computeFlowMetrics>,
  lineNodes: Record<string, SVGPathElement | undefined>,
): FlowTrackDescriptor[] {
  return models.map((model, index) => {
    const targetY = models.length === 1 ? m.midY : m.padY + index * m.rowStep;
    const d = buildRoutePath(m.startX, m.midY, m.splitX, m.endX, targetY);
    const fallback = Math.hypot(m.endX - m.startX, targetY - m.midY) + 12;
    return {
      id: model.id,
      d,
      color: resolveModelColor(model, index),
      share: exactShares[model.id] ?? 0,
      length: measureTrackLength(lineNodes[model.id], fallback),
    };
  });
}

function useFlowStreakEngine(
  streakLayerRef: React.RefObject<SVGGElement | null>,
  lineRefs: React.RefObject<Record<string, SVGPathElement | undefined>>,
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
  width: number,
  hoveredId: string | null,
) {
  const engineRef = useRef<StreakEngineHandle | null>(null);

  useEffect(() => {
    const layer = streakLayerRef.current;
    if (!layer) return;
    const metrics = computeFlowMetrics(width, models.length);
    const tracks = buildFlowTracks(models, exactShares, metrics, lineRefs.current);
    if (!engineRef.current) {
      engineRef.current = createStreakEngine(layer, tracks);
    } else {
      engineRef.current.updateTracks(tracks);
    }
  }, [streakLayerRef, lineRefs, models, exactShares, width]);

  useEffect(() => {
    engineRef.current?.setHovered(hoveredId);
  }, [hoveredId]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);
}

function RouterFlowDiagram(props: RouterFlowProps) {
  const { models, exactShares, hoveredId, onHoverChange } = props;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const streakLayerRef = useRef<SVGGElement | null>(null);
  const lineRefs = useRef<Record<string, SVGPathElement | undefined>>({});
  const width = useContainerWidth(wrapRef);
  const m = computeFlowMetrics(width, models.length);

  useFlowStreakEngine(streakLayerRef, lineRefs, models, exactShares, width, hoveredId);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      data-slot="model-router-flow"
      data-hover={hoveredId ? "true" : undefined}
    >
      <svg viewBox={`0 0 ${width} ${m.height}`} height={m.height}>
        {models.map((model, index) => {
          const targetY = models.length === 1 ? m.midY : m.padY + index * m.rowStep;
          return (
            <FlowRoutePaths
              key={model.id}
              model={model}
              index={index}
              share={exactShares[model.id] ?? 0}
              path={buildRoutePath(m.startX, m.midY, m.splitX, m.endX, targetY)}
              endX={m.endX}
              targetY={targetY}
              active={hoveredId === model.id}
              onLineNode={(node) => {
                lineRefs.current[model.id] = node ?? undefined;
              }}
              onEnter={() => onHoverChange(model.id)}
              onLeave={() => onHoverChange(null)}
            />
          );
        })}
        <g ref={streakLayerRef} />
        <circle data-slot="model-router-port" cx={m.startX} cy={m.midY} r={3.5} />
      </svg>
      <FlowModelLabels
        models={models}
        metrics={m}
        hoveredId={hoveredId}
        onHoverChange={onHoverChange}
      />
    </div>
  );
}
const DEFAULT_ROUTE_COLORS = ["#f04438", "#e8b000", "#5fc88a", "#0190fe", "#8b5cf6", "#ec4899"];

function resolveModelColor(model: RouterModel, index: number): string {
  return model.color ?? DEFAULT_ROUTE_COLORS[index % DEFAULT_ROUTE_COLORS.length] ?? "#0190fe";
}

function readShareValue(rawMap: Record<string, number> | undefined, modelId: string): number {
  if (!rawMap || !Object.hasOwn(rawMap, modelId)) return 0;
  return Math.max(0, rawMap[modelId] ?? 0);
}

function normalizeStrategyShares(
  models: readonly RouterModel[],
  strategy: RouterStrategy | undefined,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (models.length === 0) return result;

  const rawMap = strategy?.shares;
  let total = 0;
  for (const model of models) total += readShareValue(rawMap, model.id);

  if (total <= 0) {
    const equal = 100 / models.length;
    for (const model of models) result[model.id] = equal;
    return result;
  }

  for (const model of models) {
    result[model.id] = (readShareValue(rawMap, model.id) / total) * 100;
  }
  return result;
}

function roundDisplayShares(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (models.length === 0) return result;
  let sum = 0;
  const remainders: { id: string; rem: number }[] = [];

  for (const model of models) {
    const exact = exactShares[model.id] ?? 0;
    const floored = Math.floor(exact);
    result[model.id] = floored;
    sum += floored;
    remainders.push({ id: model.id, rem: exact - floored });
  }

  remainders.sort((a, b) => b.rem - a.rem);
  let diff = 100 - sum;
  for (let i = 0; i < remainders.length && diff > 0; i += 1) {
    const entry = remainders[i];
    if (!entry) break;
    result[entry.id] = (result[entry.id] ?? 0) + 1;
    diff -= 1;
  }
  return result;
}

function computeBlendedCost(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
): number {
  let sum = 0;
  for (const model of models) {
    sum += ((exactShares[model.id] ?? 0) / 100) * model.cost;
  }
  return sum;
}

function computeCostDeltaPercent(draftCost: number, liveCost: number): number | null {
  if (liveCost <= 0) return null;
  const pct = Math.round(((draftCost - liveCost) / liveCost) * 100);
  return pct === 0 ? null : pct;
}

function sanitizeFallback(
  fallback: RouterFallback,
  models: readonly RouterModel[],
): RouterFallback {
  if (models.length === 0) return { enabled: false, from: "", to: "" };
  const firstId = models[0]!.id;
  const secondId = models[1]?.id ?? firstId;
  const validIds = new Set(models.map((m) => m.id));
  const from = validIds.has(fallback.from) ? fallback.from : firstId;
  let to = validIds.has(fallback.to) ? fallback.to : secondId;
  if (models.length > 1 && to === from) {
    to = models.find((m) => m.id !== from)?.id ?? secondId;
  }
  return { enabled: fallback.enabled, from, to };
}

function sanitizePolicy(
  policy: RouterPolicy,
  models: readonly RouterModel[],
  strategies: readonly RouterStrategy[],
): RouterPolicy {
  const validStrategy = strategies.some((s) => s.id === policy.strategy)
    ? policy.strategy
    : (strategies[0]?.id ?? "");
  return {
    strategy: validStrategy,
    fallback: sanitizeFallback(policy.fallback, models),
  };
}

function isPolicyEqual(a: RouterPolicy, b: RouterPolicy): boolean {
  return (
    a.strategy === b.strategy &&
    a.fallback.enabled === b.fallback.enabled &&
    a.fallback.from === b.fallback.from &&
    a.fallback.to === b.fallback.to
  );
}

function formatTokenPrice(cost: number, currencySymbol: string): string {
  return `${currencySymbol}${cost.toFixed(4)}`;
}

function buildRoutePath(
  startX: number,
  midY: number,
  splitX: number,
  endX: number,
  targetY: number,
): string {
  const bend = Math.max(28, Math.round((endX - splitX) * 0.35));
  const joinX = Math.min(endX, splitX + bend);
  const span = joinX - splitX;
  const c1x = Number((splitX + span * 0.55).toFixed(1));
  const c2x = Number((joinX - span * 0.55).toFixed(1));
  return `M${startX} ${midY}H${splitX}C${c1x} ${midY} ${c2x} ${targetY} ${joinX} ${targetY}H${endX}`;
}
interface RollState {
  current: string;
  previous: string | null;
  seq: number;
}

function RollingValue({ value, className }: { value: string; className?: string }) {
  const [state, setState] = useState<RollState>({ current: value, previous: null, seq: 0 });

  if (state.current !== value) {
    setState({ current: value, previous: state.current, seq: state.seq + 1 });
  }

  useEffect(() => {
    if (state.previous === null) return;
    const timer = window.setTimeout(() => {
      setState((prev) => (prev.seq === state.seq ? { ...prev, previous: null } : prev));
    }, 480);
    return () => window.clearTimeout(timer);
  }, [state.previous, state.seq]);

  return (
    <span data-slot="model-router-roll" className={className}>
      {state.previous !== null && (
        <span key={`out-${state.seq}`} data-out="" aria-hidden="true">
          {state.previous}
        </span>
      )}
      <span key={`in-${state.seq}`} data-in={state.seq > 0 ? "" : undefined}>
        {state.current}
      </span>
    </span>
  );
}
type RouterDeployState = "live" | "dirty" | "deploying" | "deployed";

interface ModelRouterController {
  draft: RouterPolicy;
  livePolicy: RouterPolicy;
  version: number;
  deployState: RouterDeployState;
  isDirty: boolean;
  exactShares: Record<string, number>;
  displayShares: Record<string, number>;
  draftCost: number;
  deltaPercent: number | null;
  hoveredId: string | null;
  announce: string;
  setHoveredId: (id: string | null) => void;
  selectStrategy: (strategyId: string) => void;
  toggleFallback: () => void;
  setFallbackFrom: (modelId: string) => void;
  setFallbackTo: (modelId: string) => void;
  revert: () => void;
  deploy: () => Promise<void>;
}

function useSyncedLivePolicy(props: ModelRouterProps) {
  const initialLive = sanitizePolicy(props.live, props.models, props.strategies);
  const [livePolicy, setLivePolicy] = useState<RouterPolicy>(initialLive);
  const [draft, setDraft] = useState<RouterPolicy>(initialLive);
  const [version, setVersion] = useState(props.version ?? 1);
  const [deploying, setDeploying] = useState(false);
  const [justDeployed, setJustDeployed] = useState(false);
  const prevLiveRef = useRef(props.live);
  const prevVersionRef = useRef(props.version);

  useEffect(() => {
    if (props.live !== prevLiveRef.current) {
      prevLiveRef.current = props.live;
      const next = sanitizePolicy(props.live, props.models, props.strategies);
      setLivePolicy(next);
      setDraft(next);
      setJustDeployed(false);
    }
  }, [props.live, props.models, props.strategies]);

  useEffect(() => {
    if (props.version !== undefined && props.version !== prevVersionRef.current) {
      prevVersionRef.current = props.version;
      setVersion(props.version);
    }
  }, [props.version]);

  return {
    livePolicy,
    setLivePolicy,
    draft,
    setDraft,
    version,
    setVersion,
    deploying,
    setDeploying,
    justDeployed,
    setJustDeployed,
  };
}

function useRouterDraftActions(
  props: ModelRouterProps,
  state: ReturnType<typeof useSyncedLivePolicy>,
  setAnnounce: (msg: string) => void,
) {
  const commitDraft = useCallback(
    (next: RouterPolicy, announcement: string) => {
      const clean = sanitizePolicy(next, props.models, props.strategies);
      state.setDraft(clean);
      state.setJustDeployed(false);
      props.onChange?.(clean);
      setAnnounce(announcement);
    },
    [props, setAnnounce, state],
  );

  const selectStrategy = useCallback(
    (strategyId: string) => {
      const label = props.strategies.find((s) => s.id === strategyId)?.label ?? strategyId;
      commitDraft({ ...state.draft, strategy: strategyId }, `已切换策略为 ${label}`);
    },
    [commitDraft, props.strategies, state.draft],
  );

  const toggleFallback = useCallback(() => {
    const nextEnabled = !state.draft.fallback.enabled;
    commitDraft(
      { ...state.draft, fallback: { ...state.draft.fallback, enabled: nextEnabled } },
      nextEnabled ? "已开启故障回退" : "已关闭故障回退",
    );
  }, [commitDraft, state.draft]);

  const setFallbackFrom = useCallback(
    (from: string) => {
      const prev = state.draft.fallback;
      const to = prev.to === from ? prev.from : prev.to;
      const fallback = sanitizeFallback({ ...prev, from, to }, props.models);
      commitDraft({ ...state.draft, fallback }, "已更新回退触发模型");
    },
    [commitDraft, props.models, state.draft],
  );

  const setFallbackTo = useCallback(
    (to: string) => {
      const prev = state.draft.fallback;
      const from = prev.from === to ? prev.to : prev.from;
      const fallback = sanitizeFallback({ ...prev, from, to }, props.models);
      commitDraft({ ...state.draft, fallback }, "已更新回退目标模型");
    },
    [commitDraft, props.models, state.draft],
  );

  return { selectStrategy, toggleFallback, setFallbackFrom, setFallbackTo };
}

function deriveRouterMetrics(
  props: ModelRouterProps,
  state: ReturnType<typeof useSyncedLivePolicy>,
) {
  const draftStrategy = props.strategies.find((s) => s.id === state.draft.strategy);
  const liveStrategy = props.strategies.find((s) => s.id === state.livePolicy.strategy);
  const exactShares = normalizeStrategyShares(props.models, draftStrategy);
  const liveShares = normalizeStrategyShares(props.models, liveStrategy);
  const displayShares = roundDisplayShares(props.models, exactShares);
  const draftCost = computeBlendedCost(props.models, exactShares);
  const liveCost = computeBlendedCost(props.models, liveShares);
  const isDirty = !isPolicyEqual(state.draft, state.livePolicy);
  const deltaPercent = isDirty ? computeCostDeltaPercent(draftCost, liveCost) : null;
  const deployState: RouterDeployState = state.deploying
    ? "deploying"
    : isDirty
      ? "dirty"
      : state.justDeployed
        ? "deployed"
        : "live";

  return { exactShares, displayShares, draftCost, isDirty, deltaPercent, deployState };
}

function useModelRouterController(
  props: ModelRouterProps,
  deployBtnRef: React.RefObject<HTMLButtonElement | null>,
): ModelRouterController {
  const state = useSyncedLivePolicy(props);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const actions = useRouterDraftActions(props, state, setAnnounce);
  const metrics = deriveRouterMetrics(props, state);

  const revert = () => {
    state.setDraft(state.livePolicy);
    state.setJustDeployed(false);
    props.onChange?.(state.livePolicy);
    setAnnounce("已撤销未保存变更");
    deployBtnRef.current?.focus();
  };

  const deploy = async () => {
    if (!metrics.isDirty || state.deploying) return;
    state.setDeploying(true);
    setAnnounce("正在部署路由策略");
    try {
      await props.onDeploy?.(state.draft);
      state.setLivePolicy(state.draft);
      state.setVersion((prev) => prev + 1);
      state.setJustDeployed(true);
      setAnnounce("路由策略已部署");
    } finally {
      state.setDeploying(false);
    }
  };

  return {
    draft: state.draft,
    livePolicy: state.livePolicy,
    version: state.version,
    ...metrics,
    hoveredId,
    announce,
    setHoveredId,
    ...actions,
    revert,
    deploy,
  };
}
const SVG_NS = "http://www.w3.org/2000/svg";
const STREAK_LAYERS = 12;
const STREAK_STEP_PX = 3;
const STREAK_HALF_PX = (STREAK_LAYERS * STREAK_STEP_PX) / 2;
const MAX_ACTIVE_STREAKS = 14;

interface FlowTrackDescriptor {
  id: string;
  d: string;
  color: string;
  share: number;
  length: number;
}

interface ActiveStreak {
  modelId: string;
  group: SVGGElement;
  paths: SVGPathElement[];
  pos: number;
  speed: number;
  length: number;
}

interface EngineState {
  layer: SVGGElement;
  tracks: readonly FlowTrackDescriptor[];
  hoveredId: string | null;
  streaks: ActiveStreak[];
  rafId: number;
  lastTime: number;
  spawnCooldown: number;
}

interface StreakEngineHandle {
  updateTracks: (tracks: readonly FlowTrackDescriptor[]) => void;
  setHovered: (hoveredId: string | null) => void;
  destroy: () => void;
}

function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pickWeightedTrack(tracks: readonly FlowTrackDescriptor[]): FlowTrackDescriptor | null {
  let total = 0;
  for (const track of tracks) {
    if (track.share > 0) total += track.share;
  }
  if (total <= 0) return null;
  let cursor = Math.random() * total;
  for (const track of tracks) {
    if (track.share <= 0) continue;
    cursor -= track.share;
    if (cursor <= 0) return track;
  }
  return tracks.find((item) => item.share > 0) ?? null;
}

function createStreakElement(
  layer: SVGGElement,
  track: FlowTrackDescriptor,
  initialPos: number,
): ActiveStreak {
  const group = document.createElementNS(SVG_NS, "g");
  group.setAttribute("data-slot", "model-router-streak");
  group.style.stroke = track.color;
  group.style.color = track.color;
  group.style.opacity = "0";

  const gap = (track.length + 48).toFixed(2);
  const paths: SVGPathElement[] = [];

  for (let i = 1; i <= STREAK_LAYERS; i += 1) {
    const dashLen = i * STREAK_STEP_PX;
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", track.d);
    path.style.strokeDasharray = `${dashLen}, ${gap}`;
    path.style.strokeDashoffset = `${(-(initialPos - dashLen / 2)).toFixed(2)}`;
    group.appendChild(path);
    paths.push(path);
  }

  layer.appendChild(group);
  return {
    modelId: track.id,
    group,
    paths,
    pos: initialPos,
    speed: 138 + Math.random() * 28,
    length: track.length,
  };
}

function paintStreakFrame(streak: ActiveStreak, hoveredId: string | null) {
  const fadeIn = Math.min(1, Math.max(0, (streak.pos + STREAK_HALF_PX) / 30));
  const fadeOut = Math.min(1, Math.max(0, (streak.length + STREAK_HALF_PX - streak.pos) / 30));
  const hoverScale = hoveredId && hoveredId !== streak.modelId ? 0.2 : 1;
  streak.group.style.opacity = (fadeIn * fadeOut * hoverScale).toFixed(3);

  for (let i = 0; i < streak.paths.length; i += 1) {
    const dashLen = (i + 1) * STREAK_STEP_PX;
    const offset = -(streak.pos - dashLen / 2);
    streak.paths[i]!.style.strokeDashoffset = offset.toFixed(2);
  }
}

function clearEngineStreaks(state: EngineState) {
  for (const streak of state.streaks) streak.group.remove();
  state.streaks.length = 0;
}

function seedInitialStreaks(state: EngineState) {
  for (const ratio of [0.14, 0.34, 0.56, 0.78]) {
    const picked = pickWeightedTrack(state.tracks);
    if (!picked) break;
    const item = createStreakElement(state.layer, picked, picked.length * ratio);
    paintStreakFrame(item, state.hoveredId);
    state.streaks.push(item);
  }
}

function syncStreaksGeometry(state: EngineState) {
  const trackMap = new Map(state.tracks.map((item) => [item.id, item]));
  for (let i = state.streaks.length - 1; i >= 0; i -= 1) {
    const streak = state.streaks[i]!;
    const track = trackMap.get(streak.modelId);
    if (!track) {
      streak.group.remove();
      state.streaks.splice(i, 1);
      continue;
    }
    streak.length = track.length;
    streak.group.style.stroke = track.color;
    streak.group.style.color = track.color;
    const gap = (track.length + 48).toFixed(2);
    for (let k = 0; k < streak.paths.length; k += 1) {
      const path = streak.paths[k]!;
      path.setAttribute("d", track.d);
      path.style.strokeDasharray = `${(k + 1) * STREAK_STEP_PX}, ${gap}`;
    }
    paintStreakFrame(streak, state.hoveredId);
  }
}

function advanceStreaksFrame(state: EngineState, now: number) {
  const dt =
    state.lastTime === 0 ? 0.016 : Math.min(0.05, Math.max(0, (now - state.lastTime) / 1000));
  state.lastTime = now;
  state.spawnCooldown -= dt;

  if (state.spawnCooldown <= 0 && state.streaks.length < MAX_ACTIVE_STREAKS) {
    const picked = pickWeightedTrack(state.tracks);
    if (picked) {
      state.streaks.push(createStreakElement(state.layer, picked, -STREAK_HALF_PX));
    }
    state.spawnCooldown = 0.18 + Math.random() * 0.12;
  }

  for (let i = state.streaks.length - 1; i >= 0; i -= 1) {
    const item = state.streaks[i]!;
    item.pos += item.speed * dt;
    if (item.pos > item.length + STREAK_HALF_PX + 4) {
      item.group.remove();
      state.streaks.splice(i, 1);
      continue;
    }
    paintStreakFrame(item, state.hoveredId);
  }
}

function createStreakEngine(
  layer: SVGGElement,
  initialTracks: readonly FlowTrackDescriptor[],
): StreakEngineHandle {
  const state: EngineState = {
    layer,
    tracks: initialTracks,
    hoveredId: null,
    streaks: [],
    rafId: 0,
    lastTime: 0,
    spawnCooldown: 0.08,
  };

  const loop = (now: number) => {
    if (isReducedMotion()) {
      clearEngineStreaks(state);
      state.rafId = 0;
      return;
    }
    advanceStreaksFrame(state, now);
    state.rafId = window.requestAnimationFrame(loop);
  };

  const canAnimate =
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function" &&
    !isReducedMotion();
  if (canAnimate) {
    seedInitialStreaks(state);
    state.rafId = window.requestAnimationFrame(loop);
  }

  return {
    updateTracks(nextTracks) {
      state.tracks = nextTracks;
      syncStreaksGeometry(state);
    },
    setHovered(nextHovered) {
      state.hoveredId = nextHovered;
      for (const streak of state.streaks) paintStreakFrame(streak, state.hoveredId);
    },
    destroy() {
      if (state.rafId !== 0 && typeof window !== "undefined") {
        window.cancelAnimationFrame(state.rafId);
      }
      clearEngineStreaks(state);
    },
  };
}
interface RouterTableProps {
  models: readonly RouterModel[];
  displayShares: Record<string, number>;
  surface: ModelRouterSurface;
  currencySymbol: string;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

interface RouterTableRowProps {
  model: RouterModel;
  index: number;
  share: number;
  showP95: boolean;
  currencySymbol: string;
  isHovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

function ShareMeterCell({ share, color }: { share: number; color: string }) {
  return (
    <td aria-label={`${share}%`}>
      <div className="inline-flex items-center justify-end gap-2">
        <span
          aria-hidden="true"
          data-slot="model-router-share-track"
          className="inline-block bg-muted"
        >
          <span
            data-slot="model-router-share-fill"
            style={{ width: `${share}%`, backgroundColor: color }}
          />
        </span>
        <RollingValue value={`${share}%`} className="font-medium text-foreground" />
      </div>
    </td>
  );
}

function RouterTableRow(props: RouterTableRowProps) {
  const { model, index, share, showP95, currencySymbol, isHovered, onEnter, onLeave } = props;
  const color = resolveModelColor(model, index);

  return (
    <tr
      data-on={isHovered ? "true" : undefined}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className="cursor-pointer"
    >
      <th scope="row" className="text-foreground">
        <div className="flex min-w-0 items-center gap-2">
          <RouterModelLogo model={model} color={color} />
          <span className="min-w-0 truncate text-[13px] font-medium" title={model.name}>
            {model.name}
          </span>
          {isHovered && model.provider && (
            <span className="shrink-0 text-[11px] text-muted-foreground">{model.provider}</span>
          )}
        </div>
      </th>
      <ShareMeterCell share={share} color={color} />
      {showP95 && (
        <td data-slot="model-router-p95" className="text-muted-foreground">
          {model.p95.toFixed(2)} s
        </td>
      )}
      <td className="text-muted-foreground">{formatTokenPrice(model.cost, currencySymbol)}</td>
    </tr>
  );
}

function RouterRoutesTable(props: RouterTableProps) {
  const { models, displayShares, surface, currencySymbol, hoveredId, onHoverChange } = props;
  const showP95 = surface === "clean";

  return (
    <table
      data-slot="model-router-table"
      data-hover={hoveredId ? "true" : undefined}
      className="mt-2 text-[12px]"
    >
      <thead>
        <tr className="text-muted-foreground">
          <th scope="col" className="text-foreground">
            路由
          </th>
          <th scope="col">占比</th>
          {showP95 && (
            <th scope="col" data-slot="model-router-p95">
              p95
            </th>
          )}
          <th scope="col">{currencySymbol} / 1K</th>
        </tr>
      </thead>
      <tbody>
        {models.map((model, index) => (
          <RouterTableRow
            key={model.id}
            model={model}
            index={index}
            share={displayShares[model.id] ?? 0}
            showP95={showP95}
            currencySymbol={currencySymbol}
            isHovered={hoveredId === model.id}
            onEnter={() => onHoverChange(model.id)}
            onLeave={() => onHoverChange(null)}
          />
        ))}
      </tbody>
    </table>
  );
}
function extractSectionProps(props: ModelRouterProps) {
  const {
    models: _m,
    strategies: _s,
    live: _l,
    version: _v,
    environment: _e,
    onDeploy: _od,
    onChange: _oc,
    title: _t,
    surface: _sf,
    currencySymbol: _cs,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

interface RouterBodyProps {
  routerProps: ModelRouterProps;
  surface: ModelRouterSurface;
  currencySymbol: string;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}

function RouterBody(props: RouterBodyProps) {
  const { routerProps, surface, currencySymbol, controller, deployBtnRef } = props;
  if (routerProps.models.length === 0) {
    return (
      <div className="mt-3 rounded-[10px] bg-muted/50 px-4 py-8 text-center text-[13px] text-muted-foreground">
        暂无可路由的模型
      </div>
    );
  }
  return (
    <>
      <RouterCostHeader
        strategies={routerProps.strategies}
        surface={surface}
        currencySymbol={currencySymbol}
        controller={controller}
      />
      <RouterFlowDiagram
        models={routerProps.models}
        exactShares={controller.exactShares}
        hoveredId={controller.hoveredId}
        onHoverChange={controller.setHoveredId}
      />
      <RouterRoutesTable
        models={routerProps.models}
        displayShares={controller.displayShares}
        surface={surface}
        currencySymbol={currencySymbol}
        hoveredId={controller.hoveredId}
        onHoverChange={controller.setHoveredId}
      />
      <RouterFallbackBar
        models={routerProps.models}
        fallback={controller.draft.fallback}
        surface={surface}
        currencySymbol={currencySymbol}
        onToggle={controller.toggleFallback}
        onChangeFrom={controller.setFallbackFrom}
        onChangeTo={controller.setFallbackTo}
      />
      <RouterFooterBar
        environment={routerProps.environment}
        surface={surface}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
    </>
  );
}

export function ModelRouter(props: ModelRouterProps) {
  const surface = props.surface ?? "clean";
  const title = props.title ?? "模型路由器";
  const currencySymbol = props.currencySymbol ?? "$";
  const headingId = useId();
  const deployBtnRef = useRef<HTMLButtonElement | null>(null);
  const controller = useModelRouterController(props, deployBtnRef);
  const styles = modelRouterSurfaceStyles[surface];

  return (
    <section
      aria-labelledby={headingId}
      data-slot="model-router"
      data-surface={surface}
      className={cn("font-sans [&_*]:box-border", styles.root, props.className)}
      {...extractSectionProps(props)}
    >
      <style>{modelRouterStyles}</style>
      <RouterCardHeader
        headingId={headingId}
        title={title}
        environment={props.environment}
        surface={surface}
      />
      <RouterBody
        routerProps={props}
        surface={surface}
        currencySymbol={currencySymbol}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </section>
  );
}
