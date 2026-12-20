import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailDraft } from "../../index.js";
import type { EmailDraftData, EmailDraftPhase, EmailDraftTone } from "../../index.js";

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

const noop = () => {};

describe("EmailDraft", () => {
  it("渲染使用者提供的摘要、收件人、附件与正文", () => {
    render(<EmailDraft data={DRAFT} tones={TONES} />);

    expect(screen.getByRole("article", { name: "邮件草稿" })).toBeTruthy();
    expect(screen.getByText("SUB-1182")).toBeTruthy();
    expect(screen.getByText("5 天后续费")).toBeTruthy();
    expect(screen.getByText("$8,900")).toBeTruthy();
    expect(screen.getByText("北风物流")).toBeTruthy();
    expect(screen.getByText("Jonas Weber")).toBeTruthy();
    expect(screen.getByText("续费报价.pdf")).toBeTruthy();
    expect(screen.getByText("查看报价")).toBeTruthy();
    expect(screen.getByText("待审核")).toBeTruthy();
  });

  it("未提供回调时不渲染发送、丢弃与移除附件入口", () => {
    render(<EmailDraft data={DRAFT} />);
    expect(screen.queryByRole("button", { name: "发送邮件" })).toBeNull();
    expect(screen.queryByRole("button", { name: "丢弃" })).toBeNull();
    expect(screen.queryByRole("button", { name: "移除附件 续费报价.pdf" })).toBeNull();
    expect(screen.queryByRole("group", { name: "语气" })).toBeNull();
  });

  it("通过 adapter 把自有接口数据转换为草稿", () => {
    interface ApiDraft {
      mail: { subject: string; text: string; recipients: { display: string; addr: string }[] };
    }
    const response: ApiDraft = {
      mail: {
        subject: "季度对账",
        text: "请查收本季度对账单。",
        recipients: [{ display: "王磊", addr: "wanglei@acme.cn" }],
      },
    };
    render(
      <EmailDraft
        data={response}
        adapter={(source: ApiDraft) => ({
          subject: source.mail.subject,
          body: source.mail.text,
          to: source.mail.recipients.map((item) => ({ name: item.display, email: item.addr })),
        })}
      />,
    );
    expect(screen.getByText("主题：季度对账")).toBeTruthy();
    expect(screen.getByText("王磊")).toBeTruthy();
    expect(screen.getByText("请查收本季度对账单。")).toBeTruthy();
  });

  it("空、加载与错误态，错误态可重试，状态文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<EmailDraft labels={{ empty: "助手尚未起草" }} />);
    expect(screen.getByText("助手尚未起草")).toBeTruthy();

    rerender(<EmailDraft status="loading" />);
    expect(screen.getByRole("article", { name: "邮件草稿" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<EmailDraft status="error" error="草稿服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("草稿服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("点击收件人行循环切换候选收件人", async () => {
    const user = userEvent.setup();
    const onRecipientChange = vi.fn<(recipient: EmailDraftData["to"][number]) => void>();

    render(<EmailDraft data={DRAFT} onRecipientChange={onRecipientChange} />);
    await user.click(screen.getByRole("button", { name: /Jonas Weber/ }));
    expect(screen.getByText("Mia Chen")).toBeTruthy();
    expect(onRecipientChange).toHaveBeenCalledWith({ name: "Mia Chen", email: "mia@northwind.io" });

    await user.click(screen.getByRole("button", { name: /Mia Chen/ }));
    expect(screen.getByText("Jonas Weber")).toBeTruthy();
  });

  it("附件移除与恢复都回调使用者", async () => {
    const user = userEvent.setup();
    const onRemoveAttachment = vi.fn<(attachmentId: string) => void>();
    const onRestoreAttachment = vi.fn<(attachmentId: string) => void>();

    render(
      <EmailDraft
        data={DRAFT}
        onRemoveAttachment={onRemoveAttachment}
        onRestoreAttachment={onRestoreAttachment}
      />,
    );
    await user.click(screen.getByRole("button", { name: "移除附件 续费报价.pdf" }));
    expect(onRemoveAttachment).toHaveBeenCalledWith("quote");
    expect(screen.getByText(/已移除附件/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(onRestoreAttachment).toHaveBeenCalledWith("quote");
    expect(screen.getByRole("button", { name: "移除附件 续费报价.pdf" })).toBeTruthy();
  });

  it("切换语气替换正文并回调语气 id", async () => {
    const user = userEvent.setup();
    const onToneChange = vi.fn<(tone: string) => void>();

    render(<EmailDraft data={DRAFT} tones={TONES} onToneChange={onToneChange} />);
    expect(screen.getByRole("button", { name: "亲切" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "简洁" }));
    expect(onToneChange).toHaveBeenCalledWith("short");
    expect(screen.getByText(/报价：/)).toBeTruthy();
    expect(screen.queryByText(/提醒一下/)).toBeNull();
  });

  it("受控正文：编辑只回调 onBodyChange，显示值由外部决定", async () => {
    const user = userEvent.setup();
    const onBodyChange = vi.fn<(body: string) => void>();
    render(<EmailDraft data={DRAFT} body="外部正文" onBodyChange={onBodyChange} />);

    await user.click(screen.getByRole("button", { name: "外部正文" }));
    await user.type(screen.getByRole("textbox", { name: "邮件正文" }), "!");
    expect(onBodyChange).toHaveBeenLastCalledWith("外部正文!");
    expect((screen.getByRole("textbox", { name: "邮件正文" }) as HTMLTextAreaElement).value).toBe(
      "外部正文",
    );
  });

  it("正文行内编辑后发送携带编辑内容，Promise 兑现后才显示已发送", async () => {
    const user = userEvent.setup();
    let resolve: () => void = noop;
    const onSend = vi.fn<(draft: EmailDraftData) => Promise<void>>(
      () => new Promise<void>((r) => (resolve = r)),
    );
    const onUndoSend = vi.fn<() => void>();

    render(<EmailDraft data={DRAFT} onSend={onSend} onUndoSend={onUndoSend} />);
    await user.click(screen.getByRole("button", { name: /^你好 Jonas/ }));
    const editor = screen.getByRole("textbox", { name: "邮件正文" });
    await user.clear(editor);
    await user.type(editor, "改后的正文内容");
    await user.tab();

    await user.click(screen.getByRole("button", { name: "发送邮件" }));
    expect(onSend.mock.calls[0]?.[0]).toMatchObject({
      body: "改后的正文内容",
      to: [{ name: "Jonas Weber", email: "jonas@northwind.io" }],
    });
    expect(screen.getByRole("button", { name: "发送中…" })).toBeTruthy();
    expect(screen.queryByText("已发送给 Jonas Weber")).toBeNull();

    resolve();
    expect(await screen.findByText("已发送给 Jonas Weber")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(onUndoSend).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "发送邮件" })).toBeTruthy();
  });

  it("onSend 拒绝时回到编辑态", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn<(draft: EmailDraftData) => Promise<void>>(() =>
      Promise.reject(new Error("smtp")),
    );
    render(<EmailDraft data={DRAFT} onSend={onSend} />);

    await user.click(screen.getByRole("button", { name: "发送邮件" }));
    expect(await screen.findByRole("button", { name: "发送邮件" })).toBeTruthy();
    expect(screen.queryByText(/已发送/)).toBeNull();
  });

  it("⌘/Ctrl + Enter 只发送当前卡片", async () => {
    const user = userEvent.setup();
    const first = vi.fn<(draft: EmailDraftData) => void>();
    const second = vi.fn<(draft: EmailDraftData) => void>();
    render(
      <>
        <EmailDraft data={DRAFT} onSend={first} />
        <EmailDraft data={DRAFT} onSend={second} />
      </>,
    );

    screen.getAllByRole("button", { name: /^你好 Jonas/ })[1]?.focus();
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("受控阶段：丢弃只回调，外部切换阶段后渲染折叠条", async () => {
    const user = userEvent.setup();
    const onPhaseChange = vi.fn<(phase: EmailDraftPhase) => void>();
    const onDiscard = vi.fn<() => void>();
    const props = { data: DRAFT, onDiscard, onUndoDiscard: noop, onPhaseChange };
    const { rerender } = render(<EmailDraft {...props} phase="draft" />);

    await user.click(screen.getByRole("button", { name: "丢弃" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onPhaseChange).toHaveBeenLastCalledWith("discarded");
    expect(screen.queryByText("草稿已丢弃")).toBeNull();

    rerender(<EmailDraft {...props} phase="discarded" />);
    expect(screen.getByText("草稿已丢弃")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "撤回" }));
    expect(onPhaseChange).toHaveBeenLastCalledWith("draft");
  });

  it("labels 覆盖内部文案", () => {
    render(
      <EmailDraft
        data={DRAFT}
        onSend={noop}
        onDiscard={noop}
        labels={{ send: "Send", discard: "Discard", recipient: "To", subject: (v) => `Re: ${v}` }}
      />,
    );
    expect(screen.getByRole("button", { name: "Send" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Discard" })).toBeTruthy();
    expect(screen.getByText("To")).toBeTruthy();
    expect(screen.getByText("Re: Growth 版订阅续费报价")).toBeTruthy();
  });
});
