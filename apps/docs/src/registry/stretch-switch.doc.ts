/**
 * Stretch Switch 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const STRETCH_SWITCH_DOC: ComponentDoc = {
  slug: "stretch-switch",
  name: "Stretch Switch",
  description:
    "按压时滑块沿目标方向弹性拉伸、松手以弹簧物理回弹到位的开关，支持设置卡片、胶囊、设置行、三档尺寸、滑块微图标，以及受控 / 非受控、required 与错误提示。",
  category: "forms",
  registryName: "stretch-switch",
  usage: `import { useState } from "react";
import { StretchSwitch } from "@/components/ui/stretch-switch";

export function DeployPreviewSetting({ error }: { error?: string }) {
  const [enabled, setEnabled] = useState(true);
  return (
    <StretchSwitch
      variant="card"
      tone="signal"
      name="deployPreview"
      label="自动部署预览"
      description="每次合并后自动生成独立预览环境。"
      checked={enabled}
      onCheckedChange={setEnabled}
      required
      error={error}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "stretch-switch-basic",
      name: "按压拉伸开关",
      description: "结合按压拉伸物理弹簧反馈，展示 primary / signal / success 三种触感色调。",
      file: "stretch-switch/basic.tsx",
    },
    {
      slug: "variants",
      name: "多形态、尺寸与滑块微图标",
      description: "展示 sm / md / lg 尺寸、胶囊 pill、设置卡 card 与日夜滑块图标。",
      file: "stretch-switch/variants.tsx",
      directory: false,
    },
    {
      slug: "settings",
      name: "工作区偏好开关列表与禁用态",
      description: "在设置面板中组合 row 变体、图标徽章与组织策略锁定的禁用开关。",
      file: "stretch-switch/settings.tsx",
      directory: false,
    },
    {
      slug: "validation",
      name: "表单校验 · required 与错误提示",
      description: "受控开关配合 required 与 error：未开启即提交时显示错误并标记 aria-invalid。",
      file: "stretch-switch/validation.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: `"default" | "card" | "pill" | "row"`,
      defaultValue: `"default"`,
      description: "视觉形态：行内开关、独立设置卡、胶囊快捷开关或全宽设置行。",
    },
    {
      name: "size",
      type: `"sm" | "md" | "lg"`,
      defaultValue: `"md"`,
      description: "三档尺寸，拉伸距离按比例缩放。",
    },
    {
      name: "tone",
      type: `"primary" | "signal" | "success"`,
      defaultValue: `"primary"`,
      description: "开启态轨道色调。",
    },
    {
      name: "controlPosition",
      type: `"left" | "right"`,
      defaultValue: `"left"（card/row 默认 "right"）`,
      description: "开关相对标签文字的位置。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "开关标签；未提供时只渲染开关，需传 aria-label。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标签下方的补充说明。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "标签前置装饰图标。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "—",
      description: "标签旁的紧凑徽章。",
    },
    {
      name: "thumbIcon",
      type: "{ checked?: ReactNode; unchecked?: ReactNode }",
      defaultValue: "—",
      description: "滑块内部随状态切换的微图标。",
    },
    {
      name: "checked",
      type: "boolean",
      defaultValue: "—",
      description: "受控开启状态。",
    },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始开启状态。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用开关。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：保留焦点与读屏，但不可切换。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "参与原生表单校验的必填标记。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description:
        "校验错误：标记 aria-invalid，提供 label 时以 role=alert 显示在说明下方并经 aria-describedby 关联。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "原生表单字段名。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "开启时随表单提交的值。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "—",
      description: "无 label 时开关的无障碍名称。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "开启状态变化时触发。",
    },
  ],
  accessibility: [
    "内置标准 switch 无障碍角色，完整支持空格与回车切换及原生表单提交。",
    "error 时开关标记 aria-invalid，错误文案以 role=alert 播报并经 aria-describedby 关联到开关。",
    "用户要求减少动态效果时关闭拉伸形变与弹簧过渡，直接切换状态。",
  ],
};
