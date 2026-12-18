"use client";

import { PetriNet, type PetriPlace, type PetriTransition } from "@matt-ui/ui";

const places: PetriPlace[] = [
  { id: "api", label: "待建接口", col: 0, row: 0, tokens: 1 },
  { id: "ui", label: "待建界面", col: 0, row: 1, tokens: 1 },
  { id: "docs", label: "待写文档", col: 0, row: 2, tokens: 1 },
  { id: "api-ready", label: "接口就绪", col: 2, row: 0 },
  { id: "ui-ready", label: "界面就绪", col: 2, row: 1 },
  { id: "draft", label: "草稿完成", col: 2, row: 2 },
  { id: "tested", label: "测试通过", col: 4, row: 0.5 },
  { id: "approved", label: "文档通过", col: 4, row: 2 },
  { id: "shipped", label: "已发布", col: 6, row: 1.25, kind: "end" },
];

const transitions: PetriTransition[] = [
  {
    id: "backend",
    label: "开发接口",
    agent: {
      id: "backend",
      name: "后端助手",
      color: "var(--ui-context-tool, var(--context-tool))",
    },
    col: 1,
    row: 0,
    inputs: ["api"],
    outputs: ["api-ready"],
  },
  {
    id: "frontend",
    label: "搭建界面",
    agent: {
      id: "frontend",
      name: "前端助手",
      color: "var(--ui-context-user, var(--context-user))",
    },
    col: 1,
    row: 1,
    inputs: ["ui"],
    outputs: ["ui-ready"],
  },
  {
    id: "write",
    label: "起草文档",
    agent: { id: "writer", name: "文档助手", color: "var(--ui-context-file, var(--context-file))" },
    col: 1,
    row: 2,
    inputs: ["docs"],
    outputs: ["draft"],
  },
  {
    id: "test",
    label: "集成测试",
    agent: { id: "qa", name: "测试助手", color: "var(--ui-trail, var(--trail))" },
    col: 3,
    row: 0.5,
    inputs: ["api-ready", "ui-ready"],
    outputs: ["tested"],
  },
  {
    id: "review",
    label: "审阅文档",
    agent: {
      id: "reviewer",
      name: "审校助手",
      color: "var(--ui-context-tools, var(--context-tools))",
    },
    col: 3,
    row: 2,
    inputs: ["draft"],
    outputs: ["approved"],
  },
  {
    id: "release",
    label: "发布版本",
    agent: { id: "release", name: "发布助手", color: "var(--ui-kept, var(--kept))" },
    col: 5,
    row: 1.25,
    inputs: ["tested", "approved"],
    outputs: ["shipped"],
  },
];

const run = [["backend", "frontend", "write"], ["test", "review"], "release"];

export function PetriNetBasic() {
  return (
    <PetriNet
      className="max-w-[756px]"
      name="发布 v2.4"
      places={places}
      transitions={transitions}
      run={run}
    />
  );
}
