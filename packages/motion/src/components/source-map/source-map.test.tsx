import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SourceMap, type SourceMapItem } from "../../index.js";

const DOCS: SourceMapItem[] = [
  {
    id: "d1",
    source: "邮件收件箱",
    title: "账单 INV-20418",
    text: "请查收 Northwind Studio 账单，总金额 ¥4,280.00，截止 2026-12-15。",
    fields: [
      {
        id: "vendor",
        label: "vendor",
        type: "string",
        value: "Northwind Studio",
        quote: "Northwind Studio",
      },
      {
        id: "vendor_id",
        label: "vendor_id",
        type: "string",
        value: "V-1182",
        from: { source: "账务系统" },
      },
      { id: "po", label: "po_number", type: "string" },
    ],
  },
  {
    id: "d2",
    source: "工单系统",
    title: "退款申请",
    text: "客户申请退款 ¥680。",
    fields: [{ id: "amt", label: "amount", type: "number", value: "680", quote: "¥680" }],
  },
];

afterEach(cleanup);

describe("SourceMap", () => {
  it("统计原文匹配字段数，支持字段选中回调与文档翻页", () => {
    const onSelect = vi.fn<() => void>();
    render(<SourceMap data={DOCS} onSelect={onSelect} />);

    expect(screen.getByText("1/3 来自原文")).toBeDefined();
    expect(screen.getByText("账务系统")).toBeDefined();
    expect(screen.getByText("未在原文中")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /vendor.*Northwind Studio/ }));
    expect(onSelect).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "下一份文档" }));
    expect(screen.getByText("退款申请")).toBeDefined();
  });
});
