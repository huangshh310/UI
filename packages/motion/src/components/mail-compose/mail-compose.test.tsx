import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  MailCompose,
  type MailComposeData,
  type MailComposeDraft,
  type MailContact,
  type MailModel,
} from "../../index.js";

afterEach(cleanup);

const CONTACTS: readonly MailContact[] = [
  { id: "zhou-xu", name: "周叙", email: "zhou.xu@xinghe.example" },
  { id: "chen-qinghe", name: "陈清禾", email: "chen.qinghe@xinghe.example" },
  { id: "xu-jianing", name: "许嘉宁", email: "xu.jianing@xinghe.example" },
  { id: "tang-zhiyuan", name: "唐致远", email: "tang.zhiyuan@xinghe.example" },
  { id: "song-zhiwei", name: "宋知微", email: "song.zhiwei@xinghe.example" },
];

const MODELS: readonly MailModel[] = [
  { id: "flagship", label: "旗舰写作模型" },
  { id: "balanced", label: "均衡写作模型" },
  { id: "fast", label: "轻量极速模型" },
];

const SAMPLE_DATA: MailComposeData = {
  from: { id: "lin-yue", name: "林悦", email: "lin.yue@studio.example" },
  to: [CONTACTS[0]!, CONTACTS[1]!],
  contacts: CONTACTS,
  models: MODELS,
  modelId: "flagship",
  subject: "简短引荐：下周方便约 15 分钟聊聊吗？",
  body: [
    ["您好，", { variable: "联系人名字", tone: "purple" }, "："],
    [],
    ["注意到 ", { variable: "客户企业名称", tone: "pink" }, " 近期上线了智能体协作平台。"],
    [
      "挑个时间 ",
      { chip: "林悦 · 预约沟通", href: "https://calendar.studio.example/lin-yue" },
      " 或查看 ",
      { chip: "恶意链接", href: "javascript:alert(1)" },
    ],
    [],
    ["祝顺利，"],
    ["林悦"],
  ],
};

describe("MailCompose", () => {
  it("渲染发件人与收件人芯片，点击打开联系人浮层、复制邮箱并支持 Escape 关闭", () => {
    let copiedText = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text: string) => {
          copiedText = text;
          return Promise.resolve();
        },
      },
    });

    render(<MailCompose data={SAMPLE_DATA} />);

    fireEvent.click(screen.getByRole("button", { name: "林悦" }));
    expect(screen.getByRole("dialog", { name: "林悦 的联系方式" })).toBeTruthy();
    expect(screen.getByText("lin.yue@studio.example")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "复制邮箱" }));
    expect(copiedText).toBe("lin.yue@studio.example");
    expect(screen.getByRole("button", { name: "已复制" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "林悦 的联系方式" })).toBeNull();
  });

  it("支持 + 添加 联系人选择器多选、自定义邮箱回车添加、+N 溢出芯片折叠与移除", () => {
    const history: (readonly MailContact[])[] = [];
    const { container } = render(
      <MailCompose data={SAMPLE_DATA} onRecipientsChange={(next) => history.push(next)} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "+ 添加" }));
    const picker = screen.getByRole("dialog", { name: "选择收件人" });
    expect(picker).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /许嘉宁/ }));
    fireEvent.click(screen.getByRole("button", { name: /唐致远/ }));

    const input = screen.getByPlaceholderText("搜索联系人或输入邮箱，逗号分隔按回车添加");
    fireEvent.change(input, {
      target: { value: "gu.mingchuan@xinghe.example, shen@xinghe.example" },
    });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "完成" }));

    expect(history[history.length - 1]?.length).toBe(6);
    const overflowBtn = container.querySelector('[data-slot="mcmp-overflow-chip"]');
    expect(overflowBtn?.textContent).toContain("+3");

    fireEvent.click(overflowBtn!);
    expect(screen.getByRole("dialog", { name: "另外 3 位收件人" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "移除收件人 唐致远" }));
    expect(history[history.length - 1]?.length).toBe(5);
  });

  it("渲染着色 {变量} 胶囊并拦截 javascript: 危险外链，仅放行 https 链接", () => {
    const { container } = render(<MailCompose data={SAMPLE_DATA} />);

    const vars = container.querySelectorAll('[data-slot="mcmp-var"]');
    expect(vars).toHaveLength(2);
    expect(vars[0]?.getAttribute("data-tone")).toBe("purple");
    expect(vars[0]?.textContent).toBe("{联系人名字}");
    expect(vars[1]?.getAttribute("data-tone")).toBe("pink");

    const safeLink = screen.getByRole("link", { name: "林悦 · 预约沟通" });
    expect(safeLink.getAttribute("href")).toBe("https://calendar.studio.example/lin-yue");

    const blocked = screen.getByText("恶意链接").closest('[data-slot="mcmp-link-chip"]');
    expect(blocked?.tagName).toBe("SPAN");
    expect(blocked?.getAttribute("href")).toBeNull();
    expect(blocked?.getAttribute("data-unsafe-href")).toBe("blocked");
  });

  it("支持编辑主题与正文触发 onChange，失焦后还原着色 {变量} 胶囊", () => {
    const drafts: MailComposeDraft[] = [];
    const { container } = render(
      <MailCompose data={SAMPLE_DATA} onChange={(draft) => drafts.push(draft)} />,
    );

    const subjectInput = screen.getByLabelText("主题");
    fireEvent.change(subjectInput, { target: { value: "新的合作沟通主题" } });
    expect(drafts[drafts.length - 1]?.subject).toBe("新的合作沟通主题");

    fireEvent.click(screen.getByRole("button", { name: "编辑邮件正文" }));
    const textarea = screen.getByLabelText("邮件正文") as HTMLTextAreaElement;
    expect(textarea.value).toContain("{联系人名字}");

    fireEvent.change(textarea, {
      target: { value: "你好 {联系人名字}，欢迎体验 {客户企业名称} 方案。" },
    });
    expect(drafts[drafts.length - 1]?.body).toContain("欢迎体验");

    fireEvent.blur(textarea);
    expect(screen.queryByLabelText("邮件正文")).toBeNull();
    const vars = container.querySelectorAll('[data-slot="mcmp-var"]');
    expect(vars).toHaveLength(2);
    expect(vars[0]?.getAttribute("data-tone")).toBe("purple");
    expect(vars[1]?.getAttribute("data-tone")).toBe("pink");
  });

  it("支持切换模型、点击 AI 拟稿与提交 onPrompt 提示栏", () => {
    let pickedModel: MailModel | undefined;
    let draftModel: MailModel | undefined;
    let promptRecord = "";

    render(
      <MailCompose
        data={SAMPLE_DATA}
        onModelChange={(m) => {
          pickedModel = m;
        }}
        onDraft={(m) => {
          draftModel = m;
        }}
        onPrompt={(text, m) => {
          promptRecord = `${text}@${m?.id ?? ""}`;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /切换写作模型/ }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "均衡写作模型" }));
    expect(pickedModel?.id).toBe("balanced");

    fireEvent.click(screen.getByRole("button", { name: "AI 拟稿" }));
    expect(draftModel?.id).toBe("balanced");

    const promptInput = screen.getByPlaceholderText("输入指令让 AI 调整这封邮件…");
    fireEvent.change(promptInput, { target: { value: "语气更简洁正式" } });
    fireEvent.click(screen.getByRole("button", { name: "生成" }));
    expect(promptRecord).toBe("语气更简洁正式@balanced");
  });

  it("支持点击发送与 Meta+Enter 切为已发送并在再编辑后恢复，点击舍弃清空并禁用发送", () => {
    let sentCount = 0;
    let discardCount = 0;

    render(
      <MailCompose
        data={SAMPLE_DATA}
        onSend={() => {
          sentCount += 1;
        }}
        onDiscard={() => {
          discardCount += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    expect(sentCount).toBe(1);
    expect(screen.getByRole("button", { name: "已发送" })).toBeTruthy();

    const subjectInput = screen.getByLabelText("主题");
    fireEvent.change(subjectInput, { target: { value: "补充更新后的主题" } });
    expect(screen.getByRole("button", { name: "发送" })).toBeTruthy();

    fireEvent.keyDown(subjectInput, { key: "Enter", metaKey: true });
    expect(sentCount).toBe(2);
    expect(screen.getByRole("button", { name: "已发送" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "舍弃" }));
    expect(discardCount).toBe(1);
    const sendBtn = screen.getByRole("button", { name: "发送" }) as HTMLButtonElement;
    expect(sendBtn.disabled).toBe(true);
  });

  it("支持 writing 流式状态、adapter 适配以及加载、空态与错误态重试", async () => {
    let writtenCount = 0;
    let retryCount = 0;

    const { rerender } = render(
      <MailCompose
        data={{
          sender: "林悦",
          senderMail: "lin.yue@studio.example",
          title: "流式标题",
          line: "流式正文",
        }}
        adapter={(raw) => ({
          from: { name: raw.sender, email: raw.senderMail },
          to: [CONTACTS[0]!],
          subject: raw.title,
          body: [[raw.line]],
        })}
        writing
        speed={400}
        onWritten={() => {
          writtenCount += 1;
        }}
      />,
    );

    expect((screen.getByRole("button", { name: "发送" }) as HTMLButtonElement).disabled).toBe(true);
    await waitFor(() => expect(writtenCount).toBeGreaterThanOrEqual(1), { timeout: 2000 });

    rerender(<MailCompose />);
    expect(screen.getByText("暂无待撰写邮件")).toBeTruthy();

    rerender(<MailCompose status="loading" />);
    expect(screen.getByText("正在准备邮件草稿")).toBeTruthy();

    rerender(
      <MailCompose
        status="error"
        error="草稿接口连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("草稿接口连接超时");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
