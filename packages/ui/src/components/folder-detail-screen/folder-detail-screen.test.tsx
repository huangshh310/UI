import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FolderDetailScreen,
  type AppShellData,
  type FolderDetailBreadcrumbItem,
  type FolderDetailFileItem,
  type FolderDetailKindFilter,
  type FolderDetailScreenData,
  type FolderDetailSortBy,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_DETAIL_DATA: FolderDetailScreenData = {
  folderName: "Q4 增长计划",
  description: "收录季度增长复盘文档、预算拆分表与评审演示稿。",
  breadcrumbs: [
    { id: "root", label: "全部文件夹" },
    { id: "growth", label: "增长团队" },
    { id: "q4", label: "Q4 增长计划" },
  ],
  files: [
    {
      id: "f-doc",
      name: "q4-retention-review.md",
      kind: "doc",
      previewSummary: "对比新客队列留存波动并提出引导流程收敛方案。",
      previewMeta: "1,840 字",
      sizeLabel: "42 KB",
      sizeBytes: 42000,
      updatedAt: "15 分钟前",
      updatedOrder: 30,
      owner: "林澈",
    },
    {
      id: "f-sheet",
      name: "channel-budget-2026.xlsx",
      kind: "sheet",
      previewSummary: "按渠道拆分获客成本与季度投放预算上限。",
      previewMeta: "4 张工作表",
      sizeLabel: "218 KB",
      sizeBytes: 218000,
      updatedAt: "昨天 17:20",
      updatedOrder: 10,
      owner: "周砚",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "folders", label: "文件夹" }],
};

describe("FolderDetailScreen", () => {
  it("支持面包屑导航、搜索筛选排序、上传新建、打开文件、更多动作与空筛选重置", async () => {
    const user = userEvent.setup();
    const onNavigateBreadcrumb =
      vi.fn<(crumb: FolderDetailBreadcrumbItem, index: number) => void>();
    const onUploadFile = vi.fn<() => void>();
    const onCreateFile = vi.fn<() => void>();
    const onOpenFile = vi.fn<(file: FolderDetailFileItem) => void>();
    const onFileAction = vi.fn<(file: FolderDetailFileItem, actionId: string) => void>();
    const onKindFilterChange = vi.fn<(kind: FolderDetailKindFilter) => void>();
    const onSortByChange = vi.fn<(sortBy: FolderDetailSortBy) => void>();

    const { container } = render(
      <FolderDetailScreen
        data={SAMPLE_DETAIL_DATA}
        onNavigateBreadcrumb={onNavigateBreadcrumb}
        onUploadFile={onUploadFile}
        onCreateFile={onCreateFile}
        onOpenFile={onOpenFile}
        onFileAction={onFileAction}
        onKindFilterChange={onKindFilterChange}
        onSortByChange={onSortByChange}
      />,
    );

    expect(screen.getByRole("navigation", { name: /文件夹路径导航/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "增长团队" }));
    expect(onNavigateBreadcrumb).toHaveBeenCalledWith({ id: "growth", label: "增长团队" }, 1);

    await user.click(screen.getByRole("button", { name: "上传文件" }));
    expect(onUploadFile).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "新建文件" }));
    expect(onCreateFile).toHaveBeenCalledTimes(1);

    await user.selectOptions(screen.getByRole("combobox", { name: "文件排序方式" }), "size");
    expect(onSortByChange).toHaveBeenCalledWith("size");
    const firstCard = container.querySelector('[data-slot="folder-detail-file-card"]');
    expect(firstCard?.getAttribute("data-file-id")).toBe("f-sheet");

    await user.click(screen.getByRole("button", { name: /打开文件 q4-retention-review\.md/ }));
    expect(onOpenFile).toHaveBeenCalledWith(SAMPLE_DETAIL_DATA.files?.[0]);

    await user.click(screen.getByRole("button", { name: "q4-retention-review.md 更多操作" }));
    await user.click(screen.getByRole("button", { name: "重命名" }));
    expect(onFileAction).toHaveBeenCalledWith(SAMPLE_DETAIL_DATA.files?.[0], "rename");

    await user.click(screen.getByRole("button", { name: /表格/ }));
    expect(onKindFilterChange).toHaveBeenCalledWith("sheet");
    expect(screen.queryByText("q4-retention-review.md")).toBeNull();

    await user.type(
      screen.getByRole("searchbox", { name: "搜索当前文件夹内文件" }),
      "不存在的文件",
    );
    expect(screen.getByText("没有符合条件的文件")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getByText("q4-retention-review.md")).toBeTruthy();
  });

  it("空文件夹展示专用引导状态并可触发上传与新建；支持 adapter、数据状态与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onUploadFile = vi.fn<() => void>();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <FolderDetailScreen
        data={{
          folderName: "新建项目空间",
          breadcrumbs: [
            { id: "root", label: "全部文件夹" },
            { id: "empty", label: "新建项目空间" },
          ],
          files: [],
        }}
        onUploadFile={onUploadFile}
      />,
    );

    expect(screen.getByText("此文件夹目前为空")).toBeTruthy();
    const uploadButtons = screen.getAllByRole("button", { name: "上传文件" });
    await user.click(uploadButtons[uploadButtons.length - 1]!);
    expect(onUploadFile).toHaveBeenCalledTimes(1);

    rerender(
      <FolderDetailScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          title: "适配目录",
          docs: [{ id: "d1", title: "spec.md", bytes: "12 KB", author: "沈舟" }],
        }}
        adapter={(raw: {
          title: string;
          docs: { id: string; title: string; bytes: string; author: string }[];
        }) => ({
          folderName: raw.title,
          files: raw.docs.map((item) => ({
            id: item.id,
            name: item.title,
            kind: "doc",
            sizeLabel: item.bytes,
            updatedAt: "刚刚",
            owner: item.author,
          })),
        })}
        labels={{ createFileAction: "创建文档" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配目录")).toBeTruthy();
    expect(screen.getByRole("button", { name: "创建文档" })).toBeTruthy();

    rerender(<FolderDetailScreen status="loading" labels={{ loading: "正在读取文件列表" }} />);
    expect(screen.getByText("正在读取文件列表")).toBeTruthy();

    rerender(<FolderDetailScreen status="empty" labels={{ empty: "文件夹不存在" }} />);
    expect(screen.getByText("文件夹不存在")).toBeTruthy();

    rerender(
      <FolderDetailScreen
        status="error"
        error="无法加载目录内容"
        onRetry={onRetry}
        labels={{ retry: "重试拉取" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
