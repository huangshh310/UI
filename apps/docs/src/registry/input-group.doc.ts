/**
 * InputGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const INPUT_GROUP_DOC: ComponentDoc = {
  slug: "input-group",
  name: "Input Group",
  description:
    "输入组合壳：前/后缀图标、文本、Kbd 与操作按钮装进同一个边框，焦点环与错误态由外壳统一呈现，支持整行工具区的评论/ prompt 组合形态。",
  category: "forms",
  registryName: "input-group",
  usage: `import { useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";

export function SearchField({ disabled }: { disabled?: boolean }) {
  const [query, setQuery] = useState("");
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        placeholder="搜索组件…"
        aria-label="搜索组件"
        value={query}
        onValueChange={setQuery}
        disabled={disabled}
      />
    </InputGroup>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "前缀图标与后缀文本附加件：附加区空白点击会把焦点交还输入控件。",
      file: "input-group/basic.tsx",
    },
    {
      slug: "actions",
      name: "操作按钮与快捷键",
      description: "复制按钮默认 type=button 防误提交，Kbd 提示与控件同处一个边框。",
      file: "input-group/actions.tsx",
    },
    {
      slug: "composer",
      name: "评论输入条与错误态",
      description: "block-end 整行工具区承载取消/发表操作；aria-invalid 时外壳整体转红。",
      file: "input-group/composer.tsx",
    },
  ],
  api: [
    {
      name: "align",
      type: '"inline-start" | "inline-end" | "block-start" | "block-end"',
      defaultValue: '"inline-start"',
      description: "InputGroupAddon 的附加区位置；block 对齐时外壳转为纵向堆叠",
    },
    {
      name: "size",
      type: '"xs" | "sm" | "icon-xs" | "icon-sm"',
      defaultValue: '"xs"',
      description: "InputGroupButton 的组内小尺寸规格",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "自定义外壳宽度与圆角；尺寸/变体由内部控件自身决定",
    },
  ],
  accessibility: [
    "附加区图标与文本不为控件命名：必须为 input/textarea 绑定可见标签或 aria-label。",
    "InputGroupButton 默认 type=button；需要提交表单时显式传入 type=submit。",
    "错误态依赖控件的 aria-invalid 属性冒到外壳；校验信息应同时以文本形式输出供屏幕阅读器读取。",
    "受控值、disabled、required、readOnly 直接设在 InputGroupInput / InputGroupTextarea 上；控件禁用时外壳与附加区同步弱化。",
  ],
};
