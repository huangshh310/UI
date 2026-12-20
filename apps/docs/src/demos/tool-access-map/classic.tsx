"use client";

import { ToolAccessMap, type AccessTool, type MapAgent } from "@matt-ui/motion";

const TOOLS: readonly AccessTool[] = [
  { id: "lint", name: "run_lint", description: "静态规则校验" },
  { id: "test", name: "run_tests", description: "执行集成测试套件" },
];

const AGENTS: readonly MapAgent[] = [
  {
    id: "qa",
    name: "质量代理",
    model: "Haiku 4.5",
    status: "done",
    task: "变更前自动化验收",
    tools: [
      {
        id: "lint",
        calls: [
          {
            id: "q1",
            status: "done",
            input: { target: "packages/motion" },
            output: { errors: 0 },
            durationMs: 210,
          },
        ],
      },
      {
        id: "test",
        calls: [
          {
            id: "q2",
            status: "done",
            input: { suite: "unit" },
            output: { passed: 42 },
            durationMs: 1450,
          },
        ],
      },
    ],
  },
];

export function ToolAccessMapClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolAccessMap agents={AGENTS} surface="classic" title="Classic 授权检查面板" tools={TOOLS} />
    </div>
  );
}
