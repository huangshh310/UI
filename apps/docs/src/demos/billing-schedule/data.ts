import type { BillingCatalogItem, BillingScheduleDefaultValue } from "@matt-ui/motion";

export function formatZhDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${Number(year)}年${Number(month)}月${Number(day)}日`;
}

export const ENTERPRISE_CATALOG: readonly BillingCatalogItem[] = [
  { name: "初始化部署费", repeat: "once", price: 4999 },
  { name: "平台企业版许可", repeat: "monthly", price: 1200 },
  { name: "高级技术支持", repeat: "monthly", price: 350 },
  { name: "扩展席位（10 席）", repeat: "monthly", price: 240 },
  { name: "上线培训工作坊", repeat: "once", price: 1500 },
];

export const BASIC_SCHEDULE: BillingScheduleDefaultValue = {
  phase: "实施部署阶段",
  start: "2026-01-01",
  duration: "milestone",
  lines: [
    {
      id: "line-setup",
      kind: "product",
      name: "初始化部署费",
      repeat: "once",
      price: 4999,
      billed: "advance",
    },
  ],
};

export const CLASSIC_SCHEDULE: BillingScheduleDefaultValue = {
  phase: "上线推广阶段",
  start: "2026-02-15",
  duration: "3m",
  lines: [
    {
      id: "c-setup",
      kind: "product",
      name: "初始化部署费",
      repeat: "once",
      price: 4999,
      billed: "advance",
    },
    {
      id: "c-license",
      kind: "product",
      name: "平台企业版许可",
      repeat: "monthly",
      price: 1200,
      billed: "arrears",
    },
    { id: "c-discount", kind: "discount", percent: 10 },
    { id: "c-min", kind: "minimum", amount: 10000 },
  ],
};
