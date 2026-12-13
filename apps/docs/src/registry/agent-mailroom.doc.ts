import { AgentMailroomBasic } from "@/demos/agent-mailroom/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_MAILROOM_DOC: ComponentDoc = {
  slug: "agent-mailroom",
  name: "AgentMailroom",
  description:
    "多通道请求分拣看板:收件箱、分拣助手与待你处理三卡连线联动,已分拣请求实时落入各团队看板并支持弹窗查阅正文与依据。",
  category: "ai",
  registryName: "agent-mailroom",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentMailroom, type MailroomMail, type MailroomTeam } from "@/components/ui/agent-mailroom";

const teams: MailroomTeam[] = [
  { id: "billing", name: "账单", count: 9, agents: [{ id: "refunds", name: "退款处理" }] },
  { id: "support", name: "支持", count: 14, agents: [{ id: "access", name: "账号权限" }] },
];

const mail: MailroomMail[] = [
  { id: "m1", from: "Lena Park", subject: "三月账单重复扣款", at: "1m", state: "routed", to: "refunds", why: "重复扣款" },
  { id: "m2", from: "Tomás Ruiz", subject: "收不到重置密码链接", at: "刚刚", state: "reading" },
];

export function Mailroom() {
  return <AgentMailroom mail={mail} teams={teams} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多通道自动分拣看板",
      description:
        "来自 Gmail、Stripe、Slack、Intercom、Linear 与 HubSpot 的请求经分拣助手阅读后，沿高亮连线发往账单、支持、销售团队或待你处理；点击任意请求打开详情弹窗。",
      file: "agent-mailroom/basic.tsx",
      Demo: AgentMailroomBasic,
    },
  ],
  api: [
    {
      name: "mail",
      type: "MailroomMail[]",
      defaultValue: "必填",
      description:
        "全部请求列表（按时间先后）：state 为 new 留在收件箱，reading/routing 在分拣助手中展示并点亮对应连线，routed 落入团队列或待你处理",
    },
    {
      name: "teams",
      type: "MailroomTeam[]",
      defaultValue: "必填",
      description:
        "团队看板列定义 { id, name, color?, count?, agents }；count 为历史基数，自动叠加已分拣条目",
    },
    {
      name: "dispatcher",
      type: "{ id: string; name: string; role?: string }",
      defaultValue: '{ id: "dispatcher", name: "分拣助手", role: "自动分拣每条请求" }',
      description: "负责阅读和分拣的助手配置，像素标识按 id 生成",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "3",
      description: "收件箱展示的最大条数，超出部分以汇总提示计入",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"智能体收发室"',
      description: "根容器分组的读屏名称，不额外渲染可见标题栏",
    },
  ],
  accessibility: [
    "根容器为带名称的 group，每条请求均为按钮并可打开 aria-modal 模态对话框。",
    "模态对话框以主题标题作为 aria-labelledby，打开时移入焦点并在内部循环 Tab；Escape 与点击遮罩均可关闭并把焦点归还触发请求。",
    "分拣助手的阅读、路由与转交状态通过 polite aria-live 区域实时播报；连线与端口圆点标记为装饰元素。",
  ],
};
