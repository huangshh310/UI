/**
 * ExtractionReview 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ExtractionReviewBasic } from "@/demos/extraction-review/basic";
import type { ComponentDoc } from "./registry.types";

export const EXTRACTION_REVIEW_DOC: ComponentDoc = {
  slug: "extraction-review",
  name: "Extraction Review",
  description:
    "核对智能体从邮件、发票与合同中抽取的字段。原文高亮与来源连线标明每个值的出处，可确认、纠错并把教训保存为失败案例。",
  category: "ai",
  registryName: "extraction-review",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { ExtractionReview, type FailureCase, type ReviewDoc } from "@/components/ui/extraction-review";

const docs: ReviewDoc[] = [
  {
    id: "order",
    short: "Broken lamp",
    title: "My order arrived broken",
    source: { name: "客服消息" },
    text: "Hey, my order #48213 arrived today and the glass lamp is cracked.",
    fields: [
      { id: "order_id", label: "order_id", type: "string", value: "48213", quote: "#48213" },
      { id: "customer_tier", label: "customer_tier", type: "enum", value: "gold",
        from: { source: "CRM", call: 'contacts.find("sam")', record: "Sam Ortega · Gold since 2023" } },
    ],
  },
];

export function Review() {
  return (
    <ExtractionReview
      docs={docs}
      model={{ id: "field-extractor", name: "Field extractor", subtitle: "Typed output" }}
      onSaveCase={(failureCase: FailureCase) => saveToAgentMemory(failureCase)}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "核对提取结果与纠错记忆",
      description:
        "三份文档按顺序填充字段并显示原文高亮、来源调用与右侧详情；确认正确或标记错误，保存的失败案例会进入底部列表并成为智能体后续查找的依据。",
      file: "extraction-review/basic.tsx",
      Demo: ExtractionReviewBasic,
    },
  ],
  api: [
    {
      name: "docs",
      type: "readonly ReviewDoc[]",
      defaultValue: "必填",
      description:
        "待核对的文档列表 { id, title, text, fields, short?, source?, meta? }；short 作为标签页名称，source 提供输入通道名称与图标。字段包含 id、label、type、value，原文来源字段提供 quote，外部查找字段提供 from。",
    },
    {
      name: "docs[].fields[].from",
      type: "FieldOrigin",
      defaultValue: "-",
      description:
        "外部系统来源 { source, logo?, call?, record? }：显示为 Looked up，并在详情中列出模型查找、调用表达式与返回记录。",
    },
    {
      name: "model",
      type: "ReviewModel",
      defaultValue: "必填",
      description: "执行抽取的智能体 { id, name, subtitle? }，头部与详情中的像素标记由 id 决定。",
    },
    {
      name: "cases",
      type: "readonly FailureCase[]",
      defaultValue: "[]",
      description:
        "已保存的失败案例 { id, field, source, wrong, right?, reason, lesson, logo?, avoided? }；列表中悬停可查看 lesson，缺失 avoided 时显示 New。",
    },
    {
      name: "reasons",
      type: "readonly ReviewReason[]",
      defaultValue: "Wrong record / Out of date / Misread",
      description:
        "纠错表单中的原因单选与教训生成函数 lesson(field, source)；未提供时使用内置三种原因。",
    },
    {
      name: "onSaveCase",
      type: "(failureCase: FailureCase, doc: ReviewDoc) => void",
      defaultValue: "-",
      description:
        "保存失败案例时触发，可将案例写入智能体记忆；组件会立即在列表顶部展示新案例并标记字段为 Marked wrong。",
    },
    {
      name: "initialDoc",
      type: "string",
      defaultValue: "第一份文档",
      description: "首次打开时选中的文档 id；找不到时回落到第一份文档。",
    },
    {
      name: "initialField",
      type: "string",
      defaultValue: "跟随字段填充",
      description:
        "首次打开时选中的字段 id；未提供时选择随字段依次填充移动，填充完成后停在最后一个字段。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "文档位于 aria-label 为 Documents 的导航列表中，以按钮呈现并用 aria-current 标出当前文档；标签页可横向滚动并居中。",
    "字段是带 aria-pressed 的按钮，名称包含字段名、值与来源；阅读中的字段禁用并显示骨架，右侧详情卡片通过 aria-live 播报变化。",
    "点击 Mark as wrong 打开带标签的正确值输入框和原因 radiogroup，默认按来源选择原因并实时预览教训；Escape 或 Cancel 关闭并将焦点还给 Mark as wrong，保存后焦点回到字段地图中的对应字段。",
    "失败案例列表可聚焦并上下滚动，每一行的 title 保存完整教训；长键名、值与调用省略显示并在悬停时给出完整文本，输入框聚焦仅加深边缘而键盘焦点环使用系统焦点样式。",
    '组件使用容器查询：低于 1060px 时详情卡片移到地图下方并隐藏跨列连线，低于 640px 时原文与字段卡片纵向堆叠，低于 480px 时失败案例仅保留次数。支持 prefers-reduced-motion 与 .dark / data-theme="dark" 双主题。',
  ],
};
