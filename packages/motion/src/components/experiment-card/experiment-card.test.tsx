/** ExperimentCard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ExperimentCard, type ExperimentCardData, type ExperimentVariant } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: ExperimentCardData = {
  title: "注册主按钮文案实验",
  status: { label: "运行中", tone: "green" },
  note: "第 9 / 14 天",
  metrics: [
    { id: "conversion", label: "转化率", format: (v) => `${v.toFixed(1)}%` },
    { id: "revenue", label: "客单营收", format: (v) => `¥${v.toFixed(2)}` },
    { id: "bounce", label: "跳出率", lowerIsBetter: true, format: (v) => `${v.toFixed(1)}%` },
  ],
  variants: [
    {
      id: "a",
      key: "A",
      name: "免费试用 14 天",
      control: true,
      visitors: 4790,
      values: { conversion: 4.2, revenue: 18.4, bounce: 41.3 },
    },
    {
      id: "b",
      key: "B",
      name: "立即免费体验",
      visitors: 4812,
      values: { conversion: 4.7, revenue: 19.1, bounce: 38.2 },
      confidence: { conversion: 96, revenue: 81, bounce: 93 },
    },
    {
      id: "c",
      key: "C",
      name: "零成本开启工作区",
      visitors: 4755,
      values: { conversion: 4.0, revenue: 21.6, bounce: 43.9 },
      confidence: { conversion: 62, revenue: 97, bounce: 71 },
    },
  ],
};

interface RemoteAbPayload {
  experimentName: string;
  runningNote: string;
  arms: {
    code: string;
    label: string;
    isBase?: boolean;
    uv: number;
    ctr: number;
    errorRate: number;
    ctrConf?: number;
    errConf?: number;
  }[];
}

describe("ExperimentCard", () => {
  it("支持悬停与点击展开，并在卡片内按 Escape 收起且将焦点交回头部按钮", async () => {
    const user = userEvent.setup();
    const openHistory: boolean[] = [];

    render(<ExperimentCard data={SAMPLE_DATA} onOpenChange={(next) => openHistory.push(next)} />);

    const card = screen.getByRole("article", { name: "注册主按钮文案实验" });
    expect(card.getAttribute("data-open")).toBe("false");

    await user.hover(card);
    expect(card.getAttribute("data-open")).toBe("true");
    await user.unhover(card);
    expect(card.getAttribute("data-open")).toBe("false");

    const headTrigger = within(card).getByRole("button", { name: /展开或收起实验卡片/ });
    await user.click(headTrigger);
    expect(card.getAttribute("data-open")).toBe("true");

    const variantBtn = within(card).getByRole("button", { name: /立即免费体验/ });
    variantBtn.focus();
    fireEvent.keyDown(variantBtn, { key: "Escape" });

    expect(card.getAttribute("data-open")).toBe("false");
    expect(document.activeElement).toBe(headTrigger);
    expect(openHistory).toEqual([true, false, true, false]);
  });

  it("支持点击与方向键切换指标，并按 lowerIsBetter 反转增幅语义", async () => {
    const user = userEvent.setup();
    const switched: string[] = [];

    render(
      <ExperimentCard
        data={SAMPLE_DATA}
        defaultOpen
        trigger="click"
        onMetricChange={(id) => switched.push(id)}
      />,
    );

    const card = screen.getByRole("article", { name: "注册主按钮文案实验" });
    const lead = card.querySelector('[data-slot="experiment-card-lead"]')!;
    expect(lead.textContent).toContain("B");
    expect(lead.textContent).toContain("+11.9%");
    expect(lead.getAttribute("data-sentiment")).toBe("positive");

    const conversionBtn = within(card).getByRole("button", { name: "转化率" });
    conversionBtn.focus();
    await user.keyboard("{ArrowRight}");
    expect(switched).toEqual(["revenue"]);
    expect(lead.textContent).toContain("C");
    expect(lead.textContent).toContain("+17.4%");

    const bounceBtn = within(card).getByRole("button", { name: "跳出率" });
    await user.click(bounceBtn);
    expect(switched).toEqual(["revenue", "bounce"]);
    expect(lead.textContent).toContain("B");
    expect(lead.textContent).toContain("−7.5%");
    expect(lead.getAttribute("data-sentiment")).toBe("positive");

    const variantCRow = card.querySelector(
      '[data-variant="c"][data-slot="experiment-card-variant"]',
    )!;
    const variantCLift = variantCRow.querySelector('[data-slot="experiment-card-lift"]')!;
    expect(variantCLift.getAttribute("data-sentiment")).toBe("negative");
  });

  it("支持点选与取消胜出方案，更新底部说明并触发发布回调", async () => {
    const user = userEvent.setup();
    const winners: (string | null)[] = [];
    const shipped: ExperimentVariant[] = [];

    render(
      <ExperimentCard
        data={SAMPLE_DATA}
        defaultOpen
        trigger="click"
        onWinnerChange={(id) => winners.push(id)}
        action={{
          label: (variant) => `全量发布 ${variant.key} →`,
          onClick: (variant) => shipped.push(variant),
        }}
      />,
    );

    const card = screen.getByRole("article", { name: "注册主按钮文案实验" });
    const statusOutput = within(card).getByRole("status");
    expect(statusOutput.textContent).toBe("选择胜出方案");
    expect(within(card).queryByRole("button", { name: /全量发布/ })).toBeNull();

    const variantB = within(card).getByRole("button", { name: /立即免费体验/ });
    await user.click(variantB);
    expect(variantB.getAttribute("aria-pressed")).toBe("true");
    expect(statusOutput.textContent).toContain("B");
    expect(statusOutput.textContent).toContain("4,812 访客");
    expect(statusOutput.textContent).toContain("96% 置信度");

    const shipBtn = within(card).getByRole("button", { name: "全量发布 B →" });
    await user.click(shipBtn);
    expect(shipped.map((v) => v.id)).toEqual(["b"]);

    await user.click(variantB);
    expect(variantB.getAttribute("aria-pressed")).toBe("false");
    expect(winners).toEqual(["b", null]);
    expect(within(card).queryByRole("button", { name: /全量发布/ })).toBeNull();
  });

  it("支持通过 adapter 转换外部实验结构", () => {
    const remote: RemoteAbPayload = {
      experimentName: "结算页运费展示实验",
      runningNote: "第 5 / 10 天",
      arms: [
        { code: "A", label: "折叠明细", isBase: true, uv: 2100, ctr: 12.0, errorRate: 2.0 },
        {
          code: "B",
          label: "首屏直出",
          uv: 2140,
          ctr: 13.8,
          errorRate: 1.5,
          ctrConf: 94,
          errConf: 88,
        },
      ],
    };

    render(
      <ExperimentCard
        data={remote}
        defaultOpen
        trigger="click"
        adapter={(src: RemoteAbPayload): ExperimentCardData => ({
          title: src.experimentName,
          note: src.runningNote,
          status: { label: "运行中", tone: "green" },
          metrics: [
            { id: "ctr", label: "下单率", format: (v) => `${v.toFixed(1)}%` },
            { id: "err", label: "放弃率", lowerIsBetter: true, format: (v) => `${v.toFixed(1)}%` },
          ],
          variants: src.arms.map((arm) => ({
            id: arm.code.toLowerCase(),
            key: arm.code,
            name: arm.label,
            control: arm.isBase,
            visitors: arm.uv,
            values: { ctr: arm.ctr, err: arm.errorRate },
            confidence: arm.ctrConf ? { ctr: arm.ctrConf, err: arm.errConf ?? 0 } : undefined,
          })),
        })}
      />,
    );

    const card = screen.getByRole("article", { name: "结算页运费展示实验" });
    expect(within(card).getByText("首屏直出")).toBeTruthy();
    expect(within(card).getByText("第 5 / 10 天")).toBeTruthy();
    expect(card.querySelector('[data-slot="experiment-card-lead"]')?.textContent).toContain(
      "+15.0%",
    );
  });

  it("支持空态、加载态与错误态及 onRetry 回调", async () => {
    const user = userEvent.setup();
    let retryCount = 0;

    const { rerender } = render(
      <ExperimentCard title="推荐排序实验" labels={{ empty: "当前无运行中的实验" }} />,
    );
    const card = screen.getByRole("article", { name: "推荐排序实验" });
    expect(within(card).getByText("当前无运行中的实验")).toBeTruthy();

    rerender(<ExperimentCard title="推荐排序实验" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <ExperimentCard
        title="推荐排序实验"
        status="error"
        error="实验指标接口超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("实验指标接口超时");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
