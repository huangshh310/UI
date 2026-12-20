"use client";

import type { AgentMailroomData, MailroomMail, MailroomTeam } from "@matt-ui/motion";
import { GmailLogo, HubSpotLogo, IntercomLogo, LinearLogo, SlackLogo, StripeLogo } from "./logos";

export const MAILROOM_TEAMS: MailroomTeam[] = [
  {
    id: "billing",
    name: "账单",
    count: 10,
    agents: [
      { id: "refunds", name: "退款处理" },
      { id: "invoices", name: "发票管理" },
    ],
  },
  {
    id: "support",
    name: "支持",
    count: 14,
    agents: [
      { id: "access", name: "账号权限" },
      { id: "bugs", name: "缺陷分拣" },
    ],
  },
  {
    id: "sales",
    name: "销售",
    count: 6,
    agents: [
      { id: "leads", name: "新客线索" },
      { id: "quotes", name: "商务报价" },
    ],
  },
];

export const MAILROOM_INITIAL_MAIL: MailroomMail[] = [
  {
    id: "m1",
    from: "#billing-ops",
    subject: "发票抬头地址显示有误",
    source: { label: "Slack", icon: <SlackLogo /> },
    at: "20m",
    state: "routed",
    to: "invoices",
    why: "发票信息修改",
    body: "客户反馈 Q1 电子发票上的注册地址仍是旧办公地点，需要重开。",
  },
  {
    id: "m2",
    from: "Kai Fischer",
    subject: "SSO 登录反复跳回首页",
    source: { label: "Intercom", icon: <IntercomLogo /> },
    at: "40m",
    state: "routed",
    to: "access",
    why: "单点登录鉴权",
    body: "通过 Okta 完成回调后页面会重定向回登录入口，更换浏览器仍复现。",
  },
  {
    id: "m3",
    from: "Helio Labs",
    subject: "12 人设计团队预约产品演示",
    source: { label: "HubSpot", icon: <HubSpotLogo /> },
    at: "35m",
    state: "routed",
    to: "leads",
    why: "新团队采购意向",
    body: "我们是一个 12 人设计团队，希望本周安排一次完整工作流演示与报价沟通。",
  },
  {
    id: "m4",
    from: "ENG-2171",
    subject: "CSV 批量导入丢失末行数据",
    source: { label: "Linear", icon: <LinearLogo /> },
    at: "12m",
    state: "routed",
    to: "bugs",
    why: "数据导入缺陷",
    body: "上传超过 500 行的 UTF-8 CSV 文件时，末尾 3 行会被静默截断。",
  },
  {
    id: "m5",
    from: "Lena Park",
    subject: "三月订阅账单重复扣款",
    source: { label: "Stripe", icon: <StripeLogo /> },
    at: "1m",
    state: "routed",
    to: "refunds",
    why: "重复扣款",
    body: "我的信用卡在 3 月 3 日被扣了两次相同的月费，麻烦核查并退回多扣的一笔。",
  },
  {
    id: "m6",
    from: "Northwind Ops",
    subject: "需要补开 Q1 增值税专用发票",
    source: { label: "Gmail", icon: <GmailLogo /> },
    at: "3m",
    state: "routed",
    to: "invoices",
    why: "专票开具",
    body: "附件是本公司最新开票信息，请协助补发一季度的增值税专用发票。",
  },
  {
    id: "m7",
    from: "Tomás Ruiz",
    subject: "收不到重置密码确认邮件",
    source: { label: "Intercom", icon: <IntercomLogo /> },
    at: "4m",
    state: "routed",
    to: "access",
    why: "登录凭证找回",
    body: "已连续点击三次忘记密码，垃圾箱内也没有收到重置链接。",
  },
  {
    id: "m8",
    from: "Dana Okafor",
    subject: "能否暂停订阅而非直接取消？",
    source: { label: "Gmail", icon: <GmailLogo /> },
    at: "刚刚",
    state: "reading",
    to: "you",
    why: "涉及非标准暂停政策",
    body: "项目计划暂停两个月，希望保留历史空间并暂停计费，不知道是否支持。",
  },
  {
    id: "m9",
    from: "Mina Sato",
    subject: "团队下周续费前想升级套餐",
    source: { label: "Gmail", icon: <GmailLogo /> },
    at: "刚刚",
    state: "new",
    to: "invoices",
    why: "套餐变更",
    body: "我们想在自动续费前把席位从 15 个调到 25 个并按年付结算。",
  },
  {
    id: "m10",
    from: "Apex Studio",
    subject: "40 个席位企业版年度报价",
    source: { label: "HubSpot", icon: <HubSpotLogo /> },
    at: "刚刚",
    state: "new",
    to: "quotes",
    why: "企业版报价",
    body: "需要 40 个企业席位与专属 SSO，请发一份年度合同报价单。",
  },
  {
    id: "m11",
    from: "#product-bugs",
    subject: "导出超长报表时页面崩溃",
    source: { label: "Slack", icon: <SlackLogo /> },
    at: "6m",
    state: "new",
    to: "bugs",
    why: "前端导出异常",
    body: "导出超过 2 万条明细的 PDF 报表时标签页内存暴涨并报错退出。",
  },
];

const QUEUE_ORDER = ["m8", "m9", "m10", "m11"];

export function mailroomDataAtTick(tick: number): AgentMailroomData {
  const phase = tick % (QUEUE_ORDER.length * 2 + 1);
  const completedCount = Math.floor(phase / 2);
  const activeId = QUEUE_ORDER[completedCount];
  const isRouting = phase % 2 === 1;
  const mail: MailroomMail[] = MAILROOM_INITIAL_MAIL.map((item) => {
    const slot = QUEUE_ORDER.indexOf(item.id);
    if (slot < 0) return item;
    if (slot < completedCount) return { ...item, state: "routed" };
    if (item.id === activeId) return { ...item, state: isRouting ? "routing" : "reading" };
    return { ...item, state: "new" };
  });
  return {
    mail,
    teams: MAILROOM_TEAMS,
    dispatcher: { id: "dispatcher", name: "分拣助手", role: "自动分拣每条请求" },
  };
}

export interface HelpdeskFeedResponse {
  groups: {
    key: string;
    label: string;
    archived: number;
    workers: { code: string; title: string }[];
  }[];
  messages: {
    uid: string;
    author: string;
    title: string;
    channel: string;
    age: string;
    stage: "new" | "reading" | "routing" | "routed";
    targetWorker?: string;
    reason?: string;
  }[];
}

export const HELPDESK_FEED_RESPONSE: HelpdeskFeedResponse = {
  groups: [
    {
      key: "sec",
      label: "安全",
      archived: 5,
      workers: [{ code: "audit", title: "合规审查" }],
    },
    {
      key: "infra",
      label: "基础设施",
      archived: 8,
      workers: [{ code: "sre", title: "稳定性助手" }],
    },
  ],
  messages: [
    {
      uid: "h1",
      author: "SOC 告警",
      title: "新地区管理员令牌签发确认",
      channel: "Slack",
      age: "2m",
      stage: "routed",
      targetWorker: "audit",
      reason: "高权限变更",
    },
    {
      uid: "h2",
      author: "核心数据库",
      title: "只读副本延迟超过 800ms",
      channel: "PagerDuty",
      age: "刚刚",
      stage: "routing",
      targetWorker: "sre",
      reason: "主从同步抖动",
    },
    {
      uid: "h3",
      author: "法务部",
      title: "新增数据处理附录审批",
      channel: "Email",
      age: "5m",
      stage: "routed",
      targetWorker: "you",
      reason: "需人工签署",
    },
  ],
};

export const toAgentMailroomData = (res: HelpdeskFeedResponse): AgentMailroomData => ({
  teams: res.groups.map((group) => ({
    id: group.key,
    name: group.label,
    count: group.archived,
    agents: group.workers.map((worker) => ({ id: worker.code, name: worker.title })),
  })),
  mail: res.messages.map((msg) => ({
    id: msg.uid,
    from: msg.author,
    subject: msg.title,
    source: { label: msg.channel },
    at: msg.age,
    state: msg.stage,
    to: msg.targetWorker,
    why: msg.reason,
  })),
});
