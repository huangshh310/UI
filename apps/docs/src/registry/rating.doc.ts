/**
 * Rating 的文档数据：示例清单、API 表格、可访问性说明。
 */
import RatingBasicDemo from "@/demos/rating/basic";
import RatingInteractiveDemo from "@/demos/rating/interactive";
import RatingAiAnswerDemo from "@/demos/rating/ai-answer";
import type { ComponentDoc } from "./registry.types";

export const RATING_DOC: ComponentDoc = {
  slug: "rating",
  name: "Rating",
  description:
    "星级评分输入与展示：覆盖层宽度裁切实现分数填充，滑杆键盘模型支持半星步进，隐藏 input 参与原生表单提交，支持只读与禁用。",
  category: "forms",
  registryName: "rating",
  dependencies: ["class-variance-authority", "@base-ui/react"],
  usage: `import { Rating } from "@/components/ui/rating";
import { useState } from "react";

export function Demo() {
  const [value, setValue] = useState(2.5);
  return <Rating value={value} onValueChange={setValue} step={0.5} showValue />;
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "分数填充",
      description: "只读展示的分数评分：填充宽度按小数值精确裁切，不受交互步进取整影响。",
      file: "rating/basic.tsx",
      Demo: RatingBasicDemo,
    },
    {
      slug: "interactive",
      name: "可交互评分",
      description: "半星精度的受控输入：指针横向比例换算候选值，键盘方向键按 step 步进。",
      file: "rating/interactive.tsx",
      Demo: RatingInteractiveDemo,
    },
    {
      slug: "ai-answer",
      name: "AI 回答质量反馈",
      description: "在一条摘要回答下方收集 1–5 星反馈，分值实时回写提示文案。",
      file: "rating/ai-answer.tsx",
      Demo: RatingAiAnswerDemo,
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
      name: "onValueChange",
      type: "(value: number) => void",
      defaultValue: "—",
      description: "用户交互触发的值变更回调，按 step 对齐",
    },
  ],
  accessibility: [
    "可交互态遵循 WAI-ARIA slider 模型：单焦点容器，方向键按 step 步进、Home/End 跳到两端，aria-valuetext 携带分值文本。",
    "只读态渲染 img 角色并以 aria-label 报出分值；禁用态降低透明度且不参与表单提交。",
  ],
};
