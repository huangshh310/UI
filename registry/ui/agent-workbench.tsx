// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { Check, File, Folder, LoaderCircle, Wrench } from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const benchAccent = "[--wb-blue:oklch(from_var(--ui-info,var(--primary))_l_c_252)]";
export const agentWorkbenchVariants = `@container relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground ${benchAccent} [&_*]:box-border`;
export const benchCard =
  "relative min-w-0 rounded-xl bg-card text-card-foreground shadow-xs ring-1 ring-border dark:bg-muted/50";
export const benchInset =
  "rounded-lg bg-foreground/[.035] shadow-[inset_0_0_0_1px_var(--ui-border,var(--border))] dark:bg-foreground/5";
export const benchTrigger =
  "absolute inset-0 m-0 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none hover:ring-1 hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-popup-open:ring-1 data-popup-open:ring-foreground/20";
export const benchPanel = `box-border max-h-(--available-height) w-[max(228px,var(--anchor-width))] max-w-[calc(100vw-16px)] overflow-auto rounded-xl bg-popover p-3 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring ${benchAccent} [&_*]:box-border`;
export const benchMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-bench-flow{from{stroke-dashoffset:.28}to{stroke-dashoffset:-1}}
 @keyframes matt-bench-twinkle{50%{opacity:.25}}
 @keyframes matt-bench-enter{from{opacity:0;translate:0 4px}}
 @keyframes matt-bench-spin{to{transform:rotate(360deg)}}
 [data-slot=workbench-light]{animation:matt-bench-flow calc(var(--ui-duration-slow)*3.5) linear infinite}
 [data-slot=workbench-working] rect{animation:matt-bench-twinkle calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=workbench-working] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=workbench-working] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
 [data-slot=workbench-detail],[data-slot=workbench-step]{animation:matt-bench-enter var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=workbench-spin]{animation:matt-bench-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
}`;
export type WorkbenchDetail = { label: string; value: string };
export interface WorkbenchTool {
  id: string;
  name: string;
  logo?: ReactNode;
  scope?: string;
  last?: string;
  when?: string;
  details?: readonly WorkbenchDetail[];
}
export interface WorkbenchFile {
  id: string;
  name: string;
  logo?: ReactNode;
  meta?: string;
  details?: readonly WorkbenchDetail[];
}
export interface WorkbenchStep {
  id: string;
  text?: string;
  at?: string;
  running?: boolean;
}
export interface AgentWorkbenchProps extends Omit<ComponentProps<"section">, "children"> {
  user: { name: string; message: string; photo?: string; avatar?: ReactNode };
  agent: { id: string; name: string; subtitle?: string; details?: readonly WorkbenchDetail[] };
  tools?: readonly WorkbenchTool[];
  files?: readonly WorkbenchFile[];
  steps?: readonly WorkbenchStep[];
  reading?: string;
  done?: boolean;
}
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
function BenchPerson({ user }: { user: AgentWorkbenchProps["user"] }) {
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
function BenchAssistant(run: BenchRun) {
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
const BenchSelection = createContext<{
  selected: string | null;
  select: (id: string | null) => void;
} | null>(null);
function BenchMark({ seed, working }: { seed?: string; working?: boolean }) {
  const pattern = seed
    ? Array.from(seed).reduce((n, c) => (n * 31 + c.charCodeAt(0)) & 511, 0) | 341
    : 511;
  return (
    <svg
      aria-hidden
      viewBox="0 0 15 15"
      fill="currentColor"
      className={cn("size-4 shrink-0", seed && "text-(--wb-blue)")}
      data-slot={working ? "workbench-working" : "workbench-mark"}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width={3}
          height={3}
          rx={0.5}
          opacity={pattern & (1 << i) ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}
function BenchFolder() {
  return (
    <Folder
      aria-hidden
      size={18}
      strokeWidth={1.5}
      className="fill-(--wb-blue)/50 text-(--wb-blue)"
    />
  );
}
function BenchLogo({ logo }: { logo: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-grid size-7 shrink-0 place-items-center rounded-lg bg-card shadow-xs ring-1 ring-border [&_svg]:size-[18px]"
    >
      {logo ?? <Wrench size={16} />}
    </span>
  );
}
function BenchBadge({ text, busy }: { text: string; busy?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium",
        busy ? "bg-(--wb-blue)/5 text-(--wb-blue)" : "bg-muted text-muted-foreground",
      )}
    >
      {busy && <LoaderCircle aria-hidden size={11} data-slot="workbench-spin" />}
      {text}
    </span>
  );
}
function BenchFacts({ details }: { details?: readonly WorkbenchDetail[] }) {
  if (!details?.length) return null;
  return (
    <dl className={cn(benchInset, "m-0 mt-2 grid gap-2 px-2.5 py-2 text-xs wrap-anywhere")}>
      {details.map(({ label, value }) => (
        <div className="flex justify-between gap-2" key={label}>
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="m-0 text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
interface BenchPopupProps {
  id: string;
  name: string;
  logo: ReactNode;
  subtitle?: string;
  hint?: string;
  badge?: ReactNode;
  details?: readonly WorkbenchDetail[];
  children?: ReactNode;
}
function BenchPopup(props: BenchPopupProps) {
  const { id, name, logo, subtitle, badge, details, children, hint } = props;
  const { selected, select } = useContext(BenchSelection)!;
  return (
    <Popover.Root open={selected === id} onOpenChange={(open) => select(open ? id : null)}>
      <Popover.Trigger className={benchTrigger} aria-label={`${name}详情`} title={hint ?? name} />
      <Popover.Portal>
        <Popover.Positioner className="z-(--ui-z-popover)" sideOffset={8} collisionPadding={8}>
          <Popover.Popup
            className={benchPanel}
            data-slot="workbench-detail"
            initialFocus={(kind) => kind === "keyboard"}
          >
            <div className="flex items-center gap-2">
              <BenchLogo logo={logo} />
              <div className="min-w-0 flex-1">
                <Popover.Title className="m-0 text-[13px] leading-4 font-medium wrap-anywhere">
                  {name}
                </Popover.Title>
                {subtitle && <div className="text-muted-foreground wrap-anywhere">{subtitle}</div>}
              </div>
              {badge}
            </div>
            <BenchFacts details={details} />
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
function BenchMore({
  items,
  kind,
}: {
  items: readonly { id: string; name: string; logo?: ReactNode }[];
  kind: "文件" | "工具";
}) {
  const name = `另有 ${items.length} 个${kind}`;
  return (
    <>
      <span className="text-xs text-muted-foreground">
        +{items.length} 个{kind}
      </span>
      <BenchPopup
        id={`more:${kind}`}
        name={name}
        logo={kind === "文件" ? <BenchFolder /> : <Wrench />}
      >
        <ul className="m-0 mt-2 grid list-none gap-2 p-0">
          {items.map((item) => (
            <li className="flex items-center gap-2 wrap-anywhere" key={item.id}>
              <BenchLogo logo={item.logo ?? <File />} />
              {item.name}
            </li>
          ))}
        </ul>
      </BenchPopup>
    </>
  );
}
function BenchFileRow({ file, active }: { file: WorkbenchFile; active: boolean }) {
  const logo = file.logo ?? <File />;
  return (
    <div
      className={cn(
        "relative flex h-7 items-center gap-2 rounded-md px-1",
        active && "bg-foreground/5",
      )}
      data-reading={active || undefined}
    >
      <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
        {logo}
      </span>
      <bdi className="min-w-0 flex-1 truncate">{file.name}</bdi>
      <span className="max-w-1/3 truncate text-xs text-muted-foreground">{file.meta}</span>
      <BenchPopup
        id={`file:${file.id}`}
        name={file.name}
        subtitle={file.meta}
        logo={logo}
        details={file.details}
        badge={active ? <BenchBadge text="读取中" /> : null}
      />
    </div>
  );
}
function BenchFiles({ files, reading }: { files: readonly WorkbenchFile[]; reading?: string }) {
  return (
    <div data-slot="workbench-files" data-bench-node="" className={cn(benchCard, "p-2.5")}>
      <div className="mb-2 flex h-[34px] items-center gap-2 px-1">
        <BenchLogo logo={<BenchFolder />} />
        <div className="leading-4">
          <div className="font-medium">已上传文件</div>
          <div className="text-xs text-muted-foreground">{files.length} 个文件</div>
        </div>
      </div>
      {files.slice(0, 4).map((file) => (
        <BenchFileRow key={file.id} file={file} active={reading === file.id} />
      ))}
      {files.length > 4 && (
        <div className="relative flex h-7 items-center rounded-md px-1">
          <BenchMore kind="文件" items={files.slice(4)} />
        </div>
      )}
    </div>
  );
}
interface BenchToolProps {
  tool: WorkbenchTool;
  calls: readonly WorkbenchStep[];
  current?: WorkbenchStep;
}
function BenchCalls({ calls, current }: Pick<BenchToolProps, "calls" | "current">) {
  if (!calls.length) return <span>尚未调用</span>;
  return (
    <ul className="m-0 grid list-none gap-1.5 p-0">
      {calls.map((step) => (
        <li className="wrap-anywhere" key={step.id}>
          {step.text || (step === current ? "处理中…" : "已完成")}
        </li>
      ))}
    </ul>
  );
}
function toolActivity({ tool, current, calls }: BenchToolProps) {
  const running = current?.at === tool.id;
  const text = running ? current.text || "处理中…" : tool.last || "暂无记录";
  const badge = (
    <BenchBadge busy={running} text={running ? "调用中" : calls.length ? "已使用" : "就绪"} />
  );
  return { running, text, badge };
}
function BenchTool(props: BenchToolProps) {
  const { tool, calls, current } = props;
  const { running, text, badge } = toolActivity(props);
  return (
    <div
      data-bench-node=""
      data-bench-tool={tool.id}
      className={cn(benchCard, "px-3.5 py-3", running && "ring-(--wb-blue)/35")}
    >
      <div className="flex h-8 items-start gap-2">
        <BenchLogo logo={tool.logo} />
        <div className="min-w-0 flex-1 leading-4">
          <div className="truncate font-medium">{tool.name}</div>
          <div className="truncate text-xs text-muted-foreground">{tool.scope}</div>
        </div>
        {badge}
      </div>
      <div className="mt-2.5 flex h-5 items-center gap-2 text-xs text-muted-foreground">
        <span className={cn("min-w-0 flex-1 truncate", running && "text-foreground")}>{text}</span>
        {!running && tool.when && <span className="max-w-1/3 truncate">{tool.when}</span>}
      </div>
      <BenchPopup
        id={`tool:${tool.id}`}
        name={tool.name}
        subtitle={tool.scope}
        hint={[tool.name, tool.scope, text].filter(Boolean).join("\n")}
        logo={tool.logo}
        badge={badge}
        details={tool.details}
      >
        <div className="mt-2.5 mb-1 text-muted-foreground">本次请求</div>
        <BenchCalls calls={calls} current={current} />
      </BenchPopup>
    </div>
  );
}
function BenchTools({
  tools,
  steps,
  current,
}: {
  tools: readonly WorkbenchTool[];
  steps: readonly WorkbenchStep[];
  current?: WorkbenchStep;
}) {
  const extra = tools.length > 4;
  const layout = [
    "",
    "@min-[720px]:max-w-[258px]",
    "@min-[720px]:max-w-[532px] @min-[720px]:grid-cols-2",
    "@min-[720px]:grid-cols-3",
    "@min-[720px]:grid-cols-4",
  ];
  return (
    <div
      className={cn(
        "mx-auto grid w-full min-w-0 grid-cols-1 gap-4",
        layout[Math.min(tools.length, 4)],
      )}
    >
      {tools.slice(0, extra ? 3 : 4).map((tool) => (
        <BenchTool
          key={tool.id}
          tool={tool}
          calls={steps.filter((s) => s.at === tool.id)}
          current={current}
        />
      ))}
      {extra && (
        <div
          data-bench-node=""
          data-bench-tool="more:tools"
          className={cn(benchCard, "grid min-h-[86px] place-items-center")}
        >
          <BenchMore kind="工具" items={tools.slice(3)} />
        </div>
      )}
    </div>
  );
}
type BenchPoint = { x: number; y: number };
type BenchWire = { id: string; from: BenchPoint; to: BenchPoint; path: string };
function toolWire(id: string, from: BenchPoint, to: BenchPoint): BenchWire {
  const mid = (from.y + to.y) / 2;
  const radius = Math.min(7, Math.abs(from.x - to.x) / 2);
  const bend = radius * Math.sign(to.x - from.x);
  const path = `M${from.x} ${from.y} V${mid - radius} q0 ${radius} ${bend} ${radius} H${to.x - bend} q${bend} 0 ${bend} ${radius} V${to.y}`;
  return { id, from, to, path };
}
function benchWires(stage: HTMLElement) {
  const agent = stage.querySelector<HTMLElement>("[data-slot=workbench-agent]")!;
  const user = stage.querySelector<HTMLElement>("[data-slot=workbench-user]")!;
  const files = stage.querySelector<HTMLElement>("[data-slot=workbench-files]");
  const tools = stage.querySelectorAll<HTMLElement>("[data-bench-tool]");
  if (user.offsetTop + user.offsetHeight <= agent.offsetTop) return [];
  const y = agent.offsetTop + agent.offsetHeight / 2;
  const left = agent.offsetLeft,
    right = left + agent.offsetWidth;
  const start = user.offsetLeft + user.offsetWidth;
  const wires: BenchWire[] = [
    { id: "user", from: { x: start, y }, to: { x: left, y }, path: `M${start} ${y}H${left}` },
  ];
  if (files)
    wires.push({
      id: "files",
      from: { x: right, y },
      to: { x: files.offsetLeft, y },
      path: `M${right} ${y}H${files.offsetLeft}`,
    });
  tools.forEach((tool, index) => {
    const to = { x: tool.offsetLeft + tool.offsetWidth / 2, y: tool.offsetTop };
    const center = index === (tools.length - 1) / 2;
    const x = center ? to.x : left + ((index + 1) * agent.offsetWidth) / (tools.length + 1);
    wires.push(
      toolWire(tool.dataset.benchTool!, { x, y: agent.offsetTop + agent.offsetHeight }, to),
    );
  });
  return wires;
}
function useBenchWires() {
  const svg = useRef<SVGSVGElement>(null);
  const [wires, setWires] = useState<BenchWire[]>([]);
  useLayoutEffect(() => {
    const stage = svg.current!.parentElement!;
    if (typeof ResizeObserver === "undefined") return;
    const refresh = () => setWires(benchWires(stage));
    const observer = new ResizeObserver(refresh);
    observer.observe(stage);
    for (const el of stage.querySelectorAll("[data-bench-node]")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { svg, wires };
}
function BenchWires({ active }: { active?: string }) {
  const { svg, wires } = useBenchWires();
  return (
    <svg
      ref={svg}
      data-slot="workbench-wires"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible text-(--wb-blue) @min-[720px]:block"
      aria-hidden
      strokeLinecap="round"
      fill="none"
    >
      {wires.map((w) => {
        const lit = active === w.id;
        return (
          <g key={w.id} data-active={lit ? w.id : undefined} stroke="currentColor">
            <path d={w.path} strokeWidth="1.25" opacity={lit ? 0.55 : 0.2} />
            {lit && (
              <path
                data-slot="workbench-light"
                d={w.path}
                strokeWidth="1.8"
                pathLength="1"
                strokeDasharray=".28 1.1"
              />
            )}
            <circle
              cx={w.from.x}
              cy={w.from.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
            <circle
              cx={w.to.x}
              cy={w.to.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
          </g>
        );
      })}
    </svg>
  );
}
function currentBenchStep(steps: NonNullable<AgentWorkbenchProps["steps"]>) {
  for (let i = steps.length - 1; i >= 0; i--) if (steps[i]?.running) return steps[i];
}
export function AgentWorkbench(input: AgentWorkbenchProps) {
  const {
    title = "智能体工作台",
    className,
    user,
    agent,
    steps = [],
    tools = [],
    files = [],
    reading,
    done = false,
    ...props
  } = input;
  const instance = useId();
  const [selected, select] = useState<string | null>(null);
  const control = useMemo(() => ({ selected, select }), [selected]);
  return (
    <section
      data-slot="agent-workbench"
      aria-label={`${title} ${instance}`}
      className={cn(agentWorkbenchVariants, className)}
      {...props}
    >
      <style>{benchMotion}</style>
      <BenchSelection.Provider value={control}>
        <BenchStage
          user={user}
          agent={agent}
          steps={steps}
          tools={tools}
          files={files}
          reading={reading}
          done={done}
        />
      </BenchSelection.Provider>
    </section>
  );
}
type BenchStageProps = Required<
  Pick<AgentWorkbenchProps, "user" | "agent" | "steps" | "files" | "tools" | "done">
> &
  Pick<AgentWorkbenchProps, "reading">;
function BenchStage(input: BenchStageProps) {
  const { user, agent, steps, files, tools, done, reading } = input;
  const current = done ? undefined : currentBenchStep(steps);
  return (
    <div className="relative grid min-w-0 grid-cols-1 gap-4 @min-[720px]:gap-16">
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 items-center gap-4 @min-[720px]:gap-9",
          files.length
            ? "@min-[720px]:grid-cols-[1fr_1.45fr_1.1fr]"
            : "@min-[720px]:mx-auto @min-[720px]:w-full @min-[720px]:max-w-[580px] @min-[720px]:grid-cols-[1fr_1.45fr]",
        )}
      >
        <BenchPerson user={user} />
        <BenchAssistant agent={agent} tools={tools} steps={steps} current={current} done={done} />
        {files.length > 0 && <BenchFiles files={files} reading={done ? undefined : reading} />}
      </div>
      {tools.length > 0 && <BenchTools tools={tools} current={current} steps={steps} />}
      <BenchConnections tools={tools} hasFiles={!!files.length} active={current?.at} />
    </div>
  );
}
function BenchConnections({
  tools,
  hasFiles,
  active,
}: {
  tools: NonNullable<AgentWorkbenchProps["tools"]>;
  hasFiles: boolean;
  active?: string;
}) {
  const overflow = tools.length > 4 && tools.some((tool, i) => i >= 3 && tool.id === active);
  const layout = JSON.stringify([hasFiles, ...tools.map((t) => t.id)]);
  return <BenchWires key={layout} active={overflow ? "more:tools" : active} />;
}
