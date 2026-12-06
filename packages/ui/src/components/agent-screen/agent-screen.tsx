"use client";

/**
 * AgentScreen：智能体实时操作屏幕视口容器，
 * 集成虚拟浏览器顶栏、人机接管控制、虚拟光标叠加层、连接握手界面与步骤时间轴回放底栏。
 */
import { cn } from "@matt-ui/utils";
import {
  AgentScreenChromeHeader,
  AgentScreenCursorOverlay,
  AgentScreenFooterDock,
  AgentScreenLoadingView,
} from "./agent-screen-parts.js";
import type { AgentScreenProps } from "./agent-screen.types.js";
import { agentScreenShellVariants, agentScreenViewportVariants } from "./agent-screen.variants.js";

const TakeoverBanner = () => (
  <div className="flex items-center justify-center gap-1.5 border-b border-solid border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" />
    <span>你正在手动控制屏幕 · 完成后点击右上角交还智能体</span>
  </div>
);

const ActivityPill = ({ label, isTakeover }: { label: string; isTakeover: boolean }) => (
  <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-solid border-white/14 bg-zinc-950/78 px-2.5 py-1 text-[11px] font-medium text-neutral-100 shadow-sm backdrop-blur-md">
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 rounded-full",
        isTakeover ? "bg-amber-400" : "animate-pulse bg-emerald-400",
      )}
    />
    <span>{label}</span>
  </div>
);

const extractScreenOpts = (props: AgentScreenProps) => {
  const {
    status = "loading",
    title = "智能体屏幕",
    mode = "browser",
    url,
    loadingLabel = "正在连接智能体屏幕",
    activityLabel,
    cursor,
    steps,
    currentStep,
    aspectRatio = "16 / 10",
    actions,
    allowTakeover = false,
    onStatusChange,
    onTakeoverChange,
    onStepChange,
    children,
    className,
    ...rest
  } = props;
  return {
    status,
    title,
    mode,
    url,
    loadingLabel,
    activityLabel,
    cursor,
    steps,
    currentStep,
    aspectRatio,
    actions,
    allowTakeover,
    onStatusChange,
    onTakeoverChange,
    onStepChange,
    children,
    className,
    rest,
  };
};

type ExtractedScreenOpts = ReturnType<typeof extractScreenOpts>;

const AgentScreenViewport = ({
  o,
  isTakeover,
  resolvedActivity,
}: {
  o: ExtractedScreenOpts;
  isTakeover: boolean;
  resolvedActivity?: string;
}) => (
  <div style={{ aspectRatio: o.aspectRatio }} className={agentScreenViewportVariants()}>
    {o.status === "loading" ? (
      <AgentScreenLoadingView label={o.loadingLabel} mode={o.mode} />
    ) : (
      <div className="relative size-full overflow-hidden">
        {o.children}
        {o.cursor && !isTakeover && <AgentScreenCursorOverlay cursor={o.cursor} />}
        {resolvedActivity && <ActivityPill label={resolvedActivity} isTakeover={isTakeover} />}
      </div>
    )}
  </div>
);

export const AgentScreen = (props: AgentScreenProps) => {
  const o = extractScreenOpts(props);
  const isTakeover = o.status === "takeover";
  const stepItem = o.steps && o.currentStep !== undefined ? o.steps[o.currentStep] : undefined;
  const resolvedUrl = stepItem?.url ?? o.url;
  const resolvedActivity = o.activityLabel ?? stepItem?.label;

  const handleTakeoverToggle = () => {
    const next = !isTakeover;
    o.onTakeoverChange?.(next);
    o.onStatusChange?.(next ? "takeover" : "working");
  };

  return (
    <section
      aria-label={o.title}
      data-slot="agent-screen"
      data-status={o.status}
      data-mode={o.mode}
      className={cn(agentScreenShellVariants({ takeover: isTakeover }), o.className)}
      {...o.rest}
    >
      <AgentScreenChromeHeader
        title={o.title}
        mode={o.mode}
        status={o.status}
        url={resolvedUrl}
        allowTakeover={o.allowTakeover}
        actions={o.actions}
        onTakeoverToggle={handleTakeoverToggle}
      />
      {isTakeover && <TakeoverBanner />}
      <AgentScreenViewport o={o} isTakeover={isTakeover} resolvedActivity={resolvedActivity} />
      <AgentScreenFooterDock
        status={o.status}
        steps={o.steps}
        currentStep={o.currentStep}
        onStepChange={o.onStepChange}
        onStatusChange={o.onStatusChange}
      />
    </section>
  );
};
