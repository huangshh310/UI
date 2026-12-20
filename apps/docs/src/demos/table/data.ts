/**
 * Table 示例数据。Table 只负责语义与呈现，行数据由使用者提供。
 */

export interface Invoice {
  id: string;
  customer: string;
  issuedAt: string;
  amount: number;
}

export const INVOICES: Invoice[] = [
  { id: "INV-2026-001", customer: "远山设计工作室", issuedAt: "2026-03-02", amount: 12800 },
  { id: "INV-2026-002", customer: "青梧科技", issuedAt: "2026-03-05", amount: 4600 },
  { id: "INV-2026-003", customer: "澄空物流", issuedAt: "2026-03-11", amount: 23500 },
  { id: "INV-2026-004", customer: "栖云文化", issuedAt: "2026-03-18", amount: 8900 },
  { id: "INV-2026-005", customer: "泊岸咨询", issuedAt: "2026-03-24", amount: 15200 },
];

export type MemberStatus = "online" | "busy" | "offline";

export const MEMBERS: { name: string; role: string; team: string; status: MemberStatus }[] = [
  { name: "林晚舟", role: "前端工程师", team: "控制台", status: "online" },
  { name: "沈知遥", role: "后端工程师", team: "计费", status: "busy" },
  { name: "顾清让", role: "产品经理", team: "控制台", status: "offline" },
  { name: "苏映雪", role: "视觉设计师", team: "品牌", status: "online" },
  { name: "陆既明", role: "SRE", team: "基础设施", status: "busy" },
];

export interface PurchaseItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export const PURCHASE_ITEMS: PurchaseItem[] = [
  { id: "SKU-1102", name: "降噪头戴耳机", unitPrice: 1299, quantity: 2 },
  { id: "SKU-2230", name: "机械键盘 87 键", unitPrice: 649, quantity: 1 },
  { id: "SKU-3358", name: "4K 便携显示器", unitPrice: 1899, quantity: 1 },
  { id: "SKU-4411", name: "人体工学椅", unitPrice: 2499, quantity: 1 },
];
