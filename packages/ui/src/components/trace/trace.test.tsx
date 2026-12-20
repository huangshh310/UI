/**
 * Trace 的行为规约：数据驱动的可展开步骤轨迹。
 * 覆盖展开/折叠交互、ARIA 语义、状态分布、受控/非受控展开、操作区事件隔离、
 * adapter 转换、加载/空/错误态与 labels 覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Trace } from "../../index.js";
import type { TraceNode } from "../../index.js";

afterEach(cleanup);

const NODES: TraceNode[] = [
  {
    id: "search",
    title: "搜索相关文件",
    status: "success",
    detail: <p>命中 3 个文件</p>,
  },
  {
    id: "test",
    title: "运行单元测试",
    status: "failed",
    detail: <p>2 个用例未通过</p>,
  },
  {
    id: "leaf",
    title: "记录执行摘要",
    status: "pending",
  },
];

describe("Trace", () => {
  it("点击与键盘均可展开折叠，aria-expanded 同步切换", async () => {
    const user = userEvent.setup();
    render(<Trace data={NODES} />);

    const toggle = screen.getByRole("button", { name: /搜索相关文件/ });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("命中 3 个文件")).toBeNull();

    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("命中 3 个文件")).toBeTruthy();

    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("命中 3 个文件")).toBeNull();

    toggle.focus();
    await user.keyboard("{Enter}");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard(" ");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("无 detail 与 children 的行不渲染展开按钮", () => {
    render(<Trace data={NODES} />);
    expect(screen.queryByRole("button", { name: /记录执行摘要/ })).toBeNull();
    expect(screen.getByText("记录执行摘要")).toBeTruthy();
  });

  it("行挂载 data-status，运行中/失败/排队提供文字态徽章", () => {
    const { container } = render(<Trace data={NODES} />);
    const rows = container.querySelectorAll('[data-slot="trace-row"]');
    expect(rows[0]?.getAttribute("data-status")).toBe("success");
    expect(rows[1]?.getAttribute("data-status")).toBe("failed");
    expect(rows[2]?.getAttribute("data-status")).toBe("pending");
    expect(screen.getByText("失败")).toBeTruthy();
    expect(screen.getByText("排队中")).toBeTruthy();
  });

  it("defaultExpanded 预设展开，支持节点级 defaultExpanded 标记", () => {
    render(
      <Trace data={[{ ...NODES[0]!, defaultExpanded: true }, NODES[2]!]} defaultExpanded={[]} />,
    );
    expect(screen.getByText("命中 3 个文件")).toBeTruthy();

    cleanup();

    render(<Trace data={NODES} defaultExpanded={["test"]} />);
    expect(screen.getByText("2 个用例未通过")).toBeTruthy();
    expect(screen.queryByText("命中 3 个文件")).toBeNull();
  });

  it("受控 expanded 由外部状态决定并通过 onExpandedChange 上报", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(ids: string[]) => void>();

    const Controlled = () => {
      const [expanded, setExpanded] = useState<string[]>([]);
      return (
        <Trace
          data={NODES}
          expanded={expanded}
          onExpandedChange={(next) => {
            onExpandedChange(next);
            setExpanded(next);
          }}
        />
      );
    };
    render(<Controlled />);

    expect(screen.queryByText("命中 3 个文件")).toBeNull();
    await user.click(screen.getByRole("button", { name: /搜索相关文件/ }));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["search"]);
    expect(screen.getByText("命中 3 个文件")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /搜索相关文件/ }));
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });

  it("点击行尾 actions 不触发展开", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const nodes: TraceNode[] = [
      {
        ...NODES[1]!,
        actions: (
          <button type="button" onClick={onRetry}>
            重试
          </button>
        ),
      },
    ];
    render(<Trace data={nodes} />);

    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("2 个用例未通过")).toBeNull();
    expect(screen.getByRole("button", { name: /运行单元测试/ }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("嵌套 children 随父行展开渲染，子步骤可独立展开", async () => {
    const user = userEvent.setup();
    const nodes: TraceNode[] = [
      {
        id: "parent",
        title: "并行调度子代理",
        status: "running",
        children: [
          { id: "child-a", title: "子代理甲", status: "success" },
          {
            id: "child-b",
            title: "子代理乙",
            status: "running",
            detail: <p>正在读取配置</p>,
          },
        ],
      },
    ];
    render(<Trace data={nodes} />);

    expect(screen.queryByText("子代理甲")).toBeNull();
    await user.click(screen.getByRole("button", { name: /并行调度子代理/ }));
    expect(screen.getByText("子代理甲")).toBeTruthy();
    expect(screen.getAllByText("运行中").length).toBeGreaterThanOrEqual(2);

    expect(screen.queryByText("正在读取配置")).toBeNull();
    await user.click(screen.getByRole("button", { name: /子代理乙/ }));
    expect(screen.getByText("正在读取配置")).toBeTruthy();
  });

  it("adapter 把源数据转换为步骤节点", () => {
    interface Job {
      key: string;
      name: string;
      state: "queued" | "ok" | "fail";
    }
    const STATE: Record<Job["state"], TraceNode["status"]> = {
      queued: "pending",
      ok: "success",
      fail: "failed",
    };
    const jobs: Job[] = [
      { key: "lint", name: "Lint", state: "ok" },
      { key: "e2e", name: "E2E", state: "fail" },
    ];
    const { container } = render(
      <Trace
        data={jobs}
        adapter={(list: Job[]) =>
          list.map((job) => ({ id: job.key, title: job.name, status: STATE[job.state] }))
        }
      />,
    );

    expect(screen.getByText("Lint")).toBeTruthy();
    const rows = container.querySelectorAll('[data-slot="trace-row"]');
    expect(rows[1]?.getAttribute("data-status")).toBe("failed");
  });

  it("空数据进入空态，加载态标记 aria-busy", () => {
    const { container, rerender } = render(<Trace data={[]} labels={{ empty: "还没有步骤" }} />);
    expect(screen.getByText("还没有步骤")).toBeTruthy();
    expect(container.querySelector('[data-slot="trace"]')?.getAttribute("data-status")).toBe(
      "empty",
    );

    rerender(<Trace status="loading" />);
    expect(screen.getByRole("region", { name: "步骤轨迹" }).getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();
  });

  it("错误态以 role=alert 展示错误并回调 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    render(<Trace status="error" error="轨迹服务不可用" onRetry={onRetry} />);

    expect(screen.getByRole("alert").textContent).toContain("轨迹服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖状态徽章与根容器名称，aria-label 优先于 labels.region", () => {
    const { rerender } = render(
      <Trace data={NODES} labels={{ failed: "Failed", pending: "Queued", region: "Run trace" }} />,
    );
    expect(screen.getByRole("region", { name: "Run trace" })).toBeTruthy();
    expect(screen.getByText("Failed")).toBeTruthy();
    expect(screen.getByText("Queued")).toBeTruthy();

    rerender(<Trace data={NODES} aria-label="部署轨迹" />);
    expect(screen.getByRole("region", { name: "部署轨迹" })).toBeTruthy();
  });

  it("数据异步到达后节点级 defaultExpanded 仍生效", () => {
    const { rerender } = render(<Trace status="loading" />);
    rerender(<Trace data={[{ ...NODES[0]!, defaultExpanded: true }]} />);
    expect(screen.getByText("命中 3 个文件")).toBeTruthy();
  });
});
