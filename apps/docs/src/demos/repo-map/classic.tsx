"use client";

import { type RepoAgent, type RepoFile, RepoMap } from "@matt-ui/ui";

const FILES: RepoFile[] = [
  { path: "src/app/layout.tsx", lines: 140 },
  { path: "src/app/login/page.tsx", lines: 180, edits: [{ agent: "ui", added: 19, removed: 7 }] },
  {
    path: "src/components/LoginForm.tsx",
    lines: 210,
    edits: [{ agent: "ui", added: 36, removed: 14 }],
  },
  { path: "src/components/Header.tsx", lines: 150 },
  { path: "src/lib/auth.ts", lines: 320, edits: [{ agent: "auth", added: 64, removed: 12 }] },
  { path: "src/lib/session.ts", lines: 240, edits: [{ agent: "auth", added: 22, removed: 8 }] },
  { path: "src/lib/db.ts", lines: 160 },
  { path: "tests/auth.test.ts", lines: 230 },
  { path: "tests/session.test.ts", lines: 150 },
];

const CONFLICT_AGENTS: RepoAgent[] = [
  {
    id: "auth",
    name: "Auth Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "更新滑动会话窗口",
  },
  {
    id: "ui",
    name: "UI Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "调整客户端会话结构",
  },
  {
    id: "test",
    name: "Test Agent",
    file: "tests/auth.test.ts",
    action: "read",
    task: "准备回归断言",
  },
];

export function RepoMapClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px]">
      <RepoMap
        surface="classic"
        title="acme/web"
        branch="feat/session-rotation"
        files={FILES}
        agents={CONFLICT_AGENTS}
      />
    </div>
  );
}
