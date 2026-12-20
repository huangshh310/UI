import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SpotlightSearch,
  type SpotlightSearchData,
  type SpotlightSearchItem,
} from "../../index.js";

afterEach(cleanup);

const ITEMS: SpotlightSearchData = [
  {
    id: "btn",
    title: "Button 按钮",
    description: "核心触发动作与信号色强调",
    category: "基础",
    shortcut: "B",
    preview: "包含 7 种视觉变体与键盘焦点环。",
  },
  {
    id: "table",
    title: "DataTable 数据表格",
    description: "排序、搜索与分页表格",
    category: "数据",
    shortcut: "T",
    preview: "支持列排序、搜索过滤与分页。",
  },
];

interface SearchIndexResponse {
  hits: { key: string; name: string; summary: string; group: string }[];
}

describe("SpotlightSearch", () => {
  it("打开弹层后按分类胶囊与关键词过滤并执行选择", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(item: SpotlightSearchItem) => void>();

    render(
      <SpotlightSearch
        triggerLabel="聚焦搜索"
        data={ITEMS}
        recentQueries={["Button"]}
        onSelect={onSelect}
      />,
    );

    await user.click(screen.getByRole("button", { name: /聚焦搜索/ }));
    expect(screen.getByRole("dialog", { name: "聚焦搜索" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "数据" }));
    expect(screen.queryByRole("button", { name: /Button 按钮/ })).toBeNull();
    const match = screen.getByRole("button", { name: /DataTable 数据表格/ });
    expect(match).toBeTruthy();

    await user.click(match);
    expect(onSelect).toHaveBeenCalledWith(ITEMS[1]);
  });

  it("支持输入框方向键切换高亮、回车选择与清空搜索按钮", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(item: SpotlightSearchItem) => void>();

    render(<SpotlightSearch defaultOpen size="lg" data={ITEMS} onSelect={onSelect} />);

    const input = screen.getByLabelText("聚焦搜索输入框");
    await user.type(input, "Button");
    expect(screen.getByRole("button", { name: "清空搜索" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "清空搜索" }));

    input.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelect).toHaveBeenCalledWith(ITEMS[1]);
  });

  it("通过 adapter 转换自有检索接口数据并支持 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(item: SpotlightSearchItem) => void>();
    const response: SearchIndexResponse = {
      hits: [
        { key: "k1", name: "Billing API", summary: "Invoices and seats", group: "Docs" },
        { key: "k2", name: "Deploy CLI", summary: "Ship from terminal", group: "Tools" },
      ],
    };

    render(
      <SpotlightSearch
        defaultOpen
        data={response}
        adapter={(src: SearchIndexResponse) =>
          src.hits.map((hit) => ({
            id: hit.key,
            title: hit.name,
            description: hit.summary,
            category: hit.group,
          }))
        }
        labels={{
          dialogTitle: "Quick Search",
          allCategory: "All",
          resultCount: (count) => `${count} matches`,
        }}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByRole("dialog", { name: "Quick Search" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "All" })).toBeTruthy();
    expect(screen.getByText("2 matches")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Deploy CLI/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "k2" }));
  });

  it("支持空态、加载态与带重试的错误态，且搜索框在非成功态保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SpotlightSearch defaultOpen labels={{ empty: "索引中暂无内容" }} />,
    );
    expect(screen.getByLabelText("聚焦搜索输入框")).toBeTruthy();
    expect(screen.getByText("索引中暂无内容")).toBeTruthy();

    rerender(<SpotlightSearch defaultOpen status="loading" labels={{ loading: "检索中" }} />);
    expect(screen.getByRole("dialog").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("检索中")).toBeTruthy();

    rerender(
      <SpotlightSearch defaultOpen status="error" error="搜索服务暂时不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("搜索服务暂时不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 query 与 category 状态", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn<(q: string) => void>();
    const onCategoryChange = vi.fn<(cat: string) => void>();

    render(
      <SpotlightSearch
        defaultOpen
        data={ITEMS}
        query="Data"
        category="数据"
        onQueryChange={onQueryChange}
        onCategoryChange={onCategoryChange}
      />,
    );

    expect(screen.getByRole("button", { name: /DataTable 数据表格/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Button 按钮/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: "基础" }));
    expect(onCategoryChange).toHaveBeenCalledWith("基础");
    expect(screen.getByRole("button", { name: "数据" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "清空搜索" }));
    expect(onQueryChange).toHaveBeenCalledWith("");
  });
});
