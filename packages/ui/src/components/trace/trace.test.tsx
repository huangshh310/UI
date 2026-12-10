/**
 * Trace 的行为规约：数据驱动的可展开步骤轨迹。
 * 覆盖展开/折叠交互、ARIA 语义、状态分布、受控/非受控展开与操作区事件隔离。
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
    render(<Trace nodes={NODES} />);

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
    render(<Trace nodes={NODES} />);
    expect(screen.queryByRole("button", { name: /记录执行摘要/ })).toBeNull();
    expect(screen.getByText("记录执行摘要")).toBeTruthy();
  });

  it("行挂载 data-status，运行中/失败/排队提供文字态徽章", () => {
    const { container } = render(<Trace nodes={NODES} />);
    const rows = container.querySelectorAll('[data-slot="trace-row"]');
    expect(rows[0]?.getAttribute("data-status")).toBe("success");
    expect(rows[1]?.getAttribute("data-status")).toBe("failed");
    expect(rows[2]?.getAttribute("data-status")).toBe("pending");
    expect(screen.getByText("失败")).toBeTruthy();
    expect(screen.getByText("排队中")).toBeTruthy();
  });

  it("defaultExpanded 预设展开，支持节点级 defaultExpanded 标记", () => {
    render(
      <Trace nodes={[{ ...NODES[0]!, defaultExpanded: true }, NODES[2]!]} defaultExpanded={[]} />,
    );
    expect(screen.getByText("命中 3 个文件")).toBeTruthy();

    cleanup();

    render(<Trace nodes={NODES} defaultExpanded={["test"]} />);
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
          nodes={NODES}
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
    render(<Trace nodes={nodes} />);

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
    render(<Trace nodes={nodes} />);

    expect(screen.queryByText("子代理甲")).toBeNull();
    await user.click(screen.getByRole("button", { name: /并行调度子代理/ }));
    expect(screen.getByText("子代理甲")).toBeTruthy();
    expect(screen.getAllByText("运行中").length).toBeGreaterThanOrEqual(2);

    expect(screen.queryByText("正在读取配置")).toBeNull();
    await user.click(screen.getByRole("button", { name: /子代理乙/ }));
    expect(screen.getByText("正在读取配置")).toBeTruthy();
  });
});
