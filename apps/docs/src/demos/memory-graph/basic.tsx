"use client";

import { MemoryGraph, type Memory, type MemoryTool } from "@matt-ui/ui";
import Figma from "@lobehub/icons/es/Figma";
import Github from "@lobehub/icons/es/Github";
import Notion from "@lobehub/icons/es/Notion";
import Vercel from "@lobehub/icons/es/Vercel";
import { CalendarDays, Cloud, Mail, MessageSquareText, RotateCcw, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";

const agent = { id: "assistant", name: "个人助手", subtitle: "准备就绪" };
const now = Date.UTC(2026, 10, 30, 8);
const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;
const recalling = ["brief"];
const activeTools = ["linear"];

const initialMemories: Memory[] = [
  {
    id: "brief",
    text: "偏好简短回答",
    source: "你曾两次要求精简回复",
    tag: "回复偏好",
    artifact: {
      name: "对话反馈",
      kind: "聊天记录",
      logo: <MessageSquareText className="text-trail" />,
    },
    learned: now - 9 * day,
    uses: 28,
  },
  {
    id: "profile",
    text: "在微光担任产品设计师",
    source: "来自个人资料",
    tag: "个人信息",
    artifact: { name: "林夏的简历.pdf", kind: "PDF" },
    learned: now - 88 * day,
    uses: 41,
  },
  {
    id: "launch",
    text: "新版将于 12 月 4 日上线",
    source: "来自项目启动会",
    tag: "改版计划",
    artifact: { name: "启动会纪要.docx", kind: "DOCX" },
    via: "notion",
    related: ["budget"],
    learned: now - 21 * day,
    uses: 12,
  },
  {
    id: "budget",
    text: "第四季度设计预算为 32 万元",
    source: "来自财务预算表",
    tag: "改版计划",
    artifact: { name: "设计预算.xlsx", kind: "XLSX" },
    via: "notion",
    learned: now - 60 * day,
    uses: 6,
  },
];

const initialTools: MemoryTool[] = [
  {
    id: "github",
    name: "GitHub",
    logo: <Github size={14} />,
    access: "读写",
    scope: "glow/web",
    note: "创建了合并请求 #482",
    used: now - 42 * minute,
    calls: 318,
  },
  {
    id: "linear",
    name: "Linear",
    logo: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="text-commit-refactor" aria-hidden>
        <path d="M2.9 4.2A12 12 0 0 1 19.8 21.1ZM1.8 5.6 18.4 22.2Q17.6 22.7 16.7 23L1 7.3Q1.3 6.4 1.8 5.6ZM.3 9.2 14.8 23.7Q13.6 24 12.2 24L0 11.8Q0 10.4.3 9.2ZM.2 14 10 23.8A12 12 0 0 1 .2 14Z" />
      </svg>
    ),
    access: "只读",
    scope: "官网改版",
    note: "列出了待解决的问题",
    used: now,
    calls: 54,
  },
  {
    id: "notion",
    name: "Notion",
    logo: <Notion size={14} />,
    access: "只读",
    scope: "设计知识库",
    note: "查看了晨会记录",
    used: now - day,
    calls: 96,
  },
  {
    id: "figma",
    name: "Figma",
    logo: <Figma.Color size={14} />,
    access: "只读",
    scope: "微光设计文件",
    note: "查看了最新设计稿",
    used: now - 5 * hour,
    calls: 32,
  },
  {
    id: "vercel",
    name: "Vercel",
    logo: <Vercel size={14} />,
    access: "部署",
    scope: "预览环境",
    note: "部署了预览版本",
    used: now - 2 * day,
    calls: 17,
  },
];

const catalog: MemoryTool[] = [
  {
    id: "calendar",
    name: "日历",
    logo: <CalendarDays className="text-trail-strong" />,
    access: "只读",
    scope: "工作日程",
    calls: 0,
  },
  {
    id: "mail",
    name: "邮件",
    logo: <Mail className="text-destructive" />,
    access: "只读",
    scope: "收件箱",
    calls: 0,
  },
  {
    id: "drive",
    name: "云盘",
    logo: <Cloud className="text-success" />,
    access: "只读",
    scope: "项目文件夹",
    calls: 0,
  },
];

const action =
  "inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 hover:bg-accent hover:text-foreground active:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11";

function useResources() {
  const [memories, setMemories] = useState(initialMemories);
  const [tools, setTools] = useState(initialTools);
  const [forgotten, setForgotten] = useState<Memory[]>([]);
  const last = forgotten.at(-1);
  const visible = useMemo(() => {
    if (!forgotten.length) return memories;
    const hidden = new Set(forgotten.map((memory) => memory.id));
    return memories.filter((memory) => !hidden.has(memory.id));
  }, [memories, forgotten]);

  function addFiles(files: File[]) {
    const names = files.map((file) => file.name);
    setMemories((current) => [
      ...current,
      ...names.map((name, index) => ({
        id: `file-${current.length + index}`,
        text: name,
        source: "本地文件名",
        tag: "本地文件",
        learned: now,
        uses: 0,
      })),
    ]);
  }

  function reset() {
    setForgotten([]);
    setMemories(initialMemories);
    setTools(initialTools);
  }

  function toggle(kind: "memory" | "tool", id: string, enabled: boolean) {
    function update<T extends Memory | MemoryTool>(item: T) {
      if (item.id !== id) return item;
      return { ...item, disabled: !enabled };
    }
    if (kind === "memory") setMemories((current) => current.map(update));
    else setTools((current) => current.map(update));
  }

  return { visible, tools, last, toggle, addFiles, setTools, setForgotten, reset };
}

export function MemoryGraphBasic() {
  const { visible, tools, last, toggle, addFiles, setTools, setForgotten, reset } = useResources();
  return (
    <div className="mx-auto w-full min-w-0 max-w-[760px]">
      <MemoryGraph
        agent={agent}
        memories={visible}
        tools={tools}
        using={activeTools}
        recalling={recalling}
        now={now}
        catalog={catalog}
        onToggle={toggle}
        onForget={(memory) => setForgotten((current) => [...current, memory])}
        onAddFiles={addFiles}
        onAddTool={(tool) => setTools((current) => [...current, tool])}
      />
      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
        <span aria-live="polite" className="mr-auto min-w-0 truncate">
          {last ? `已遗忘「${last.text}」` : "仅在本页记录文件名，不上传文件"}
        </span>
        {last && (
          <button
            type="button"
            className={action}
            onClick={() => setForgotten((current) => current.slice(0, -1))}
          >
            <Undo2 size={14} aria-hidden />
            撤销
          </button>
        )}
        <button type="button" className={action} onClick={reset}>
          <RotateCcw size={13} aria-hidden />
          重置
        </button>
      </div>
    </div>
  );
}
