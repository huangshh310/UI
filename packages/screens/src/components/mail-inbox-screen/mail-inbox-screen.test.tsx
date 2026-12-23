import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MailInboxScreen,
  type AppShellData,
  type MailInboxItem,
  type MailInboxScreenData,
  type MailTriageGroup,
} from "../../index.js";

afterEach(cleanup);

const MAIL_SAMPLE: MailInboxScreenData = {
  title: "智能收件箱",
  agentSummary: "已分拣 3 封邮件",
  messages: [
    {
      id: "mail-1",
      group: "needs_you",
      senderName: "陈屿",
      senderEmail: "chen@polaris-cloud.example",
      subject: "确认企业版私有部署报价单",
      snippet: "请确认附件中的报价明细与首批试点时间。",
      body: "林澈你好，\n附件已更新最终版报价单，请在今天 18:00 前确认。",
      receivedAt: "10:15",
      unread: true,
      triageReason: "发件人设置了明确截止时间并需要审批确认。",
      links: [
        { id: "lnk-1", label: "查看报价单", href: "https://docs.nova.example/quote-2026" },
        { id: "lnk-2", label: "非法脚本", href: "javascript:alert(1)" },
      ],
    },
    {
      id: "mail-2",
      group: "drafted_reply",
      senderName: "温舒",
      senderEmail: "wen@qinghe-bio.example",
      subject: "技术演示会议改期申请",
      snippet: "周四下午冲突，能否调整至周五上午 10 点？",
      body: "你好，周四下午有实验评审冲突，希望将产品演示改到周五上午 10:00。",
      receivedAt: "09:40",
      unread: false,
      draftReply: "温舒你好，周五上午 10:00 可以，我已更新会议邀请。",
      draftConfidence: "草稿就绪",
    },
    {
      id: "mail-3",
      group: "updates",
      senderName: "构建系统通知",
      senderEmail: "ci@nova.example",
      subject: "主干构建与回归测试已通过",
      snippet: "全部 142 项核心用例通过，产物已归档。",
      body: "本次夜间构建全部通过，无需人工介入。",
      receivedAt: "昨天",
      unread: false,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "mail", label: "收件箱" }],
};

describe("MailInboxScreen", () => {
  it("支持三分组折叠展开、未读筛选、编辑草稿发送回复、标为已读、归档与安全链接拦截", async () => {
    const user = userEvent.setup();
    const onSendReply = vi.fn<(mail: MailInboxItem, replyBody: string) => void>();
    const onArchiveMail = vi.fn<(mail: MailInboxItem) => void>();
    const onMarkRead = vi.fn<(mail: MailInboxItem, read: boolean) => void>();
    const onToggleGroup = vi.fn<(group: MailTriageGroup, collapsed: boolean) => void>();

    render(
      <MailInboxScreen
        data={MAIL_SAMPLE}
        onSendReply={onSendReply}
        onArchiveMail={onArchiveMail}
        onMarkRead={onMarkRead}
        onToggleGroup={onToggleGroup}
      />,
    );

    const safeLink = screen.getByRole("link", { name: "查看报价单" });
    expect(safeLink.getAttribute("href")).toBe("https://docs.nova.example/quote-2026");
    expect(screen.getByText("链接协议受限，已拦截跳转")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "标为已读" }));
    expect(onMarkRead).toHaveBeenCalledWith(MAIL_SAMPLE.messages?.[0], true);

    await user.click(screen.getByRole("button", { name: /技术演示会议改期申请/ }));
    const draftBox = screen.getByRole("textbox", { name: "回复邮件内容" });
    expect((draftBox as HTMLTextAreaElement).value).toContain("周五上午 10:00");
    await user.type(draftBox, "届时见。");
    await user.click(screen.getByRole("button", { name: "发送回复" }));
    expect(onSendReply).toHaveBeenCalledWith(
      MAIL_SAMPLE.messages?.[1],
      "温舒你好，周五上午 10:00 可以，我已更新会议邀请。届时见。",
    );

    await user.click(screen.getByRole("button", { name: "归档" }));
    expect(onArchiveMail).toHaveBeenCalledWith(MAIL_SAMPLE.messages?.[1]);

    await user.click(screen.getByRole("button", { name: /仅知会更新/ }));
    expect(onToggleGroup).toHaveBeenCalledWith("updates", true);

    await user.click(screen.getByRole("button", { name: "仅看未读" }));
    expect(screen.getByText("当前筛选条件下没有匹配的邮件")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getAllByText("确认企业版私有部署报价单").length).toBeGreaterThan(0);
  });

  it("支持 adapter、四态切换、labels 覆盖与 inset 外壳", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <MailInboxScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配收件箱",
          items: [
            {
              uid: "m1",
              bucket: "drafted_reply" as const,
              author: "周砚",
              address: "zhou@nova.example",
              title: "周报摘要确认",
              text: "已整理本周交付清单。",
              time: "11:00",
              suggested: "收到，感谢整理。",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          items: {
            uid: string;
            bucket: MailTriageGroup;
            author: string;
            address: string;
            title: string;
            text: string;
            time: string;
            suggested: string;
          }[];
        }) => ({
          title: raw.heading,
          messages: raw.items.map((item) => ({
            id: item.uid,
            group: item.bucket,
            senderName: item.author,
            senderEmail: item.address,
            subject: item.title,
            snippet: item.text,
            body: item.text,
            receivedAt: item.time,
            draftReply: item.suggested,
          })),
        })}
      />,
    );

    expect(screen.getByText("适配收件箱")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<MailInboxScreen status="loading" labels={{ loading: "同步收件箱中" }} />);
    expect(screen.getByText("同步收件箱中")).toBeTruthy();

    rerender(<MailInboxScreen status="empty" labels={{ empty: "收件箱已清空" }} />);
    expect(screen.getByText("收件箱已清空")).toBeTruthy();

    rerender(
      <MailInboxScreen
        status="error"
        error="邮件同步服务暂不可用"
        onRetry={onRetry}
        labels={{ retry: "重新同步" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新同步" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
