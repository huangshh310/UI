/**
 * ExtractionReview 的公开入口行为规约。
 */
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ExtractionReview,
  type ExtractionReviewData,
  type FailureCase,
  type ReviewDoc,
} from "../../index.js";

afterEach(cleanup);

const model = { id: "field-extractor", name: "字段抽取器", subtitle: "结构化输出" };

const initialCases: FailureCase[] = [
  {
    id: "c1",
    field: "vendor_id",
    source: "财务系统",
    wrong: "V-1128",
    right: "V-1182",
    reason: "记录匹配错误",
    lesson: "提取 vendor_id 前需先核对财务系统记录",
    avoided: 6,
  },
];

const initialDocs: ReviewDoc[] = [
  {
    id: "order",
    short: "破损台灯",
    title: "订单商品破损反馈",
    meta: "Sam Ortega · 订单售后 · 2 分钟前",
    source: { name: "Intercom" },
    text: "您好，我的订单 #48213 今天送达但玻璃台灯已碎裂，我申请全额退款。",
    fields: [
      { id: "order", label: "order_id", type: "string", value: "48213", quote: "#48213" },
      { id: "refund", label: "wants_refund", type: "boolean", value: "true", quote: "全额退款" },
      {
        id: "tier",
        label: "customer_tier",
        type: "enum",
        value: "gold",
        from: { source: "CRM", call: 'contacts.find("sam")', record: "Sam Ortega · Gold" },
      },
    ],
  },
  {
    id: "invoice",
    short: "发票 INV-20418",
    title: "发票 INV-20418",
    source: { name: "Gmail" },
    text: "发票 INV-20418 金额 ¥4,280.00。",
    fields: [
      { id: "no", label: "invoice_no", type: "string", value: "INV-20418", quote: "INV-20418" },
      { id: "po", label: "po_number", type: "string", value: "原文未提及" },
    ],
  },
];

interface RawAuditBatch {
  model: { id: string; name: string };
  documents: {
    key: string;
    title: string;
    body: string;
    channel: string;
    items: { key: string; name: string; kind: string; val: string; quote?: string }[];
  }[];
  memories: {
    key: string;
    field: string;
    origin: string;
    wrong: string;
    right: string;
    hits: number;
  }[];
}

const adaptBatch = (src: RawAuditBatch): ExtractionReviewData => ({
  model: src.model,
  docs: src.documents.map((d) => ({
    id: d.key,
    title: d.title,
    text: d.body,
    source: { name: d.channel },
    fields: d.items.map((i) => ({
      id: i.key,
      label: i.name,
      type: i.kind,
      value: i.val,
      quote: i.quote,
    })),
  })),
  cases: src.memories.map((m) => ({
    id: m.key,
    field: m.field,
    source: m.origin,
    wrong: m.wrong,
    right: m.right,
    reason: "Misread",
    lesson: "Keep full digits",
    avoided: m.hits,
  })),
});

const rawBatch = (): RawAuditBatch => ({
  model: { id: "ext-1", name: "Invoice Extractor" },
  documents: [
    {
      key: "d1",
      title: "Invoice #9",
      body: "Total is $990.",
      channel: "Email",
      items: [{ key: "f1", name: "total", kind: "number", val: "990", quote: "$990" }],
    },
    {
      key: "d2",
      title: "Invoice #10",
      body: "Total is $1200.",
      channel: "Email",
      items: [{ key: "f2", name: "total", kind: "number", val: "1200", quote: "$1200" }],
    },
  ],
  memories: [{ key: "m1", field: "total", origin: "Email", wrong: "99", right: "990", hits: 1200 }],
});

const waitForField = (name: string) =>
  waitFor(() => expect(screen.getByRole("button", { name })).toBeTruthy(), { timeout: 3000 });

const updateDocField = (
  docs: ReviewDoc[],
  docId: string,
  match: (f: ReviewDoc["fields"][number]) => boolean,
  state: NonNullable<ReviewDoc["fields"][number]["reviewState"]>,
) =>
  docs.map((d) =>
    d.id !== docId
      ? d
      : { ...d, fields: d.fields.map((f) => (match(f) ? { ...f, reviewState: state } : f)) },
  );

function StatefulReview({
  onSaved,
  onChecked,
}: {
  onSaved?: (c: FailureCase) => void;
  onChecked?: (fieldId: string) => void;
}) {
  const [docs, setDocs] = useState(initialDocs);
  const [cases, setCases] = useState(initialCases);
  return (
    <ExtractionReview
      data={{ docs, model, cases }}
      defaultDocId="order"
      defaultFieldId="order"
      onCheckField={(field, doc) => {
        onChecked?.(field.id);
        setDocs((prev) =>
          updateDocField(prev, doc.id, (f) => f.id === field.id, { status: "checked" }),
        );
      }}
      onSaveCase={(failureCase, doc) => {
        onSaved?.(failureCase);
        setCases((prev) => [failureCase, ...prev]);
        setDocs((prev) =>
          updateDocField(prev, doc.id, (f) => f.label === failureCase.field, {
            status: "wrong",
            right: failureCase.right,
          }),
        );
      }}
    />
  );
}

describe("ExtractionReview", () => {
  it("切换文档、选择与取消字段，未提供回调时不渲染动作入口", async () => {
    const user = userEvent.setup();
    render(<ExtractionReview data={{ docs: initialDocs, model, cases: initialCases }} />);

    const nav = screen.getByRole("navigation", { name: /^文档列表/ });
    expect(within(nav).getByRole("button", { name: "破损台灯" }).getAttribute("aria-current")).toBe(
      "true",
    );
    await waitForField("order_id string 48213 输入原文");
    expect(await screen.findByText("2/3 来自原文")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "order_id string 48213 输入原文" }));
    expect(screen.getByText("来自原文")).toBeTruthy();
    expect(screen.getByText("Intercom · 订单商品破损反馈")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /确认正确/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /标记错误/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: "order_id string 48213 输入原文" }));
    expect(screen.getByText("选择一个字段以查看它的值来源")).toBeTruthy();

    await user.click(within(nav).getByRole("button", { name: "发票 INV-20418" }));
    await waitForField("invoice_no string INV-20418 输入原文");
    await waitForField("po_number string 原文未提及");
    expect(screen.getByText("空值")).toBeTruthy();
  });

  it("确认正确与纠错表单支持键盘关闭、回调载荷、焦点回位与外部数据更新", async () => {
    const user = userEvent.setup();
    const saved: FailureCase[] = [];
    const checked: string[] = [];
    render(<StatefulReview onSaved={(c) => saved.push(c)} onChecked={(id) => checked.push(id)} />);

    await waitForField("order_id string 48213 输入原文");
    await user.click(screen.getByRole("button", { name: /确认正确/ }));
    expect(checked).toEqual(["order"]);
    expect(screen.getByText("已确认正确")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /标记错误/ }));
    expect(document.activeElement).toBe(screen.getByLabelText("正确值"));
    expect((screen.getByRole("radio", { name: "原文误读" }) as HTMLInputElement).checked).toBe(
      true,
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("正确值")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /标记错误/ }));

    await user.click(screen.getByRole("button", { name: /标记错误/ }));
    await user.type(screen.getByLabelText("正确值"), "48214");
    await user.click(screen.getByRole("radio", { name: "记录匹配错误" }));
    await user.click(screen.getByRole("button", { name: "保存为失败案例" }));

    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      field: "order_id",
      source: "Intercom",
      wrong: "48213",
      right: "48214",
      reason: "记录匹配错误",
    });

    const list = screen.getByRole("list", { name: "失败案例" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByText("已标错误").length).toBeGreaterThan(0);
    expect(screen.getByText("已保存为失败案例")).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /order_id string 48213 48214 输入原文 已标错误/ }),
    );
  });

  it("支持 adapter 数据转换、formatValue、labels 覆盖与受控文档/字段选择", async () => {
    const user = userEvent.setup();
    const docChanges: string[] = [];
    const fieldChanges: (string | null)[] = [];
    render(
      <ExtractionReview
        title="Audit Workbench"
        data={rawBatch()}
        adapter={adaptBatch}
        activeDocId="d1"
        onActiveDocIdChange={(id) => docChanges.push(id)}
        activeFieldId="f1"
        onActiveFieldIdChange={(id) => fieldChanges.push(id)}
        formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
        labels={{
          documentsNav: "Documents",
          casesTitle: "Failure cases",
          avoidedPrefix: "Avoided ",
          avoidedCount: (n) => `${n}x`,
          inputLabel: "Input",
        }}
      />,
    );
    expect(screen.getByText("Audit Workbench")).toBeTruthy();
    expect(screen.getByText("Failure cases")).toBeTruthy();
    expect(screen.getByText(/1\.2kx/)).toBeTruthy();
    await waitForField("total number 990 Input");
    await user.click(screen.getByRole("button", { name: "total number 990 Input" }));
    expect(fieldChanges).toEqual([null]);
    const nav = screen.getByRole("navigation", { name: /^Documents/ });
    await user.click(within(nav).getByRole("button", { name: "Invoice #10" }));
    expect(docChanges).toEqual(["d2"]);
    expect(
      within(nav).getByRole("button", { name: "Invoice #9" }).getAttribute("aria-current"),
    ).toBe("true");
  });

  it("缺失数据进入空态，加载与错误态保持标题可见并支持 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ExtractionReview title="字段核对工作台" labels={{ empty: "暂无可核对的抽取任务" }} />,
    );

    expect(screen.getByText("字段核对工作台")).toBeTruthy();
    expect(screen.getByText("暂无可核对的抽取任务")).toBeTruthy();

    rerender(<ExtractionReview title="字段核对工作台" status="loading" />);
    expect(
      screen
        .getByRole("heading", { name: "字段核对工作台" })
        .closest("section")
        ?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(
      <ExtractionReview
        title="字段核对工作台"
        status="error"
        error="无法加载抽取结果"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法加载抽取结果");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
