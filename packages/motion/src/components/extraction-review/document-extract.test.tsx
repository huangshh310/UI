/**
 * DocumentExtractionReview 组件的单元测试与交互行为验证。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DocumentExtractionReview,
  type DocumentExtractChoicesMap,
  type DocumentExtractData,
  type DocumentExtractHandle,
} from "./index.js";

afterEach(cleanup);

function makeInvoiceData(): DocumentExtractData {
  return {
    label: "发票 · 来自 BILLING@NORTHWIND.CO · 10 月 14 日",
    title: ["Northwind, $2,417.04", "11 月 13 日到期。"],
    page: {
      width: 420,
      height: 540,
      caption: "第 1 页 · 共 1 页",
      node: (
        <div>
          <p>Northwind Supply Co.</p>
          <p>INV-20481</p>
          <p>USD 2,417.04</p>
          <p>IBAN GB29 NWBK 6016 1331 4471</p>
        </div>
      ),
    },
    fields: [
      {
        id: "bank",
        label: "收款账户",
        shortName: "收款账户",
        value: "GB29 NWBK … 4471",
        needsCheck: true,
        severity: "risk",
        alertTitle: "收款账户已变更",
        reason: "过去三笔付款均汇至 …9012，需确认新账户真实性。",
        rect: { x: 40, y: 82, width: 46, height: 6 },
        choices: [
          {
            id: "hold",
            label: "挂起并致电核实",
            outcome: "hold",
            holdLabel: "收款账户",
            emphasis: "primary",
          },
          {
            id: "confirm",
            label: "确认新账户无误",
            outcome: "confirm",
            emphasis: "secondary",
          },
        ],
      },
      {
        id: "po",
        label: "采购单号",
        shortName: "采购单号",
        value: "PO-7731",
        needsCheck: true,
        severity: "warn",
        alertTitle: "采购单号来自邮件正文",
        reason: "发票未标注采购单号，邮件正文提及 PO-7731。",
        quote: {
          source: "来自 billing@northwind.co",
          text: "本次账单对应采购单 PO-7731，请核对后安排付款。",
          highlight: "PO-7731",
        },
        choices: [
          {
            id: "use",
            label: "采用 PO-7731",
            outcome: "confirm",
            resolvedValue: "PO-7731",
            emphasis: "primary",
          },
          {
            id: "blank",
            label: "留空处理",
            outcome: "clear",
            resolvedValue: null,
            emphasis: "secondary",
          },
        ],
      },
      {
        id: "vendor",
        label: "供应商",
        value: "Northwind Supply Co.",
        rect: { x: 8, y: 10, width: 42, height: 5 },
      },
      {
        id: "total",
        label: "应付总额",
        value: "$2,417.04",
        rect: { x: 70, y: 66, width: 22, height: 5 },
      },
    ],
  };
}

describe("DocumentExtractionReview", () => {
  it("渲染源文档画布、顺序待核对队列与高置信度字段，并随核对进度解锁批准按钮", () => {
    const chosenEvents: string[] = [];
    const approvedSnapshots: DocumentExtractChoicesMap[] = [];

    render(
      <DocumentExtractionReview
        data={makeInvoiceData()}
        onChoose={(fieldId, choice) => chosenEvents.push(`${fieldId}:${choice.id}`)}
        onApprove={(choices) => approvedSnapshots.push(choices)}
        onReject={() => undefined}
      />,
    );

    expect(screen.getByText("Northwind, $2,417.04")).toBeTruthy();
    expect(screen.getByText("11 月 13 日到期。")).toBeTruthy();
    expect(screen.getByText("1 / 2")).toBeTruthy();
    expect(screen.getByText("收款账户已变更")).toBeTruthy();
    expect(screen.getByText("下一项")).toBeTruthy();
    expect(screen.getByText("还需核对 2 项才可入账。")).toBeTruthy();

    const approveBtn = screen.getByRole("button", { name: "批准并入账" });
    expect((approveBtn as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "确认新账户无误" }));
    expect(chosenEvents).toEqual(["bank:confirm"]);
    expect(screen.getByText("2 / 2")).toBeTruthy();
    expect(screen.getByText("采购单号来自邮件正文")).toBeTruthy();
    expect(screen.getByText("还需核对 1 项才可入账。")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "采用 PO-7731" }));
    expect(screen.getByText("已全部核对，人工确认 2 项。")).toBeTruthy();
    expect(screen.getByText("核对完成，可批准入账。")).toBeTruthy();
    expect(screen.getAllByText("人工已核对").length).toBe(2);
    expect((approveBtn as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(approveBtn);
    expect(approvedSnapshots).toEqual([{ bank: "confirm", po: "use" }]);
    expect(screen.getByRole("button", { name: "已入账" })).toBeTruthy();
    expect(screen.getByText("已批准并入账。")).toBeTruthy();
  });

  it("选择挂起项后展示挂起横幅并阻断入账，但仍允许驳回", () => {
    const rejectedSnapshots: DocumentExtractChoicesMap[] = [];

    render(
      <DocumentExtractionReview
        data={makeInvoiceData()}
        onApprove={() => undefined}
        onReject={(choices) => rejectedSnapshots.push(choices)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "挂起并致电核实" }));
    fireEvent.click(screen.getByRole("button", { name: "留空处理" }));

    expect(screen.getByText("已挂起：收款账户。")).toBeTruthy();
    expect(screen.getByText("存在挂起项，解除后才可入账。")).toBeTruthy();
    expect((screen.getByRole("button", { name: "批准并入账" }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    fireEvent.click(screen.getByRole("button", { name: "驳回" }));
    expect(rejectedSnapshots).toEqual([{ bank: "hold", po: "blank" }]);
    expect(screen.getByText("已驳回该单据。")).toBeTruthy();
  });

  it("悬停或聚焦字段行时触发指向状态与回调，并支持命令式 handleRef", () => {
    const pointedLog: (string | null)[] = [];
    let approveCount = 0;
    const handleRef = createRef<DocumentExtractHandle>();

    const { container } = render(
      <DocumentExtractionReview
        data={makeInvoiceData()}
        handleRef={handleRef}
        onPointChange={(id) => pointedLog.push(id)}
        onApprove={() => {
          approveCount += 1;
        }}
      />,
    );

    const totalRow = screen.getByRole("button", { name: /应付总额/ });
    fireEvent.mouseEnter(totalRow);
    expect(pointedLog.at(-1)).toBe("total");
    expect(
      container.querySelector('[data-extract-box="total"]')?.getAttribute("data-pointed"),
    ).toBe("true");

    fireEvent.mouseLeave(totalRow);
    expect(pointedLog.at(-1)).toBeNull();

    act(() => {
      handleRef.current?.point("vendor");
    });
    expect(
      container.querySelector('[data-extract-box="vendor"]')?.getAttribute("data-pointed"),
    ).toBe("true");

    act(() => {
      handleRef.current?.choose("bank", "confirm");
      handleRef.current?.choose("po", "use");
    });
    let approved = false;
    act(() => {
      approved = handleRef.current?.approve() ?? false;
    });
    expect(approved).toBe(true);
    expect(approveCount).toBe(1);

    act(() => {
      handleRef.current?.reset();
    });
    expect(screen.getByText("1 / 2")).toBeTruthy();
  });

  it("未提供对应回调时不渲染操作按钮，并完整支持加载、空、错误态与 adapter", () => {
    const { rerender } = render(<DocumentExtractionReview data={makeInvoiceData()} />);
    expect(screen.queryByRole("button", { name: "驳回" })).toBeNull();
    expect(screen.queryByRole("button", { name: "批准并入账" })).toBeNull();

    let retries = 0;
    rerender(
      <DocumentExtractionReview
        data={undefined}
        status="error"
        error="抽取服务暂不可用"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByText("抽取服务暂不可用")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);

    rerender(<DocumentExtractionReview data={undefined} status="loading" />);
    expect(screen.getByText("正在加载文档核对数据")).toBeTruthy();

    interface CustomPayload {
      header: string;
      rawPage: DocumentExtractData["page"];
      entries: DocumentExtractData["fields"];
    }
    const payload: CustomPayload = {
      header: "合同审批单",
      rawPage: makeInvoiceData().page,
      entries: makeInvoiceData().fields.slice(2),
    };
    rerender(
      <DocumentExtractionReview<CustomPayload>
        data={payload}
        adapter={(src) => ({
          title: src.header,
          page: src.rawPage,
          fields: src.entries,
        })}
      />,
    );
    expect(screen.getByText("合同审批单")).toBeTruthy();
    expect(screen.getByText("供应商")).toBeTruthy();
  });
});
