"use client";

import { Spinner } from "@matt-ui/ui";
import { useState } from "react";

const BUTTON_BASE =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 font-sans text-sm font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-70";

const runPending = (start: (pending: boolean) => void) => {
  start(true);
  setTimeout(() => start(false), 1800);
};

/** 按钮内加载态：点击后进入 pending，替换为 spinner+文案并禁用。 */
export default function SpinnerButtonsDemo() {
  const [saving, setSaving] = useState(false);
  const [deploying, setDeploying] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={saving}
        onClick={() => runPending(setSaving)}
        className={`${BUTTON_BASE} border border-solid border-transparent bg-signal text-signal-foreground hover:bg-signal/90`}
      >
        {saving && <Spinner size="xs" label="保存中" />}
        <span>{saving ? "保存中…" : "保存更改"}</span>
      </button>
      <button type="button" disabled={deploying} onClick={() => runPending(setDeploying)}>
        {deploying && <Spinner size="xs" label="部署中" />}
        <span>{deploying ? "部署中…" : "重新部署"}</span>
      </button>
      <button
        type="button"
        disabled
        aria-label="正在发布"
        className={`${BUTTON_BASE} size-9 border border-solid border-border bg-card px-0 text-foreground dark:border-white/12`}
      >
        <Spinner size="sm" label="正在发布" />
      </button>
    </div>
  );
}
