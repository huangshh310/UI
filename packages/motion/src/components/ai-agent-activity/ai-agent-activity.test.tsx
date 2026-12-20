import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiAgentActivity, type AiAgentActivityItemData } from "../../index.js";

afterEach(cleanup);

const ITEMS: AiAgentActivityItemData[] = [
  {
    id: "step-1",
    type: "searching",
    title: "检索京都东山区路线",
    description: "匹配开放时间与步行距离",
    status: "success",
    duration: "68ms",
    details: {
      input: { district: "东山区", radiusKm: 2.5 },
      output: "已筛选 4 处步行可达的建筑与咖啡空间",
    },
  },
  {
    id: "step-2",
    type: "code_execution",
    title: "生成行程时间表",
    status: "running",
    duration: 140,
    details: {
      codeSnippet: "const route = sortByWalkingDistance(places);",
      language: "typescript",
    },
  },
];

interface TraceEventRow {
  uid: string;
  kind: "searching" | "tool_execution";
  label: string;
  state: "success" | "running";
  ms: number;
}

describe("AiAgentActivity", () => {
  it("支持展开单步参数明细、触发选择事件与一键全部展开/收起", async () => {
    const user = userEvent.setup();
    const selected: string[] = [];
    render(
      <AiAgentActivity
        data={ITEMS}
        isRunning
        title="行程规划追踪"
        onItemSelect={(item) => selected.push(item.id)}
      />,
    );

    expect(screen.getByText("行程规划追踪")).toBeTruthy();
    expect(screen.getByText("运行中")).toBeTruthy();
    expect(screen.getByText("140ms")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /检索京都东山区路线/ }));
    expect(screen.getByText(/已筛选 4 处步行可达/)).toBeTruthy();
    expect(selected).toEqual(["step-1"]);

    await user.click(screen.getByRole("button", { name: "全部展开" }));
    expect(screen.getByText(/sortByWalkingDistance/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "全部收起" }));
    expect(
      screen.getByRole("button", { name: /检索京都东山区路线/ }).getAttribute("aria-expanded"),
    ).toBe("false");
    expect(
      screen.getByRole("button", { name: /生成行程时间表/ }).getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("支持 ghost 变体、类型徽章与受控/非受控整板折叠切换", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn<(collapsed: boolean) => void>();
    const { rerender } = render(
      <AiAgentActivity
        data={ITEMS}
        variant="ghost"
        compact
        showTypeBadge
        collapsible
        title="工具轨迹"
        onCollapsedChange={onCollapsedChange}
      />,
    );

    expect(
      document.querySelector('[data-slot="ai-agent-activity"]')?.getAttribute("data-variant"),
    ).toBe("ghost");
    expect(screen.getByText("检索")).toBeTruthy();

    const toggle = screen.getByRole("button", { name: "工具轨迹" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await user.click(toggle);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await waitFor(() => {
      expect(screen.queryByText("检索京都东山区路线")).toBeNull();
    });

    rerender(
      <AiAgentActivity
        data={ITEMS}
        collapsible
        collapsed={false}
        title="工具轨迹"
        onCollapsedChange={onCollapsedChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "工具轨迹" }));
    expect(screen.getByRole("button", { name: "工具轨迹" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("支持受控展开步骤与 adapter 转换、labels 和 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const onExpandedIdsChange = vi.fn<(ids: string[]) => void>();
    const rows: TraceEventRow[] = [
      { uid: "r1", kind: "searching", label: "Fetch index", state: "success", ms: 1200 },
    ];
    render(
      <AiAgentActivity
        title="Trace"
        showTypeBadge
        data={rows}
        adapter={(list: TraceEventRow[]) =>
          list.map((row) => ({
            id: row.uid,
            type: row.kind,
            title: row.label,
            status: row.state,
            duration: row.ms,
            details: { output: "indexed" },
          }))
        }
        expandedIds={[]}
        onExpandedIdsChange={onExpandedIdsChange}
        formatValue={(ms) => `${ms} ms`}
        labels={{
          expandAll: "Expand all",
          typeLabels: { searching: "Search" },
        }}
      />,
    );

    expect(screen.getByText("Search")).toBeTruthy();
    expect(screen.getByText("1200 ms")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Expand all" }));
    expect(onExpandedIdsChange).toHaveBeenCalledWith(["r1"]);
  });

  it("空数据进入空态，支持 loading / error 状态与重试和刷新回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onRefresh = vi.fn<() => void>();
    const { rerender } = render(
      <AiAgentActivity title="执行轨迹" labels={{ empty: "暂无工具调用记录" }} />,
    );
    expect(screen.getByText("执行轨迹")).toBeTruthy();
    expect(screen.getByText("暂无工具调用记录")).toBeTruthy();

    rerender(<AiAgentActivity title="执行轨迹" status="loading" onRefresh={onRefresh} />);
    expect(
      document.querySelector('[data-slot="ai-agent-activity"]')?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "刷新轨迹" }).hasAttribute("disabled")).toBe(true);

    rerender(
      <AiAgentActivity
        title="执行轨迹"
        status="error"
        error="无法拉取轨迹流"
        onRetry={onRetry}
        onRefresh={onRefresh}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法拉取轨迹流");
    await user.click(screen.getByRole("button", { name: "重试" }));
    await user.click(screen.getByRole("button", { name: "刷新轨迹" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
