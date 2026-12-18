"use client";

import { cn } from "@matt-ui/utils";
import { useId, useRef } from "react";
import { RouterCardHeader, RouterCostHeader, RouterFooterBar } from "./model-router.chrome.js";
import { RouterFallbackBar } from "./model-router.fallback.js";
import { RouterFlowDiagram } from "./model-router.flow.js";
import { type ModelRouterController, useModelRouterController } from "./model-router.state.js";
import { RouterRoutesTable } from "./model-router.table.js";
import type { ModelRouterProps, ModelRouterSurface } from "./model-router.types.js";
import { modelRouterStyles, modelRouterSurfaceStyles } from "./model-router.variants.js";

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
