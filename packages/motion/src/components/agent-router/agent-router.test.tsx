import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentRouter,
  type AgentRouterData,
  type RouterAgent,
  type RouterRequest,
} from "../../index.js";

afterEach(cleanup);

const ROUTER_HUB: RouterAgent = {
  id: "intent-router",
  name: "意图路由",
  model: "router-v4",
};

const AGENTS: readonly RouterAgent[] = [
  { id: "billing", name: "账单专家", model: "fin-mini", busy: true },
  { id: "tech", name: "技术支持", model: "ops-pro", busy: true },
  { id: "sales", name: "商务顾问", model: "deal-pro" },
  { id: "human", name: "人工坐席", human: true },
];

const REQUESTS: readonly RouterRequest[] = [
  {
    id: "req-1",
    title: "Webhook 签名校验持续失败",
    from: "ops@northstar.example",
    channel: "slack",
    status: "routing",
    summary: "回调头中的签名摘要与文档示例不一致，导致事件被拦截。",
    confidence: 0.94,
    scores: { billing: 0.08, tech: 0.94, sales: 0.05, human: 0.14 },
    reason: "包含 Webhook 签名与接口回调报错关键词，优先交由技术支持排查。",
  },
  {
    id: "req-2",
    title: "订单 #4821 重复扣款退款",
    from: "finance@harbor.example",
    channel: "email",
    status: "routed",
    agentId: "billing",
    body: "本月自动续费触发两次扣款，请核对流水并退回重复账单。",
    confidence: 0.96,
    scores: { billing: 0.96, tech: 0.11, sales: 0.09, human: 0.18 },
    reason: "命中重复扣款与订单退款规则，由账单专家自动处理。",
    tags: [{ label: "退款" }, { label: "重复扣款" }],
  },
  {
    id: "req-3",
    title: "开放接口返回 502 异常",
    from: "dev@cloudline.example",
    channel: "ticket",
    status: "routed",
    agentId: "tech",
    confidence: 0.92,
    scores: { billing: 0.06, tech: 0.92, sales: 0.04, human: 0.2 },
    reason: "网关 502 状态码属于接口可用性故障。",
    tags: [{ label: "502" }, { label: "网关" }],
  },
  {
    id: "req-4",
    title: "300 席位年度采购询价",
    from: "buyer@summit.example",
    channel: "chat",
    status: "routed",
    agentId: "sales",
    confidence: 0.91,
    scores: { billing: 0.22, tech: 0.05, sales: 0.91, human: 0.12 },
    reason: "涉及年度席位阶梯报价与合同条款。",
    tags: [{ label: "企业采购" }],
  },
  {
    id: "req-5",
    title: "彻底注销账号并清除数据",
    from: "privacy@meadow.example",
    channel: "email",
    status: "escalated",
    agentId: "human",
    confidence: 0.89,
    scores: { billing: 0.15, tech: 0.18, sales: 0.03, human: 0.89 },
    reason: "涉及数据销毁与身份核验，需升级人工坐席复核。",
  },
];

const SAMPLE_DATA: AgentRouterData = {
  title: "工单路由收件箱",
  router: ROUTER_HUB,
  agents: AGENTS,
  requests: REQUESTS,
};

interface ExternalQueuePayload {
  inboxTitle: string;
  dispatcher: { uid: string; label: string; engine: string };
  queues: readonly { uid: string; label: string; isHuman?: boolean }[];
  tickets: readonly {
    code: string;
    subject: string;
    sender: string;
    stage: RouterRequest["status"];
    owner?: string;
    score?: number;
  }[];
}

describe("AgentRouter", () => {
  it("渲染三层拓扑、顶部汇总计数、路由中枢与专家任务队列", () => {
    const { container } = render(<AgentRouter data={SAMPLE_DATA} />);

    expect(screen.getByText("工单路由收件箱")).toBeTruthy();
    expect(screen.getByText("1 路由中")).toBeTruthy();
    expect(screen.getByText("1 需人工")).toBeTruthy();
    expect(screen.getByText("3 已分发")).toBeTruthy();

    expect(container.querySelector('[data-slot="ar-wires"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="ar-incoming-card"]')?.textContent).toContain(
      "Webhook 签名校验持续失败",
    );
    expect(container.querySelector('[data-slot="ar-hub-card"]')?.textContent).toContain("意图路由");
    expect(container.querySelector('[data-slot="ar-human-pill"]')?.textContent).toContain(
      "人工坐席",
    );
    expect(container.querySelectorAll('[data-slot="ar-lane"]')).toHaveLength(3);
  });

  it("点击队列任务卡弹出原生 dialog 展示正文、Scores 评分与路由理由", () => {
    render(<AgentRouter data={SAMPLE_DATA} />);

    fireEvent.click(screen.getByRole("button", { name: /订单 #4821 重复扣款退款/ }));

    const dialog = screen.getByRole("dialog");
    expect(dialog.tagName).toBe("DIALOG");
    expect(within(dialog).getByText("订单 #4821 重复扣款退款")).toBeTruthy();
    expect(within(dialog).getByText(/本月自动续费触发两次扣款/)).toBeTruthy();
    expect(within(dialog).getByText(/命中重复扣款与订单退款规则/)).toBeTruthy();
    expect(within(dialog).getByText("96%")).toBeTruthy();
    expect(
      within(dialog).getAllByRole("button", { name: /技术支持|账单专家|商务顾问|人工坐席/ }),
    ).toHaveLength(4);
  });

  it("在详情浮层点击另一智能体触发 onReroute 并在非受控模式下迁移任务队列", () => {
    const calls: Array<{ reqId: string; targetId: string; prevId?: string }> = [];
    const { container } = render(
      <AgentRouter
        data={SAMPLE_DATA}
        onReroute={(reqId, targetId, prevId) => calls.push({ reqId, targetId, prevId })}
      />,
    );

    const billingLane = container.querySelector('[data-slot="ar-lane"][data-agent-id="billing"]')!;
    const techLane = container.querySelector('[data-slot="ar-lane"][data-agent-id="tech"]')!;
    expect(within(billingLane as HTMLElement).getByText("订单 #4821 重复扣款退款")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /订单 #4821 重复扣款退款/ }));
    const dialog = screen.getByRole("dialog");
    const techOption = dialog.querySelector<HTMLButtonElement>(
      '[data-slot="ar-score-option"][data-target-id="tech"]',
    )!;
    fireEvent.click(techOption);

    expect(calls).toEqual([{ reqId: "req-2", targetId: "tech", prevId: "billing" }]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(within(techLane as HTMLElement).getByText("订单 #4821 重复扣款退款")).toBeTruthy();
    expect(within(billingLane as HTMLElement).queryByText("订单 #4821 重复扣款退款")).toBeNull();
  });

  it("点击专家智能体卡进入隔离弱化态，按 Escape 清除聚焦", () => {
    const { container } = render(<AgentRouter data={SAMPLE_DATA} />);

    const billingBtn = screen.getByRole("button", { name: /账单专家/ });
    fireEvent.click(billingBtn);

    expect(billingBtn.getAttribute("aria-pressed")).toBe("true");
    const techLane = container.querySelector('[data-slot="ar-lane"][data-agent-id="tech"]');
    const salesLane = container.querySelector('[data-slot="ar-lane"][data-agent-id="sales"]');
    expect(techLane?.getAttribute("data-dimmed")).toBe("true");
    expect(salesLane?.getAttribute("data-dimmed")).toBe("true");

    fireEvent.keyDown(billingBtn, { key: "Escape" });

    expect(billingBtn.getAttribute("aria-pressed")).toBe("false");
    expect(techLane?.getAttribute("data-dimmed")).toBe("false");
  });

  it("支持 columns 横向三栏布局与 classic 表面风格", () => {
    const { container } = render(
      <AgentRouter data={SAMPLE_DATA} layout="columns" surface="classic" />,
    );

    const root = container.querySelector('[data-slot="agent-router"]');
    expect(root?.getAttribute("data-layout")).toBe("columns");
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(container.querySelector('[data-slot="ar-columns"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="ar-wires"]')).toBeNull();
  });

  it("支持 adapter 映射外部负载，以及空态、加载态和错误态重试", () => {
    let retries = 0;
    const raw: ExternalQueuePayload = {
      inboxTitle: "企业支持分流中心",
      dispatcher: { uid: "hub-1", label: "核心路由器", engine: "cls-2" },
      queues: [
        { uid: "ops", label: "运维专家" },
        { uid: "desk", label: "人工台", isHuman: true },
      ],
      tickets: [
        {
          code: "tk-9",
          subject: "证书自动续签告警",
          sender: "sec@beacon.example",
          stage: "routed",
          owner: "ops",
          score: 0.95,
        },
      ],
    };

    const { rerender } = render(
      <AgentRouter
        data={raw}
        adapter={(src) => ({
          title: src.inboxTitle,
          router: {
            id: src.dispatcher.uid,
            name: src.dispatcher.label,
            model: src.dispatcher.engine,
          },
          agents: src.queues.map((q) => ({ id: q.uid, name: q.label, human: q.isHuman })),
          requests: src.tickets.map((t) => ({
            id: t.code,
            title: t.subject,
            from: t.sender,
            status: t.stage,
            agentId: t.owner,
            confidence: t.score,
          })),
        })}
      />,
    );

    expect(screen.getByText("企业支持分流中心")).toBeTruthy();
    expect(screen.getByText("证书自动续签告警")).toBeTruthy();

    rerender(<AgentRouter />);
    expect(screen.getByText("暂无工单路由数据")).toBeTruthy();

    rerender(<AgentRouter status="loading" />);
    expect(screen.getByText("正在加载路由拓扑")).toBeTruthy();

    rerender(
      <AgentRouter
        status="error"
        error="路由服务连接中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("路由服务连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
