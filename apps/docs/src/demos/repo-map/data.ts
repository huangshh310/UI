import type { RepoAgent, RepoFile, RepoMapData } from "@matt-ui/ui";

export const REPO_MAP_BASE_FILES: RepoFile[] = [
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

export const REPO_MAP_AGENT_FRAMES: RepoAgent[][] = [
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

export const REPO_MAP_CLASSIC_DATA: RepoMapData = {
  files: [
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
  ],
  agents: [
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
  ],
};

export const REPO_MAP_EXTENSIONS_DATA: RepoMapData = {
  files: [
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
  ],
  agents: [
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
  ],
};

export interface WorkspaceTreeSnapshot {
  repo: string;
  ref: string;
  nodes: {
    filePath: string;
    loc: number;
    tokenCount: number;
    diffs?: { actorId: string; ins: number; del: number }[];
  }[];
  sessions: {
    actorId: string;
    label: string;
    targetPath?: string;
    mode: "write" | "inspect";
    summary?: string;
  }[];
}

export const WORKSPACE_TREE_SNAPSHOT: WorkspaceTreeSnapshot = {
  repo: "platform/core",
  ref: "feat/streaming-parser",
  nodes: [
    {
      filePath: "packages/parser/tokenizer.ts",
      loc: 380,
      tokenCount: 3100,
      diffs: [{ actorId: "parser", ins: 54, del: 18 }],
    },
    {
      filePath: "packages/parser/stream.ts",
      loc: 260,
      tokenCount: 2240,
      diffs: [{ actorId: "parser", ins: 21, del: 9 }],
    },
    { filePath: "packages/runtime/scheduler.ts", loc: 290, tokenCount: 2450 },
    {
      filePath: "packages/runtime/buffer.ts",
      loc: 175,
      tokenCount: 1500,
      diffs: [{ actorId: "runtime", ins: 31, del: 6 }],
    },
    { filePath: "tests/parser.spec.ts", loc: 210, tokenCount: 1820 },
  ],
  sessions: [
    {
      actorId: "parser",
      label: "Parser Bot",
      targetPath: "packages/parser/stream.ts",
      mode: "write",
      summary: "Handle chunk boundary flush",
    },
    {
      actorId: "runtime",
      label: "Runtime Bot",
      targetPath: "packages/runtime/buffer.ts",
      mode: "write",
      summary: "Zero-copy ring buffer",
    },
    {
      actorId: "qa",
      label: "QA Bot",
      targetPath: "tests/parser.spec.ts",
      mode: "inspect",
      summary: "Verify regression coverage",
    },
  ],
};

export const toRepoMapData = (snapshot: WorkspaceTreeSnapshot): RepoMapData => ({
  files: snapshot.nodes.map((node) => ({
    path: node.filePath,
    lines: node.loc,
    tokens: node.tokenCount,
    edits: node.diffs?.map((diff) => ({ agent: diff.actorId, added: diff.ins, removed: diff.del })),
  })),
  agents: snapshot.sessions.map((session) => ({
    id: session.actorId,
    name: session.label,
    file: session.targetPath,
    action: session.mode === "write" ? "edit" : "read",
    task: session.summary,
  })),
});
