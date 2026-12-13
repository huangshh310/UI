import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import {
  BenchBadge,
  BenchFolder,
  BenchLogo,
  BenchMark,
  BenchPopup,
} from "./agent-workbench.detail.js";
import type { AgentWorkbenchProps, WorkbenchStep, WorkbenchTool } from "./agent-workbench.types.js";
import { benchCard, benchInset } from "./agent-workbench.variants.js";

function benchPhotoAllowed(source: string) {
  try {
    const url = new URL(source, "https://localhost");
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
function BenchPhoto({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !benchPhotoAllowed(source)) return <BenchMark />;
  return (
    <img
      className="size-full object-cover"
      src={source}
      referrerPolicy="no-referrer"
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
export function BenchPerson({ user }: { user: AgentWorkbenchProps["user"] }) {
  return (
    <div
      className={cn(benchCard, "px-3.5 py-[13px]")}
      data-bench-node=""
      data-slot="workbench-user"
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-[26px] shrink-0 place-items-center overflow-hidden rounded-full bg-muted"
        >
          {user.avatar ??
            (user.photo ? <BenchPhoto key={user.photo} source={user.photo} /> : <BenchMark />)}
        </span>
        <bdi title={user.name} className="truncate font-medium">
          {user.name}
        </bdi>
      </div>
      <div className={cn(benchInset, "mt-2.5 px-2.5 py-2")}>
        <p className="m-0 line-clamp-4 whitespace-pre-wrap wrap-anywhere" title={user.message}>
          {user.message}
        </p>
      </div>
    </div>
  );
}
interface BenchRun {
  agent: AgentWorkbenchProps["agent"];
  tools: readonly WorkbenchTool[];
  steps: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  done: boolean;
}
function BenchProgress({ steps, current, tools }: Pick<BenchRun, "steps" | "current" | "tools">) {
  return (
    <ol
      aria-label="工作进度"
      aria-live="polite"
      aria-relevant="additions text"
      className={cn(benchInset, "m-0 mt-2.5 h-[84px] list-none px-2.5 py-1.5")}
    >
      {steps.length === 0 && <li className="leading-6 text-muted-foreground">等待接收请求</li>}
      {steps.map((step) => {
        const running = step === current;
        const text = step.text?.trim() || (running ? "处理中…" : "已完成");
        const logo =
          step.at === "files" ? <BenchFolder /> : tools.find((tool) => tool.id === step.at)?.logo;
        return (
          <li
            key={step.id}
            data-slot="workbench-step"
            className={cn(
              "flex h-6 min-w-0 items-center gap-2",
              !running && "text-muted-foreground",
            )}
            title={text}
          >
            {running ? (
              <LoaderCircle
                aria-hidden
                data-slot="workbench-spin"
                className="shrink-0 text-(--wb-blue)"
                size={12}
              />
            ) : (
              <Check aria-hidden size={12} className="shrink-0 text-success" />
            )}
            <span className="min-w-0 flex-1 truncate">{text}</span>
            {logo && (
              <span
                aria-hidden
                className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5"
              >
                {logo}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
function agentFacts({ agent, steps, current, tools, done }: BenchRun) {
  const used = tools.filter((t) => steps.some((step) => step.at === t.id)).length;
  const now = current ? current.text || "处理中…" : done ? "已完成" : "空闲";
  return [
    ...(agent.details ?? []),
    { label: "当前", value: now },
    { label: "进度", value: `已完成 ${steps.length - Number(!!current)} 步` },
    { label: "已用工具", value: `${used} / ${tools.length}` },
  ];
}
export function BenchAssistant(run: BenchRun) {
  const { current, agent, done } = run;
  const latest = Array.from(
    { length: Math.min(3, run.steps.length) },
    (_, index) => run.steps[run.steps.length - index - 1]!,
  );
  const logo = <BenchMark seed={agent.id} working={!!current} />;
  return (
    <div
      className={cn(benchCard, "px-3.5 py-[13px]")}
      data-bench-node=""
      data-slot="workbench-agent"
    >
      <div className="flex h-8 items-center gap-2">
        <BenchLogo logo={logo} />
        <div className="min-w-0 flex-1 leading-4">
          <div className="truncate font-medium">{agent.name}</div>
          {agent.subtitle && (
            <div className="truncate text-xs text-muted-foreground">{agent.subtitle}</div>
          )}
        </div>
        <BenchBadge text={done ? "已完成" : current ? "工作中" : "空闲"} busy={!!current} />
      </div>
      <BenchProgress steps={latest} current={current} tools={run.tools} />
      <BenchPopup
        id="agent"
        name={agent.name}
        subtitle={agent.subtitle}
        logo={logo}
        details={agentFacts(run)}
        hint={[agent.name, agent.subtitle, ...latest.map((s) => s.text)].filter(Boolean).join("\n")}
      />
    </div>
  );
}
