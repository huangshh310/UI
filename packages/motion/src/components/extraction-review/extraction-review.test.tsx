/**
 * ExtractionReview 的公开入口行为规约。
 */
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ExtractionReview, type FailureCase, type ReviewDoc } from "../../index.js";

afterEach(cleanup);

const model = { id: "field-extractor", name: "Field extractor", subtitle: "Typed output" };

const cases: FailureCase[] = [
  {
    id: "c1",
    field: "vendor_id",
    source: "Books",
    wrong: "V-1128",
    right: "V-1182",
    reason: "Wrong record",
    lesson: "Match the Books record to the input before taking vendor_id",
    avoided: 6,
  },
];

const docs: ReviewDoc[] = [
  {
    id: "order",
    short: "Broken lamp",
    title: "My order arrived broken",
    meta: "Sam Ortega · Order help · 2 min ago",
    source: { name: "Intercom" },
    text: "Hey, my order #48213 arrived today and the glass lamp is cracked. I'd like my money back.",
    fields: [
      { id: "order", label: "order_id", type: "string", value: "48213", quote: "#48213" },
      {
        id: "refund",
        label: "wants_refund",
        type: "boolean",
        value: "true",
        quote: "I'd like my money back",
      },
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
    short: "Invoice INV-20418",
    title: "Invoice INV-20418",
    source: { name: "Gmail" },
    text: "Invoice INV-20418 for $4,280.00.",
    fields: [
      { id: "no", label: "invoice_no", type: "string", value: "INV-20418", quote: "INV-20418" },
      { id: "po", label: "po_number", type: "string", value: "Not in input" },
    ],
  },
];

const waitForField = (name: string) =>
  waitFor(() => expect(screen.getByRole("button", { name })).toBeTruthy(), { timeout: 3000 });

describe("ExtractionReview", () => {
  it("切换文档、选择字段、取消选择并展示空字段与占位", async () => {
    const user = userEvent.setup();
    render(<ExtractionReview docs={docs} model={model} cases={cases} />);
    const nav = screen.getByRole("navigation", { name: /^Documents/ });
    expect(
      within(nav).getByRole("button", { name: "Broken lamp" }).getAttribute("aria-current"),
    ).toBe("true");
    await waitForField("order_id string 48213 Input");
    expect(await screen.findByText("2/3 from input")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "order_id string 48213 Input" }));
    expect(screen.getByText("From input")).toBeTruthy();
    expect(screen.getByText("Intercom · My order arrived broken")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "order_id string 48213 Input" }));
    expect(screen.getByText("Pick a field to see where it came from")).toBeTruthy();
    await user.click(within(nav).getByRole("button", { name: "Invoice INV-20418" }));
    expect(
      within(nav).getByRole("button", { name: "Invoice INV-20418" }).getAttribute("aria-current"),
    ).toBe("true");
    await waitForField("invoice_no string INV-20418 Input");
    await waitForField("po_number string Not in input");

    expect(screen.getByText("Empty")).toBeTruthy();
    expect(
      screen.getByText("Not in the input and not looked up – left empty instead of guessed."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Looks right/ })).toBeNull();
  });

  it("纠错表单支持键盘关闭、默认原因、保存回调与焦点回位", async () => {
    const user = userEvent.setup();
    const saved: FailureCase[] = [];
    render(
      <ExtractionReview
        docs={docs}
        model={model}
        cases={cases}
        initialDoc="order"
        initialField="order"
        onSaveCase={(failureCase) => saved.push(failureCase)}
      />,
    );
    await waitForField("order_id string 48213 Input");
    expect(screen.getByText("From input")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Mark as wrong/ }));
    const right = screen.getByLabelText("Right value");
    expect(document.activeElement).toBe(right);
    expect(screen.getByRole("radiogroup", { name: "What went wrong" })).toBeTruthy();
    expect((screen.getByRole("radio", { name: "Misread" }) as HTMLInputElement).checked).toBe(true);
    expect(
      screen.getByText("Copy order_id exactly as it stands – don't round or reformat it"),
    ).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("Right value")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Mark as wrong/ }));
    await user.click(screen.getByRole("button", { name: /Mark as wrong/ }));
    await user.type(screen.getByLabelText("Right value"), "48214");
    await user.click(screen.getByRole("radio", { name: "Wrong record" }));
    expect(
      screen.getByText("Match the Intercom record to the input before taking order_id"),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save as failure case" }));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      field: "order_id",
      source: "Intercom",
      wrong: "48213",
      right: "48214",
      reason: "Wrong record",
      lesson: "Match the Intercom record to the input before taking order_id",
    });
    const list = screen.getByRole("list", { name: "Failure cases" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]?.getAttribute("title")).toBe(saved[0]?.lesson);
    expect(rows[0]?.textContent).toMatch(/order_id.*48213.*48214/);
    expect(screen.getByText("Marked wrong")).toBeTruthy();
    expect(screen.getByText("Saved as a failure case")).toBeTruthy();
    const field = screen.getByRole("button", {
      name: /order_id string 48213 48214 Input marked wrong/,
    });
    expect(document.activeElement).toBe(field);
  });
});
