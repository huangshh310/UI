import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  CacheFlow,
  type CacheFlowData,
  type CacheModel,
  type CacheRange,
  type CacheSource,
} from "../../index.js";

afterEach(cleanup);

const MODELS_7D: readonly CacheModel[] = [
  { id: "fast", name: "极速模型", share: 0.68, errorRate: 0.012 },
  { id: "flagship", name: "旗舰大模型", share: 0.32, errorRate: 0.038 },
];

const RANGES: readonly CacheRange[] = [
  {
    id: "24h",
    label: "24h",
    long: "24 小时",
    snapshot: {
      previousHitRate: 0.631,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 218, hitRate: 0.71 },
        { id: "im", name: "企业即时通", rate: 164, hitRate: 0.65 },
        { id: "api", name: "开放接口", rate: 108, hitRate: 0.54 },
      ],
      models: MODELS_7D,
    },
  },
  {
    id: "7d",
    label: "7d",
    long: "7 天",
    snapshot: {
      previousHitRate: 0.606,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 192, hitRate: 0.68 },
        { id: "im", name: "企业即时通", rate: 145, hitRate: 0.62 },
        { id: "api", name: "开放接口", rate: 100, hitRate: 0.501 },
      ],
      models: MODELS_7D,
    },
  },
  {
    id: "30d",
    label: "30d",
    long: "30 天",
    snapshot: {
      previousHitRate: 0.594,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 174, hitRate: 0.64 },
        { id: "im", name: "企业即时通", rate: 132, hitRate: 0.58 },
        { id: "api", name: "开放接口", rate: 94, hitRate: 0.47 },
      ],
      models: MODELS_7D,
    },
  },
];

const SAMPLE_DATA: CacheFlowData = {
  title: "语义缓存分流",
  subtitle: "多渠道实时命中与模型路由",
  agent: "semantic-cache-core",
  ranges: RANGES,
};

describe("CacheFlow", () => {
  it("默认渲染 7d 命中率、环比与四列 9 个节点柱", () => {
    const { container } = render(
      <CacheFlow data={SAMPLE_DATA} defaultRange="7d" label="语义缓存测试区" />,
    );

    expect(screen.getByRole("region", { name: "语义缓存测试区" })).toBeTruthy();
    expect(screen.getByText("61.9%")).toBeTruthy();
    expect(screen.getByText("+1.3 pts")).toBeTruthy();
    expect(screen.getByText("较上一7 天")).toBeTruthy();
    expect(screen.getByText("437 /s")).toBeTruthy();

    const bars = container.querySelectorAll("[data-cfl-bar]");
    expect(bars.length).toBe(9);
    expect(screen.getByText("缓存命中")).toBeTruthy();
    expect(screen.getByText("未命中")).toBeTruthy();
    expect(screen.getByText("极速模型")).toBeTruthy();
    expect(screen.getByText("旗舰大模型")).toBeTruthy();
    expect(screen.getByText("已响应")).toBeTruthy();
    expect(screen.getByText("调用异常")).toBeTruthy();
  });

  it("支持点击与键盘 ArrowRight 切换时间窗并更新命中率与周期说明", () => {
    const history: string[] = [];
    render(
      <CacheFlow
        data={SAMPLE_DATA}
        defaultRange="7d"
        onRangeChange={(next) => {
          history.push(next);
        }}
      />,
    );

    const radio24h = screen.getByRole("radio", { name: "24h" });
    fireEvent.click(radio24h);
    expect(radio24h.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("65.2%")).toBeTruthy();
    expect(screen.getByText("较上一24 小时")).toBeTruthy();

    fireEvent.keyDown(radio24h, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "7d" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("61.9%")).toBeTruthy();

    const radio7d = screen.getByRole("radio", { name: "7d" });
    fireEvent.keyDown(radio7d, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "30d" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("58.0%")).toBeTruthy();
    expect(screen.getByText("较上一30 天")).toBeTruthy();
    expect(history).toEqual(["24h", "7d", "30d"]);
  });

  it("悬停 SVG 流带弹出 3 行 Tooltip 且不改变底部 3 项读数", () => {
    const { container } = render(<CacheFlow data={SAMPLE_DATA} defaultRange="7d" />);

    const reqCard = container.querySelector('[data-cfl-stat="req"]') as HTMLElement;
    const modelCard = container.querySelector('[data-cfl-stat="model"]') as HTMLElement;
    const errCard = container.querySelector('[data-cfl-stat="err"]') as HTMLElement;

    expect(within(reqCard).getByText("437 /s")).toBeTruthy();
    expect(within(modelCard).getByText("166 /s")).toBeTruthy();
    expect(within(errCard).getByText("0.8%")).toBeTruthy();

    const hitRibbon = container.querySelector('[data-cfl-ribbon="hit-ticket"]') as Element;
    expect(hitRibbon).toBeTruthy();

    fireEvent.mouseEnter(hitRibbon);
    const tooltip = container.querySelector("[data-cfl-tooltip]") as HTMLElement;
    expect(tooltip).toBeTruthy();
    expect(tooltip.querySelectorAll("span").length).toBe(3);
    expect(within(tooltip).getByText("工单窗口 → 缓存命中")).toBeTruthy();

    expect(within(reqCard).getByText("437 /s")).toBeTruthy();
    expect(within(modelCard).getByText("166 /s")).toBeTruthy();
    expect(within(errCard).getByText("0.8%")).toBeTruthy();

    fireEvent.mouseLeave(hitRibbon);
    expect(container.querySelector("[data-cfl-tooltip]")).toBeNull();
  });

  it("点击来源 Chip 锁定并切换底部 3 项指标，再次点击恢复全局", () => {
    const selectedHistory: Array<string | null> = [];
    const { container } = render(
      <CacheFlow
        data={SAMPLE_DATA}
        defaultRange="7d"
        onSelectedSourceChange={(id) => {
          selectedHistory.push(id);
        }}
      />,
    );

    const group = screen.getByRole("group", { name: "按请求来源筛选" });
    const apiChip = within(group).getByRole("button", { name: "开放接口" });
    const reqCard = container.querySelector('[data-cfl-stat="req"]') as HTMLElement;
    const modelCard = container.querySelector('[data-cfl-stat="model"]') as HTMLElement;
    const errCard = container.querySelector('[data-cfl-stat="err"]') as HTMLElement;

    fireEvent.click(apiChip);
    expect(apiChip.getAttribute("aria-pressed")).toBe("true");
    expect(apiChip.className).toContain("bg-info-soft");
    expect(apiChip.className).toContain("text-signal");
    expect(within(reqCard).getByText("100 /s")).toBeTruthy();
    expect(within(modelCard).getByText("50 /s")).toBeTruthy();
    expect(within(errCard).getByText("1.0%")).toBeTruthy();

    fireEvent.click(apiChip);
    expect(apiChip.getAttribute("aria-pressed")).toBe("false");
    expect(within(reqCard).getByText("437 /s")).toBeTruthy();
    expect(within(modelCard).getByText("166 /s")).toBeTruthy();
    expect(within(errCard).getByText("0.8%")).toBeTruthy();
    expect(selectedHistory).toEqual(["api", null]);
  });

  it("超过 6 个来源时自动合并最小项为「其余 N 项」", () => {
    const manySources: CacheSource[] = [
      { id: "s1", name: "工单窗口", rate: 160, hitRate: 0.7 },
      { id: "s2", name: "企业即时通", rate: 120, hitRate: 0.65 },
      { id: "s3", name: "开放接口", rate: 90, hitRate: 0.52 },
      { id: "s4", name: "帮助中心", rate: 75, hitRate: 0.74 },
      { id: "s5", name: "移动端 SDK", rate: 60, hitRate: 0.6 },
      { id: "s6", name: "邮件助手", rate: 25, hitRate: 0.48 },
      { id: "s7", name: "语音坐席", rate: 18, hitRate: 0.42 },
      { id: "s8", name: "内部插件", rate: 12, hitRate: 0.5 },
    ];

    render(<CacheFlow sources={manySources} models={MODELS_7D} />);

    const group = screen.getByRole("group", { name: "按请求来源筛选" });
    const chips = within(group).getAllByRole("button");
    expect(chips.length).toBe(6);
    expect(within(group).getByRole("button", { name: "其余 3 项" })).toBeTruthy();
    expect(within(group).queryByRole("button", { name: "内部插件" })).toBeNull();
  });

  it("支持通过 adapter 映射外部负载并在错误态点击重试", () => {
    let retryCount = 0;
    const { rerender } = render(
      <CacheFlow
        data={{ gatewayName: "华东语义缓存网关", payload: SAMPLE_DATA }}
        adapter={(raw) => ({ ...raw.payload, title: raw.gatewayName })}
        defaultRange="7d"
      />,
    );

    expect(screen.getByRole("heading", { name: "华东语义缓存网关" })).toBeTruthy();
    expect(screen.getByText("61.9%")).toBeTruthy();

    rerender(
      <CacheFlow
        data={undefined}
        status="error"
        error="语义缓存遥测流连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByText("语义缓存遥测流连接超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
