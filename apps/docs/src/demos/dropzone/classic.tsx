"use client";

import { Dropzone, type DropzoneItem } from "@matt-ui/motion";
import { useState } from "react";
import {
  DEMO_ACCEPT,
  DEMO_MAX_SIZE,
  demoUploadFile,
  SETTLED_UPLOAD_ITEMS,
  UPLOADING_SNAPSHOT_ITEMS,
} from "./data";

const BTN_CLASS =
  "inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground";

export default function DropzoneClassicDemo() {
  const [mode, setMode] = useState<"settled" | "uploading">("settled");
  const [items, setItems] = useState<DropzoneItem[]>(SETTLED_UPLOAD_ITEMS);

  const selectMode = (next: "settled" | "uploading") => {
    setMode(next);
    setItems(next === "settled" ? SETTLED_UPLOAD_ITEMS : UPLOADING_SNAPSHOT_ITEMS);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <Dropzone
        surface="classic"
        accept={DEMO_ACCEPT}
        maxSize={DEMO_MAX_SIZE}
        items={items}
        onItemsChange={setItems}
        onUpload={demoUploadFile}
        onRetry={(target) =>
          setItems((prev) =>
            prev.map((it) =>
              it.id === target.id ? { ...it, status: "done", progress: 1, error: undefined } : it,
            ),
          )
        }
      />
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          data-active={mode === "settled"}
          className={BTN_CLASS}
          onClick={() => selectMode("settled")}
        >
          Classic · 完成态
        </button>
        <button
          type="button"
          data-active={mode === "uploading"}
          className={BTN_CLASS}
          onClick={() => selectMode("uploading")}
        >
          Classic · 单色进度条
        </button>
      </div>
    </div>
  );
}
