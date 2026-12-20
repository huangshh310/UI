/**
 * TokenInput 的文档数据：结构化上下文标签输入框与退格策略说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOKEN_INPUT_DOC: ComponentDoc = {
  slug: "token-input",
  name: "Token Input",
  description:
    "结构化上下文标签输入框，支持自然语言与原子化文件/技能胶囊内联混排编辑、光标触发插入及纯文本序列化；值支持受控与非受控，候选项与文案均由使用者提供。",
  category: "ai",
  registryName: "token-input",
  usage: `import { TokenInput, type TokenInputSegment } from "@/components/ui/token-input";
import { useState } from "react";

export function Example({ files, onSend }: { files: { path: string; name: string }[]; onSend: (text: string) => void }) {
  const [value, setValue] = useState<TokenInputSegment[]>([]);
  return (
    <TokenInput
      label="任务描述"
      required
      value={value}
      onValueChange={(next) => setValue(next)}
      onSubmit={(_, text) => onSend(text)}
      submitShortcut="enter"
      error={value.length === 0 ? "请输入任务描述" : undefined}
      triggers={[
        { char: "@", type: "file", items: files.map((f) => ({ value: f.path, label: f.name })) },
      ]}
      labels={{ triggerEmpty: "没有匹配的文件" }}
    />
  );
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "basic",
      name: "混合上下文胶囊编辑",
      description: "在提示词正文内联混排技能与文件胶囊，支持键入 @ / 实时插入并输出序列化纯文本。",
      file: "token-input/basic.tsx",
    },
    {
      slug: "deletion-modes",
      name: "退格键删除策略对比",
      description: "在整块删除、二次退格确认删除与还原为纯文本三种编辑手感之间切换。",
      file: "token-input/deletion-modes.tsx",
      directory: false,
    },
    {
      slug: "travel-composer",
      name: "C 端行程多语义胶囊输入器",
      description: "用晴空、琥珀与翡翠三色语义胶囊在自然语言中混排收藏夹、避坑偏好与日历目标。",
      file: "token-input/travel-composer.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "TokenInputSegment[]",
      defaultValue: "—",
      description: "受控的混合片段数组（字符串与 ContextToken 交替）。",
    },
    {
      name: "defaultValue",
      type: "TokenInputSegment[]",
      defaultValue: "—",
      description: "非受控的初始混合片段数组。",
    },
    {
      name: "triggers",
      type: "TokenTriggerSource[]",
      defaultValue: "—",
      description: "光标处呼出内联候选菜单并插入胶囊的触发规则，候选项由使用者提供。",
    },
    {
      name: "tokenDeletion",
      type: '"whole" | "select" | "revert"',
      defaultValue: '"whole"',
      description: "按下退格键遇到胶囊时的删除或还原行为。",
    },
    {
      name: "submitShortcut",
      type: '"enter" | "mod+enter"',
      defaultValue: "—",
      description: "提交快捷键。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见字段标签，同时作为编辑区的无障碍名称。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "编辑区占位文案。",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "—",
      description: "字段下方的辅助说明。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: '错误提示；提供时标记 aria-invalid 并以 role="alert" 播报。',
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "是否必填，标记 aria-required。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用编辑，同时隐藏胶囊删除按钮。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读，同时隐藏胶囊删除按钮。",
    },
    {
      name: "removable",
      type: "boolean",
      defaultValue: "true",
      description: "是否在胶囊右侧展示删除按钮。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，提交时携带序列化文本。",
    },
    {
      name: "variant",
      type: '"default" | "subtle"',
      defaultValue: '"default"',
      description: "外壳表面。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "底部工具栏插槽。",
    },
    {
      name: "labels",
      type: "Partial<TokenInputLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：placeholder、editor（默认无障碍名称）、triggerEmpty、removeToken。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.editor",
      description: "无可见 label 时编辑区的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式。",
    },
    {
      name: "onValueChange",
      type: "(value: TokenInputSegment[], serialized: string) => void",
      defaultValue: "—",
      description: "内容变化时回传结构化片段数组与纯文本序列化结果。",
    },
    {
      name: "onSubmit",
      type: "(value: TokenInputSegment[], serialized: string) => void",
      defaultValue: "—",
      description: "按下提交快捷键时回传结构化片段数组与纯文本序列化结果。",
    },
  ],
  accessibility: [
    "每个内联胶囊作为不可拆分的原子语义单元导航，聚焦或二次确认选中时通过辅助播报提示删除方式。",
    "编辑区以 label、aria-label 或 labels.editor 命名；required 与 error 分别映射为 aria-required 与 aria-invalid，错误文案以 role=alert 播报并经 aria-describedby 关联。",
    "胶囊删除按钮带有 labels.removeToken 生成的无障碍名称；禁用或只读时不渲染删除入口。",
  ],
};
