import type { MailInboxScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const MAIL_INBOX_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const MAIL_INBOX_SAMPLE_DATA: MailInboxScreenData = {
  title: "智能分拣收件箱",
  subtitle: "由邮件智能体自动按紧急程度与可代办状态归类，并预先起草高置信度回复。",
  agentSummary: "今日自动分拣 6 封",
  messages: [
    {
      id: "mail-polaris-contract",
      group: "needs_you",
      senderName: "陈屿",
      senderEmail: "chen.yu@polaris-cloud.example",
      senderInitials: "CY",
      recipients: ["林澈", "法务评审组"],
      subject: "【待确认】北极星云企业版私有部署 SLA 与最终报价条款",
      snippet: "附件补充了高可用保障条款与首年实施里程碑，希望在今日下班前得到最终确认。",
      body: "林澈你好，\n我们已与内部采购及安全团队复核完最新一版技术附件，主要新增了两条关于私有化镜像升级窗口与 99.95% 可用性指标的约定。\n如无异议，烦请在今天 18:00 前邮件确认，我们将立即走完内部用印流程并在下周启动试点接入。",
      receivedAt: "10:18",
      unread: true,
      priority: "high",
      triageReason: "包含今日 18:00 截止节点及商务条款签字确认请求，需你本人决策。",
      links: [
        {
          id: "lnk-sla",
          label: "查看 SLA 修订条款",
          href: "https://docs.nova.example/contracts/polaris-sla-v3",
        },
      ],
    },
    {
      id: "mail-budget-signoff",
      group: "needs_you",
      senderName: "许嘉言",
      senderEmail: "xu.jiayan@nova.example",
      senderInitials: "XJ",
      recipients: ["林澈"],
      subject: "Q1 无障碍自动化巡检集群扩容预算审批",
      snippet: "新增 4 套浏览器回归节点后，整体单次构建时长可从 18 分钟压缩至 6 分钟。",
      body: "林澈，\n随着第 3 批屏幕组件合入，夜间端到端回归队列排队时间明显增加。我们评估后建议为测试集群新增 4 套并发执行节点，月度成本增加 3,200 元。\n预算明细已同步至财务看板，等你批准后即可发起扩容工单。",
      receivedAt: "09:42",
      unread: true,
      priority: "high",
      triageReason: "涉及季度研发预算审批，智能体已核对历史成本基线并等待你批准。",
    },
    {
      id: "mail-demo-reschedule",
      group: "drafted_reply",
      senderName: "温舒",
      senderEmail: "wen.shu@qinghe-bio.example",
      senderInitials: "WS",
      recipients: ["林澈"],
      subject: "关于青禾生物组件平台演示改期至周五上午的沟通",
      snippet: "周四下午临时插入实验数据评审，能否将演示顺延到周五上午 10:00？",
      body: "林澈你好，\n非常抱歉临时变动，周四下午 14:30 我们实验室安排了阶段验收评审，团队核心成员无法参会。\n不知周五上午 10:00 - 11:00 你这边是否方便？如果可以，我们会把参会名单一并更新。",
      receivedAt: "09:05",
      unread: true,
      triageReason: "已比对你的日程空闲窗口（周五 10:00-11:30 空闲），并生成可直接发送的回复草稿。",
      draftReply:
        "温舒你好，\n周五上午 10:00 - 11:00 我这边时间完全方便，已同步预留会议室并更新线上入会链接。\n届时我会重点演示企业数据检索表与双主题适配能力，周四评审顺利！\n\n林澈",
      draftConfidence: "置信度 96%",
    },
    {
      id: "mail-token-spec",
      group: "drafted_reply",
      senderName: "沈知微",
      senderEmail: "shen.zhiwei@nova.example",
      senderInitials: "SZ",
      recipients: ["林澈", "周砚"],
      subject: "深色主题柔和徽章底色不透明度规范确认",
      snippet: "确认所有新屏幕组件继续沿用 12%/14% 语义底色与 4.5:1 以上文本对比度。",
      body: "林澈、周砚，\n我复核了最新一轮主题对比度报告，success/12 与 warning/14 在深浅双主题下均满足无障碍对比度要求，建议作为本季度冻结版本写入设计系统变更日志。\n请确认是否随本周五版本一同发布。",
      receivedAt: "昨天 17:30",
      unread: false,
      triageReason: "已汇总近期主题对比度校验通过记录，为你拟定确认发布回复。",
      draftReply:
        "知微你好，\n完全同意按当前语义底色刻度冻结并写入本周五的变更日志，我这边已通知研发同步核对所有新增屏幕组件。\n\n林澈",
      draftConfidence: "置信度 93%",
    },
    {
      id: "mail-release-digest",
      group: "updates",
      senderName: "研发发布播报",
      senderEmail: "release-bot@nova.example",
      senderInitials: "RB",
      recipients: ["研发全体"],
      subject: "【周度播报】Registry 产物一致性与消费方构建全部通过",
      snippet: "过去 7 天共合并 24 项组件更新，零静态检查告警，零对比度回归。",
      body: "本周发布流水线汇总：\n1. 核心组件库与跨框架内核全部通过类型检查与端到端回归。\n2. 消费方独立样式包体积保持在预算区间内。\n本邮件为自动播报，无需回复。",
      receivedAt: "昨天 08:00",
      unread: false,
      triageReason: "周期性系统播报邮件，无待办动作。",
    },
    {
      id: "mail-monthly-bill",
      group: "updates",
      senderName: "财务结算中心",
      senderEmail: "billing@nova.example",
      senderInitials: "CW",
      recipients: ["林澈"],
      subject: "2026 年 12 月测试环境算力账单已生成",
      snippet: "本月累计消费在预算 82% 以内，已自动归档至财务共享目录。",
      body: "你好，2026 年 12 月测试与预览环境算力账单已出账，各项指标处于预算阈值内，电子凭证已归档。",
      receivedAt: "12/20",
      unread: false,
      triageReason: "账单处于正常预算区间，仅作知会归档。",
    },
  ],
};

export interface RawMailboxSnapshot {
  inboxTitle: string;
  summaryText: string;
  envelopes: {
    id: string;
    category: "needs_you" | "drafted_reply" | "updates";
    from: string;
    email: string;
    subject: string;
    preview: string;
    content: string;
    at: string;
    isNew?: boolean;
    aiDraft?: string;
    reason?: string;
  }[];
}

export const RAW_MAILBOX_SNAPSHOT: RawMailboxSnapshot = {
  inboxTitle: "客户成功团队共享信箱",
  summaryText: "智能分拣已就绪",
  envelopes: [
    {
      id: "env-1",
      category: "needs_you",
      from: "郑澜",
      email: "zheng.lan@haiyue-energy.example",
      subject: "微电网监测中台试点环境开通确认",
      preview: "请协助开通测试租户管理员账号并下发初始令牌。",
      content: "你好，我们这边网络白名单已配置完毕，麻烦今天协助开通试点租户管理员账号。",
      at: "11:05",
      isNew: true,
      reason: "客户生产试点前置依赖，需人工开通权限。",
    },
    {
      id: "env-2",
      category: "drafted_reply",
      from: "孙默",
      email: "sun.mo@yunfan-marine.example",
      subject: "咨询多框架 Web Components 集成文档地址",
      preview: "团队同时使用 React 与 Vue，想了解共享行为内核接入指南。",
      content: "你好，我们部分子系统使用 Vue，想确认跨框架组件的 SSR 接入方式与示例仓库。",
      at: "09:20",
      isNew: false,
      aiDraft: "孙默你好，跨框架内核文档与接入示例已整理完毕，详见工作区文档中心跨框架章节。",
      reason: "标准技术文档问答，已生成草稿待确认发送。",
    },
  ],
};
