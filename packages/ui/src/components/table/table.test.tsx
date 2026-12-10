/**
 * Table 的行为规约：语义角色、caption 关联、ref 透传、data-slot 标记、
 * 滚动容器可聚焦与密度/边框变体。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { createRef, type ComponentProps } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../index.js";

afterEach(cleanup);

function renderInvoiceTable(props?: ComponentProps<typeof Table>) {
  return render(
    <Table {...props}>
      <TableCaption>2026 年第一季度发票列表</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>发票号</TableHead>
          <TableHead>金额</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>INV-001</TableCell>
          <TableCell>¥1,200.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>合计</TableCell>
          <TableCell>¥1,200.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>,
  );
}

describe("Table", () => {
  it("保留原生 table/rowgroup/row/columnheader/cell 语义角色", () => {
    renderInvoiceTable();
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getAllByRole("rowgroup")).toHaveLength(3);
    expect(screen.getAllByRole("row").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole("columnheader", { name: "发票号" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "INV-001" })).toBeTruthy();
  });

  it("caption 渲染为表格的 caption 元素并携带 muted 语义标记", () => {
    const { container } = renderInvoiceTable();
    const table = container.querySelector("table");
    const caption = table?.querySelector("caption");
    expect(caption).toBeTruthy();
    expect(caption?.textContent).toBe("2026 年第一季度发票列表");
    expect(caption?.getAttribute("data-slot")).toBe("table-caption");
  });

  it("每个 part 透传 ref 到对应原生元素", () => {
    const tableRef = createRef<HTMLTableElement>();
    const rowRef = createRef<HTMLTableRowElement>();
    const headRef = createRef<HTMLTableCellElement>();
    const cellRef = createRef<HTMLTableCellElement>();
    render(
      <Table ref={tableRef}>
        <TableHeader>
          <TableRow ref={rowRef}>
            <TableHead ref={headRef}>名称</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell ref={cellRef}>alpha</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(tableRef.current?.tagName).toBe("TABLE");
    expect(rowRef.current?.tagName).toBe("TR");
    expect(headRef.current?.tagName).toBe("TH");
    expect(cellRef.current?.tagName).toBe("TD");
  });

  it("全部 part 携带 data-slot 标记且 className 可覆盖合并", () => {
    const { container } = renderInvoiceTable({ className: "custom-table" });
    const table = container.querySelector("table");
    expect(table?.getAttribute("data-slot")).toBe("table");
    expect(table?.className).toContain("custom-table");
    for (const slot of [
      "table-header",
      "table-body",
      "table-footer",
      "table-row",
      "table-head",
      "table-cell",
    ]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).toBeTruthy();
    }
  });

  it("横向滚动容器 tabIndex 为 0 并带焦点环，可键盘聚焦", () => {
    const { container } = renderInvoiceTable();
    const scrollArea = container.querySelector('[data-slot="table-scroll-area"]');
    expect(scrollArea).toBeTruthy();
    expect(scrollArea?.getAttribute("tabindex")).toBe("0");
    expect(scrollArea?.className).toContain("focus-visible");
  });

  it("density 变体透传到 data-density 并联动单元格密度", () => {
    const { container } = renderInvoiceTable({ density: "compact" });
    const table = container.querySelector("table");
    expect(table?.getAttribute("data-density")).toBe("compact");
    const head = container.querySelector('[data-slot="table-head"]');
    expect(head?.className).toContain("h-8");
  });

  it("framed 边框变体为滚动容器添加边框，plain 变体不添加", () => {
    const { container } = renderInvoiceTable();
    const scrollArea = container.querySelector('[data-slot="table-scroll-area"]');
    expect(scrollArea?.className).toContain("border");

    const { container: plainContainer } = renderInvoiceTable({ variant: "plain" });
    const plainArea = plainContainer.querySelector('[data-slot="table-scroll-area"]');
    expect(plainArea?.className).not.toContain("border-border");
  });

  it("TableRow 的 interactive 标记以 data-interactive 透传，行点击交还给使用方", () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow interactive>
            <TableCell>可交互行</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const row = container.querySelector('[data-slot="table-row"]');
    expect(row?.getAttribute("data-interactive")).toBe("true");
  });

  it("透传原生属性如 aria-label 到 table 元素", () => {
    renderInvoiceTable({ "aria-label": "发票数据" });
    expect(screen.getByRole("table", { name: "发票数据" })).toBeTruthy();
  });
});
