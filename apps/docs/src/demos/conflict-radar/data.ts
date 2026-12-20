import type { ConflictRadarData, RadarAgent, RadarEdit, RadarFile } from "@matt-ui/ui";

export interface StepEdit extends RadarEdit {
  at: number;
  until: number;
}

export const RADAR_EDITS: Record<string, StepEdit[]> = {
  "src/checkout/payment.ts": [
    {
      agentId: "checkout",
      lines: [40, 68],
      summary: "Waits for the charge to settle before the receipt renders",
      at: 0,
      until: 3,
    },
    {
      agentId: "payments",
      lines: [52, 80],
      summary: "Confirms the intent once with an idempotency key",
      at: 1,
      until: 4,
    },
    {
      agentId: "retries",
      lines: [44, 58],
      summary: "Wraps the charge in three retries with backoff",
      at: 2,
      until: 5,
    },
  ],
  "src/checkout/receipt.tsx": [{ agentId: "checkout", lines: [12, 30], at: 0, until: 3 }],
  "tests/checkout.spec.ts": [
    {
      agentId: "checkout",
      lines: [20, 44],
      summary: "Waits for the payment before it looks for the receipt",
      at: 1,
      until: 3,
    },
    {
      agentId: "retries",
      lines: [30, 52],
      summary: "Adds a case where the first two charges fail",
      at: 2,
      until: 5,
    },
  ],
  "src/lib/payments.ts": [{ agentId: "payments", lines: [1, 120], at: 0, until: 4 }],
  "src/lib/retry.ts": [{ agentId: "retries", lines: [1, 48], at: 0, until: 5 }],
  "package.json": [{ agentId: "payments", lines: [18, 18], at: 2, until: 4 }],
};

const DONE_AT: Record<string, number> = { checkout: 3, payments: 4, retries: 5 };

export const buildRadarAgents = (step: number): RadarAgent[] => [
  {
    id: "checkout",
    name: "Checkout",
    model: "Atlas 5",
    branch: "fix/flaky-checkout",
    status: step >= DONE_AT.checkout! ? "done" : "running",
  },
  {
    id: "payments",
    name: "Payments v2",
    model: "Nova 2",
    branch: "chore/payments-v2",
    status: step >= DONE_AT.payments! ? "done" : "running",
  },
  {
    id: "retries",
    name: "Retries",
    model: "Pulse 4",
    branch: "fix/retry-backoff",
    status: step >= DONE_AT.retries! ? "done" : "running",
  },
];

export const buildRadarFiles = (step: number): RadarFile[] =>
  Object.entries(RADAR_EDITS).map(([path, edits]) => ({
    path,
    edits: edits
      .filter((e) => e.at <= step)
      .map(({ at: _at, until, ...edit }) => ({ ...edit, active: step < until })),
  }));

export const SETTLED_RADAR_DATA: ConflictRadarData = {
  agents: buildRadarAgents(5),
  files: buildRadarFiles(5),
};

export interface WorkspaceRunResponse {
  runId: string;
  workers: {
    workerId: string;
    label: string;
    modelName: string;
    gitBranch: string;
    finished: boolean;
  }[];
  touchedFiles: {
    filePath: string;
    patches: {
      workerId: string;
      startLine: number;
      endLine: number;
      proposal?: string;
    }[];
  }[];
}

export const WORKSPACE_RUN_RESPONSE: WorkspaceRunResponse = {
  runId: "run_92f0",
  workers: [
    {
      workerId: "auth",
      label: "鉴权改造",
      modelName: "Atlas 5",
      gitBranch: "feat/oauth-pkce",
      finished: true,
    },
    {
      workerId: "session",
      label: "会话刷新",
      modelName: "Nova 2",
      gitBranch: "fix/token-refresh",
      finished: true,
    },
  ],
  touchedFiles: [
    {
      filePath: "src/auth/session.ts",
      patches: [
        {
          workerId: "auth",
          startLine: 22,
          endLine: 48,
          proposal: "校验 PKCE code_verifier 后签发新会话",
        },
        {
          workerId: "session",
          startLine: 30,
          endLine: 55,
          proposal: "过期前 5 分钟自动静默轮换刷新令牌",
        },
      ],
    },
    {
      filePath: "src/auth/cookies.ts",
      patches: [{ workerId: "session", startLine: 1, endLine: 26 }],
    },
  ],
};

export const toConflictRadarData = (res: WorkspaceRunResponse): ConflictRadarData => ({
  agents: res.workers.map((w) => ({
    id: w.workerId,
    name: w.label,
    model: w.modelName,
    branch: w.gitBranch,
    status: w.finished ? "done" : "running",
  })),
  files: res.touchedFiles.map((f) => ({
    path: f.filePath,
    edits: f.patches.map((p) => ({
      agentId: p.workerId,
      lines: [p.startLine, p.endLine],
      summary: p.proposal,
    })),
  })),
});
