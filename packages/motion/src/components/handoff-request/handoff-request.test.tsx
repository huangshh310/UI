import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HandoffRequest, type HandoffAgent, type HandoffRequestData } from "../../index.js";

afterEach(cleanup);

function createDeferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

const SIX_AGENTS: readonly HandoffAgent[] = [
  { id: "triage", name: "分流助手" },
  { id: "billing", name: "账单助手" },
  { id: "verify", name: "核验助手" },
  { id: "search", name: "检索助手" },
  { id: "audit", name: "合规助手" },
  { id: "summary", name: "摘要助手" },
];

const SAMPLE_DATA: HandoffRequestData = {
  customer: "林书远",
  topic: "账单咨询",
  agents: SIX_AGENTS,
  waitSeconds: 192,
  channel: "邮件",
  ticket: "#2846",
};

interface ExternalHandoffPayload {
  clientName: string;
  queueName: string;
  waitSec: number;
  sourceChannel: string;
  caseNo: string;
  triedBots: readonly { uid: string; title: string }[];
}

describe("HandoffRequest", () => {
  it("渲染紧凑三行卡片：主题胶囊、最多 4 枚智能体圆片加溢出圆片、客户姓名与元信息", () => {
    const { container } = render(<HandoffRequest data={SAMPLE_DATA} />);

    expect(screen.getByRole("region", { name: "林书远" })).toBeTruthy();
    expect(screen.getByText("账单咨询")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "林书远" })).toBeTruthy();
    expect(screen.getByText("等待中 3:12")).toBeTruthy();
    expect(screen.getByText("邮件")).toBeTruthy();
    expect(screen.getByText("#2846")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即接手" })).toBeTruthy();

    const agentChips = container.querySelectorAll('[data-slot="hoq-agent-chip"]');
    expect(agentChips).toHaveLength(4);
    expect(container.querySelector('[data-slot="hoq-overflow-chip"]')?.textContent).toBe("+2");
    expect(container.querySelector('[data-slot="hoq-human-chip"]')).toBeNull();
  });

  it("悬停智能体圆片时显示对应名称气泡，移出后隐藏", () => {
    render(<HandoffRequest data={SAMPLE_DATA} />);

    const triageChip = screen.getByRole("button", { name: "分流助手" });
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.mouseEnter(triageChip);
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("分流助手");

    fireEvent.mouseLeave(triageChip);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("异步 onTakeOver 依次经历接入中（aria-busy）到已接手态，异步 onHandBack 经历转交中恢复等待态", async () => {
    const takeOverDeferred = createDeferred();
    const handBackDeferred = createDeferred();
    let takeOverCalls = 0;
    let handBackCalls = 0;

    const { container } = render(
      <HandoffRequest
        data={SAMPLE_DATA}
        onTakeOver={() => {
          takeOverCalls += 1;
          return takeOverDeferred.promise;
        }}
        onHandBack={() => {
          handBackCalls += 1;
          return handBackDeferred.promise;
        }}
      />,
    );

    const actionBtn = screen.getByRole("button", { name: "立即接手" });
    fireEvent.click(actionBtn);

    expect(takeOverCalls).toBe(1);
    const joiningBtn = screen.getByRole("button", { name: "接入中" });
    expect(joiningBtn.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector('[data-slot="hoq-spinner"]')).toBeTruthy();

    await act(async () => {
      takeOverDeferred.resolve();
      await takeOverDeferred.promise;
    });

    const handBackBtn = screen.getByRole("button", { name: "交还智能体" });
    expect(handBackBtn.getAttribute("aria-busy")).toBeNull();
    expect(screen.getByText("由你接待 0:00")).toBeTruthy();

    const humanChip = screen.getByRole("button", { name: "你" });
    expect(humanChip.getAttribute("data-slot")).toBe("hoq-human-chip");
    fireEvent.mouseEnter(humanChip);
    expect(screen.getByRole("tooltip").textContent).toBe("你");
    fireEvent.mouseLeave(humanChip);

    const dimmedChips = container.querySelectorAll('[data-slot="hoq-agent-chip"]');
    expect(dimmedChips[0]?.getAttribute("data-dimmed")).toBe("true");
    expect(screen.getByRole("status").textContent).toContain("已接手 林书远 的会话");

    fireEvent.click(handBackBtn);
    expect(handBackCalls).toBe(1);
    const leavingBtn = screen.getByRole("button", { name: "转交中" });
    expect(leavingBtn.getAttribute("aria-busy")).toBe("true");

    await act(async () => {
      handBackDeferred.resolve();
      await handBackDeferred.promise;
    });

    expect(screen.getByRole("button", { name: "立即接手" })).toBeTruthy();
    expect(screen.getByText(/等待中 3:12/)).toBeTruthy();
    await waitFor(() => {
      expect(container.querySelector('[data-slot="hoq-human-chip"]')).toBeNull();
    });
    expect(
      container.querySelector('[data-slot="hoq-agent-chip"]')?.getAttribute("data-dimmed"),
    ).toBe("false");
    expect(screen.getByRole("status").textContent).toContain("已将 林书远 的会话交还智能体");
  });

  it("支持通过 adapter 映射外部负载，并正确渲染加载、空态与错误态重试", () => {
    let retryCount = 0;
    const externalPayload: ExternalHandoffPayload = {
      clientName: "周予安",
      queueName: "退款核验",
      waitSec: 108,
      sourceChannel: "在线会话",
      caseNo: "2841",
      triedBots: [
        { uid: "triage", title: "分流助手" },
        { uid: "verify", title: "核验助手" },
      ],
    };

    const { rerender } = render(
      <HandoffRequest
        data={externalPayload}
        adapter={(src) => ({
          customer: src.clientName,
          topic: src.queueName,
          waitSeconds: src.waitSec,
          channel: src.sourceChannel,
          ticket: src.caseNo,
          agents: src.triedBots.map((bot) => ({ id: bot.uid, name: bot.title })),
        })}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "周予安" })).toBeTruthy();
    expect(screen.getByText("退款核验")).toBeTruthy();
    expect(screen.getByText("等待中 1:48")).toBeTruthy();
    expect(screen.getByText("在线会话")).toBeTruthy();
    expect(screen.getByText("#2841")).toBeTruthy();

    rerender(<HandoffRequest />);
    expect(screen.getByText("暂无转人工请求")).toBeTruthy();

    rerender(<HandoffRequest status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <HandoffRequest
        status="error"
        error="人工坐席队列连接中断"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("人工坐席队列连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });

  it("支持 classic 表面、defaultTaken 初始态以及实时读秒计时器递增", async () => {
    const { container } = render(
      <HandoffRequest data={SAMPLE_DATA} surface="classic" defaultTaken />,
    );

    const root = container.querySelector('[data-slot="handoff-request"]');
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(root?.getAttribute("data-taken")).toBe("true");
    expect(screen.getByRole("button", { name: "交还智能体" })).toBeTruthy();
    expect(screen.getByText("由你接待 0:00")).toBeTruthy();

    await waitFor(
      () => {
        expect(screen.getByText("由你接待 0:01")).toBeTruthy();
      },
      { timeout: 2000 },
    );
  });
});
