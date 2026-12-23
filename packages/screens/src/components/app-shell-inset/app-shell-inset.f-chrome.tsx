"use client";

/**
 * AppShell 辅助结构件：拖拽调宽手柄与主内容顶栏。
 */
import { ChevronDown, MoreHorizontal, PanelLeftOpen, PanelRightOpen, Share2 } from "lucide-react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { cn } from "@matt-ui/utils";
import { clampShellWidth } from "./app-shell-inset.a-model.js";
import type {
  AppShellFrameVariant,
  AppShellHeaderConfig,
  AppShellLabels,
} from "./app-shell-inset.types.js";
import {
  appShellFloatingTriggerClass,
  appShellIconButtonClass,
} from "./app-shell-inset.variants.js";

interface AppShellResizeHandleProps {
  side: "left" | "right";
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (next: number) => void;
}

const bindResizeDrag = (
  side: "left" | "right",
  startX: number,
  startWidth: number,
  min: number,
  max: number,
  onChange: (next: number) => void,
) => {
  const handleMove = (moveEvent: PointerEvent) => {
    const delta = side === "left" ? moveEvent.clientX - startX : startX - moveEvent.clientX;
    onChange(clampShellWidth(startWidth + delta, min, max));
  };
  const handleUp = () => {
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("pointerup", handleUp);
  };
  window.addEventListener("pointermove", handleMove);
  window.addEventListener("pointerup", handleUp);
};

export const AppShellResizeHandle = ({
  side,
  value,
  min,
  max,
  label,
  onChange,
}: AppShellResizeHandleProps) => {
  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    bindResizeDrag(side, event.clientX, value, min, max, onChange);
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const step = side === "left" ? 16 : -16;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onChange(clampShellWidth(value + step, min, max));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onChange(clampShellWidth(value - step, min, max));
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      data-slot="app-shell-resize-handle"
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className="group relative z-(--ui-z-sticky) hidden w-0 shrink-0 cursor-col-resize appearance-none border-0 bg-transparent p-0 select-none outline-none @[780px]:block"
    >
      <span className="absolute inset-y-2 -left-1.5 w-3 transition-colors group-hover:bg-foreground/15 group-focus-visible:bg-ring/30" />
    </button>
  );
};

export interface AppShellMainHeaderProps {
  frame: AppShellFrameVariant;
  header?: AppShellHeaderConfig | false;
  fallbackTitle: string;
  showWorkspace: boolean;
  workspaceOpen: boolean;
  labels: AppShellLabels;
  onOpenMobileSidebar: () => void;
  onOpenMobileWorkspace: () => void;
  onOpenWorkspace: () => void;
  onHeaderTitleClick?: () => void;
  onShare?: () => void;
  onMore?: () => void;
}

const WorkspaceHeaderTriggers = ({
  showWorkspace,
  workspaceOpen,
  openLabel,
  onOpenMobile,
  onOpenDesktop,
}: {
  showWorkspace: boolean;
  workspaceOpen: boolean;
  openLabel: string;
  onOpenMobile: () => void;
  onOpenDesktop: () => void;
}) => {
  if (!showWorkspace) return null;
  return (
    <>
      <button
        type="button"
        aria-label={openLabel}
        onClick={onOpenMobile}
        className={cn(appShellIconButtonClass, "@[780px]:hidden")}
      >
        <PanelRightOpen className="size-4" aria-hidden="true" />
      </button>
      {!workspaceOpen && (
        <button
          type="button"
          aria-label={openLabel}
          title={openLabel}
          onClick={onOpenDesktop}
          className={cn(appShellFloatingTriggerClass, "hidden @[780px]:inline-flex")}
        >
          <PanelRightOpen className="size-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
};

const HeaderActionButtons = (
  props: Pick<
    AppShellMainHeaderProps,
    | "showWorkspace"
    | "workspaceOpen"
    | "labels"
    | "onOpenMobileWorkspace"
    | "onOpenWorkspace"
    | "onShare"
    | "onMore"
  > & { actions?: ReactNode },
) => (
  <div className="flex shrink-0 items-center gap-1">
    {props.actions}
    {props.onShare && (
      <button
        type="button"
        aria-label={props.labels.shareAction}
        onClick={props.onShare}
        className={appShellIconButtonClass}
      >
        <Share2 className="size-4" aria-hidden="true" />
      </button>
    )}
    {props.onMore && (
      <button
        type="button"
        aria-label={props.labels.moreAction}
        onClick={props.onMore}
        className={appShellIconButtonClass}
      >
        <MoreHorizontal className="size-4" aria-hidden="true" />
      </button>
    )}
    <WorkspaceHeaderTriggers
      showWorkspace={props.showWorkspace}
      workspaceOpen={props.workspaceOpen}
      openLabel={props.labels.openWorkspace}
      onOpenMobile={props.onOpenMobileWorkspace}
      onOpenDesktop={props.onOpenWorkspace}
    />
  </div>
);

const HeaderTitleSlot = ({
  title,
  openSidebarLabel,
  onOpenMobileSidebar,
  onHeaderTitleClick,
}: {
  title: ReactNode;
  openSidebarLabel: string;
  onOpenMobileSidebar: () => void;
  onHeaderTitleClick?: () => void;
}) => (
  <div className="flex min-w-0 items-center gap-1.5">
    <button
      type="button"
      aria-label={openSidebarLabel}
      onClick={onOpenMobileSidebar}
      className={cn(appShellIconButtonClass, "@[780px]:hidden")}
    >
      <PanelLeftOpen className="size-4" aria-hidden="true" />
    </button>
    {onHeaderTitleClick ? (
      <button
        type="button"
        onClick={onHeaderTitleClick}
        className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 py-1 text-left text-[13px] font-semibold text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="truncate">{title}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
    ) : (
      <span className="truncate px-1 text-[13px] font-semibold text-foreground">{title}</span>
    )}
  </div>
);

export const AppShellMainHeader = (props: AppShellMainHeaderProps) => {
  const showDesktop =
    props.header !== false && (props.frame === "flat" || props.header !== undefined);
  const title = props.header ? props.header.title : props.fallbackTitle;
  const actions = props.header ? props.header.actions : undefined;

  return (
    <>
      <header
        data-slot="app-shell-header"
        className={cn(
          "flex h-12 shrink-0 items-center justify-between gap-2 px-3",
          props.frame === "flat" && "border-b border-solid border-border/80",
          showDesktop ? "flex" : "flex @[780px]:hidden",
        )}
      >
        <HeaderTitleSlot
          title={title}
          openSidebarLabel={props.labels.openSidebar}
          onOpenMobileSidebar={props.onOpenMobileSidebar}
          onHeaderTitleClick={props.onHeaderTitleClick}
        />
        <HeaderActionButtons
          actions={actions}
          showWorkspace={props.showWorkspace}
          workspaceOpen={props.workspaceOpen}
          labels={props.labels}
          onOpenMobileWorkspace={props.onOpenMobileWorkspace}
          onOpenWorkspace={props.onOpenWorkspace}
          onShare={props.onShare}
          onMore={props.onMore}
        />
      </header>
      {!showDesktop && props.showWorkspace && !props.workspaceOpen && (
        <div className="pointer-events-none absolute top-3 right-3 z-(--ui-z-sticky) hidden @[780px]:block">
          <button
            type="button"
            aria-label={props.labels.openWorkspace}
            title={props.labels.openWorkspace}
            onClick={props.onOpenWorkspace}
            className={cn(appShellFloatingTriggerClass, "pointer-events-auto")}
          >
            <PanelRightOpen className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
};
