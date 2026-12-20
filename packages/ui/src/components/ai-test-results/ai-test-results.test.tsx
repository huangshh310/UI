/** AiTestResults 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiTestResults, type AiTestFilter, type AiTestResultsData } from "../../index.js";

afterEach(cleanup);

const REPORT: AiTestResultsData = {
  files: [
    {
      id: "auth",
      path: "src/auth/login.test.ts",
      durationMs: 320,
      cases: [
        { id: "a1", suite: "login", name: "接受正确密码", status: "passed", durationMs: 12 },
        {
          id: "a2",
          suite: "login",
          name: "锁定连续失败的账号",
          status: "failed",
          durationMs: 250,
          failure: {
            name: "AssertionError",
            message: "expected 3 to equal 5",
            diff: [
              { type: "expected", text: "5" },
              { type: "received", text: "3" },
            ],
          },
        },
        { id: "a3", name: "兼容旧版令牌", status: "skipped", durationMs: 0 },
      ],
    },
  ],
};

describe("AiTestResults", () => {
  it("渲染使用者提供的报告：汇总、文件分组与默认展开的失败 Diff", () => {
    render(<AiTestResults data={REPORT} />);
    expect(screen.getByText("1 通过，1 失败，1 跳过 · 320ms")).toBeTruthy();
    expect(screen.getByText("src/auth/login.test.ts")).toBeTruthy();
    expect(screen.getByText("expected 3 to equal 5")).toBeTruthy();
    expect(screen.getByText("- Expected")).toBeTruthy();
  });

  it("通过 adapter 把测试运行器输出转换为数据模型", () => {
    const raw = { suites: [{ file: "a.test.ts", tests: [{ title: "通过的用例", ok: true }] }] };
    render(
      <AiTestResults
        data={raw}
        adapter={(source) => ({
          files: source.suites.map((s) => ({
            id: s.file,
            path: s.file,
            durationMs: 5,
            cases: s.tests.map((t) => ({
              id: t.title,
              name: t.title,
              status: t.ok ? ("passed" as const) : ("failed" as const),
              durationMs: 5,
            })),
          })),
        })}
      />,
    );
    expect(screen.getByText("a.test.ts")).toBeTruthy();
    expect(screen.getByText("通过的用例")).toBeTruthy();
  });

  it("空、加载与错误态，错误态重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AiTestResults data={{ files: [] }} />);
    expect(screen.getByText("暂无测试结果")).toBeTruthy();

    rerender(<AiTestResults status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<AiTestResults status="error" error="运行器离线" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("运行器离线");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("非受控筛选与复制回调载荷", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn<(summary: string) => void>();
    render(<AiTestResults data={REPORT} onCopy={onCopy} />);

    await user.click(screen.getByRole("button", { name: /^失败/ }));
    expect(screen.getByText("锁定连续失败的账号")).toBeTruthy();
    expect(screen.queryByText("接受正确密码")).toBeNull();

    await user.click(screen.getByRole("button", { name: /^慢速/ }));
    expect(screen.getByText("锁定连续失败的账号")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "复制测试报告" }));
    expect(onCopy).toHaveBeenCalledWith("1 通过，1 失败，1 跳过 · 320ms");

    await user.click(screen.getByRole("button", { name: "收起用例 锁定连续失败的账号" }));
    expect(screen.queryByText("expected 3 to equal 5")).toBeNull();
  });

  it("受控筛选与展开：只经回调上报，由使用者决定状态", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(filter: AiTestFilter) => void>();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <AiTestResults
        data={REPORT}
        filter="skipped"
        onFilterChange={onFilterChange}
        open
        onOpenChange={onOpenChange}
      />,
    );
    expect(screen.getByText("兼容旧版令牌")).toBeTruthy();
    expect(screen.queryByText("接受正确密码")).toBeNull();

    await user.click(screen.getByRole("button", { name: /^全部/ }));
    expect(onFilterChange).toHaveBeenCalledWith("all");
    expect(screen.queryByText("接受正确密码")).toBeNull();

    await user.click(screen.getByRole("button", { name: /1 通过/ }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("兼容旧版令牌")).toBeTruthy();
  });

  it("labels 与 formatDuration 覆盖内部文案", () => {
    render(
      <AiTestResults
        data={REPORT}
        formatDuration={(ms) => `${ms} ms`}
        labels={{
          filterFailed: "Failed",
          summaryLine: (s) => `${s.passed} passed · ${s.duration}`,
        }}
      />,
    );
    expect(screen.getByText("1 passed · 320 ms")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Failed/ })).toBeTruthy();
    expect(screen.getByText("12 ms")).toBeTruthy();
  });
});
