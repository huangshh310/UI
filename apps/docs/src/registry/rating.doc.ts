/**
 * Rating 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const RATING_DOC: ComponentDoc = {
  slug: "rating",
  name: "Rating",
  description:
    "星级评分输入与展示：覆盖层宽度裁切实现分数填充，滑杆键盘模型支持半星步进，隐藏 input 参与原生表单提交，支持只读与禁用。",
  category: "forms",
  registryName: "rating",
  usage: `import { Rating } from "@/components/ui/rating";
import { useState } from "react";

export function Demo() {
  const [value, setValue] = useState(0);
  return (
    <Rating
      value={value}
      onValueChange={setValue}
      step={0.5}
      showValue
      required
      error={value === 0 ? "请给出评分" : undefined}
      formatValue={(v) => \`\${v.toFixed(1)} 分\`}
      labels={{ label: "回答质量" }}
    />
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "分数填充",
      description: "只读展示的分数评分：填充宽度按小数值精确裁切，不受交互步进取整影响。",
      file: "rating/basic.tsx",
    },
    {
      slug: "interactive",
      name: "可交互评分",
      description: "半星精度的受控输入：指针横向比例换算候选值，键盘方向键按 step 步进。",
      file: "rating/interactive.tsx",
    },
    {
      slug: "ai-answer",
      name: "AI 回答质量反馈",
      description: "在一条摘要回答下方收集 1–5 星反馈，分值实时回写提示文案。",
      file: "rating/ai-answer.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "number",
      defaultValue: "—",
      description: "受控分值；小数按填充宽度精确呈现",
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "0",
      description: "非受控初始值",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "1",
      description: "交互步进精度：1 整星 / 0.5 半星 / 0.1 十分位",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "5",
      description: "最大分值（星星数量）",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读展示：渲染 img 角色，不响应指针与键盘",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名；可交互时同步隐藏 input 参与原生提交",
    },
    {
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "在尾部显示一位小数的数值文本",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用：不可交互、降低透明度且不参与表单提交",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "必填：轨道标记 aria-required",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误提示；渲染 role=alert 文案并经 aria-describedby 关联到轨道",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      defaultValue: '"default"',
      description: "尺寸规格",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "五角星",
      description: "自定义星形图标",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "一位小数",
      description: "覆盖尾部数值文本格式",
    },
    {
      name: "labels",
      type: "Partial<RatingLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认无障碍名称 label 与读数模板 valueText(value, max)",
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      defaultValue: "—",
      description: "用户交互触发的值变更回调，按 step 对齐",
    },
  ],
  accessibility: [
    "可交互态遵循 WAI-ARIA slider 模型：单焦点容器，方向键按 step 步进、Home/End 跳到两端，aria-valuetext 携带分值文本。",
    "只读态渲染 img 角色并以 aria-label 报出分值；禁用态降低透明度且不参与表单提交。",
    "默认名称「评分」与读数模板可经 labels 覆盖；required 标记 aria-required，error 以 role=alert 播报并关联到轨道。",
  ],
};
