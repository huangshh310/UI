import type { ComponentDoc } from "./registry.types";

export const INVOICE_CREDIT_DOC: ComponentDoc = {
  slug: "invoice-credit",
  name: "Invoice & Credit Note",
  description:
    "发票与贷项通知单双纸张叠层交互区块：支持平滑物理切页、分组明细表、逐行勾选与贷记金额边界钳制、实时税额重算、签发锁定与重新编辑。",
  category: "blocks",
  registryName: "invoice-credit",
  createdAt: "2026-12-24",
  usage: `import { InvoiceCredit, type InvoiceCreditData } from "@/components/ui/invoice-credit";

const data: InvoiceCreditData = {
  seller: { name: "流明云算科技有限公司", lines: ["上海市浦东新区张江高科技园区 48 号"] },
  buyer: { name: "北风国际物流有限公司", lines: ["汉堡港仓储区 12 号"] },
  invoiceNo: "INV-2041",
  creditNo: "CN-0117",
  invoiceDate: "2026-10-01",
  dueDate: "2026-10-31",
  period: "2026-09-01 至 2026-09-30",
  currency: "USD",
  lines: [
    { id: "growth", name: "成长版订阅套餐", qty: 1, rate: 1250, tax: 0.2 },
    { id: "seats", name: "增购成员席位", qty: 12, rate: 40, tax: 0.2 },
    { id: "api", name: "API 调用量（每千次）", qty: 18420, rate: 0.42, tax: 0.2, group: "按量计费" },
  ],
};

export function Example() {
  return <InvoiceCredit data={data} onIssue={(credits, total) => console.log(credits, total)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简双纸张叠层（默认）",
      description:
        "点击顶部切换器、开具贷项或蓝色单号即可在发票与贷项通知单间平滑叠层切换，支持逐行调整贷记金额并签发。",
      file: "invoice-credit/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 托盘卡片与贷项编辑态",
      description:
        "以 Classic 托盘变体默认展开贷项通知单视图，展示行勾选、金额边界校验、签发锁定与编辑解锁流程。",
      file: "invoice-credit/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空明细提示与带重试操作的错误视图。",
      file: "invoice-credit/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入外部账单与人民币口径",
      description: "通过 adapter 将外部计费接口结构映射为 InvoiceCreditData 并切换人民币币种。",
      file: "invoice-credit/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "InvoiceCreditData | TSource",
      defaultValue: "—",
      description: "开票双方信息、单据编号与日期、币种及明细行数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => InvoiceCreditData",
      defaultValue: "—",
      description: "将外部业务计费数据结构转换为 InvoiceCreditData。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格变体：clean 为轻盈极简双纸张，classic 为带外层灰底托盘与嵌套卡片的经典样式。",
    },
    {
      name: "activeTab / defaultTab",
      type: '"invoice" | "credit"',
      defaultValue: '"invoice"',
      description: "受控或非受控的当前前景单据视图。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据加载状态；省略时按 lines 是否为空自动推导。",
    },
    {
      name: "onTabChange",
      type: "(tab: 'invoice' | 'credit') => void",
      defaultValue: "—",
      description: "切换发票与贷项通知单时触发。",
    },
    {
      name: "onDownloadPdf",
      type: "(doc: 'invoice' | 'credit') => void",
      defaultValue: "—",
      description: "点击 PDF 按钮时触发，参数为当前激活单据类型。",
    },
    {
      name: "onIssue",
      type: "(credits: Record<string, number>, total: number) => void",
      defaultValue: "—",
      description: "签发贷项通知单时触发，回调各行贷记金额及含税总计。",
    },
  ],
  accessibility: [
    "顶部切换栏实现 tablist 与 roving tabindex，支持方向键、Home 与 End 键切换；背景隐藏纸张同时设置 aria-hidden 与 inert 防止焦点穿透。",
    "点击开具贷项或关联发票编号跳页时自动将焦点移至目标 tab；签发与重新编辑切换时自动交接焦点至动作按钮。",
    "每行贷记勾选采用原生 checkbox 并具备扩展点击热区，金额输入框提供 Enter 确认、Escape 撤销与边界钳制，全面遵守 prefers-reduced-motion。",
  ],
};
