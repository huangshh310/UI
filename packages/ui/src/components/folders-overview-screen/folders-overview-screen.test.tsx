import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FoldersOverviewScreen,
  type AppShellData,
  type FoldersOverviewFolderItem,
  type FoldersOverviewScreenData,
  type FoldersOverviewSortBy,
  type FoldersOverviewTab,
  type FoldersOverviewTemplateItem,
  type FoldersOverviewViewMode,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_OVERVIEW_DATA: FoldersOverviewScreenData = {
  title: "项目文件夹总览",
  subtitle: "按团队与阶段组织文档、交付物与模板。",
  folders: [
    {
      id: "fld-q4",
      name: "Q4 增长计划",
      description: "包含实验复盘与渠道预算拆分",
      tone: "primary",
      fileCount: 18,
      updatedAt: "10 分钟前",
      updatedOrder: 30,
      shared: true,
      recent: true,
      collaborators: [
        { id: "u1", name: "林澈", initials: "LC" },
        { id: "u2", name: "周砚", initials: "ZY" },
      ],
    },
    {
      id: "fld-arch",
      name: "接口设计规范",
      description: "统一错误码与版本迁移基线",
      tone: "info",
      fileCount: 42,
      updatedAt: "2 小时前",
      updatedOrder: 20,
      recent: true,
      collaborators: [{ id: "u1", name: "林澈", initials: "LC" }],
    },
    {
      id: "fld-old",
      name: "2025 历史归档",
      description: "已封存的旧版季度资料",
      tone: "neutral",
      fileCount: 9,
      updatedAt: "去年",
      updatedOrder: 5,
      archived: true,
    },
  ],
  templates: [
    {
      id: "tpl-prd",
      title: "产品需求评审包",
      description: "内置需求规格、里程碑与验收清单结构",
      category: "产品研发",
      tone: "success",
      fileCount: 4,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "folders", label: "文件夹" }],
};

describe("FoldersOverviewScreen", () => {
  it("支持页签切换、搜索排序、视图切换、新建文件夹、选择文件夹与套用模板", async () => {
    const user = userEvent.setup();
    const onCreateFolder = vi.fn<() => void>();
    const onSelectFolder = vi.fn<(folder: FoldersOverviewFolderItem) => void>();
    const onUseTemplate = vi.fn<(template: FoldersOverviewTemplateItem) => void>();
    const onTabChange = vi.fn<(tab: FoldersOverviewTab) => void>();
    const onSortByChange = vi.fn<(sortBy: FoldersOverviewSortBy) => void>();
    const onViewModeChange = vi.fn<(mode: FoldersOverviewViewMode) => void>();

    const { container } = render(
      <FoldersOverviewScreen
        data={SAMPLE_OVERVIEW_DATA}
        onCreateFolder={onCreateFolder}
        onSelectFolder={onSelectFolder}
        onUseTemplate={onUseTemplate}
        onTabChange={onTabChange}
        onSortByChange={onSortByChange}
        onViewModeChange={onViewModeChange}
      />,
    );

    expect(screen.getByText("Q4 增长计划")).toBeTruthy();
    expect(screen.queryByText("2025 历史归档")).toBeNull();

    await user.click(screen.getByRole("button", { name: "新建文件夹" }));
    expect(onCreateFolder).toHaveBeenCalledTimes(1);

    await user.selectOptions(screen.getByRole("combobox", { name: "排序方式" }), "count");
    expect(onSortByChange).toHaveBeenCalledWith("count");
    const firstCard = container.querySelector('[data-slot="folders-overview-card"]');
    expect(firstCard?.getAttribute("data-folder-id")).toBe("fld-arch");

    await user.click(screen.getByRole("button", { name: "列表视图" }));
    expect(onViewModeChange).toHaveBeenCalledWith("list");
    expect(container.querySelector('[data-slot="folders-overview-list"]')).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Q4 增长计划/ }));
    expect(onSelectFolder).toHaveBeenCalledWith(SAMPLE_OVERVIEW_DATA.folders?.[0]);

    await user.click(screen.getByRole("button", { name: /已归档/ }));
    expect(onTabChange).toHaveBeenCalledWith("archived");
    expect(screen.getByText("2025 历史归档")).toBeTruthy();

    await user.type(screen.getByRole("searchbox", { name: "搜索文件夹" }), "不存在的目录");
    expect(screen.getByText("未找到匹配的文件夹")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getByText("Q4 增长计划")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /产品需求评审包/ }));
    expect(onUseTemplate).toHaveBeenCalledWith(SAMPLE_OVERVIEW_DATA.templates?.[0]);
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <FoldersOverviewScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{ heading: "适配目录空间", items: [{ key: "d1", label: "交付文档", total: 6 }] }}
        adapter={(raw: {
          heading: string;
          items: { key: string; label: string; total: number }[];
        }) => ({
          title: raw.heading,
          folders: raw.items.map((item) => ({
            id: item.key,
            name: item.label,
            fileCount: item.total,
            updatedAt: "刚刚",
          })),
        })}
        labels={{ createFolderAction: "创建目录" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配目录空间")).toBeTruthy();
    expect(screen.getByRole("button", { name: "创建目录" })).toBeTruthy();

    rerender(<FoldersOverviewScreen status="loading" labels={{ loading: "正在读取目录" }} />);
    expect(screen.getByText("正在读取目录")).toBeTruthy();

    rerender(<FoldersOverviewScreen status="empty" labels={{ empty: "尚未创建任何文件夹" }} />);
    expect(screen.getByText("尚未创建任何文件夹")).toBeTruthy();

    rerender(
      <FoldersOverviewScreen
        status="error"
        error="目录服务暂时不可用"
        onRetry={onRetry}
        labels={{ retry: "重新加载目录" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载目录" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
