"use client";
import { useEffect, useState } from "react";
import { AgentMetroMap } from "@matt-ui/motion";
import { buildMetroDemoLines, metroBaseStations } from "./data";

export function AgentMetroMapBasic() {
  const [step, setStep] = useState(0);
  const [decision, setDecision] = useState<"waiting" | "approved" | "rejected">("waiting");

  useEffect(() => {
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => setStep((v) => v + 1), 2800);
    return () => window.clearInterval(timer);
  }, []);

  const stations = metroBaseStations.map((s) => {
    if (s.id !== "signoff") return s;
    if (decision === "approved") return { ...s, status: undefined };
    if (decision === "rejected") return { ...s, status: "failed" as const };
    return s;
  });

  return (
    <div className="flex w-full max-w-[900px] flex-col gap-3 rounded-3xl bg-muted/45 p-4 sm:p-6">
      <AgentMetroMap
        title="Ship v2.4"
        stations={stations}
        lines={buildMetroDemoLines(step, decision === "approved")}
        onApprove={() => setDecision("approved")}
        onReject={() => setDecision("rejected")}
      />
      <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span data-metro-log="">
          {decision === "waiting"
            ? "点击任意站点或线路查看详情，点击 Sign-off 可执行发布审批。"
            : decision === "approved"
              ? "已批准 Sign-off，Planner 列车已推进至 Production。"
              : "已拒绝 Sign-off，站点已标记为失败状态。"}
        </span>
        {decision !== "waiting" ? (
          <button
            type="button"
            className="cursor-pointer rounded-md border-0 bg-card px-2 py-1 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/75 hover:bg-muted"
            onClick={() => setDecision("waiting")}
          >
            重置审批
          </button>
        ) : null}
      </div>
    </div>
  );
}
