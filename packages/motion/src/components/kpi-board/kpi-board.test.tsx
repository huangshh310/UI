import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KpiBoard, type KpiBoardDataset } from "../../index.js";

afterEach(cleanup);

const RANGES = [
  { id: "90d", label: "过去 90 天" },
  { id: "30d", label: "过去 30 天" },
];

const SEGMENTS = [
  { id: "all", label: "全部项目" },
  { id: "pro", label: "专业版" },
];

const DATASET: KpiBoardDataset = {
  "90d": {
    stats: [
      {
        id: "revenue",
        label: "总营收",
        format: "money",
        previous: 15000,
        points: [
          { label: "7月16日", value: 9000 },
          { label: "今天", value: 9272 },
        ],
      },
      {
        id: "emails",
        label: "触达邮件数",
        format: "number",
        previous: 0,
        points: [
          { label: "7月16日", value: 80000 },
          { label: "今天", value: 83630 },
        ],
      },
      {
        id: "refunds",
        label: "退款笔数",
        format: "number",
        lowerIsBetter: true,
        previous: 432,
        points: [
          { label: "7月16日", value: 150 },
          { label: "今天", value: 130 },
        ],
      },
    ],
    overview: {
      label: "销售概览",
      format: "money",
      segments: {
        all: {
          previousTotal: 10740,
          current: [
            { label: "7月16日", value: 7900 },
            { label: "8月29日", value: 4000 },
            { label: "今天", value: 4039 },
          ],
          previous: [
            { label: "7月16日", value: 3600 },
            { label: "8月29日", value: 3500 },
            { label: "今天", value: 3640 },
          ],
        },
        pro: {
          previousTotal: 6000,
          current: [
            { label: "7月16日", value: 4200 },
            { label: "8月29日", value: 2500 },
            { label: "今天", value: 2300 },
          ],
          previous: [
            { label: "7月16日", value: 2000 },
            { label: "8月29日", value: 2000 },
            { label: "今天", value: 2000 },
          ],
        },
      },
    },
    focus: {
      title: "专业版授权",
      subtitle: "买断制",
      metricLabel: "已售授权",
      unit: "份授权",
      previous: 2397,
      points: [
        { label: "7月16日", value: 1300 },
        { label: "今天", value: 1393 },
      ],
    },
  },
  "30d": {
    stats: [
      {
        id: "revenue",
        label: "总营收",
        format: "money",
        previous: 5000,
        points: [
          { label: "9月13日", value: 3000 },
          { label: "今天", value: 3061 },
        ],
      },
      {
        id: "emails",
        label: "触达邮件数",
        format: "number",
        previous: 46000,
        points: [
          { label: "9月13日", value: 25000 },
          { label: "今天", value: 25786 },
        ],
      },
      {
        id: "refunds",
        label: "退款笔数",
        format: "number",
        lowerIsBetter: true,
        previous: 144,
        points: [
          { label: "9月13日", value: 55 },
          { label: "今天", value: 52 },
        ],
      },
    ],
    overview: {
      label: "销售概览",
      format: "money",
      segments: {
        all: {
          previousTotal: 3580,
          current: [
            { label: "9月13日", value: 2500 },
            { label: "今天", value: 2692 },
          ],
          previous: [
            { label: "9月13日", value: 1790 },
            { label: "今天", value: 1790 },
          ],
        },
        pro: {
          previousTotal: 2320,
          current: [
            { label: "9月13日", value: 1600 },
            { label: "今天", value: 1773 },
          ],
          previous: [
            { label: "9月13日", value: 1160 },
            { label: "今天", value: 1160 },
          ],
        },
      },
    },
    focus: {
      title: "专业版授权",
      subtitle: "买断制",
      metricLabel: "已售授权",
      unit: "份授权",
      previous: 786,
      points: [
        { label: "9月13日", value: 440 },
        { label: "今天", value: 443 },
      ],
    },
  },
};

describe("KpiBoard", () => {
  it("渲染首行三张指标卡、退款反转语义、零基线省略涨跌幅以及次行总览与聚焦卡", () => {
    const { container } = render(
      <KpiBoard
        data={DATASET}
        ranges={RANGES}
        segments={SEGMENTS}
        defaultRange="90d"
        defaultSegment="all"
      />,
    );

    const emailsCard = container.querySelector('[data-kb-stat="emails"]') as HTMLElement;
    expect(within(emailsCard).queryByText("较上一周期")).toBeNull();

    const refundsCard = container.querySelector('[data-kb-stat="refunds"]') as HTMLElement;
    const refundDelta = refundsCard.querySelector("[data-kpi-delta]");
    expect(refundDelta?.getAttribute("data-good")).toBe("true");

    expect(screen.getByText("销售概览")).toBeTruthy();
    expect(screen.getByText("专业版授权")).toBeTruthy();
  });

  it("切换时间周期更新全部卡片，切换细分维度仅更新销售概览卡", () => {
    const { container } = render(
      <KpiBoard
        data={DATASET}
        ranges={RANGES}
        segments={SEGMENTS}
        defaultRange="90d"
        defaultSegment="all"
      />,
    );

    const revBefore = container.querySelector(
      '[data-kb-stat="revenue"] [data-kpi-value]',
    )?.textContent;
    const focusBefore = container.querySelector("[data-kb-focus] [data-kpi-value]")?.textContent;

    fireEvent.click(screen.getByRole("button", { name: "细分维度" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "专业版" }));

    expect(container.querySelector('[data-kb-stat="revenue"] [data-kpi-value]')?.textContent).toBe(
      revBefore,
    );
    expect(container.querySelector("[data-kb-focus] [data-kpi-value]")?.textContent).toBe(
      focusBefore,
    );

    fireEvent.click(screen.getByRole("button", { name: "统计周期" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "过去 30 天" }));
    expect(screen.getByRole("button", { name: "统计周期" }).textContent).toContain("过去 30 天");
  });

  it("聚焦卡迷你图支持键盘巡检并实时内联更新单日数值", () => {
    const { container } = render(<KpiBoard data={DATASET} ranges={RANGES} defaultRange="90d" />);

    const focusCard = container.querySelector("[data-kb-focus]") as HTMLElement;
    const scrubber = focusCard.querySelector("[data-kb-scrubber]") as HTMLInputElement;
    fireEvent.keyDown(scrubber, { key: "Home" });
    expect(focusCard.querySelector("[data-kpi-value]")?.textContent).toContain("1,300 份授权");

    fireEvent.keyDown(scrubber, { key: "End" });
    expect(focusCard.querySelector("[data-kpi-value]")?.textContent).toContain("今天");

    fireEvent.keyDown(scrubber, { key: "Escape" });
    expect(focusCard.querySelector("[data-kpi-value]")?.textContent).toBe("2,693 份授权");
  });

  it("支持 adapter 外部数据转换与错误重试回调", () => {
    let retries = 0;
    const { rerender } = render(
      <KpiBoard
        data={{ rows: DATASET }}
        adapter={(raw) => raw.rows}
        ranges={RANGES}
        defaultRange="90d"
      />,
    );
    expect(screen.getByText("总营收")).toBeTruthy();

    rerender(
      <KpiBoard
        data={{ rows: DATASET }}
        adapter={(raw) => raw.rows}
        status="error"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
