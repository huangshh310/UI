import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiSubagents, type AiSubagentItem } from "../../index.js";

afterEach(cleanup);

const SUBAGENTS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: '正在检索 "createSession"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.2s",
    steps: [
      {
        id: "s1",
        label: "读取 src/auth/session.ts",
        detail: "定位 Cookie 写入与 TTL 过期时间配置",
        status: "done",
      },
    ],
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: '正在检索 "/auth/refresh"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 2,
    duration: "0.9s",
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "等待前序检索汇总",
    status: "queued",
    model: "Sonnet 4.5",
  },
];

interface RawWorkerRow {
  workerId: string;
  kind: string;
  title: string;
  detail: string;
  state: AiSubagentItem["status"];
  llm: string;
}

describe("AiSubagents", () => {
  it("渲染使用者提供的并行子代理列表与模型标识，未传停止回调时不渲染停止按钮", () => {
    render(<AiSubagents data={SUBAGENTS} elapsed="1.4s" />);

    expect(screen.getByText("正在运行 2 个子代理")).toBeTruthy();
    expect(screen.getByText("追踪会话创建链路")).toBeTruthy();
    expect(screen.getByText("映射令牌刷新流程")).toBeTruthy();
    expect(screen.getByText("排查近期鉴权变更")).toBeTruthy();
    expect(screen.getAllByText("Haiku 4.5").length).toBeGreaterThan(0);
    expect(screen.getByText("Sonnet 4.5")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "全部停止" })).toBeNull();
    expect(screen.queryByRole("button", { name: /停止子代理/ })).toBeNull();
  });

  it("支持通过 adapter 转换自有调度结构并覆盖文案", () => {
    const raw: RawWorkerRow[] = [
      {
        workerId: "w-1",
        kind: "Reviewer",
        title: "检查安全边界",
        detail: "扫描外链白名单",
        state: "running",
        llm: "Sonnet 4.5",
      },
    ];

    render(
      <AiSubagents
        data={raw}
        adapter={(rows: RawWorkerRow[]) =>
          rows.map((row) => ({
            id: row.workerId,
            role: row.kind,
            task: row.title,
            activity: row.detail,
            status: row.state,
            model: row.llm,
          }))
        }
        labels={{ runningHeadline: (running) => `${running} workers active` }}
      />,
    );

    expect(screen.getByText("1 workers active")).toBeTruthy();
    expect(screen.getByText("检查安全边界")).toBeTruthy();
  });

  it("缺少数据时进入空态，支持 loading / error 与重试回调且保持头部可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AiSubagents title="子代理调度" labels={{ empty: "暂无运行中的子代理" }} />,
    );
    expect(screen.getByText("子代理调度")).toBeTruthy();
    expect(screen.getByText("暂无运行中的子代理")).toBeTruthy();

    rerender(<AiSubagents title="子代理调度" status="loading" />);
    expect(screen.getByText("子代理调度")).toBeTruthy();
    expect(document.querySelector('[data-slot="ai-subagents"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <AiSubagents
        title="子代理调度"
        status="error"
        error="获取子代理状态失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("获取子代理状态失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("提供停止回调时渲染停止入口并仅回传事件，不私自篡改数据状态", async () => {
    const user = userEvent.setup();
    const onStopAgent = vi.fn<(id: string, agent: AiSubagentItem) => void>();
    const onStopAll = vi.fn<() => void>();

    render(<AiSubagents data={SUBAGENTS} onStopAgent={onStopAgent} onStopAll={onStopAll} />);

    await user.click(screen.getByRole("button", { name: "停止子代理 追踪会话创建链路" }));
    expect(onStopAgent).toHaveBeenCalledWith("sub-1", SUBAGENTS[0]);

    await user.click(screen.getByRole("button", { name: "全部停止" }));
    expect(onStopAll).toHaveBeenCalledTimes(1);
    expect(screen.getByText("正在运行 2 个子代理")).toBeTruthy();
  });

  it("支持受控与非受控的列表展开与行详情展开", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const onExpandedIdsChange = vi.fn<(ids: string[]) => void>();

    const { rerender } = render(
      <AiSubagents
        data={SUBAGENTS}
        open={true}
        onOpenChange={onOpenChange}
        expandedIds={[]}
        onExpandedIdsChange={onExpandedIdsChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "展开子代理 追踪会话创建链路" }));
    expect(onExpandedIdsChange).toHaveBeenCalledWith(["sub-1"]);

    rerender(
      <AiSubagents
        data={SUBAGENTS}
        open={true}
        onOpenChange={onOpenChange}
        expandedIds={["sub-1"]}
        onExpandedIdsChange={onExpandedIdsChange}
      />,
    );
    expect(screen.getByText(/src\/auth\/session\.ts/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "折叠子代理列表" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);

    rerender(
      <AiSubagents
        data={SUBAGENTS}
        open={false}
        onOpenChange={onOpenChange}
        expandedIds={["sub-1"]}
        onExpandedIdsChange={onExpandedIdsChange}
      />,
    );
    expect(screen.queryByText("追踪会话创建链路")).toBeNull();
  });
});
