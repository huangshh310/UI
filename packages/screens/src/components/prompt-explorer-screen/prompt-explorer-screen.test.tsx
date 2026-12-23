import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PromptExplorerScreen,
  type AppShellData,
  type PromptExplorerAnalyzePayload,
  type PromptExplorerItem,
  type PromptExplorerScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_EXPLORER_DATA: PromptExplorerScreenData = {
  title: "AI 搜索提示词洞察",
  subtitle: "按地区与检索模型查看相关提问的月度搜索量趋势、热门词与飙升词。",
  initialQuery: "企业知识库",
  regions: [
    { id: "all", label: "全部地区" },
    { id: "cn", label: "中国大陆" },
    { id: "us", label: "北美" },
  ],
  models: [
    { id: "all", label: "全部引擎" },
    { id: "general", label: "通用检索模型" },
    { id: "reasoning", label: "深度推理模型" },
  ],
  relatedPrompts: [
    {
      id: "rel-1",
      prompt: "企业知识库如何做多租户权限隔离？",
      monthlyVolume: 18400,
      growthPercent: 46,
      intent: "架构选型",
      category: "企业知识库",
      monthlyTrend: [
        { month: "9月", volume: 11200 },
        { month: "10月", volume: 13800 },
        { month: "11月", volume: 16100 },
        { month: "12月", volume: 18400 },
      ],
    },
    {
      id: "rel-2",
      prompt: "企业知识库文档增量更新如何避免索引延迟？",
      monthlyVolume: 9600,
      growthPercent: 22,
      intent: "性能优化",
      category: "企业知识库",
    },
  ],
  popularPrompts: [
    {
      id: "pop-1",
      prompt: "多框架设计系统如何共享无障碍行为内核？",
      monthlyVolume: 31200,
      growthPercent: 18,
      category: "前端架构",
    },
  ],
  risingPrompts: [
    {
      id: "rise-1",
      prompt: "生成式检索可见度如何按主题归因评测？",
      monthlyVolume: 14500,
      growthPercent: 128,
      category: "AI 搜索",
      bookmarked: true,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "prompt-explorer", label: "提示词洞察" }],
};

describe("PromptExplorerScreen", () => {
  it("支持筛选地区与模型、分析提示词、点击深度分析、页签切换、一键回填搜索与收藏", async () => {
    const user = userEvent.setup();
    const onAnalyzePrompt = vi.fn<(payload: PromptExplorerAnalyzePayload) => void>();
    const onInspectPrompt = vi.fn<(item: PromptExplorerItem) => void>();
    const onBookmarkPrompt = vi.fn<(item: PromptExplorerItem, bookmarked: boolean) => void>();

    render(
      <PromptExplorerScreen
        data={SAMPLE_EXPLORER_DATA}
        onAnalyzePrompt={onAnalyzePrompt}
        onInspectPrompt={onInspectPrompt}
        onBookmarkPrompt={onBookmarkPrompt}
      />,
    );

    const searchInput = screen.getByLabelText("输入待分析的主题或提示词");
    await user.clear(searchInput);
    await user.type(searchInput, "权限隔离");
    await user.selectOptions(screen.getByLabelText("地区筛选"), "cn");
    await user.selectOptions(screen.getByLabelText("模型筛选"), "reasoning");
    await user.click(screen.getByRole("button", { name: "分析提示词" }));

    expect(onAnalyzePrompt).toHaveBeenCalledWith({
      query: "权限隔离",
      region: "cn",
      model: "reasoning",
    });

    await user.click(
      screen.getByRole("button", { name: "深度分析「企业知识库如何做多租户权限隔离？」" }),
    );
    expect(onInspectPrompt).toHaveBeenCalledWith(
      expect.objectContaining({ id: "rel-1", prompt: "企业知识库如何做多租户权限隔离？" }),
    );

    await user.click(screen.getByRole("tab", { name: "飙升趋势词" }));
    expect(screen.getByText("生成式检索可见度如何按主题归因评测？")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: "取消收藏「生成式检索可见度如何按主题归因评测？」" }),
    );
    expect(onBookmarkPrompt).toHaveBeenCalledWith(expect.objectContaining({ id: "rise-1" }), false);

    await user.click(
      screen.getByRole("button", { name: "一键回填搜索「生成式检索可见度如何按主题归因评测？」" }),
    );
    expect((searchInput as HTMLInputElement).value).toBe("生成式检索可见度如何按主题归因评测？");
    expect(onAnalyzePrompt).toHaveBeenLastCalledWith({
      query: "生成式检索可见度如何按主题归因评测？",
      region: "cn",
      model: "reasoning",
    });
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <PromptExplorerScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配提示词洞察",
          seed: "组件无障碍",
          rows: [{ key: "q-1", text: "如何验证组件键盘焦点环对比度？", vol: 6400, delta: 35 }],
        }}
        adapter={(raw: {
          heading: string;
          seed: string;
          rows: { key: string; text: string; vol: number; delta: number }[];
        }) => ({
          title: raw.heading,
          initialQuery: raw.seed,
          relatedPrompts: raw.rows.map((row) => ({
            id: row.key,
            prompt: row.text,
            monthlyVolume: row.vol,
            growthPercent: row.delta,
          })),
        })}
        labels={{ analyzeAction: "立即洞察" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配提示词洞察")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即洞察" })).toBeTruthy();

    rerender(<PromptExplorerScreen status="loading" labels={{ loading: "正在分析提示词趋势" }} />);
    expect(screen.getByText("正在分析提示词趋势")).toBeTruthy();

    rerender(<PromptExplorerScreen status="empty" labels={{ empty: "暂无提示词洞察数据" }} />);
    expect(screen.getByText("暂无提示词洞察数据")).toBeTruthy();

    rerender(
      <PromptExplorerScreen
        status="error"
        error="提示词搜索趋势接口响应超时"
        onRetry={onRetry}
        labels={{ retry: "重试获取洞察数据" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取洞察数据" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
