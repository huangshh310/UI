"use client";

import { AgentTimeSplit } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";

const minute = 60_000;
const labels = ["执行任务", "工具调用", "等待确认", "空闲"];
function useWeeklyTime(paused: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (paused) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let visible = false;
    function update() {
      window.clearInterval(timer);
      if (visible && !media.matches) timer = window.setInterval(() => setStep((t) => t + 1), 1400);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      window.clearInterval(timer);
    };
  }, [paused]);
  const waiting = 641 + Math.floor(step / 5) * 9;
  const times = [1468 + 7 * step, 372 + 3 * step, waiting, 219];
  const slices = labels.map((label, i) => ({ id: label, label, ms: times[i]! * minute }));
  return { ref, slices, waiting, total: times.reduce((sum, value) => sum + value, 0) };
}
export function AgentTimeSplitBasic() {
  const [open, setOpen] = useState(false);
  const { ref, slices, waiting, total } = useWeeklyTime(open);
  return (
    <div ref={ref} className="mx-auto w-full max-w-[500px]">
      <AgentTimeSplit
        title="客服智能体本周耗时"
        slices={slices}
        live={!open}
        actionLabel={open ? "收起" : "打开"}
        onAction={() => setOpen(!open)}
      />
      {open && (
        <dl className="m-0 mt-3 grid gap-2 rounded-xl bg-card p-4 text-xs ring-1 ring-border">
          <div className="flex justify-between">
            <dt>人工等待占比</dt>
            <dd>{((100 * waiting) / total).toFixed(1)}%</dd>
          </div>
          <div className="flex justify-between">
            <dt>执行与工具调用合计</dt>
            <dd>{((total - waiting - 219) / 60).toFixed(1)} 小时</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
