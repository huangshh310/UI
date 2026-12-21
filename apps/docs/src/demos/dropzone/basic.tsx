"use client";

import { Dropzone, type DropzoneItem } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  DEMO_ACCEPT,
  DEMO_MAX_SIZE,
  demoUploadFile,
  SETTLED_UPLOAD_ITEMS,
  UPLOADING_SNAPSHOT_ITEMS,
} from "./data";

type DemoPreset = "settled" | "uploading";

const BTN_CLASS =
  "inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground";

function useDemoItems(initial: DropzoneItem[]) {
  const [items, setItems] = useState<DropzoneItem[]>(initial);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const retrySimulatedItem = (target: DropzoneItem) => {
    if (target.file) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    let progress = 0.15;
    setItems((prev) =>
      prev.map((it) =>
        it.id === target.id
          ? { ...it, status: "uploading", progress, remainingSeconds: 2, error: undefined }
          : it,
      ),
    );
    timerRef.current = window.setInterval(() => {
      progress = Math.min(1, progress + 0.25);
      const done = progress >= 1;
      setItems((prev) =>
        prev.map((it) =>
          it.id === target.id
            ? {
                ...it,
                status: done ? "done" : "uploading",
                progress,
                remainingSeconds: done ? 0 : Math.max(1, Math.ceil((1 - progress) * 2)),
              }
            : it,
        ),
      );
      if (done && timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 180);
  };

  return { items, setItems, retrySimulatedItem };
}

export default function DropzoneBasicDemo() {
  const [preset, setPreset] = useState<DemoPreset>("settled");
  const { items, setItems, retrySimulatedItem } = useDemoItems(SETTLED_UPLOAD_ITEMS);

  const switchPreset = (next: DemoPreset) => {
    setPreset(next);
    setItems(next === "settled" ? SETTLED_UPLOAD_ITEMS : UPLOADING_SNAPSHOT_ITEMS);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <Dropzone
        surface="clean"
        accept={DEMO_ACCEPT}
        maxSize={DEMO_MAX_SIZE}
        items={items}
        onItemsChange={setItems}
        onUpload={demoUploadFile}
        onRetry={retrySimulatedItem}
      />
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          data-active={preset === "settled"}
          className={BTN_CLASS}
          onClick={() => switchPreset("settled")}
        >
          完成与重试态
        </button>
        <button
          type="button"
          data-active={preset === "uploading"}
          className={BTN_CLASS}
          onClick={() => switchPreset("uploading")}
        >
          上传进行中
        </button>
        <button type="button" className={BTN_CLASS} onClick={() => switchPreset("settled")}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>重置示例</span>
        </button>
      </div>
    </div>
  );
}
