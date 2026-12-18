"use client";

import { MemoryGraph, type Memory, type MemoryTool } from "@matt-ui/ui";
import {
  AudioLines,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FolderArchive,
  Mail,
  NotebookPen,
} from "lucide-react";

const agent = { id: "research", name: "访谈助手" };
const memories: Memory[] = [
  { id: "length", text: "每场访谈控制在半小时内", source: "招募说明", via: "mail" },
  { id: "consent", text: "录音前先征得同意", source: "访谈须知", via: "guide", related: ["audio"] },
  { id: "notes", text: "原话与观察分开记录", source: "笔记模板", via: "notes" },
  { id: "locale", text: "按受访者时区预约", source: "邀约流程", via: "calendar" },
  { id: "privacy", text: "报告中使用受访者编号", source: "隐私约定", via: "guide" },
  { id: "check", text: "会后核对转写稿", source: "整理清单", via: "tasks" },
  { id: "archive", text: "按月份归档访谈资料", source: "归档规则", via: "archive" },
  {
    id: "audio",
    text: "保留原始录音",
    source: "仅保留授权的音频",
    via: "audio-library",
    related: ["consent", "archive"],
  },
];
const tools: MemoryTool[] = [
  { id: "guide", name: "研究手册", logo: <BookOpen />, access: "只读", scope: "团队规范" },
  { id: "notes", name: "访谈笔记", logo: <NotebookPen />, access: "读写", scope: "研究小组" },
  { id: "mail", name: "邀约邮箱", logo: <Mail />, access: "只读", scope: "招募邮件" },
  { id: "calendar", name: "团队日历", logo: <CalendarDays />, access: "读写", scope: "访谈日程" },
  { id: "tasks", name: "任务清单", logo: <ClipboardList />, access: "读写", scope: "跟进事项" },
  { id: "archive", name: "资料归档", logo: <FolderArchive />, access: "只读", scope: "历史项目" },
  {
    id: "audio-library",
    name: "录音库",
    logo: <AudioLines />,
    access: "只读",
    scope: "已授权录音",
    note: "核对原始音频",
    calls: 12,
  },
];

export function MemoryGraphOverflow() {
  return (
    <MemoryGraph
      title="访谈资料与权限"
      agent={agent}
      memories={memories}
      tools={tools}
      using={["audio-library"]}
      recalling={["audio"]}
    />
  );
}
