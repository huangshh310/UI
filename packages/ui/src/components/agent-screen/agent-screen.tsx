"use client";

/**
 * AgentScreen：智能体实时操作屏幕视口容器，
 * 集成虚拟浏览器顶栏、人机接管控制、虚拟光标叠加层、连接握手界面与步骤时间轴回放底栏。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import {
  AgentScreenChromeHeader,
  AgentScreenCursorOverlay,
  AgentScreenLoadingView,
} from "./agent-screen-parts.js";
import { AgentScreenFooterDock } from "./agent-screen.footer.js";
import type {
  AgentScreenLabels,
  AgentScreenProps,
  AgentScreenStatus,
} from "./agent-screen.types.js";
import {
  agentScreenShellVariants,
  agentScreenViewportVariants,
  DEFAULT_AGENT_SCREEN_LABELS,
} from "./agent-screen.variants.js";

const TakeoverBanner = ({ label }: { label: string }) => (
  <div
    data-slot="agent-screen-banner"
    className="flex items-center justify-center gap-1.5 border-b border-solid border-warning/25 bg-warning/10 px-3 py-1.5 text-[11px] font-medium text-warning"
  >
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-warning" />
    <span>{label}</span>
  </div>
);

const ActivityPill = ({ label, isTakeover }: { label: string; isTakeover: boolean }) => (
  <div
    data-slot="agent-screen-activity"
    className="pointer-events-none absolute bottom-3 left-3 z-(--ui-z-base) inline-flex items-center gap-1.5 rounded-full border border-solid border-background/15 bg-foreground/80 px-2.5 py-1 text-[11px] font-medium text-background shadow-sm backdrop-blur-md"
  >
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 rounded-full",
        isTakeover ? "bg-warning" : "motion-safe:animate-pulse bg-success",
      )}
    />
    <span>{label}</span>
  </div>
);

function nativeSectionProps(props: AgentScreenProps) {
  const {
    status: _status,
    defaultStatus: _defaultStatus,
    title: _title,
    mode: _mode,
    url: _url,
    loadingLabel: _loadingLabel,
    activityLabel: _activityLabel,
    cursor: _cursor,
    steps: _steps,
    currentStep: _currentStep,
    defaultCurrentStep: _defaultCurrentStep,
    aspectRatio: _aspectRatio,
    actions: _actions,
    allowTakeover: _allowTakeover,
    labels: _labels,
    onStatusChange: _onStatusChange,
    onTakeoverChange: _onTakeoverChange,
    onStepChange: _onStepChange,
    children: _children,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useScreenStatus(props: AgentScreenProps) {
  const [innerStatus, setInnerStatus] = useState<AgentScreenStatus>(
    props.defaultStatus ?? "loading",
  );
  const status = props.status ?? innerStatus;
  const setStatus = (next: AgentScreenStatus) => {
    if (props.status === undefined) setInnerStatus(next);
    props.onStatusChange?.(next);
  };
  const toggleTakeover = () => {
    const next = status !== "takeover";
    props.onTakeoverChange?.(next);
    setStatus(next ? "takeover" : "working");
  };
  return { status, isTakeover: status === "takeover", setStatus, toggleTakeover };
}

function useScreenStep(props: AgentScreenProps) {
  const initialStep = props.defaultCurrentStep ?? Math.max(0, (props.steps?.length ?? 1) - 1);
  const [innerStep, setInnerStep] = useState<number>(initialStep);
  const currentStep = props.currentStep ?? innerStep;
  const stepItem = props.steps?.[currentStep];
  const setStep = (index: number) => {
    if (props.currentStep === undefined) setInnerStep(index);
    props.onStepChange?.(index);
  };
  return {
    currentStep,
    resolvedUrl: stepItem?.url ?? props.url,
    resolvedActivity: props.activityLabel ?? stepItem?.label,
    setStep,
  };
}

function useScreenModel(props: AgentScreenProps) {
  return {
    ...useScreenStatus(props),
    ...useScreenStep(props),
    mode: props.mode ?? "browser",
  };
}

const AgentScreenViewport = ({
  props,
  status,
  labels,
  isTakeover,
  resolvedActivity,
}: {
  props: AgentScreenProps;
  status: AgentScreenStatus;
  labels: AgentScreenLabels;
  isTakeover: boolean;
  resolvedActivity?: string;
}) => (
  <div
    data-slot="agent-screen-viewport"
    style={{ aspectRatio: props.aspectRatio ?? "16 / 10" }}
    className={agentScreenViewportVariants()}
  >
    {status === "loading" ? (
      <AgentScreenLoadingView
        label={props.loadingLabel ?? labels.loading}
        mode={props.mode ?? "browser"}
        labels={labels}
      />
    ) : (
      <div className="relative size-full overflow-hidden">
        {props.children}
        {props.cursor && !isTakeover && <AgentScreenCursorOverlay cursor={props.cursor} />}
        {resolvedActivity && <ActivityPill label={resolvedActivity} isTakeover={isTakeover} />}
      </div>
    )}
  </div>
);

export const AgentScreen = (props: AgentScreenProps) => {
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const model = useScreenModel(props);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={model.status === "loading" || undefined}
      data-slot="agent-screen"
      data-status={model.status}
      data-mode={model.mode}
      className={cn(agentScreenShellVariants({ takeover: model.isTakeover }), props.className)}
      {...nativeSectionProps(props)}
    >
      <AgentScreenChromeHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        mode={model.mode}
        status={model.status}
        url={model.resolvedUrl}
        allowTakeover={props.allowTakeover ?? false}
        actions={props.actions}
        labels={labels}
        onTakeoverToggle={model.toggleTakeover}
      />
      {model.isTakeover && <TakeoverBanner label={labels.takeoverBanner} />}
      <AgentScreenViewport
        props={props}
        status={model.status}
        labels={labels}
        isTakeover={model.isTakeover}
        resolvedActivity={model.resolvedActivity}
      />
      <AgentScreenFooterDock
        status={model.status}
        steps={props.steps}
        currentStep={model.currentStep}
        labels={labels}
        onStepSelect={model.setStep}
        showStatusSwitch={Boolean(props.onStatusChange)}
        onStatusSelect={model.setStatus}
      />
    </section>
  );
};
