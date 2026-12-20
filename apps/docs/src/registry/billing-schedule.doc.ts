import type { ComponentDoc } from "./registry.types";

export const BILLING_SCHEDULE_DOC: ComponentDoc = {
  slug: "billing-schedule",
  name: "Billing Schedule",
  category: "forms",
  registryName: "billing-schedule",
  createdAt: "2026-12-20",
  description:
    "可交互的阶段计费排期表单构建器，支持受控/非受控排期值、开始日期日历、持续周期、产品目录追加、重复频次、预付/后付时机、阶段折扣、最低承诺消费与实时总额计算。",
  usage: `import { useState } from "react";
import {
  BillingSchedule,
  type BillingCatalogItem,
  type BillingScheduleValue,
} from "@/components/ui/billing-schedule";

const catalog: BillingCatalogItem[] = [
  { name: "初始化部署费", repeat: "once", price: 4999 },
  { name: "平台企业版许可", repeat: "monthly", price: 1200 },
];

export function QuotePhaseField({ error }: { error?: string }) {
  const [schedule, setSchedule] = useState<BillingScheduleValue>({
    phase: "实施部署阶段",
    start: "2026-01-01",
    duration: "3m",
    lines: [],
  });

  return (
    <BillingSchedule
      title="创建计费排期"
      currency="$"
      catalog={catalog}
      value={schedule}
      onValueChange={setSchedule}
      required
      error={error}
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
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡与最低消费保底",
      description:
        "展示 Classic 托盘外观以及包含一次性部署费、后付月度许可、10% 阶段折扣与 $10,000 保底承诺的完整组合报价。",
      file: "billing-schedule/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "BillingScheduleValue",
      defaultValue: "—",
      description: "受控的排期值，包含 phase、start、duration 与 lines。",
    },
    {
      name: "defaultValue",
      type: "BillingScheduleDefaultValue",
      defaultValue: "空排期",
      description: "非受控模式的初始排期值。",
    },
    {
      name: "catalog",
      type: "readonly BillingCatalogItem[]",
      defaultValue: "—",
      description: "可供追加的产品目录项；省略或为空时不渲染「添加产品」按钮。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "卡片或 Classic 外托盘顶部的标题内容。",
    },
    {
      name: "currency",
      type: "string",
      defaultValue: '"$"',
      description: "价格输入与汇总金额展示使用的货币符号。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 简洁白卡或 Classic 灰底托盘嵌卡外观。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用所有输入框、选择器与操作按钮。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：禁止编辑字段并隐藏增删操作入口。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记排期字段必填并同步 aria-required。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "表单校验错误提示，传入时标记 aria-invalid 并以 role=alert 播报。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "按当前语言环境保留两位小数",
      description: "覆盖金额数值格式化。",
    },
    {
      name: "formatDate",
      type: "(iso: string) => string",
      defaultValue: "按当前语言环境展示中等日期格式",
      description: "覆盖 yyyy-mm-dd 日期展示格式。",
    },
    {
      name: "labels",
      type: "Partial<BillingScheduleLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖表头、按钮、日历、周期/频次/时机与汇总等全部内部文案。",
    },
    {
      name: "onValueChange",
      type: "(schedule: BillingScheduleValue) => void",
      defaultValue: "—",
      description: "阶段名称、日期、周期或任意计费行变更时回调最新排期快照。",
    },
  ],
  accessibility: [
    '计费明细采用语义化 <table aria-label="计费明细">，每个行内菜单按钮与价格输入框均声明关联行名的无障碍标签。',
    "开始日期日历采用原生 <dialog> 与周一优先 7 列网格，支持方向键、Home/End、PageUp/PageDown（配合 Shift 按年切换）及 Esc 关闭。",
    '底部总额区域声明 aria-live="polite"，外部 error 通过 role="alert" 与 aria-invalid / aria-describedby 关联播报。',
  ],
};
