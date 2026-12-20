"use client";

import { RunTransit, type RunTransitStatus } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const TOTAL_MS = 846_000;

export function RunTransitBasic() {
  const [progress, setProgress] = useState(0.32);
  const [status, setStatus] = useState<RunTransitStatus>("running");
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (status !== "running") return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 1) {
          setStatus("done");
          return 1;
        }
        return Math.min(1, +(prev + 0.025).toFixed(3));
      });
    }, 240);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status !== "done") return;
    const timer = window.setTimeout(() => {
      setProgress(0.08);
      setStatus("running");
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <RunTransit
        title="客户数据迁移"
        agent={{ id: "migrator", name: "迁移代理" }}
        from={{ code: "Postgres", label: "prod-eu-1" }}
        to={{ code: "Supabase", label: "eu-central-1" }}
        progress={progress}
        eta={Math.round((1 - progress) * TOTAL_MS)}
        took={TOTAL_MS}
        status={status}
        actionLabel="查看"
        onAction={() => setOpened((v) => !v)}
      />
      {opened && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          正在查看迁移任务日志：已同步 1,420,000 行，零主键冲突。
        </p>
      )}
    </div>
  );
}
