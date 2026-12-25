import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ModelCascade,
  type ModelCascadeData,
  type ModelCascadeRequest,
  type ModelCascadeTier,
} from "../../index.js";

afterEach(cleanup);

const TIERS: readonly ModelCascadeTier[] = [
  {
    id: "fast",
    name: "极速抽取模型",
    subtitle: "结构化字段抽取",
    latencyMs: 0.4,
    costPer1k: 0.02,
  },
  {
    id: "large",
    name: "大型推理模型",
    subtitle: "处理复杂非标票据",
    latencyMs: 2100,
    costPer1k: 9,
  },
  {
    id: "human",
    name: "财务复核组",
    subtitle: "复核剩余疑难单据",
    kind: "person",
    latencyMs: 360_000,
    costPer1k: 1400,
  },
];

const buildRequests = (latest: ModelCascadeRequest): readonly ModelCascadeRequest[] => {
  const list: ModelCascadeRequest[] = [];
  for (let i = 1; i <= 16; i += 1) {
    list.push({ id: `f-${i}`, tierId: "fast", output: `total: $${(12 + i).toFixed(2)}` });
  }
  list.push({ id: "l-1", tierId: "large", output: "total: $840.00" });
  list.push({ id: "l-2", tierId: "large", output: "total: $1,120.00" });
  list.push({ id: "h-1", tierId: "human", output: "review: split_tax" });
  list.push(latest);
  return list;
};

const FAST_LATEST: ModelCascadeRequest = {
  id: "latest-fast",
  tierId: "fast",
  output: "total: $18.40",
  sourceName: "财务归档夹",
  sourceIcon: "folder",
  arrivedLabel: "刚刚到达",
  title: "收据 — 精品手冲咖啡",
  body: "尾号 4421 银行卡，2 项商品，12 月 16 日 09:41 支付完成。",
};

const SAMPLE_DATA: ModelCascadeData = {
  tiers: TIERS,
  requests: buildRequests(FAST_LATEST),
};

interface ExternalCascadeSnapshot {
  stages: readonly {
    code: string;
    label: string;
    note: string;
    isHuman?: boolean;
    ms: number;
    usdPer1k: number;
  }[];
  items: readonly {
    key: string;
    stageCode: string;
    result: string;
    origin?: string;
    headline?: string;
    detail?: string;
  }[];
}

const textOf = (root: ParentNode, selector: string) => root.querySelector(selector)?.textContent;
const attrOf = (root: ParentNode, selector: string, name: string) =>
  root.querySelector(selector)?.getAttribute(name);
const countOf = (root: ParentNode, selector: string) => root.querySelectorAll(selector).length;

const tierSel = (id: string) => `[data-slot="mcas-tier-card"][data-tier-id="${id}"]`;
const hopSel = (idx: number) => `[data-slot="mcas-wire-hop"][data-hop-index="${idx}"]`;

describe("ModelCascade", () => {
  it("渲染左输入卡、右三级级联卡（含 person 单次成本）、方块矩阵与汇总指标", () => {
    const { container } = render(<ModelCascade data={SAMPLE_DATA} />);

    expect(textOf(container, '[data-slot="mcas-incoming-card"]')).toContain("收据 — 精品手冲咖啡");
    expect(screen.getByText("财务归档夹")).toBeTruthy();
    expect(screen.getByText("total: $18.40")).toBeTruthy();
    expect(countOf(container, '[data-slot="mcas-tier-card"]')).toBe(3);

    expect(textOf(container, `${tierSel("fast")} [data-slot="mcas-tier-cost"]`)).toBe("$0.02 / 1k");
    expect(textOf(container, `${tierSel("large")} [data-slot="mcas-tier-cost"]`)).toBe(
      "$9.00 / 1k",
    );
    expect(textOf(container, `${tierSel("human")} [data-slot="mcas-tier-cost"]`)).toBe(
      "$1.40 / 单",
    );
    expect(attrOf(container, tierSel("human"), "data-kind")).toBe("person");

    expect(countOf(container, `${tierSel("fast")} [data-slot="mcas-square"]`)).toBe(17);
    expect(countOf(container, `${tierSel("large")} [data-slot="mcas-square"]`)).toBe(2);
    expect(countOf(container, `${tierSel("human")} [data-slot="mcas-square"]`)).toBe(1);

    expect(textOf(container, `${tierSel("fast")} [data-slot="mcas-tier-share"]`)).toBe("85%");
    expect(textOf(container, `${tierSel("large")} [data-slot="mcas-tier-share"]`)).toBe("10%");
    expect(textOf(container, `${tierSel("human")} [data-slot="mcas-tier-share"]`)).toBe("5%");

    expect(textOf(container, '[data-slot="mcas-metric-cost"]')).toBe("$1.37");
    expect(textOf(container, '[data-slot="mcas-baseline-cost"]')).toBe("对比 $9.00");
    expect(textOf(container, '[data-slot="mcas-metric-latency"]')).toBe("0.4 ms");
    expect(textOf(container, '[data-slot="mcas-baseline-latency"]')).toBe("对比 2.1 s");
    expect(textOf(container, '[data-slot="mcas-metric-saved"]')).toBe("85%");
  });

  it("按最新请求在第 1 级早退或升级至第 2/3 级依次点亮对应连线、端口与层级卡", () => {
    const { container, rerender } = render(<ModelCascade data={SAMPLE_DATA} />);

    expect(attrOf(container, '[data-slot="mcas-wire-entry"]', "data-active")).toBe("true");
    expect(attrOf(container, hopSel(0), "data-active")).toBe("false");
    expect(attrOf(container, hopSel(1), "data-active")).toBe("false");
    expect(countOf(container, '[data-slot="mcas-port"][data-active="true"]')).toBe(2);
    expect(attrOf(container, tierSel("fast"), "data-active")).toBe("true");

    const largeLatest: ModelCascadeRequest = {
      id: "latest-large",
      tierId: "large",
      output: "total: $1,240.00",
      sourceName: "票据收件箱",
      sourceIcon: "inbox",
      title: "货运发票 #7731 · 东海物流",
      body: "多段联运拆单手写附注，快速模型置信不足后已升级大型推理模型完成核验。",
    };
    rerender(<ModelCascade data={{ tiers: TIERS, requests: buildRequests(largeLatest) }} />);

    expect(attrOf(container, hopSel(0), "data-active")).toBe("true");
    expect(attrOf(container, hopSel(1), "data-active")).toBe("false");
    expect(countOf(container, '[data-slot="mcas-port"][data-active="true"]')).toBe(4);
    expect(attrOf(container, tierSel("large"), "data-active")).toBe("true");
    expect(attrOf(container, '[data-slot="mcas-settled-pill"]', "data-tier-id")).toBe("large");

    const humanLatest: ModelCascadeRequest = {
      id: "latest-human",
      tierId: "human",
      output: "review: manual_signoff",
      sourceName: "票据收件箱",
      sourceIcon: "mail",
      title: "跨境采购单 #2026-77 · 远帆制造",
      body: "涉及多币种关务折让与手签补充协议，已流转至财务复核组确认入账科目。",
    };
    rerender(<ModelCascade data={{ tiers: TIERS, requests: buildRequests(humanLatest) }} />);

    expect(attrOf(container, hopSel(0), "data-active")).toBe("true");
    expect(attrOf(container, hopSel(1), "data-active")).toBe("true");
    expect(countOf(container, '[data-slot="mcas-port"][data-active="true"]')).toBe(6);
    expect(attrOf(container, tierSel("human"), "data-active")).toBe("true");
    expect(attrOf(container, '[data-slot="mcas-settled-pill"]', "data-tier-id")).toBe("human");
  });

  it("切换 baseline 时重新计算基线对比成本、基线耗时与节省百分比", () => {
    const { container, rerender } = render(
      <ModelCascade data={SAMPLE_DATA} baseline={{ costPer1k: 18, latencyMs: 4200 }} />,
    );

    expect(container.querySelector('[data-slot="mcas-baseline-cost"]')?.textContent).toBe(
      "对比 $18.00",
    );
    expect(container.querySelector('[data-slot="mcas-baseline-latency"]')?.textContent).toBe(
      "对比 4.2 s",
    );
    expect(container.querySelector('[data-slot="mcas-metric-saved"]')?.textContent).toBe("92%");

    rerender(<ModelCascade data={SAMPLE_DATA} baseline="fast" />);
    expect(container.querySelector('[data-slot="mcas-baseline-cost"]')?.textContent).toBe(
      "对比 $0.02",
    );
    expect(container.querySelector('[data-slot="mcas-baseline-latency"]')?.textContent).toBe(
      "对比 0.4 ms",
    );
    expect(container.querySelector('[data-slot="mcas-metric-saved"]')?.textContent).toBe("0%");
  });

  it("支持 classic 表面、原生 div 透传、adapter 适配及加载/空态/错误重试", () => {
    let retries = 0;
    const raw: ExternalCascadeSnapshot = {
      stages: [
        { code: "s1", label: "轻量初筛模型", note: "字段直出", ms: 0.6, usdPer1k: 0.04 },
        { code: "s2", label: "深度核验模型", note: "跨表核对", ms: 1800, usdPer1k: 8 },
        {
          code: "s3",
          label: "财务复核组",
          note: "终审签批",
          isHuman: true,
          ms: 300_000,
          usdPer1k: 1200,
        },
      ],
      items: [
        { key: "k-1", stageCode: "s1", result: "total: $42.00" },
        { key: "k-2", stageCode: "s1", result: "total: $66.50" },
        { key: "k-3", stageCode: "s1", result: "total: $19.00" },
        {
          key: "k-4",
          stageCode: "s2",
          result: "total: $580.00",
          origin: "票据收件箱",
          headline: "货运发票 #7731 · 东海物流",
          detail: "含两段中转附加费，已由深度核验模型解析并核对金额。",
        },
      ],
    };

    const { container, rerender } = render(
      <ModelCascade
        id="cascade-demo"
        surface="classic"
        data={raw}
        adapter={(src) => ({
          tiers: src.stages.map((st) => ({
            id: st.code,
            name: st.label,
            subtitle: st.note,
            kind: st.isHuman ? "person" : "model",
            latencyMs: st.ms,
            costPer1k: st.usdPer1k,
          })),
          requests: src.items.map((item) => ({
            id: item.key,
            tierId: item.stageCode,
            output: item.result,
            sourceName: item.origin,
            title: item.headline,
            body: item.detail,
          })),
        })}
      />,
    );

    const root = container.querySelector('[data-slot="model-cascade"]');
    expect(root?.getAttribute("id")).toBe("cascade-demo");
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(screen.getByText("轻量初筛模型")).toBeTruthy();
    expect(screen.getByText("货运发票 #7731 · 东海物流")).toBeTruthy();
    expect(container.querySelector('[data-slot="mcas-metric-saved"]')?.textContent).toBe("75%");

    rerender(<ModelCascade />);
    expect(screen.getByText("暂无级联请求记录")).toBeTruthy();

    rerender(<ModelCascade status="loading" />);
    expect(screen.getByText("正在加载模型级联拓扑")).toBeTruthy();

    rerender(
      <ModelCascade
        status="error"
        error="级联指标流连接中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("级联指标流连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
