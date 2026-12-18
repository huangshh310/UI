"use client";

import { type RepoAgent, type RepoFile, RepoMap } from "@matt-ui/ui";

const FILES: RepoFile[] = [
  { path: "src/app/layout.tsx", lines: 140, tokens: 1200 },
  {
    path: "src/app/login/page.tsx",
    lines: 180,
    tokens: 1650,
    edits: [{ agent: "ui", added: 19, removed: 7 }],
  },
  {
    path: "src/app/api/auth/route.ts",
    lines: 145,
    tokens: 1380,
    edits: [{ agent: "auth", added: 42, removed: 9 }],
  },
  {
    path: "src/components/LoginForm.tsx",
    lines: 210,
    tokens: 1920,
    edits: [{ agent: "ui", added: 36, removed: 14 }],
  },
  { path: "src/components/Dialog.tsx", lines: 170, tokens: 1510 },
  {
    path: "src/lib/auth.ts",
    lines: 320,
    tokens: 3420,
    edits: [{ agent: "auth", added: 64, removed: 12 }],
  },
  {
    path: "src/lib/session.ts",
    lines: 240,
    tokens: 2680,
    edits: [{ agent: "auth", added: 28, removed: 11 }],
  },
  { path: "src/lib/db.ts", lines: 160, tokens: 1490 },
  { path: "tests/auth.test.ts", lines: 230, tokens: 2100 },
  {
    path: "tests/session.test.ts",
    lines: 150,
    tokens: 1280,
    edits: [{ agent: "test", added: 52, removed: 4 }],
  },
  { path: "docs/auth.md", lines: 130, tokens: 1850 },
];

const AGENTS: RepoAgent[] = [
  {
    id: "auth",
    name: "Auth Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "刷新令牌并发锁",
  },
  {
    id: "ui",
    name: "UI Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "同步会话状态类型",
  },
  {
    id: "test",
    name: "Test Agent",
    file: "tests/session.test.ts",
    action: "edit",
    task: "验证多端失效用例",
  },
];

export function RepoMapExtensionsDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-2">
      <RepoMap
        title="acme/web"
        branch="feat/multi-agent-refactor"
        files={FILES}
        agents={AGENTS}
        searchable
        filterable
        weightModes={["lines", "churn", "tokens"]}
        depthOptions={[1, 2, 3]}
        drillable
        inspectable
      />
      <p className="m-0 text-xs text-muted-foreground">
        支持路径实时检索、状态筛选（已变更/活动中/冲突）、面积权重切换（行数/改动量/Tokens）、目录层级切换与点击目录名下钻，点击文件展开底部检视条
      </p>
    </div>
  );
}
