import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BrandRegionsScreen,
  type AppShellData,
  type BrandRegionItem,
  type BrandRegionMetric,
  type BrandRegionsScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_REGIONS_DATA: BrandRegionsScreenData = {
  title: "品牌全球地域表现",
  brandName: "Nova Cloud",
  ranges: [
    { id: "7d", label: "近 7 天" },
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
  ],
  defaultRange: "30d",
  regions: [
    {
      id: "us",
      code: "US",
      name: "美国",
      visibility: 84.5,
      visibilityDelta: 5.2,
      shareOfVoice: 38.4,
      shareOfVoiceDelta: 2.1,
      sentiment: 78.0,
      sentimentDelta: 1.5,
      mentions: 18420,
    },
    {
      id: "cn",
      code: "CN",
      name: "中国",
      visibility: 79.2,
      visibilityDelta: 8.6,
      shareOfVoice: 44.1,
      shareOfVoiceDelta: 4.8,
      sentiment: 82.4,
      sentimentDelta: 3.1,
      mentions: 22190,
    },
    {
      id: "de",
      code: "DE",
      name: "德国",
      visibility: 68.4,
      visibilityDelta: -1.4,
      shareOfVoice: 29.5,
      shareOfVoiceDelta: 0.9,
      sentiment: 74.2,
      sentimentDelta: -0.6,
      mentions: 9340,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "regions", label: "全球地域表现" }],
};

describe("BrandRegionsScreen", () => {
  it("支持指标视角切换、时间范围选择以及地图与排行榜双向联动选中", async () => {
    const user = userEvent.setup();
    const onMetricChange = vi.fn<(metric: BrandRegionMetric) => void>();
    const onRangeChange = vi.fn<(rangeId: string) => void>();
    const onSelectRegion = vi.fn<(region: BrandRegionItem) => void>();

    render(
      <BrandRegionsScreen
        data={SAMPLE_REGIONS_DATA}
        onMetricChange={onMetricChange}
        onRangeChange={onRangeChange}
        onSelectRegion={onSelectRegion}
      />,
    );

    await user.click(screen.getByRole("tab", { name: "声量份额" }));
    expect(onMetricChange).toHaveBeenCalledWith("shareOfVoice");
    expect(screen.getByRole("heading", { name: "国家与地区排行榜 · 声量份额" })).toBeTruthy();

    await user.selectOptions(screen.getByLabelText("时间范围"), "90d");
    expect(onRangeChange).toHaveBeenCalledWith("90d");

    await user.click(screen.getByRole("button", { name: "德国，声量份额 29.5%" }));
    expect(onSelectRegion).toHaveBeenCalledWith(
      expect.objectContaining({ id: "de", name: "德国" }),
    );
    expect(
      screen
        .getByRole("button", { name: "第 3 名 德国，声量份额 29.5%" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    await user.click(screen.getByRole("button", { name: "第 1 名 中国，声量份额 44.1%" }));
    expect(onSelectRegion).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "cn", name: "中国" }),
    );
    expect(
      screen.getByRole("button", { name: "中国，声量份额 44.1%" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <BrandRegionsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "区域引用监测",
          entries: [
            {
              key: "jp",
              iso: "JP",
              label: "日本",
              vis: 72,
              visDiff: 3.2,
              sov: 31,
              sovDiff: 1.4,
              sen: 81,
              senDiff: 2.0,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          entries: {
            key: string;
            iso: string;
            label: string;
            vis: number;
            visDiff: number;
            sov: number;
            sovDiff: number;
            sen: number;
            senDiff: number;
          }[];
        }) => ({
          title: raw.heading,
          regions: raw.entries.map((entry) => ({
            id: entry.key,
            code: entry.iso,
            name: entry.label,
            visibility: entry.vis,
            visibilityDelta: entry.visDiff,
            shareOfVoice: entry.sov,
            shareOfVoiceDelta: entry.sovDiff,
            sentiment: entry.sen,
            sentimentDelta: entry.senDiff,
          })),
        })}
        labels={{ visibilityMetric: "曝光度" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("区域引用监测")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "曝光度" })).toBeTruthy();

    rerender(<BrandRegionsScreen status="loading" labels={{ loading: "正在加载地域分布" }} />);
    expect(screen.getByText("正在加载地域分布")).toBeTruthy();

    rerender(<BrandRegionsScreen status="empty" labels={{ empty: "暂无地域监测数据" }} />);
    expect(screen.getByText("暂无地域监测数据")).toBeTruthy();

    rerender(
      <BrandRegionsScreen
        status="error"
        error="地域指标接口超时"
        onRetry={onRetry}
        labels={{ retry: "重试获取地域表现" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取地域表现" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
