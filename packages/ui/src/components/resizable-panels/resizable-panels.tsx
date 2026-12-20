"use client";

/**
 * ResizablePanels：基于精确锁版本 @ui-sdk/react/resizable 的精密分栏面板，
 * 支持 card / flush 容器、pill / line / dots 三种手柄风格与方向键比例调节。
 */
import { Resizable, ResizableHandle, ResizablePanel } from "@ui-sdk/react/resizable";
import { cn } from "@matt-ui/utils";
import { GripHorizontal, GripVertical } from "lucide-react";
import { Fragment, useMemo } from "react";
import { DEFAULT_RESIZABLE_PANELS_LABELS } from "./resizable-panels.model.js";
import type { ResizableHandleStyle, ResizablePanelsProps } from "./resizable-panels.types.js";
import {
  resizableDotsGripVariants,
  resizableHandleVariants,
  resizableLineGripVariants,
  resizablePillGripVariants,
  resizableRootVariants,
} from "./resizable-panels.variants.js";

const HandleGrip = ({
  orientation,
  handleStyle,
}: {
  orientation: "horizontal" | "vertical";
  handleStyle: ResizableHandleStyle;
}) => {
  if (handleStyle === "line") {
    return <span aria-hidden="true" className={resizableLineGripVariants({ orientation })} />;
  }
  if (handleStyle === "dots") {
    return (
      <span aria-hidden="true" className={resizableDotsGripVariants({ orientation })}>
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={resizablePillGripVariants({ orientation })}>
      {orientation === "horizontal" ? (
        <GripVertical className="size-2.5" />
      ) : (
        <GripHorizontal className="size-2.5" />
      )}
    </span>
  );
};

const PanelDivider = ({
  orientation,
  handleStyle,
  label,
}: {
  orientation: "horizontal" | "vertical";
  handleStyle: ResizableHandleStyle;
  label: string;
}) => (
  <ResizableHandle
    aria-label={label}
    data-slot="resizable-handle"
    className={resizableHandleVariants({ orientation })}
  >
    <HandleGrip orientation={orientation} handleStyle={handleStyle} />
  </ResizableHandle>
);

const PanelItem = ({
  panel,
  showDivider,
  orientation,
  handleStyle,
  handleLabel,
}: {
  panel: ResizablePanelsProps["panels"][number];
  showDivider: boolean;
  orientation: "horizontal" | "vertical";
  handleStyle: ResizableHandleStyle;
  handleLabel: string;
}) => (
  <Fragment>
    <ResizablePanel
      id={panel.id}
      defaultSize={panel.defaultSize}
      minSize={panel.minSize}
      maxSize={panel.maxSize}
      data-slot="resizable-panel"
      className="min-h-0 min-w-0 overflow-auto"
    >
      {panel.content}
    </ResizablePanel>
    {showDivider && (
      <PanelDivider orientation={orientation} handleStyle={handleStyle} label={handleLabel} />
    )}
  </Fragment>
);

export const ResizablePanels = ({
  orientation = "horizontal",
  variant = "card",
  handleStyle = "pill",
  panels,
  layout,
  defaultLayout,
  step = 5,
  onLayoutChange,
  onLayoutCommit,
  labels,
  className,
  style,
}: ResizablePanelsProps) => {
  const text = useMemo(() => ({ ...DEFAULT_RESIZABLE_PANELS_LABELS, ...labels }), [labels]);
  return (
    <Resizable
      orientation={orientation}
      step={step}
      layout={layout}
      defaultLayout={defaultLayout}
      onLayoutChange={(next) => onLayoutChange?.(next)}
      onLayoutCommit={(next) => onLayoutCommit?.(next)}
      data-slot="resizable-panels"
      data-variant={variant}
      data-handle-style={handleStyle}
      className={cn(resizableRootVariants({ variant, orientation }), className)}
      style={style}
    >
      {panels.map((panel, idx) => (
        <PanelItem
          key={panel.id}
          panel={panel}
          showDivider={idx < panels.length - 1}
          orientation={orientation}
          handleStyle={handleStyle}
          handleLabel={text.handle(idx)}
        />
      ))}
    </Resizable>
  );
};
