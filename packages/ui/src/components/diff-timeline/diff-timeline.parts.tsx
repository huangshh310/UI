/**
 * DiffTimeline 的共享小件：代理像素标记、路径标签、紧凑计数、文件图标与顶部/底部信息条。
 */
import { cn } from "@matt-ui/utils";
import { File, FileCode2, FileImage } from "lucide-react";
import type { CSSProperties } from "react";
import type { PreparedTimeline } from "./diff-timeline.model.js";
import type { DiffTimelineAgent } from "./diff-timeline.types.js";
import {
  formatClock,
  formatCompactCount,
  formatSigned,
  hashAgentId,
  resolveAgentMask,
  splitFilePath,
  type DiffFileKind,
} from "./diff-timeline.utils.js";
import { DIFF_TIMELINE_BADGE, DIFF_TIMELINE_MARK_TONES } from "./diff-timeline.variants.js";

export type DiffCountSign = "+" | "−" | "net" | "none";

/** 计数文本：达到四位数后在 440px 以下容器切换为 4.8k，屏幕阅读器始终读完整值 */
export const DiffCount = ({ value, sign }: { value: number; sign: DiffCountSign }) => {
  const full = sign === "none" ? String(value) : formatSigned(value, sign === "net" ? "net" : sign);
  if (Math.abs(value) < 1000) return <>{full}</>;
  const prefix =
    sign === "+" ? "+" : sign === "−" ? "−" : sign === "net" ? (value < 0 ? "−" : "+") : "";
  const compact = `${prefix}${formatCompactCount(Math.abs(value))}`;
  return (
    <span>
      <span className="sr-only">{full}</span>
      <span aria-hidden="true" className="@max-[440px]:hidden">
        {full}
      </span>
      <span aria-hidden="true" className="hidden @max-[440px]:inline">
        {compact}
      </span>
    </span>
  );
};

/** 文件路径：视觉上目录弱化、文件名强调；窄容器隐藏目录，无障碍名称保留完整路径 */
export const DiffPath = ({
  file,
  folder,
  base,
  className,
}: {
  file: string;
  folder: string;
  base: string;
  className?: string;
}) => (
  <span title={file} className={cn("min-w-0", className)}>
    {folder ? <span className="text-muted-foreground @max-[440px]:sr-only">{folder}</span> : null}
    <span className="text-foreground">{base}</span>
  </span>
);

const FILE_TONE_CLASSES = {
  code: "text-trail",
  image: "text-context-user",
  file: "text-muted-foreground",
} satisfies Record<DiffFileKind, string>;

/** 文件图标：代码蓝、图片粉、其余使用弱化色 */
export const DiffFileIcon = ({ kind }: { kind: DiffFileKind }) => {
  const Icon = kind === "code" ? FileCode2 : kind === "image" ? FileImage : File;
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", FILE_TONE_CLASSES[kind])}
      strokeWidth={1.75}
    />
  );
};

/** 3×3 像素标记：agent.id 决定图案、色调与实时闪烁的相位 */
const DiffPixelMark = ({ agentId, live }: { agentId: string; live: boolean }) => {
  const mask = resolveAgentMask(agentId);
  const tone =
    DIFF_TIMELINE_MARK_TONES[hashAgentId(agentId) % DIFF_TIMELINE_MARK_TONES.length] ?? "bg-trail";
  return (
    <span
      data-slot="diff-timeline-mark"
      data-live={live ? "true" : "false"}
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center self-center"
    >
      <span className="grid grid-cols-3 gap-px">
        {Array.from({ length: 9 }, (_, index) => {
          const on = ((mask >> index) & 1) === 1;
          const style = { "--dt-i": index, "--dt-on": on ? 1 : 0.16 } as CSSProperties;
          return (
            <i
              key={index}
              style={style}
              className={cn("size-[3px] rounded-[0.75px]", tone, on ? "opacity-100" : "opacity-20")}
            />
          );
        })}
      </span>
    </span>
  );
};

const statusLabel = (timeline: PreparedTimeline, live: boolean): string => {
  if (live) return timeline.currentFile ? "Editing" : "Waiting for first edit";
  const count = timeline.visible.length;
  if (count === 0) return "No edits yet";
  return `Done · ${count} ${count === 1 ? "edit" : "edits"} in ${formatClock(timeline.elapsed)}`;
};

const DiffHeaderIdentity = ({
  agent,
  context,
  timeline,
  live,
}: {
  agent: DiffTimelineAgent;
  context?: string;
  timeline: PreparedTimeline;
  live: boolean;
}) => {
  const current = timeline.currentFile;
  const currentPath = current ? splitFilePath(current) : null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <DiffPixelMark agentId={agent.id} live={live} />
      <div className="min-w-0">
        <h2 className="m-0 flex min-w-0 items-baseline gap-1 text-[13px] leading-[18px] font-medium">
          <span className="truncate text-foreground">{agent.name}</span>
          {context ? (
            <span className="min-w-0 truncate text-xs font-normal text-muted-foreground">
              · {context}
            </span>
          ) : null}
        </h2>
        <output
          data-slot="diff-timeline-status"
          aria-live={live ? "polite" : "off"}
          aria-atomic="true"
          className="m-0 block truncate text-xs leading-4 text-muted-foreground tabular-nums"
        >
          {live && current && currentPath ? (
            <>
              Editing{" "}
              <DiffPath file={current} folder={currentPath.folder} base={currentPath.base} />
            </>
          ) : (
            statusLabel(timeline, live)
          )}
        </output>
      </div>
    </div>
  );
};

const DiffHeaderTotals = ({ timeline }: { timeline: PreparedTimeline }) => (
  <p className="m-0 flex shrink-0 items-center justify-end gap-1 text-xs leading-4 text-muted-foreground tabular-nums @max-[440px]:justify-start @max-[440px]:pl-[26px]">
    <span className={cn(DIFF_TIMELINE_BADGE, "bg-success/12 text-success")}>
      <DiffCount value={timeline.totals.added} sign="+" />
    </span>
    <span className={cn(DIFF_TIMELINE_BADGE, "bg-destructive/10 text-destructive")}>
      <DiffCount value={timeline.totals.removed} sign="−" />
    </span>
    <span className="ml-1 @max-[440px]:ml-0">
      across {timeline.totals.files} {timeline.totals.files === 1 ? "file" : "files"}
    </span>
  </p>
);

/** 顶栏：代理名称与上下文、当前状态活区、可见汇总徽标 */
export const DiffTimelineHeader = ({
  agent,
  context,
  timeline,
  live,
}: {
  agent: DiffTimelineAgent;
  context?: string;
  timeline: PreparedTimeline;
  live: boolean;
}) => (
  <header className="flex items-start justify-between gap-3 px-4 pt-3.5 @max-[440px]:flex-col @max-[440px]:items-stretch @max-[440px]:gap-2">
    <DiffHeaderIdentity agent={agent} context={context} timeline={timeline} live={live} />
    <DiffHeaderTotals timeline={timeline} />
  </header>
);

/** 底部图例：新增、删除线段与净变化值 */
export const DiffTimelineFooter = ({ net }: { net: number }) => (
  <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pt-1.5 pb-3.5 text-xs leading-4 text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-(--dt-add)" />
      Added
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-(--dt-del)" />
      Removed
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="w-3 border-t border-dashed border-muted-foreground/70" />
      <span>
        Net{" "}
        <b className="font-medium text-foreground tabular-nums">
          <DiffCount value={net} sign="net" />
        </b>
      </span>
    </span>
  </footer>
);
