/**
 * ChatComposer 示例数据：模型、文件夹、应用与自定义工具。正式组件不内置任何品牌或业务示例数据。
 */
import type { ChatComposerApp, ChatComposerModel, ChatComposerTool } from "@matt-ui/ui";
import { FileText, Files, Goal, Paperclip, PencilLine, Sparkles, Video } from "lucide-react";

const red = "oklch(from var(--ui-destructive,var(--destructive)) 0.65 0.23 28)";
const blue = "oklch(from var(--ui-info,var(--primary)) 0.7 0.17 250)";
const green = "oklch(from var(--ui-success,var(--primary)) 0.7 0.15 155)";
const gold = "oklch(from var(--ui-warning,var(--primary)) 0.8 0.16 78)";

function MailMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path fill={blue} d="M0 5l4 3v10H1l-1-1Z" />
      <path fill={green} d="M16 8l4-3v12l-1 1h-3Z" />
      <path fill={red} d="M0 5q0-4 3-2l7 5.2L17 3q3-2 3 2v2l-10 7L0 7Z" />
      <path fill={gold} d="M16 3.8 17 3q3-2 3 2v2l-4 3Z" />
    </svg>
  );
}

function TeamMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      {[green, red, gold, blue].map((color, i) => (
        <g key={color} fill={color} transform={`rotate(${90 * i} 10 10)`}>
          <rect x="10.6" y="0.4" width="4" height="9" rx="2" />
          <path d="M15.6 9.4v-2a2 2 0 1 1 2 2Z" />
        </g>
      ))}
    </svg>
  );
}

function TaskMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" strokeWidth="4" aria-hidden>
      <path d="m3 8 7-5 7 5" stroke={red} />
      <path d="M2 12q8 10 16 0" stroke="var(--ui-primary,var(--primary))" />
    </svg>
  );
}

export const DEMO_MODELS: readonly ChatComposerModel[] = [
  { id: "auto", name: "Auto", logo: <Sparkles size={18} /> },
  { id: "pro", name: "Reasoning Pro", description: "适合复杂规划与长文" },
  { id: "fast", name: "Flash Mini", description: "低延迟日常问答" },
];

export const MINIMAL_MODELS: readonly ChatComposerModel[] = [
  { id: "fast", name: "快答模型" },
  { id: "deep", name: "深思模型" },
];

export const DEMO_APPS: readonly ChatComposerApp[] = [
  { id: "mail", name: "邮件", logo: <MailMark /> },
  { id: "chat", name: "团队频道", logo: <TeamMark /> },
  { id: "tasks", name: "任务看板", logo: <TaskMark /> },
];

export const DEMO_FOLDERS: readonly string[] = [
  "Q3 Campaign",
  "Brand assets",
  "Hiring",
  "Research",
];

export const DEMO_TOOLS: readonly ChatComposerTool[] = [
  { id: "files", name: "文件和文件夹", logo: <Paperclip strokeWidth={1.5} />, group: "添加" },
  { id: "goal", name: "目标", logo: <Goal strokeWidth={1.5} />, description: "设置持续执行的目标" },
  { id: "skill", name: "录制技能", logo: <Video strokeWidth={1.5} /> },
  { id: "draw", name: "绘图", logo: <PencilLine strokeWidth={1.5} />, description: "绘制草图" },
  {
    id: "documents",
    name: "文档",
    logo: <Files strokeWidth={1.5} />,
    description: "创建和编辑文档",
    group: "插件",
  },
  {
    id: "pdf",
    name: "PDF",
    logo: <FileText strokeWidth={1.5} />,
    description: "阅读、创建和验证 PDF",
  },
];

export const DEMO_DICTATION = "帮团队起草一份本周进展简报，突出已完成项与下周风险";
