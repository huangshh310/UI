import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { HandoffRelay, type RelayAgent, type RelayEvent } from "../../index.js";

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

afterEach(cleanup);

describe("HandoffRelay", () => {
  it("外部受控 time 精确派生节点三态、可见日志与累计指标，且隐藏内置播放按钮", () => {
    const ref = createRef<HTMLElement>();
    render(
      <HandoffRelay
        ref={ref}
        title="接力交接"
        task="总结二季度客户流失原因"
        agents={AGENTS}
        events={EVENTS}
        time={5100}
      />,
    );

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByText("接力交接")).toBeTruthy();
    expect(screen.getByText("总结二季度客户流失原因")).toBeTruthy();
    expect(screen.getAllByText("5.1s").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("$0.21")).toBeTruthy();

    // 5.1s 时：分诊/调研已完成，撰写执行中，审核等待中
    expect(screen.getByRole("button", { name: /分诊.*已完成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /调研.*已完成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /撰写.*执行中/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /审核.*等待中/ })).toBeTruthy();

    // 可见前 4 条事件，后续事件尚未出现
    expect(screen.getByText("检索到 214 条历史工单")).toBeTruthy();
    expect(screen.queryByText("合规扫描通过")).toBeNull();

    // 受控时钟模式下不显示暂停/继续/重播按钮
    expect(screen.queryByRole("button", { name: /暂停|继续|重播/ })).toBeNull();
  });

  it("点击节点打开详情浮层展示当前时刻快照，支持按 Escape 关闭并归还焦点", async () => {
    render(<HandoffRelay agents={AGENTS} events={EVENTS} time={5100} />);

    // 点击已完成节点「调研」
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

    // 按 Escape 关闭并恢复焦点
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(researcherBtn);

    // 点击等待中节点「审核」，指标显示占位符
    const reviewerBtn = screen.getByRole("button", { name: /审核.*等待中/ });
    await userEvent.click(reviewerBtn);
    const waitingDialog = await screen.findByRole("dialog");
    expect(waitingDialog.textContent).toContain("等待中");
    expect(waitingDialog.textContent).toContain("–");
  });

  it("内置模式支持时间点跳转、重播与终态统计展示", async () => {
    render(
      <HandoffRelay
        agents={AGENTS}
        events={EVENTS}
        autoPlay={false}
        initialTime={10500}
        surface="classic"
      />,
    );

    // 终态显示已批准与重播按钮
    expect(screen.getByText(/3 次交接/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "重播" })).toBeTruthy();

    // 打开「调研」详情并点击跳转至 1.8s
    await userEvent.click(screen.getByRole("button", { name: /调研/ }));
    const jumpBtn = await screen.findByRole("button", { name: /跳转至 1\.8s/ });
    await userEvent.click(jumpBtn);

    // 跳转后时刻变为 1.8s，且后续步骤不再可见
    expect(screen.getAllByText("1.8s").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("已暂停于 1.8s")).toBeTruthy();
    expect(screen.queryByText("合规扫描通过")).toBeNull();
  });

  it("轨道支持左右方向键与 Home/End 漫游焦点", async () => {
    render(<HandoffRelay agents={AGENTS} events={EVENTS} time={5100} />);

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
});
