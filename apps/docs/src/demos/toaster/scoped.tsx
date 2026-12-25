"use client";

import { Toaster, toast, type ToasterSeedItem } from "@matt-ui/motion";
import { BILLING_INITIAL_TOASTS, BUILDS_INITIAL_TOASTS } from "./data";

const PANEL_CLASS = "flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4";

const BTN_CLASS = [
  "inline-flex h-7 cursor-pointer items-center justify-center rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs",
  "transition-colors duration-(--ui-duration-fast) hover:bg-accent",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

interface ScopedPanelProps {
  id: string;
  heading: string;
  actionLabel: string;
  defaultToasts: readonly ToasterSeedItem[];
  onPush: () => void;
}

function ScopedPanel({ id, heading, actionLabel, defaultToasts, onPush }: ScopedPanelProps) {
  return (
    <div className={PANEL_CLASS}>
      <div className="flex items-center justify-between gap-2">
        <p className="m-0 text-xs font-medium text-foreground">{heading}</p>
        <div className="flex items-center gap-1.5">
          <button type="button" className={BTN_CLASS} onClick={onPush}>
            {actionLabel}
          </button>
          <button type="button" className={BTN_CLASS} onClick={() => toast.clear(id)}>
            清空
          </button>
        </div>
      </div>
      <div className="relative h-[190px] w-full">
        <Toaster id={id} inline position="top-center" hotkey={null} defaultToasts={defaultToasts} />
      </div>
    </div>
  );
}

function pushBuildToast() {
  toast.success("制品构建完成", {
    description: "镜像已推送至内部制品库",
    toaster: "builds",
  });
}

function pushBillingToast() {
  toast.error("配额即将耗尽", {
    description: "对象存储网关本月用量已达 92%",
    toaster: "billing",
  });
}

export default function ToasterScopedDemo() {
  return (
    <div className="mx-auto grid w-full max-w-[760px] grid-cols-1 gap-4 md:grid-cols-2">
      <ScopedPanel
        id="builds"
        heading="构建流水线（id: builds）"
        actionLabel="推送构建通知"
        defaultToasts={BUILDS_INITIAL_TOASTS}
        onPush={pushBuildToast}
      />
      <ScopedPanel
        id="billing"
        heading="账单与配额（id: billing）"
        actionLabel="推送账单告警"
        defaultToasts={BILLING_INITIAL_TOASTS}
        onPush={pushBillingToast}
      />
    </div>
  );
}
