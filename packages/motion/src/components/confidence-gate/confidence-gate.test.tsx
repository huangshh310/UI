import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ConfidenceGate,
  type ConfidenceGateData,
  type ConfidenceGateDecision,
} from "../../index.js";

afterEach(cleanup);

const DECISIONS: readonly ConfidenceGateDecision[] = [
  { id: "d-01", score: 0.54, prediction: "intent: refund_request", correct: false },
  { id: "d-02", score: 0.58, prediction: "intent: cancel_plan", correct: true },
  { id: "d-03", score: 0.62, prediction: "intent: billing_dispute", correct: false },
  { id: "d-04", score: 0.66, prediction: "intent: refund_request", correct: true },
  { id: "d-05", score: 0.72, prediction: "intent: account_merge", correct: false },
  { id: "d-06", score: 0.78, prediction: "intent: invoice_reissue", correct: true },
  { id: "d-07", score: 0.82, prediction: "intent: address_check", correct: false },
  { id: "d-08", score: 0.86, prediction: "intent: update_address", correct: true },
  { id: "d-09", score: 0.91, prediction: "intent: order_status", correct: true },
  { id: "d-10", score: 0.94, prediction: "intent: invoice_reissue", correct: true },
  { id: "d-11", score: 0.96, prediction: "intent: reset_seat", correct: true },
  {
    id: "d-12",
    score: 0.88,
    prediction: "intent: update_address",
    correct: true,
    sourceName: "工单邮箱",
    sourceIcon: "mail",
    arrivedLabel: "刚刚到达",
    title: "变更收货地址申请",
    body: "团队上周已迁至新办公地址，请将订单 #5240 的收货地址更新为高新南区科技路 14 号。",
  },
];

const SAMPLE_DATA: ConfidenceGateData = {
  model: {
    name: "意图门禁",
    subtitle: "识别意图并按阈值分流",
  },
  decisions: DECISIONS,
  autoTarget: {
    title: "自动执行",
    subtitle: "自动退款、回复或分流",
  },
  humanTarget: {
    title: "人工复核",
    subtitle: "支持值守组",
  },
};

interface ExternalAuditBatch {
  gateTitle: string;
  gateNote: string;
  records: readonly {
    uid: string;
    confidence: number;
    label: string;
    ok: boolean;
    subject?: string;
    excerpt?: string;
  }[];
}

describe("ConfidenceGate", () => {
  it("渲染三列拓扑、6 枚端口圆点、10 列点阵直方图与双目标计数", () => {
    const { container } = render(<ConfidenceGate data={SAMPLE_DATA} />);

    expect(container.querySelector('[data-slot="cgt-incoming-card"]')?.textContent).toContain(
      "变更收货地址申请",
    );
    expect(screen.getByText("工单邮箱")).toBeTruthy();
    expect(screen.getByText("intent: update_address")).toBeTruthy();
    expect(screen.getByText("意图门禁")).toBeTruthy();
    expect(screen.getByText("12 条决策")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="cgt-bucket"]')).toHaveLength(10);
    expect(container.querySelectorAll('[data-slot="cgt-port"]')).toHaveLength(6);

    expect(container.querySelector('[data-slot="cgt-metric-auto"]')?.textContent).toBe("42%");
    expect(container.querySelector('[data-slot="cgt-metric-accuracy"]')?.textContent).toBe("100%");
    expect(container.querySelector('[data-slot="cgt-metric-caught"]')?.textContent).toBe("4 / 4");
    expect(container.querySelector('[data-slot="cgt-auto-count"]')?.textContent).toBe("5");
    expect(container.querySelector('[data-slot="cgt-human-count"]')?.textContent).toBe("7");

    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="wrong"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="auto"]')).toHaveLength(5);
    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="human"]')).toHaveLength(3);
  });

  it("变更原生 range 滑块阈值时实时重算指标、点阵着色与双路计数并触发 onThresholdChange", () => {
    const changes: number[] = [];
    const { container } = render(
      <ConfidenceGate
        data={SAMPLE_DATA}
        onThresholdChange={(next) => {
          changes.push(next);
        }}
      />,
    );

    const slider = screen.getByRole("slider", { name: "调节自动放行置信度阈值" });
    expect(slider.tagName).toBe("INPUT");
    expect(slider.getAttribute("type")).toBe("range");
    expect(slider.getAttribute("aria-valuetext")).toBe("0.85：42% 自动放行");

    fireEvent.change(slider, { target: { value: "0.70" } });

    expect(changes).toEqual([0.7]);
    expect(container.querySelector('[data-slot="cgt-threshold-flag"]')?.textContent).toBe("0.70");
    expect(slider.getAttribute("aria-valuetext")).toBe("0.70：67% 自动放行");
    expect(container.querySelector('[data-slot="cgt-metric-auto"]')?.textContent).toBe("67%");
    expect(container.querySelector('[data-slot="cgt-metric-accuracy"]')?.textContent).toBe("75%");
    expect(container.querySelector('[data-slot="cgt-metric-caught"]')?.textContent).toBe("2 / 4");
    expect(container.querySelector('[data-slot="cgt-auto-count"]')?.textContent).toBe("8");
    expect(container.querySelector('[data-slot="cgt-human-count"]')?.textContent).toBe("4");

    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="wrong"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="auto"]')).toHaveLength(6);
    expect(container.querySelectorAll('[data-slot="cgt-dot"][data-kind="human"]')).toHaveLength(2);

    fireEvent.keyDown(slider, { key: "Home" });
    expect(changes.at(-1)).toBe(0.5);
    fireEvent.keyDown(slider, { key: "End" });
    expect(changes.at(-1)).toBe(1);
  });

  it("最新决策低于阈值时分数胶囊切为低置信玫红并点亮下方人工复核分支", () => {
    const { container } = render(<ConfidenceGate data={SAMPLE_DATA} defaultThreshold={0.92} />);

    const scorePill = container.querySelector('[data-slot="cgt-score-pill"]');
    expect(scorePill?.textContent).toBe("0.88");
    expect(scorePill?.getAttribute("data-route")).toBe("human");

    expect(
      container.querySelector('[data-slot="confidence-gate"]')?.getAttribute("data-route"),
    ).toBe("human");
    expect(
      container.querySelector('[data-slot="cgt-target-auto"]')?.getAttribute("data-active"),
    ).toBe("false");
    expect(
      container.querySelector('[data-slot="cgt-target-human"]')?.getAttribute("data-active"),
    ).toBe("true");
    expect(
      container.querySelector('[data-slot="cgt-wire-auto"]')?.getAttribute("data-active"),
    ).toBe("false");
    expect(
      container.querySelector('[data-slot="cgt-wire-human"]')?.getAttribute("data-active"),
    ).toBe("true");
  });

  it("支持 classic 表面风格、原生 div 属性透传以及 adapter 和数据状态切换", () => {
    let retries = 0;
    const raw: ExternalAuditBatch = {
      gateTitle: "风控审核门禁",
      gateNote: "依据置信分自动放行或转人工",
      records: [
        { uid: "r-1", confidence: 0.61, label: "risk: high_refund", ok: false },
        {
          uid: "r-2",
          confidence: 0.93,
          label: "risk: normal_invoice",
          ok: true,
          subject: "常规电子发票开具",
          excerpt: "历史正常企业客户申请开具当月服务费电子普通发票。",
        },
      ],
    };

    const { container, rerender } = render(
      <ConfidenceGate
        id="gate-demo"
        surface="classic"
        data={raw}
        adapter={(src) => ({
          model: { name: src.gateTitle, subtitle: src.gateNote },
          decisions: src.records.map((item) => ({
            id: item.uid,
            score: item.confidence,
            prediction: item.label,
            correct: item.ok,
            title: item.subject,
            body: item.excerpt,
          })),
        })}
      />,
    );

    const root = container.querySelector('[data-slot="confidence-gate"]');
    expect(root?.getAttribute("id")).toBe("gate-demo");
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(screen.getByText("风控审核门禁")).toBeTruthy();
    expect(screen.getByText("常规电子发票开具")).toBeTruthy();
    expect(container.querySelector('[data-slot="cgt-metric-auto"]')?.textContent).toBe("50%");

    rerender(<ConfidenceGate />);
    expect(screen.getByText("暂无置信度决策数据")).toBeTruthy();

    rerender(<ConfidenceGate status="loading" />);
    expect(screen.getByText("正在加载置信度门禁")).toBeTruthy();

    rerender(
      <ConfidenceGate
        status="error"
        error="门禁评分流连接中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("门禁评分流连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
