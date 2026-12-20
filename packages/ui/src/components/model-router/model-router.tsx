"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { RouterCardHeader, RouterCostHeader, RouterFooterBar } from "./model-router.chrome.js";
import { RouterFallbackBar } from "./model-router.fallback.js";
import { RouterFlowDiagram } from "./model-router.flow.js";
import { DEFAULT_MODEL_ROUTER_LABELS, DEFAULT_ROUTE_COLORS } from "./model-router.logic.js";
import {
  type ModelRouterController,
  type RouterViewConfig,
  useModelRouterController,
} from "./model-router.state.js";
import { RouterRoutesTable } from "./model-router.table.js";
import type {
  ModelRouterBaseProps,
  ModelRouterData,
  ModelRouterProps,
} from "./model-router.types.js";
import { modelRouterStyles, modelRouterSurfaceStyles } from "./model-router.variants.js";

function extractSectionProps<TSource>(props: ModelRouterProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    environment: _env,
    surface: _sf,
    currencySymbol: _cs,
    palette: _palette,
    formatValue: _fv,
    policy: _policy,
    defaultPolicy: _dp,
    onPolicyChange: _opc,
    onDeploy: _od,
    labels: _labels,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useRouterViewConfig(props: ModelRouterBaseProps): RouterViewConfig {
  const labels = useMemo(
    () => ({ ...DEFAULT_MODEL_ROUTER_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(
    () => ({
      surface,
      currencySymbol: props.currencySymbol ?? "$",
      palette: props.palette ?? DEFAULT_ROUTE_COLORS,
      formatValue: props.formatValue,
      labels,
    }),
    [surface, props.currencySymbol, props.palette, props.formatValue, labels],
  );
}

interface RouterContentProps {
  data: ModelRouterData;
  environment?: string;
  view: RouterViewConfig;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}

function RouterContent({ data, environment, view, controller, deployBtnRef }: RouterContentProps) {
  return (
    <>
      <RouterCostHeader strategies={data.strategies} view={view} controller={controller} />
      <RouterFlowDiagram
        models={data.models}
        exactShares={controller.exactShares}
        palette={view.palette}
        hoveredId={controller.hoveredId}
        onHoverChange={controller.setHoveredId}
      />
      <RouterRoutesTable
        models={data.models}
        displayShares={controller.displayShares}
        view={view}
        hoveredId={controller.hoveredId}
        onHoverChange={controller.setHoveredId}
      />
      <RouterFallbackBar
        models={data.models}
        fallback={controller.draft.fallback}
        view={view}
        onToggle={controller.toggleFallback}
        onChangeFrom={controller.setFallbackFrom}
        onChangeTo={controller.setFallbackTo}
      />
      <RouterFooterBar
        environment={environment}
        view={view}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
    </>
  );
}

function RouterDataRegion({
  props,
  adapted,
  status,
  environment,
  view,
  controller,
  deployBtnRef,
}: {
  props: ModelRouterBaseProps;
  adapted: ModelRouterData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  environment?: string;
  view: RouterViewConfig;
  controller: ModelRouterController;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
      className="mt-3"
    >
      {adapted && (
        <RouterContent
          data={adapted}
          environment={environment}
          view={view}
          controller={controller}
          deployBtnRef={deployBtnRef}
        />
      )}
    </DataState>
  );
}

function useRouterCard(props: ModelRouterBaseProps, data: ModelRouterData | undefined) {
  const view = useRouterViewConfig(props);
  const deployBtnRef = useRef<HTMLButtonElement | null>(null);
  const controller = useModelRouterController({
    data,
    policy: props.policy,
    defaultPolicy: props.defaultPolicy,
    onPolicyChange: props.onPolicyChange,
    onDeploy: props.onDeploy,
    labels: view.labels,
    deployBtnRef,
  });
  return { view, deployBtnRef, controller };
}

export function ModelRouter<TSource = ModelRouterData>(props: ModelRouterProps<TSource>) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted || adapted.models.length === 0);
  const { view, deployBtnRef, controller } = useRouterCard(props, adapted);
  const headingId = useId();
  const environment = props.environment ?? adapted?.environment;
  const rootClass = cn(
    "font-sans [&_*]:box-border",
    modelRouterSurfaceStyles[view.surface].root,
    props.className,
  );

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="model-router"
      data-surface={view.surface}
      data-status={status}
      className={rootClass}
      {...extractSectionProps(props)}
    >
      <style>{modelRouterStyles}</style>
      <RouterCardHeader
        headingId={headingId}
        title={props.title ?? view.labels.title}
        environment={environment}
        surface={view.surface}
      />
      <RouterDataRegion
        props={props}
        adapted={adapted}
        status={status}
        environment={environment}
        view={view}
        controller={controller}
        deployBtnRef={deployBtnRef}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </section>
  );
}
