import { GitHubLogo, VercelLogo } from "@/demos/agent-loop/marks";
import { GmailLogo, SlackLogo, StripeLogo } from "@/demos/agent-mailroom/logos";
import Claude from "@lobehub/icons/es/Claude";
import type { DecisionTreeItem } from "@matt-ui/motion";
import { Flag, Radio } from "lucide-react";

export const DEMO_DECISIONS: DecisionTreeItem[] = [
  {
    id: "incident",
    agent: "故障响应助手",
    icon: <Claude.Color size={16} />,
    model: "Opus 5.5",
    risk: "high",
    question: "发布 #482 后结账错误率升至 18%，下一步如何处理？",
    context: "12 分钟内出现 2,140 次报错 · 约 ¥23,000 / 小时订单受影响。",
    options: [
      {
        label: "回滚至 #481",
        icon: <VercelLogo />,
        pick: true,
        next: {
          question: "是否同步通知客户？",
          options: [
            {
              label: "在状态页发布公告",
              icon: <Radio size={13} />,
              pick: true,
              effects: ["公开可见 · 每 15 分钟更新"],
              apps: [
                <Radio key="status" size={12} className="text-trail" />,
                <SlackLogo key="team" />,
              ],
            },
            {
              label: "仅通知内部团队",
              icon: <SlackLogo />,
              effects: ["仅发送至故障频道"],
              apps: [<SlackLogo key="team" />],
            },
          ],
        },
      },
      {
        label: "推送紧急热修",
        icon: <GitHubLogo />,
        next: {
          question: "是否等待完整测试完成？",
          options: [
            {
              label: "立即发布",
              apps: [<GitHubLogo key="code" />, <VercelLogo key="deploy" />],
              effects: [
                [
                  {
                    text: "跳过 1,284 项测试",
                    note: "CI 回归测试仍在执行中。",
                    source: "CI 流水线",
                  },
                ],
              ],
            },
            {
              label: "测试通过后再发布",
              apps: [<GitHubLogo key="code" />],
              effects: ["约需等待 14 分钟 · 期间错误持续"],
            },
          ],
        },
      },
      {
        label: "关闭新结账开关",
        icon: <Flag size={13} />,
        effects: ["对 30% 流量关闭新结账页", "自动切回旧版结账流程"],
        apps: [<Flag key="flag" size={12} />, <VercelLogo key="deploy" />],
      },
    ],
  },
  {
    id: "sales",
    agent: "续约助手",
    icon: <Claude.Color size={16} />,
    question: "这笔即将到期的续约该如何处理？",
    model: "Opus 5.5",
    risk: "medium",
    options: [
      {
        label: "提供宽限期",
        pick: true,
        next: {
          question: "宽限期设置多久？",
          options: [
            { label: "一周", pick: true, effects: ["保持当前合同单价"] },
            { label: "一个月", effects: ["顺延下一期账单日"] },
          ],
        },
      },
      { label: "预约客户沟通", effects: ["向客户负责人发送会议邀请"] },
    ],
  },
  {
    id: "billing",
    agent: "账单助手",
    icon: <Claude.Color size={16} />,
    model: "Sonnet 5.5",
    question: "有三位客户存在两条重复生效订阅，如何处理？",
    context: "支付网关抖动导致 3 笔重复开通。",
    risk: "high",
    options: [
      {
        label: "取消较新的订阅",
        pick: true,
        effects: ["取消 3 笔新订阅 · 可恢复", "发送 3 封说明邮件"],
      },
      {
        label: "对较新订阅发起退款",
        icon: <StripeLogo />,
        effects: [
          [
            "退款 ",
            {
              text: "¥1,050 · 不可撤销",
              note: "其中一笔扣款已跨越两个账期。",
              source: "账单流水",
            },
          ],
          "保留原订阅继续有效",
        ],
      },
      {
        label: "先向客户确认",
        icon: <GmailLogo />,
        effects: ["发送 3 封确认邮件 · 等待回复"],
      },
    ],
  },
];

export interface ApprovalTicketApi {
  pending: {
    ticketId: string;
    botName: string;
    modelName: string;
    summary: string;
    detail: string;
    severity: "high" | "medium" | "low";
    actions: { title: string; recommended?: boolean; impact: string }[];
  }[];
}

export const APPROVAL_TICKETS_API: ApprovalTicketApi = {
  pending: [
    {
      ticketId: "apr-901",
      botName: "Billing Agent",
      modelName: "Sonnet 5.5",
      summary: "Three customers have duplicate active subscriptions. How should I proceed?",
      detail: "Checkout outage caused 3 duplicate signups.",
      severity: "high",
      actions: [
        {
          title: "Cancel newer subscriptions",
          recommended: true,
          impact: "Cancels 3 plans · reversible",
        },
        {
          title: "Email customers first",
          impact: "Sends 3 messages and waits for confirmation",
        },
      ],
    },
  ],
};

export const toDecisionItems = (res: ApprovalTicketApi): DecisionTreeItem[] =>
  res.pending.map((ticket) => ({
    id: ticket.ticketId,
    agent: ticket.botName,
    model: ticket.modelName,
    question: ticket.summary,
    context: ticket.detail,
    risk: ticket.severity,
    options: ticket.actions.map((act) => ({
      label: act.title,
      pick: act.recommended,
      effects: [act.impact],
    })),
  }));
