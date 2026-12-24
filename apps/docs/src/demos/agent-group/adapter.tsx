"use client";

import { AgentGroup, type AgentGroupData, type GroupAgentState } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalMissionPayload {
  missionName: string;
  commander: { code: string; title: string; accent: string };
  subtasks: readonly {
    code: string;
    title: string;
    summary: string;
    phase: GroupAgentState;
    accent: string;
  }[];
  lastNote: { author: string; target: string; content: string };
}

const EXTERNAL_MISSION: ExternalMissionPayload = {
  missionName: "版本文档联调",
  commander: { code: "cmd", title: "发布协调员", accent: "var(--ui-palette-blue)" },
  subtasks: [
    {
      code: "api",
      title: "接口核验",
      summary: "比对新增字段与默认返回值",
      phase: "done",
      accent: "var(--ui-palette-teal)",
    },
    {
      code: "guide",
      title: "示例编写",
      summary: "补充适配器与受控状态片段",
      phase: "working",
      accent: "var(--ui-palette-purple)",
    },
    {
      code: "check",
      title: "链接巡检",
      summary: "扫描变更日志与内部锚点引用",
      phase: "queued",
      accent: "var(--ui-palette-amber)",
    },
  ],
  lastNote: {
    author: "guide",
    target: "cmd",
    content: "受控展开与自定义数据映射示例已验证通过。",
  },
};

const adaptMission = (raw: ExternalMissionPayload): AgentGroupData => ({
  title: raw.missionName,
  lead: { id: raw.commander.code, name: raw.commander.title, color: raw.commander.accent },
  agents: raw.subtasks.map((item) => ({
    id: item.code,
    name: item.title,
    task: item.summary,
    state: item.phase,
    color: item.accent,
  })),
  message: {
    from: raw.lastNote.author,
    to: raw.lastNote.target,
    text: raw.lastNote.content,
  },
});

export default function AgentGroupAdapterDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((prev) => !prev)}>
          {open ? "外部收起胶囊" : "外部展开卡片"}
        </Button>
        <span className="text-xs text-muted-foreground">
          当前状态：{open ? "展开卡片" : "折叠胶囊"}
        </span>
      </div>
      <AgentGroup
        data={EXTERNAL_MISSION}
        adapter={adaptMission}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}
