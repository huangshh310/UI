"use client";

import { RunWindow } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const RANGE = [540, 960] as const;

export function RunWindowBasic() {
  const [span, setSpan] = useState<[number, number]>([630, 840]);
  const [now, setNow] = useState(720);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setNow((prev) => (prev >= 835 ? 645 : prev + 2));
    }, 900);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <RunWindow
        title="数据同步窗口"
        label="增量快照同步"
        agent={{ id: "sync", name: "调度代理" }}
        range={RANGE}
        start={span[0]}
        end={span[1]}
        now={now}
        step={15}
        actionLabel="查看"
        onChange={(nextStart: number, nextEnd: number) => setSpan([nextStart, nextEnd])}
        onAction={() => setOpened((v) => !v)}
      />
      {opened && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          可拖拽色块或两端手柄调整窗口，也可用方向键按 15 分钟步进微调。
        </p>
      )}
    </div>
  );
}
