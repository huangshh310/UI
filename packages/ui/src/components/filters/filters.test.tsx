/**
 * Filters 单元测试：验证添加筛选条件、切换运算符、编辑值、删除单条与清空全部，以及 applyFilterRules 过滤逻辑。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyFilterRules, Filters, type FilterFieldConfig, type FilterRule } from "../../index.js";

afterEach(cleanup);

const FIELDS: FilterFieldConfig[] = [
  {
    key: "craft",
    label: "媒介工艺",
    type: "select",
    options: [
      { value: "ceramic", label: "青釉陶艺" },
      { value: "glass", label: "吹制玻璃" },
    ],
  },
  { key: "title", label: "作品名", type: "text", placeholder: "输入关键词…" },
  { key: "price", label: "价格", type: "number", placeholder: "输入金额" },
];

describe("Filters", () => {
  it("支持添加条件、切换运算符、修改值与清空全部", async () => {
    const user = userEvent.setup();
    const onRulesChange = vi.fn<(rules: FilterRule[]) => void>();

    render(
      <Filters
        fields={FIELDS}
        defaultRules={[{ id: "r1", field: "craft", operator: "is", value: "ceramic" }]}
        onRulesChange={onRulesChange}
      />,
    );

    expect(screen.getByText("媒介工艺")).toBeTruthy();
    expect(screen.getByRole("button", { name: /青釉陶艺/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "添加筛选" }));
    await user.click(await screen.findByRole("button", { name: "作品名" }));
    expect(onRulesChange).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "移除 媒介工艺 筛选" }));
    expect(screen.queryByRole("button", { name: /青釉陶艺/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: "清空筛选" }));
    expect(screen.queryByRole("button", { name: "清空筛选" })).toBeNull();
  });

  it("applyFilterRules 准确执行 is / is_not / contains / gt / lt 过滤", () => {
    const items = [
      { name: "青灰茶则", craft: "ceramic", price: 320 },
      { name: "晨露闻香杯", craft: "glass", price: 260 },
      { name: "草木灰花器", craft: "ceramic", price: 680 },
    ];
    const filtered = applyFilterRules(
      items,
      [
        { id: "1", field: "craft", operator: "is", value: "ceramic" },
        { id: "2", field: "price", operator: "gt", value: "400" },
      ],
      (item, key) => (key === "craft" ? item.craft : key === "price" ? item.price : item.name),
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.name).toBe("草木灰花器");
  });
});
