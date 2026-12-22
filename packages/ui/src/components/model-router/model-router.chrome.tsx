"use client";

import { cn } from "@matt-ui/utils";
import { Loader2 } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useRef } from "react";
import { formatTokenPrice } from "./model-router.logic.js";
import { RollingValue } from "./model-router.roll.js";
import type {
  ModelRouterController,
  RouterDeployState,
  RouterViewConfig,
} from "./model-router.state.js";
import type {
  ModelRouterLabels,
  ModelRouterSurface,
  RouterStrategy,
} from "./model-router.types.js";
import { modelRouterSurfaceStyles } from "./model-router.variants.js";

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
  view: RouterViewConfig;
  onChange: (id: string) => void;
}) {
  const { strategies, value, view, onChange } = props;
  const styles = modelRouterSurfaceStyles[view.surface];
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div
      role="radiogroup"
      aria-label={view.labels.strategyGroup}
      className="flex flex-wrap items-center gap-0.5"
    >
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
              "inline-flex cursor-pointer items-center truncate border-0 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export function RouterCardHeader(props: {
  headingId: string;
  title: ReactNode;
  environment?: string;
  surface: ModelRouterSurface;
}) {
  const styles = modelRouterSurfaceStyles[props.surface];
  return (
    <div data-slot="model-router-header" className="flex items-center justify-between gap-2">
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
  view: RouterViewConfig;
  controller: ModelRouterController;
}

interface RouterFooterBarProps {
  environment?: string;
  view: RouterViewConfig;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}

function CostDeltaTag({
  delta,
  isDirty,
  view,
}: {
  delta: number | null;
  isDirty: boolean;
  view: RouterViewConfig;
}) {
  const styles = modelRouterSurfaceStyles[view.surface];
  if (delta === null) {
    return <span>· {isDirty ? view.labels.unsavedChanges : view.labels.liveStrategy}</span>;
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
      {view.labels.deltaVsLive(delta)}
    </span>
  );
}

export function RouterCostHeader({ strategies, view, controller }: RouterCostHeaderProps) {
  const priceText = formatTokenPrice(controller.draftCost, view.currencySymbol, view.formatValue);

  return (
    <div data-slot="model-router-cost-row">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
          <span>{view.labels.blendedCost}</span>
          <CostDeltaTag delta={controller.deltaPercent} isDirty={controller.isDirty} view={view} />
        </div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <b data-slot="model-router-price" className="inline-block text-foreground">
            <RollingValue value={priceText} />
          </b>
          <span className="text-[12px] text-muted-foreground">{view.labels.costUnit}</span>
        </div>
      </div>
      <StrategyRadioGroup
        strategies={strategies}
        value={controller.draft.strategy}
        view={view}
        onChange={controller.selectStrategy}
      />
    </div>
  );
}

function resolveFootCopy(
  state: RouterDeployState,
  version: number,
  environment: string | undefined,
  labels: ModelRouterLabels,
): { dot: "live" | "dirty" | "deploying"; text: string; button: string } {
  if (state === "deploying") {
    return { dot: "deploying", text: labels.footerDeploying(version), button: labels.deploying };
  }
  if (state === "dirty") {
    return { dot: "dirty", text: labels.footerDirty(version), button: labels.deploy };
  }
  if (state === "deployed") {
    return {
      dot: "live",
      text: labels.footerDeployed(version, environment),
      button: labels.deployed,
    };
  }
  return { dot: "live", text: labels.footerLive(version, environment), button: labels.deploy };
}

function FooterActions(props: {
  buttonLabel: string;
  view: RouterViewConfig;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const { buttonLabel, view, controller, deployBtnRef } = props;
  const styles = modelRouterSurfaceStyles[view.surface];
  const deployDisabled = !controller.isDirty || controller.deployState === "deploying";
  const showRevert = controller.isDirty && controller.deployState !== "deploying";
  if (!showRevert && !controller.canDeploy) return null;

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {showRevert && (
        <button
          type="button"
          data-slot="model-router-revert"
          onClick={controller.revert}
          className={cn(
            "inline-flex cursor-pointer items-center border-0 bg-transparent font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            styles.revertBtn,
          )}
        >
          {view.labels.revert}
        </button>
      )}
      {controller.canDeploy && (
        <button
          ref={deployBtnRef}
          type="button"
          aria-disabled={deployDisabled}
          data-slot="model-router-deploy"
          onClick={() => void controller.deploy()}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 border-0 font-medium outline-none transition-opacity focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            styles.deployBtn,
          )}
        >
          {controller.deployState === "deploying" && (
            <Loader2 aria-hidden="true" data-slot="model-router-spin" className="size-3.5" />
          )}
          <span>{buttonLabel}</span>
        </button>
      )}
    </div>
  );
}

export function RouterFooterBar({
  environment,
  view,
  controller,
  deployBtnRef,
}: RouterFooterBarProps) {
  const copy = resolveFootCopy(
    controller.deployState,
    controller.version,
    environment,
    view.labels,
  );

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
        view={view}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
    </div>
  );
}
