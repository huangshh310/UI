import type { AiStackTraceData } from "@matt-ui/ui";

export const SAMPLE_STACK_TRACE: AiStackTraceData = {
  command: {
    command: "curl -sf localhost:3000/api/users",
    exitCode: 22,
    duration: "1.8s",
  },
  errorName: "TypeError",
  errorMessage: "fetch failed",
  frameworkFrameCount: 8,
  frameworkGroupLabel: "next",
  frames: [
    {
      id: "f-undici",
      location: "node:internal/deps/undici/undici:13510:13",
    },
    {
      id: "f-users",
      fn: "async getUsers",
      location: "lib/users.ts:10:26",
      snippet: {
        file: "lib/users.ts",
        lines: [
          {
            lineNumber: 7,
            content: 'const ACCOUNTS_URL = process.env.ACCOUNTS_URL ?? "http://127.0.0.1:8787";',
          },
          { lineNumber: 8, content: "" },
          { lineNumber: 9, content: "export async function getUsers(): Promise<User[]> {" },
          {
            lineNumber: 10,
            content: "  const response = await fetch(`${ACCOUNTS_URL}/users`, {",
            highlight: true,
          },
          { lineNumber: 11, content: "    next: { revalidate: 60 }," },
          { lineNumber: 12, content: "  });" },
          { lineNumber: 13, content: "  const rows: UserRow[] = await response.json();" },
          { lineNumber: 14, content: "  return rows.map(toUser);" },
          { lineNumber: 15, content: "}" },
        ],
      },
    },
    {
      id: "f-route",
      fn: "async GET",
      location: "app/api/users/route.ts:8:17",
    },
    {
      id: "f-fw-1",
      fn: "AppRouteRouteModule.do",
      location: "next/dist/server/route-modules/app-route/module.js:412:21",
      framework: true,
      frameworkLabel: "next",
    },
    {
      id: "f-fw-2",
      fn: "AppRouteRouteModule.handle",
      location: "next/dist/server/route-modules/app-route/module.js:518:30",
      framework: true,
      frameworkLabel: "next",
    },
    {
      id: "f-fw-3",
      fn: "NextNodeServer.handleCatchallRenderRequest",
      location: "next/dist/server/next-server.js:304:19",
      framework: true,
      frameworkLabel: "next",
    },
  ],
  cause: {
    name: "Error",
    code: "ECONNREFUSED",
    message: "connect ECONNREFUSED 127.0.0.1:8787",
  },
};

export interface TelemetryCrashPayload {
  runner: { shell: string; code: number; elapsed: string };
  exception: { kind: string; detail: string; rootCause?: { code: string; summary: string } };
  callStack: { key: string; symbol?: string; file: string; line: number; vendor?: boolean }[];
}

export const RAW_TELEMETRY_CRASH: TelemetryCrashPayload = {
  runner: { shell: "pnpm --filter @acme/api test:integration", code: 1, elapsed: "2.4s" },
  exception: {
    kind: "DatabaseTimeoutError",
    detail: "Query exceeded 5000ms statement_timeout",
    rootCause: { code: "57014", summary: "canceling statement due to statement timeout" },
  },
  callStack: [
    { key: "c1", symbol: "OrderRepository.listRecent", file: "src/orders/repo.ts", line: 84 },
    { key: "c2", symbol: "listOrdersHandler", file: "src/orders/handler.ts", line: 29 },
    {
      key: "c3",
      symbol: "Pool.query",
      file: "node_modules/pg-pool/index.js",
      line: 391,
      vendor: true,
    },
  ],
};

export const adaptTelemetryCrash = (raw: TelemetryCrashPayload): AiStackTraceData => ({
  command: {
    command: raw.runner.shell,
    exitCode: raw.runner.code,
    duration: raw.runner.elapsed,
  },
  errorName: raw.exception.kind,
  errorMessage: raw.exception.detail,
  frameworkGroupLabel: "pg-pool",
  frames: raw.callStack.map((frame) => ({
    id: frame.key,
    fn: frame.symbol,
    location: `${frame.file}:${frame.line}`,
    framework: frame.vendor,
    frameworkLabel: frame.vendor ? "pg-pool" : undefined,
  })),
  cause: raw.exception.rootCause
    ? {
        name: "PostgresError",
        code: raw.exception.rootCause.code,
        message: raw.exception.rootCause.summary,
      }
    : null,
});
