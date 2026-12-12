import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailDraft } from "../../index.js";
import type { EmailDraftData, EmailDraftTone } from "../../index.js";

afterEach(cleanup);

const TONES: EmailDraftTone[] = [
  {
    id: "friendly",
    label: "亲切",
    body: "你好 Jonas，提醒一下：你的 Growth 版订阅将于 10 月 9 日续费，费用为每年 $8,900。如需增加席位或改为按月付款，可直接查看报价：[查看报价]",
  },
  {
    id: "short",
    label: "简洁",
    body: "Growth 版订阅将于 10 月 9 日续费（$8,900 / 年）。报价：[查看报价]",
  },
  {
    id: "formal",
    label: "正式",
    body: "尊敬的 Jonas：贵团队的 Growth 版订阅即将于 10 月 9 日续费，年度费用 $8,900。如需调整席位或付款方式，请查阅随附报价：[查看报价]",
  },
];

const DRAFT: EmailDraftData = {
  ref: "SUB-1182",
  company: "北风物流",
  amount: "$8,900",
  renewsIn: "5 天后续费",
  agent: "续费助手",
  to: [
    { name: "Jonas Weber", email: "jonas@northwind.io" },
    { name: "Mia Chen", email: "mia@northwind.io" },
  ],
  subject: "Growth 版订阅续费报价",
  body: TONES[0]?.body ?? "",
  tone: "亲切",
  attachments: [{ id: "quote", name: "续费报价.pdf", size: "248 KB" }],
};

describe("EmailDraft", () => {
  it("渲染订阅摘要、收件人、附件与正文", () => {
    render(<EmailDraft draft={DRAFT} tones={TONES} />);

    expect(screen.getByRole("region", { name: /^邮件草稿/ })).toBeTruthy();
    expect(screen.getByText("SUB-1182")).toBeTruthy();
    expect(screen.getByText("5 天后续费")).toBeTruthy();
    expect(screen.getByText("$8,900")).toBeTruthy();
    expect(screen.getByText("北风物流")).toBeTruthy();
    expect(screen.getByText("Jonas Weber")).toBeTruthy();
    expect(screen.getByText("jonas@northwind.io")).toBeTruthy();
    expect(screen.getByText("续费报价.pdf")).toBeTruthy();
    // 草稿预览中的链接文本只读，编辑态还原为 [文本] 语法
    expect(screen.getByText("查看报价")).toBeTruthy();
    expect(screen.getByText("续费助手")).toBeTruthy();
    expect(screen.getByText("待审核")).toBeTruthy();
  });

  it("点击收件人行循环切换候选收件人", async () => {
    const user = userEvent.setup();
    const onRecipientChange = vi.fn<(recipient: EmailDraftData["to"][number]) => void>();

    render(<EmailDraft draft={DRAFT} tones={TONES} onRecipientChange={onRecipientChange} />);
    expect(screen.getByText("Jonas Weber")).toBeTruthy();
    expect(screen.queryByText("Mia Chen")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Jonas Weber/ }));
    expect(screen.getByText("Mia Chen")).toBeTruthy();
    expect(onRecipientChange).toHaveBeenCalledWith({ name: "Mia Chen", email: "mia@northwind.io" });

    await user.click(screen.getByRole("button", { name: /Mia Chen/ }));
    expect(screen.getByText("Jonas Weber")).toBeTruthy();
  });

  it("附件 chip 可移除并可撤回恢复", async () => {
    const user = userEvent.setup();
    const onRemoveAttachment = vi.fn<(attachmentId: string) => void>();

    render(<EmailDraft draft={DRAFT} tones={TONES} onRemoveAttachment={onRemoveAttachment} />);
    await user.click(screen.getByRole("button", { name: "移除附件 续费报价.pdf" }));

    expect(onRemoveAttachment).toHaveBeenCalledWith("quote");
    expect(screen.queryByRole("button", { name: "移除附件 续费报价.pdf" })).toBeNull();
    expect(screen.getByText(/已移除附件/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(screen.getByRole("button", { name: "移除附件 续费报价.pdf" })).toBeTruthy();
  });

  it("切换语气 pill 替换正文并回调", async () => {
    const user = userEvent.setup();
    const onToneChange = vi.fn<(tone: string) => void>();

    render(<EmailDraft draft={DRAFT} tones={TONES} onToneChange={onToneChange} />);
    expect(screen.getByRole("button", { name: "亲切" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "简洁" }));
    expect(onToneChange).toHaveBeenCalledWith("简洁");
    expect(screen.getByText(/报价：/)).toBeTruthy();
    expect(screen.queryByText(/提醒一下/)).toBeNull();
    expect(screen.getByRole("button", { name: "简洁" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("正文点击行内编辑，失焦保存编辑内容", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn<(draft: EmailDraftData) => void>();

    render(<EmailDraft draft={DRAFT} tones={TONES} onSend={onSend} />);
    await user.click(screen.getByRole("button", { name: /^你好 Jonas/ }));

    const editor = screen.getByRole("textbox", { name: "邮件正文" });
    await user.clear(editor);
    await user.type(editor, "改后的正文内容");
    await user.tab();

    expect(screen.queryByRole("textbox", { name: "邮件正文" })).toBeNull();
    expect(screen.getByText("改后的正文内容")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "发送邮件" }));
    expect(onSend.mock.calls[0]?.[0]).toMatchObject({ body: "改后的正文内容" });
  });

  it("发送后变形为绿色确认行并支持撤回", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn<(draft: EmailDraftData) => void>();

    render(<EmailDraft draft={DRAFT} tones={TONES} onSend={onSend} />);
    await user.click(screen.getByRole("button", { name: "发送邮件" }));

    expect(onSend).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toContain("已发送给 Jonas Weber");
    expect(screen.queryByRole("button", { name: "发送邮件" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(screen.getByRole("button", { name: "发送邮件" })).toBeTruthy();
  });

  it("丢弃后折叠为可撤回的一行，撤回后恢复", async () => {
    const user = userEvent.setup();
    const onDiscard = vi.fn<() => void>();
    const onUndoDiscard = vi.fn<() => void>();

    render(
      <EmailDraft
        draft={DRAFT}
        tones={TONES}
        onDiscard={onDiscard}
        onUndoDiscard={onUndoDiscard}
      />,
    );
    await user.click(screen.getByRole("button", { name: "丢弃" }));

    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(screen.getByText("草稿已丢弃")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(onUndoDiscard).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("草稿已丢弃")).toBeNull();
    expect(screen.getByRole("button", { name: "发送邮件" })).toBeTruthy();
  });
});
