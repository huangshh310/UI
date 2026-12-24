import type { ComponentDoc } from "./registry.types";

export const CLIENT_CONTEXT_DOC: ComponentDoc = {
  slug: "client-context",
  name: "Client Context",
  description:
    "客户上下文工作区区块：集成客户切换与新建、四维实时 KPI 折线微图、共享上下文时间线（支持 @ 报告提及、附件、搜索与类型筛选）、报告摘要折叠列表、财务明细联动与偏好设置。",
  category: "blocks",
  registryName: "client-context",
  createdAt: "2026-12-23",
  usage: `import { ClientContext, type ClientContextData } from "@/components/ui/client-context";

const data: ClientContextData = {
  me: { name: "林澈", initials: "LC" },
  clients: [
    {
      id: "northwind",
      name: "北风国际物流",
      meta: "北风物流有限公司 · EUR · 财年截止 12 月 31 日",
      mark: "N",
      markTone: "signal",
      syncedLabel: "已同步 · 3 分钟前",
      kpis: [
        { id: "mrr", label: "月经常性收入", value: "€48.2k", deltaPercent: 7.4, series: [36, 39, 42, 46, 48.2] },
      ],
      reports: [
        { id: "monthly-pl", title: "月度损益表", updatedAt: "1 天前", summary: "营收环比增长 7%，整体毛利率提升 1.3 个百分点。" },
      ],
      context: [
        { id: "ctx-1", kind: "note", author: "陈岚", timestamp: "今天", text: "财务口径按 @月度损益表 欧元执行。" },
      ],
    },
  ],
};

export function Example() {
  return <ClientContext data={data} onAddContext={(id, text) => console.log(id, text)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简工作区（默认）",
      description:
        "单色信号蓝 KPI 微图、可切换与新建的客户菜单、支持 @ 提及报告与搜索筛选的共享上下文时间线。",
      file: "client-context/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 经典卡片与多色走势",
      description:
        "展示带清晰圆角外框、语义多色 KPI 折线、时间线连接轴与笔记气泡底框的经典视觉变体。",
      file: "client-context/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空数据占位与带重试按钮的错误提示。",
      file: "client-context/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "通过 adapter 将外部 ERP / CRM 接口响应映射为 ClientContextData。",
      file: "client-context/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ClientContextData | TSource",
      defaultValue: "—",
      description: "客户列表、当前用户及各客户指标、报告与上下文条目数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ClientContextData",
      defaultValue: "—",
      description: "将外部业务接口数据转换为 ClientContextData。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格变体：clean 为通透扁平细线风格，classic 为带外框与多色折线及时间轴的经典风格。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "显式数据加载状态；未指定时按 clients 是否为空自动推导。",
    },
    {
      name: "clientId / defaultClientId",
      type: "string",
      defaultValue: "clients[0].id",
      description: "受控或非受控的当前选中客户 ID。",
    },
    {
      name: "activeTab / defaultTab",
      type: '"context" | "reports" | "financials" | "settings"',
      defaultValue: '"context"',
      description: "受控或非受控的当前工作区标签页。",
    },
    {
      name: "onClientChange",
      type: "(clientId: string) => void",
      defaultValue: "—",
      description: "切换客户时触发。",
    },
    {
      name: "onCreateClient",
      type: "(name: string) => void",
      defaultValue: "—",
      description: "通过客户切换菜单内嵌表单新建客户时触发。",
    },
    {
      name: "onSync",
      type: "(clientId: string) => void",
      defaultValue: "—",
      description: "点击同步状态按钮时触发。",
    },
    {
      name: "onAddContext",
      type: "(clientId: string, text: string, files: readonly ClientContextFile[]) => void",
      defaultValue: "—",
      description: "提交新上下文笔记或附件时触发。",
    },
    {
      name: "onRemoveContext",
      type: "(clientId: string, entryId: string) => void",
      defaultValue: "—",
      description: "移除时间线条目时触发。",
    },
    {
      name: "onRegenerateReport",
      type: "(clientId: string, reportId: string) => void",
      defaultValue: "—",
      description: "在报告展开区点击重新生成时触发。",
    },
    {
      name: "onToggleSetting",
      type: "(clientId: string, key: ClientContextSettingKey, value: boolean) => void",
      defaultValue: "—",
      description: "切换集成连接或协作与 AI 偏好开关时触发。",
    },
  ],
  accessibility: [
    "分段标签栏遵循 tablist / tab / tabpanel 语义，客户切换、类型筛选与 @ 报告提及采用 menu / menuitemradio / menuitem 语义并支持 Escape 关闭。",
    "KPI 卡片与财务明细行使用 aria-pressed 双向同步聚焦状态；报告条目采用 aria-expanded 折叠语义；设置项采用标准 switch 角色。",
    "所有弹簧滑块、KPI 渐显与折线绘制动效均遵循 prefers-reduced-motion。",
  ],
};
