import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HandoffRelay,
  type HandoffRelayData,
  type RelayAgent,
  type RelayEndStatus,
  type RelayEvent,
} from "../../index.js";

const AGENTS: RelayAgent[] = [
  { id: "triage", name: "分诊", role: "路由", model: "Mini 4", doing: "归类工单意图" },
  { id: "researcher", name: "调研", role: "分析", model: "Pro 5", doing: "检索二季度工单" },
  { id: "writer", name: "撰写", role: "执笔", model: "Pro 5", doing: "整理流失归因草稿" },
  { id: "reviewer", name: "审核", role: "审批", model: "Review 5", doing: "校验引用与合规" },
];

const EVENTS: RelayEvent[] = [
  { at: 0, agent: "triage", text: "接收客户工单汇总任务", cost: 0.005 },
  { at: 1800, agent: "triage", to: "researcher", text: "判定为深度调研", cost: 0.015 },
  { at: 3200, agent: "researcher", text: "检索到 214 条历史工单", cost: 0.09 },
  { at: 5100, agent: "researcher", to: "writer", text: "附带 6 份证据来源", cost: 0.1 },
  { at: 7600, agent: "writer", to: "reviewer", text: "附带第 1 版草稿", cost: 0.11 },
  { at: 9600, agent: "reviewer", text: "合规扫描通过", cost: 0.03 },
  { at: 10500, agent: "reviewer", end: "approved", text: "审核签发完成", cost: 0.02 },
];

const DATA: HandoffRelayData = { agents: AGENTS, events: EVENTS };

afterEach(cleanup);

describe("HandoffRelay", () => {
  it("外部受控 time 精确派生节点三态、可见日志与累计指标，且隐藏内置播放按钮", () => {
    const ref = createRef<HTMLElement>();
    render(
      <HandoffRelay
        ref={ref}
        title="接力交接"
        task="总结二季度客户流失原因"
        data={DATA}
        time={5100}
      />,
    );

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByText("接力交接")).toBeTruthy();
    expect(screen.getByText("总结二季度客户流失原因")).toBeTruthy();
    expect(screen.getAllByText("5.1s").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("$0.21")).toBeTruthy();

    expect(screen.getByRole("button", { name: /分诊.*已完成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /调研.*已完成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /撰写.*执行中/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /审核.*等待中/ })).toBeTruthy();

    expect(screen.getByText("检索到 214 条历史工单")).toBeTruthy();
    expect(screen.queryByText("合规扫描通过")).toBeNull();
    expect(screen.queryByRole("button", { name: /暂停|继续|重播/ })).toBeNull();
  });

  it("点击节点打开详情浮层展示当前时刻快照，支持按 Escape 关闭并归还焦点", async () => {
    render(<HandoffRelay data={DATA} time={5100} />);

    const researcherBtn = screen.getByRole("button", { name: /调研.*已完成/ });
    await userEvent.click(researcherBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("已完成");
    expect(dialog.textContent).toContain("智能体 2 / 4");
    expect(dialog.textContent).toContain("分析 · Pro 5");
    expect(dialog.textContent).toContain("判定为深度调研");
    expect(dialog.textContent).toContain("附带 6 份证据来源");
    expect(dialog.textContent).toContain("3.3s");
    expect(dialog.textContent).toContain("$0.19");

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(researcherBtn);

    const reviewerBtn = screen.getByRole("button", { name: /审核.*等待中/ });
    await userEvent.click(reviewerBtn);
    const waitingDialog = await screen.findByRole("dialog");
    expect(waitingDialog.textContent).toContain("等待中");
    expect(waitingDialog.textContent).toContain("–");
  });

  it("内置模式支持时间点跳转、onTimeChange、重播与终态统计展示", async () => {
    const onTimeChange = vi.fn<(ms: number) => void>();
    render(
      <HandoffRelay
        data={DATA}
        autoPlay={false}
        defaultTime={10500}
        onTimeChange={onTimeChange}
        surface="classic"
      />,
    );

    expect(screen.getByText(/3 次交接/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "重播" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: /调研/ }));
    const jumpBtn = await screen.findByRole("button", { name: /跳转至 1\.8s/ });
    await userEvent.click(jumpBtn);

    expect(onTimeChange).toHaveBeenCalledWith(1800);
    expect(screen.getAllByText("1.8s").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("已暂停于 1.8s")).toBeTruthy();
    expect(screen.queryByText("合规扫描通过")).toBeNull();
  });

  it("受控 time 跨越交接与终态时触发 onHandoff 与 onFinish 回调", () => {
    const onHandoff = vi.fn<(from: string, to: string) => void>();
    const onFinish = vi.fn<(status?: RelayEndStatus) => void>();
    const { rerender } = render(
      <HandoffRelay data={DATA} time={0} onHandoff={onHandoff} onFinish={onFinish} />,
    );

    rerender(<HandoffRelay data={DATA} time={1800} onHandoff={onHandoff} onFinish={onFinish} />);
    expect(onHandoff).toHaveBeenCalledWith("triage", "researcher");

    rerender(<HandoffRelay data={DATA} time={10500} onHandoff={onHandoff} onFinish={onFinish} />);
    expect(onFinish).toHaveBeenCalledWith("approved");
  });

  it("轨道支持左右方向键与 Home/End 漫游焦点", async () => {
    render(<HandoffRelay data={DATA} time={5100} />);

    const triageBtn = screen.getByRole("button", { name: /分诊/ });
    const researcherBtn = screen.getByRole("button", { name: /调研/ });
    const reviewerBtn = screen.getByRole("button", { name: /审核/ });

    triageBtn.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(researcherBtn);

    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(reviewerBtn);

    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(triageBtn);
  });

  it("支持 adapter 转换、formatCost/formatDuration 与 labels 覆盖", () => {
    interface RawTrace {
      workers: { key: string; title: string }[];
      logs: { ts: number; actor: string; next?: string; msg: string; usd?: number }[];
    }
    const raw: RawTrace = {
      workers: [
        { key: "a1", title: "Planner" },
        { key: "a2", title: "Builder" },
      ],
      logs: [
        { ts: 0, actor: "a1", msg: "Plan started", usd: 0.05 },
        { ts: 2000, actor: "a1", next: "a2", msg: "Handed off", usd: 0.1 },
      ],
    };

    render(
      <HandoffRelay
        data={raw}
        adapter={(src: RawTrace): HandoffRelayData => ({
          agents: src.workers.map((w) => ({ id: w.key, name: w.title })),
          events: src.logs.map((l) => ({
            at: l.ts,
            agent: l.actor,
            to: l.next,
            text: l.msg,
            cost: l.usd,
          })),
        })}
        time={2000}
        formatCost={(amount) => `USD ${amount.toFixed(2)}`}
        formatDuration={(ms) => `${ms}ms`}
        labels={{
          title: "Agent Relay",
          status: { waiting: "Waiting", working: "Active", done: "Done" },
        }}
      />,
    );

    expect(screen.getByText("Agent Relay")).toBeTruthy();
    expect(screen.getByText("USD 0.15")).toBeTruthy();
    expect(screen.getAllByText("2000ms").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: /Planner.*Done/ })).toBeTruthy();
  });

  it("空数据自动进入空态，loading/error 状态保持标题栏可见并支持 onRetry", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<HandoffRelay title="接力交接" task="工单排查" />);
    expect(screen.getByText("接力交接")).toBeTruthy();
    expect(screen.getByText("工单排查")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    rerender(
      <HandoffRelay title="接力交接" status="loading" labels={{ loading: "正在读取接力轨迹" }} />,
    );
    expect(screen.getByText("接力交接")).toBeTruthy();
    expect(screen.getByText("正在读取接力轨迹")).toBeTruthy();

    rerender(
      <HandoffRelay
        title="接力交接"
        status="error"
        error="无法获取回放日志"
        onRetry={onRetry}
        labels={{ retry: "重试拉取" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法获取回放日志");
    await userEvent.click(screen.getByRole("button", { name: "重试拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
