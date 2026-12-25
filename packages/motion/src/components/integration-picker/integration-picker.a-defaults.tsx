import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ReactNode } from "react";
import type {
  IntegrationItem,
  IntegrationPickerData,
  IntegrationPickerLabels,
  IntegrationTone,
} from "./integration-picker.types.js";

export const DEFAULT_APP_NAME = "Nova Studio";

const svg = (children: ReactNode): ReactNode => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-full shrink-0">
    {children}
  </svg>
);

const strokeIcon = (d: string, width = 1.5) =>
  svg(
    <path
      d={d}
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
  );

export const DefaultAppIcon = () =>
  svg(
    <>
      <rect x="3" y="3" width="4.6" height="4.6" rx="1.1" fill="currentColor" />
      <rect x="8.4" y="8.4" width="4.6" height="4.6" rx="1.1" fill="currentColor" />
      <rect
        x="8.4"
        y="3"
        width="4.6"
        height="4.6"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.45"
      />
      <rect
        x="3"
        y="8.4"
        width="4.6"
        height="4.6"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </>,
  );

const ICONS = {
  tasks: svg(
    <>
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.2 10.6 10.6 4.2M6.2 12.2 12.2 6.2" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  wiki: svg(
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.5 10.5V5.5l5 5V5.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>,
  ),
  pay: strokeIcon(
    "M11.2 4.6c-.8-.6-1.8-.9-3-.9-1.6 0-2.7.8-2.7 2 0 1.2 1 1.7 2.6 2 1.8.4 3 .9 3 2.4 0 1.4-1.2 2.3-3.1 2.3-1.3 0-2.4-.4-3.3-1",
    1.7,
  ),
  design: svg(
    <>
      <circle cx="6.2" cy="4.4" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.8" cy="4.4" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="6.2" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.8" cy="8" r="1.7" fill="currentColor" />
      <circle cx="6.2" cy="11.6" r="1.7" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  crm: svg(
    <>
      <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="4.2" r="1.3" fill="currentColor" />
      <circle cx="4" cy="11.8" r="1.3" fill="currentColor" />
      <path d="M9.6 6.4 11 5M6.4 9.6 5 11" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  store: strokeIcon("M4.2 5.8h7.6l-.8 7H5l-.8-7ZM6 5.8V4.6a2 2 0 0 1 4 0v1.2", 1.4),
  sheets: svg(
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.5 6.5h11M7 6.5V13" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  pages: strokeIcon("M2.6 5.2 4.8 11l2.4-5.2L9.4 11l4-5.8", 1.6),
  edge: svg(<path d="M8 3.2 13 12.2H3L8 3.2Z" fill="currentColor" />),
  sprint: strokeIcon("M4 9.8 8 12.4l4-2.6M5 6.8 8 4.4l3 2.4", 1.5),
} as const;

type Seed = [id: keyof typeof ICONS, meta: string, description: string, features: string];

const SEEDS: readonly Seed[] = [
  [
    "tasks",
    "任务看板|tasks.nova.example|项目管理|brand|1|#5E6AD2",
    "将协作对话一键转为可执行任务，并保持状态与优先级双向同步。",
    "从任意消息快速创建任务|状态与负责人双向实时同步|自动关联客户需求单号",
  ],
  [
    "wiki",
    "团队知识库|wiki.nova.example|文档与百科|light|1|",
    "在工作区内实时检索技术文档、产品规格与会议纪要，保持信息一致。",
    "全文索引空间文档与模板|讨论结论自动归档至百科页|引用变更即时推送提醒",
  ],
  [
    "pay",
    "账单结算网关|pay.nova.example|支付与订阅|brand|1|#4F46E5",
    "统一接入订阅周期、发票核销与异常扣款事件，实时掌握营收流水。",
    "订阅升级与续费自动入账|退款与争议事件即时通知|按客户维度汇总月度账单",
  ],
  [
    "design",
    "矢量设计工坊|design.nova.example|界面设计|light|0|",
    "同步组件规范与评审批注，让研发与设计始终围绕同一版本协作。",
    "内嵌实时画板与版本快照|设计批注自动转为评审待办|同步设计变量与切图资源",
  ],
  [
    "crm",
    "客户关系中心|crm.nova.example|客户管理|brand|0|#EA580C",
    "聚合客户档案、商机阶段与服务记录，缩短线索跟进与交付周期。",
    "联系人与企业档案双向更新|商机推进阶段自动触发提醒|工单记录同步至客户时间线",
  ],
  [
    "store",
    "电商订单中心|store.nova.example|商业零售|brand|0|#65A30D",
    "打通商品库存、履约物流与售后退换流程，集中处理多渠道订单。",
    "订单履约状态实时回写|低库存阈值自动触发补货单|售后工单关联原始订单明细",
  ],
  [
    "sheets",
    "多维数据表|sheets.nova.example|结构化数据|light|0|",
    "将审批记录、排期计划与资产台账映射为结构化视图，支持条件同步。",
    "自定义字段映射与增量写入|视图筛选结果触发自动化流|按周期导出对账汇总表",
  ],
  [
    "pages",
    "站点发布引擎|pages.nova.example|门户构建|brand|0|#0284C7",
    "联动内容模型与静态站点发布管道，审核通过后自动触发增量构建。",
    "内容发布即刻触发预览构建|多环境域名与回滚记录追踪|表单提交实时写入工作区",
  ],
  [
    "edge",
    "边缘部署平台|edge.nova.example|研发工具|ink|0|",
    "监控预览分支构建状态与边缘节点发布日志，第一时间定位回滚。",
    "每次提交生成独立预览链接|构建失败自动附带错误摘要|生产发布前执行健康检查",
  ],
  [
    "sprint",
    "敏捷冲刺协作|sprint.nova.example|项目管理|light|0|",
    "同步迭代燃尽进度、工作量估算与阻塞风险，保持交付节奏透明。",
    "迭代目标与里程碑进度聚合|跨团队依赖延期自动预警|周报摘要按冲刺周期生成",
  ],
];

export const DEFAULT_INTEGRATIONS: readonly IntegrationItem[] = SEEDS.map(
  ([id, meta, description, features]) => {
    const [name = "", domain = "", category = "", tone = "light", active = "0", color = ""] =
      meta.split("|");
    return {
      id,
      name,
      domain,
      category,
      description,
      features: features.split("|"),
      tone: tone as IntegrationTone,
      connected: active === "1",
      color: color || undefined,
      icon: ICONS[id],
    };
  },
);

export const DEFAULT_INTEGRATION_PICKER_DATA: IntegrationPickerData = {
  appName: DEFAULT_APP_NAME,
  integrations: DEFAULT_INTEGRATIONS,
};

export const DEFAULT_INTEGRATION_PICKER_LABELS: IntegrationPickerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "集成目录",
  contextPill: "集成目录",
  backAria: "返回上一级",
  searchPlaceholder: "搜索集成...",
  searchAria: "搜索集成服务",
  listAria: "集成服务列表",
  connectedGroup: "已连接",
  availableGroup: "可接入",
  connectedBadge: "已连接",
  noMatches: (query) => `未找到匹配“${query}”的集成`,
  emptySelection: "选择一项集成以查看连接能力",
  exploreAction: "查看集成详情",
  connectAction: "连接集成",
  disconnectAction: "断开连接",
  toggleAria: (name) => `切换 ${name} 连接状态`,
  connectedCount: (connected, total) => `已连接 ${connected} / ${total} 项`,
  moveHint: "移动",
  switchHint: "切换",
};

export function filterIntegrations(
  items: readonly IntegrationItem[],
  query: string,
): IntegrationItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.domain.toLowerCase().includes(q),
  );
}

export function partitionIntegrationGroups(
  items: readonly IntegrationItem[],
  initialGroups: ReadonlyMap<string, boolean>,
) {
  const connectedItems: IntegrationItem[] = [];
  const availableItems: IntegrationItem[] = [];
  for (const item of items) {
    if (initialGroups.get(item.id) ?? Boolean(item.connected)) connectedItems.push(item);
    else availableItems.push(item);
  }
  return { connectedItems, availableItems, flatVisible: [...connectedItems, ...availableItems] };
}
