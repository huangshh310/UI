import { BillingScheduleBasic } from "@/demos/billing-schedule/basic";
import { BillingScheduleClassic } from "@/demos/billing-schedule/classic";
import type { ComponentDoc } from "./registry.types";

export const BILLING_SCHEDULE_DOC: ComponentDoc = {
  slug: "billing-schedule",
  name: "Billing Schedule",
  category: "forms",
  registryName: "billing-schedule",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "可交互的阶段计费排期构建器，支持开始日期日历、持续周期、产品目录追加、重复频次、预付/后付时机、阶段折扣、最低承诺消费与实时首期/阶段总额计算。",
  usage: `import { BillingSchedule } from "@/components/ui/billing-schedule";

export function Demo() {
  return (
    <BillingSchedule
      title="创建计费排期"
      phase="实施部署阶段"
      currency="$"
      defaultStart="2026-01-01"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 阶段计费排期构建器",
      description:
        "支持行内编辑阶段名称、选择开始日期与周期、从目录追加产品、调整重复周期与预付/后付时机，并实时汇总首期账单与阶段总额。",
      file: "billing-schedule/basic.tsx",
      Demo: BillingScheduleBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡与最低消费保底",
      description:
        "展示 Classic 托盘外观以及包含一次性部署费、后付月度许可、10% 阶段折扣与 $10,000 保底承诺的完整组合报价。",
      file: "billing-schedule/classic.tsx",
      Demo: BillingScheduleClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "title",
      type: "string",
      defaultValue: '"创建计费排期"',
      description: "卡片或 Classic 外托盘顶部的标题文案。",
    },
    {
      name: "phase",
      type: "string",
      defaultValue: '"实施部署阶段"',
      description: "初始阶段名称，用户可在摘要行内直接点击编辑。",
    },
    {
      name: "currency",
      type: "string",
      defaultValue: '"$"',
      description: "价格输入与汇总金额展示使用的货币符号。",
    },
    {
      name: "catalog",
      type: "readonly BillingCatalogItem[]",
      defaultValue: "5 项内置企业目录",
      description: "点击「添加产品」后展示的产品目录项（含名称、默认重复频次与单价）。",
    },
    {
      name: "defaultLines",
      type: "readonly BillingScheduleLineInput[]",
      defaultValue: "1 项初始化部署费",
      description: "初始计费行数组，支持产品行、阶段折扣行与最低承诺消费行。",
    },
    {
      name: "defaultStart / defaultDuration",
      type: 'string / "milestone" | "1m" | "3m" | "6m" | "12m"',
      defaultValue: '"2026-01-01" / "milestone"',
      description:
        "初始开始日期（yyyy-mm-dd）与持续周期，非里程碑周期自动按包含起止日的日历规则计算结束日期。",
    },
    {
      name: "onChange",
      type: "(schedule: BillingScheduleValue) => void",
      defaultValue: "—",
      description: "阶段名称、日期、周期或任意计费行变更时回调最新排期快照。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 简洁白卡或 Classic 灰底托盘嵌卡外观。",
    },
  ],
  accessibility: [
    '计费明细采用语义化 <table aria-label="计费明细">，每个行内菜单按钮与价格输入框均声明关联行名的无障碍标签。',
    "开始日期日历采用原生 <dialog> 与周一优先 7 列网格，支持方向键、Home/End、PageUp/PageDown（配合 Shift 按年切换）及 Esc 关闭。",
    '底部总额区域声明 aria-live="polite"，价格、折扣或保底条件变化时向辅助技术播报更新。',
  ],
};
