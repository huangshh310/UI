"use client";

import { SetupGuide } from "@matt-ui/motion";
import { useState } from "react";
import { SETUP_GROUPS } from "./data";

export default function SetupGuideClassicDemo() {
  const [closed, setClosed] = useState(false);
  const [editing, setEditing] = useState(false);

  if (closed) {
    return (
      <div className="mx-auto flex w-full max-w-[320px] items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-xs">
        <span className="text-muted-foreground">已收起新手上线清单</span>
        <button
          type="button"
          onClick={() => setClosed(false)}
          className="cursor-pointer rounded-full bg-foreground px-3 py-1 font-medium text-background"
        >
          重新打开
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-[320px] gap-2">
      <SetupGuide
        title={editing ? "新手上线清单（编辑中）" : "新手上线清单"}
        groups={SETUP_GROUPS}
        onEdit={() => setEditing((v) => !v)}
        onClose={() => setClosed(true)}
        surface="classic"
      />
    </div>
  );
}
