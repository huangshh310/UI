"use client";

import { AgentWorkbench } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  WORKBENCH_ACTIONS,
  WORKBENCH_AGENT,
  WORKBENCH_DELAYS,
  WORKBENCH_FILES,
  WORKBENCH_TOOLS,
  WORKBENCH_USER,
} from "./data";

const delays = WORKBENCH_DELAYS;
function useWorkbenchReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0),
    [visible, setVisible] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      if (media.matches) setFrame(delays.length);
    };
    finish();
    media.addEventListener("change", finish);
    const observer = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", finish);
    };
  }, []);
  useEffect(() => {
    if (!visible || frame === delays.length) return;
    const timer = setTimeout(() => setFrame(frame + 1), delays[frame]);
    return () => clearTimeout(timer);
  }, [visible, frame]);
  return { root, frame, replay: () => setFrame(0) };
}
export default function AgentWorkbenchBasic() {
  const { root, frame, replay } = useWorkbenchReplay();
  const [message, setMessage] = useState("");
  const steps = WORKBENCH_ACTIONS.slice(0, frame).map((step, i) => ({
    ...step,
    running: i === frame - 1,
  }));
  const recent = new Map<string, string>();
  for (const step of steps) if (!step.running) recent.set(step.at, step.text);
  const tools = WORKBENCH_TOOLS.map((tool) =>
    recent.has(tool.id) ? { ...tool, last: recent.get(tool.id), when: "刚刚" } : tool,
  );
  return (
    <div ref={root} className="mx-auto w-full max-w-[804px]">
      <AgentWorkbench
        data={{
          user: WORKBENCH_USER,
          agent: WORKBENCH_AGENT,
          tools,
          files: WORKBENCH_FILES,
          steps,
          reading: frame === 2 ? "budget" : undefined,
          done: frame === delays.length,
        }}
        onOpenFile={(file) => setMessage(`打开「${file.name}」预览`)}
        onOpenTool={(tool) => setMessage(`进入「${tool.name}」授权设置`)}
      />
      <div className="mt-5 flex flex-col items-center gap-2">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-card px-3 py-1.5 font-sans text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={replay}
        >
          <RotateCcw aria-hidden size={12} />
          重新播放
        </button>
        <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
      </div>
    </div>
  );
}
