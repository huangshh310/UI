import type { LiveSessionData } from "@matt-ui/motion";

const PRICING_TABLE_PREVIEW = [
  "产品 | 专业版（每席/月） | 团队版（每席/月） | 免费版限制",
  "云帆协作 | ¥68 | ¥138 | 最多 5 名成员、250 条任务",
  "矩格文档 | ¥82 | ¥160 | 最多 10 名协作者、7 天历史",
  "画界工作台 | ¥98 | ¥188 | 最多 3 个活跃协作项目",
].join("\n");

const PLANS_COPY_PREVIEW = [
  "免费版（¥0）",
  "面向个人与起步团队，零门槛上手，包含基础协作空间与 3 个活跃项目。",
  "",
  "专业版（¥79 / 席 / 月）",
  "解锁完整版本历史、跨项目自动化工作流与高级导出能力。",
  "",
  "团队版（¥159 / 席 / 月）",
  "面向成长型组织，提供细粒度角色权限、单点登录与统一账单管理。",
].join("\n");

export const LIVE_SESSION_SAMPLE_DATA: LiveSessionData = {
  task: "本周五前上线新版定价页",
  leadAgent: "编排器",
  runState: "running",
  agents: [
    { id: "orchestrator", name: "编排器", model: "旗舰编排模型" },
    { id: "researcher", name: "调研员", model: "高速检索模型" },
    { id: "writer", name: "撰稿员", model: "长文本创作模型" },
    { id: "engineer", name: "工程师", model: "代码工程模型" },
  ],
  messages: [
    {
      id: "msg-brief",
      from: "you",
      to: "orchestrator",
      kind: "ask",
      at: "14:02",
      text: "请在本周五前上线新版定价页：保留免费版，专业版与团队版改为按席位计费，并支持年付切换。",
    },
    {
      id: "msg-spawn-research",
      from: "orchestrator",
      to: "researcher",
      kind: "spawn",
      text: "调研主流协同产品的按席位定阶价格、年付折扣与免费版配额上限。",
    },
    {
      id: "msg-spawn-writer",
      from: "orchestrator",
      to: "writer",
      kind: "spawn",
      text: "为免费版、专业版和团队版起草一句话定位与核心权益对照文案。",
    },
    {
      id: "msg-research-share",
      from: "researcher",
      to: "orchestrator",
      kind: "share",
      replyTo: "msg-spawn-research",
      at: "14:04",
      text: "已完成 6 轮公开定价采样：同类产品专业版集中在 ¥68–¥98/席/月，团队版集中在 ¥138–¥188/席/月，年付普遍提供 8 折。",
      attachments: [
        {
          label: "web_search ×6",
          kind: "tool",
          meta: "6 次检索 · 耗时 18s",
          preview: "已提取三家主流协同产品的公开套餐页、年付折扣区间与免费版席位限制。",
        },
        {
          label: "pricing-table.csv",
          kind: "table",
          meta: "3 条竞品样本",
          preview: PRICING_TABLE_PREVIEW,
        },
      ],
      details: {
        facts: [
          { label: "模型", value: "高速检索模型" },
          { label: "耗时", value: "42 秒" },
          { label: "样本量", value: "6 份页面" },
        ],
        items: [
          { label: "web_search", detail: "完成 6 次公开定价检索" },
          { label: "pricing-table.csv", detail: "汇总三档单价与免费配额" },
        ],
      },
    },
    {
      id: "msg-writer-share",
      from: "writer",
      to: "orchestrator",
      kind: "share",
      replyTo: "msg-spawn-writer",
      at: "14:06",
      text: "三档套餐文案初稿已完成，已控制在单行标题加两行价值说明，方便桌面端三栏齐平展示。",
      attachments: [
        {
          label: "plans-copy.md",
          kind: "document",
          meta: "3 档方案文案",
          preview: PLANS_COPY_PREVIEW,
        },
      ],
    },
    {
      id: "msg-needs-you",
      from: "orchestrator",
      to: "you",
      kind: "question",
      at: "14:07",
      text: "Needs you：建议定阶为免费版 ¥0、专业版 ¥79/席/月、团队版 ¥159/席/月（年付 8 折）。确认后将交由工程师启动页面组件开发。",
    },
    {
      id: "msg-engineer-typing",
      from: "engineer",
      to: "orchestrator",
      kind: "reply",
      replyTo: "msg-needs-you",
      text: "",
      typing: true,
    },
  ],
  steps: [
    {
      id: "step-scope",
      title: "拆解上线目标与计费规则",
      status: "done",
      duration: "24s",
      agent: "orchestrator",
    },
    {
      id: "step-research",
      title: "采样按席位定价与免费配额",
      status: "done",
      duration: "42s",
      agent: "researcher",
    },
    {
      id: "step-copy",
      title: "撰写三档方案与权益文案",
      status: "done",
      duration: "31s",
      agent: "writer",
    },
    {
      id: "step-confirm",
      title: "确认最终单价并冻结规格",
      status: "active",
      agent: "orchestrator",
    },
    {
      id: "step-build",
      title: "搭建定价页与回归校验",
      status: "pending",
      agent: "engineer",
    },
  ],
  context: {
    limit: 200_000,
    model: "session-pro-200k",
    parts: [
      { id: "system", label: "系统指令", tokens: 6_400, locked: true },
      { id: "tools", label: "工具规范", tokens: 14_200 },
      {
        id: "files",
        label: "共享附件",
        items: [
          { id: "csv", label: "pricing-table.csv", tokens: 11_800 },
          { id: "copy", label: "plans-copy.md", tokens: 15_600 },
          { id: "spec", label: "billing-spec.md", tokens: 18_400 },
        ],
      },
      { id: "conversation", label: "多方对话", tokens: 68_500, compact: true },
      { id: "memory", label: "工作记忆", tokens: 9_100 },
    ],
  },
};
