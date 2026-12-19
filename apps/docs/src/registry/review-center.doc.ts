import { ReviewCenterBasic } from "@/demos/review-center/basic";
import { ReviewCenterClassic } from "@/demos/review-center/classic";
import type { ComponentDoc } from "./registry.types";

export const REVIEW_CENTER_DOC: ComponentDoc = {
  slug: "review-center",
  name: "Review Center",
  category: "ai",
  registryName: "review-center",
  createdAt: "2026-12-19",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "面向高吞吐人机协同审批的双栏工作台。队列按风险排序，支持筛选检索、代码 Diff、执行计划、结构化字段编辑、存疑批注、自定义拒绝原因与一键撤销。",
  usage: `import { ReviewCenter } from "@/components/ui/review-center";

export function Demo() {
  return (
    <ReviewCenter
      items={[
        {
          id: "refund-1",
          title: "订单 #4821 退款审批",
          agent: "客服助手",
          type: "退款审批",
          risk: "medium",
          confidence: 0.66,
          createdAt: Date.now() - 9 * 60_000,
          body: "已为您办理全额原路退款。",
        },
      ]}
      onDecide={(item, result) => console.log(item.id, result)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "风险优先队列与多类型提案",
      description:
        "覆盖多文件代码 Diff、SQL 迁移、执行步骤、可编辑退款字段、合同条款与消息草稿。支持检索、存疑批注轮询（F）、批准（A）、编辑（E）、拒绝（R）、跳过（S）与撤销（Z）。",
      file: "review-center/basic.tsx",
      Demo: ReviewCenterBasic,
    },
    {
      slug: "classic",
      name: "Classic · 存疑筛选与自定义理由",
      description: "采用分层卡片外观，默认过滤存疑项并自定义快捷拒绝理由。",
      file: "review-center/classic.tsx",
      Demo: ReviewCenterClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "readonly ReviewItem[]",
      defaultValue: "必填",
      description:
        "待审项数组，支持 files（多文件 Diff）、steps（执行步骤）、fields（结构化字段）与 body（文本或代码）。",
    },
    {
      name: "reviewed / total",
      type: "number",
      defaultValue: "0 / 自动",
      description: "此前已审数量与总计基数，顶部进度条与完成态文案基于此累加。",
    },
    {
      name: "sla / now",
      type: "number",
      defaultValue: "1800000 / 实时",
      description: "等待超时阈值（ms），达到 75% 变琥珀色、超过变红色。",
    },
    {
      name: "order / filter / defaultFilter",
      type: '"risk" | "oldest" | "given" / "all" | "high" | "unsure"',
      defaultValue: '"risk" / "all"',
      description: "队列排序策略与受控/非受控筛选态。",
    },
    {
      name: "searchable / lowConfidence",
      type: "boolean / number",
      defaultValue: "false / 0.7",
      description: "开启后在筛选条下提供检索框；置信度低于阈值的条目计入“存疑”。",
    },
    {
      name: "reasons",
      type: "readonly string[]",
      defaultValue: "4 项默认中文理由",
      description: "快捷拒绝理由列表（对应数字键 1–4），拒绝栏同时支持输入自定义原因。",
    },
    {
      name: "onDecide / onUndo / onSkip",
      type: "回调函数",
      defaultValue: "无",
      description:
        "分别在批准/拒绝、撤销与跳过时触发；编辑提交的 result 携带修改后的 text 或 fields。",
    },
    {
      name: "ref / surface",
      type: 'Ref<ReviewCenterHandle> / "clean" | "classic"',
      defaultValue: '无 / "clean"',
      description:
        "暴露 approve、reject、edit、setDraft、save、cancel、skip、next、previous、undo、peek、select 命令式方法。",
    },
  ],
  accessibility: [
    "焦点位于工作台内时支持 J/K 或方向键切换队列、A 批准、E 编辑、R 拒绝、S 跳过、F 轮询存疑批注、Z 撤销与 Esc 退出子模式。",
    "输入框内打字时屏蔽单键审批快捷键，避免误触；编辑态支持 Cmd/Ctrl+Enter 提交。",
    '队列、详情与代码 Diff 滚动区均支持键盘聚焦滚动，状态变更通过 aria-live="polite" 礼貌播报。',
  ],
};
