"use client";

import { type RepoAgent, type RepoFile, RepoMap } from "@matt-ui/ui";
import { RotateCcw, StepForward } from "lucide-react";
import { useState } from "react";

const BASE_FILES: RepoFile[] = [
  { path: "src/app/layout.tsx", lines: 140, tokens: 1200 },
  { path: "src/app/page.tsx", lines: 220, tokens: 1950 },
  {
    path: "src/app/login/page.tsx",
    lines: 180,
    tokens: 1550,
    edits: [{ agent: "ui", added: 19, removed: 7 }],
  },
  { path: "src/app/settings/page.tsx", lines: 260, tokens: 2200 },
  { path: "src/app/api/route.ts", lines: 120, tokens: 1080 },
  {
    path: "src/components/LoginForm.tsx",
    lines: 210,
    tokens: 1840,
    edits: [{ agent: "ui", added: 36, removed: 14 }],
  },
  { path: "src/components/Header.tsx", lines: 150, tokens: 1250 },
  { path: "src/components/Sidebar.tsx", lines: 190, tokens: 1620 },
  { path: "src/components/Dialog.tsx", lines: 170, tokens: 1480 },
  { path: "src/components/Toast.tsx", lines: 110, tokens: 960 },
  {
    path: "src/lib/auth.ts",
    lines: 320,
    tokens: 2950,
    edits: [{ agent: "auth", added: 64, removed: 12 }],
  },
  {
    path: "src/lib/session.ts",
    lines: 240,
    tokens: 2180,
    edits: [{ agent: "auth", added: 22, removed: 8 }],
  },
  { path: "src/lib/api.ts", lines: 280, tokens: 2540 },
  { path: "src/lib/db.ts", lines: 160, tokens: 1410 },
  { path: "src/lib/utils.ts", lines: 110, tokens: 980 },
  { path: "tests/auth.test.ts", lines: 230, tokens: 2010 },
  { path: "tests/session.test.ts", lines: 150, tokens: 1320 },
  { path: "docs/auth.md", lines: 130, tokens: 1150 },
  { path: "docs/setup.md", lines: 90, tokens: 820 },
  { path: "package.json", lines: 70, tokens: 640 },
  { path: "README.md", lines: 110, tokens: 990 },
];

const AGENT_FRAMES: RepoAgent[][] = [
  [
    {
      id: "auth",
      name: "Auth Agent",
      file: "src/lib/auth.ts",
      action: "edit",
      task: "更新刷新令牌签发",
    },
    {
      id: "ui",
      name: "UI Agent",
      file: "src/app/login/page.tsx",
      action: "edit",
      task: "接入无感续期提示",
    },
    {
      id: "test",
      name: "Test Agent",
      file: "tests/auth.test.ts",
      action: "read",
      task: "检查单测覆盖率",
    },
  ],
  [
    {
      id: "auth",
      name: "Auth Agent",
      file: "src/lib/session.ts",
      action: "edit",
      task: "写入滑动过期逻辑",
    },
    {
      id: "ui",
      name: "UI Agent",
      file: "src/lib/session.ts",
      action: "edit",
      task: "扩展前端会话类型",
    },
    {
      id: "test",
      name: "Test Agent",
      file: "tests/session.test.ts",
      action: "edit",
      task: "补充过期回滚用例",
    },
  ],
  [
    { id: "auth", name: "Auth Agent", file: "src/lib/db.ts", action: "read", task: "核对会话索引" },
    {
      id: "ui",
      name: "UI Agent",
      file: "src/components/Toast.tsx",
      action: "edit",
      task: "添加重登提示条",
    },
    {
      id: "test",
      name: "Test Agent",
      file: "tests/auth.test.ts",
      action: "edit",
      task: "补充并发续期回归",
    },
  ],
];

export function RepoMapBasicDemo() {
  const [frame, setFrame] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RepoMap
        title="acme/web"
        branch="feat/token-refresh"
        files={BASE_FILES}
        agents={AGENT_FRAMES[frame]}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          点击顶栏 Agent 筛选涉及文件，悬停或方向键游走文件查看详情；可推进步骤观察冲突与化解
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setFrame((f) => (f + 1) % AGENT_FRAMES.length)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <StepForward className="size-3" />
            <span>
              下一步 ({frame + 1}/{AGENT_FRAMES.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setFrame(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3" />
            <span>重置</span>
          </button>
        </div>
      </div>
    </div>
  );
}
