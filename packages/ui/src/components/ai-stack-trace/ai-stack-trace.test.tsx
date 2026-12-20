import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiStackTrace, type AiStackTraceData, type AiStackTraceFixPayload } from "../../index.js";

afterEach(cleanup);

const TRACE_DATA: AiStackTraceData = {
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
      id: "f-users",
      fn: "async getUsers",
      location: "lib/users.ts:10:26",
      snippet: {
        file: "lib/users.ts",
        lines: [
          { lineNumber: 9, content: "export async function getUsers() {" },
          { lineNumber: 10, content: "  return fetch(`${ACCOUNTS_URL}/users`);", highlight: true },
        ],
      },
    },
    {
      id: "f-fw-1",
      fn: "AppRouteRouteModule.do",
      location: "next/dist/server/route-modules/app-route/module.js:412:21",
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

interface RawCrashReport {
  cmd: string;
  exit: number;
  err: { type: string; msg: string };
  stack: { id: string; fn?: string; loc: string; internal?: boolean }[];
}

describe("AiStackTrace", () => {
  it("渲染使用者传入的命令栏、错误标题、高亮代码片段与 Caused by 链", () => {
    render(<AiStackTrace data={TRACE_DATA} />);

    expect(screen.getByText(/curl -sf localhost:3000\/api\/users/)).toBeTruthy();
    expect(screen.getByText("exit 22")).toBeTruthy();
    expect(screen.getByText("TypeError")).toBeTruthy();
    expect(screen.getByText("fetch failed")).toBeTruthy();
    expect(screen.getByText("lib/users.ts")).toBeTruthy();
    expect(screen.getAllByText(/ECONNREFUSED/).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "请求修复" })).toBeNull();
  });

  it("支持通过 adapter 转换自有错误结构并覆盖文案", () => {
    const raw: RawCrashReport = {
      cmd: "pnpm test",
      exit: 1,
      err: { type: "AssertionError", msg: "expected 200 to equal 500" },
      stack: [{ id: "1", fn: "runSuite", loc: "tests/api.test.ts:42:5" }],
    };

    render(
      <AiStackTrace
        data={raw}
        adapter={(source: RawCrashReport): AiStackTraceData => ({
          command: { command: source.cmd, exitCode: source.exit },
          errorName: source.err.type,
          errorMessage: source.err.msg,
          frames: source.stack.map((item) => ({
            id: item.id,
            fn: item.fn,
            location: item.loc,
            framework: item.internal,
          })),
        })}
        labels={{ commandPrefix: "Ran", failedBadge: "Failed" }}
      />,
    );

    expect(screen.getByText("Ran")).toBeTruthy();
    expect(screen.getByText("Failed")).toBeTruthy();
    expect(screen.getByText("AssertionError")).toBeTruthy();
    expect(screen.getByText("expected 200 to equal 500")).toBeTruthy();
  });

  it("缺少数据时进入空态，并支持 loading / error 与重试回调，保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AiStackTrace title="诊断堆栈" labels={{ empty: "当前没有错误堆栈" }} />,
    );
    expect(screen.getByText("诊断堆栈")).toBeTruthy();
    expect(screen.getByText("当前没有错误堆栈")).toBeTruthy();

    rerender(<AiStackTrace title="诊断堆栈" status="loading" />);
    expect(screen.getByText("诊断堆栈")).toBeTruthy();
    expect(document.querySelector('[data-slot="ai-stack-trace"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <AiStackTrace title="诊断堆栈" status="error" error="拉取堆栈日志失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("拉取堆栈日志失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持展开框架帧、触发请求修复与复制回调，并支持受控 open 模式", async () => {
    const user = userEvent.setup();
    const onAskFix = vi.fn<(payload: AiStackTraceFixPayload) => void>();
    const onCopy = vi.fn<(text: string) => void>();
    const onOpenChange = vi.fn<(open: boolean) => void>();

    const { rerender } = render(
      <AiStackTrace
        data={TRACE_DATA}
        open={true}
        onOpenChange={onOpenChange}
        onAskFix={onAskFix}
        onCopy={onCopy}
      />,
    );

    await user.click(screen.getByRole("button", { name: /8 个框架帧/ }));
    expect(screen.getAllByText(/next\/dist\/server\/route-modules/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "请求修复" }));
    expect(onAskFix).toHaveBeenCalledWith({ name: "TypeError", message: "fetch failed" });

    await user.click(screen.getByRole("button", { name: "复制错误堆栈" }));
    expect(onCopy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "折叠错误堆栈" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("fetch failed")).toBeTruthy();

    rerender(
      <AiStackTrace
        data={TRACE_DATA}
        open={false}
        onOpenChange={onOpenChange}
        onAskFix={onAskFix}
        onCopy={onCopy}
      />,
    );
    expect(screen.queryByText("fetch failed")).toBeNull();
  });
});
