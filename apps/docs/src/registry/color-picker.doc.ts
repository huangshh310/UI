/**
 * ColorPicker 的文档数据：多色彩空间拾色器、OKLCH 色域画布与无障碍说明。
 */
import type { ComponentDoc } from "./registry.types";

export const COLOR_PICKER_DOC: ComponentDoc = {
  slug: "color-picker",
  name: "Color Picker",
  description:
    "多色彩空间拾色器，支持二维色盘、OKLCH 色域画布、色相与不透明度滑轨、弹层触发、键盘导航预设色板及 CSS 色值输入。",
  category: "forms",
  registryName: "color-picker",
  usage: `import { useState } from "react";
import { ColorPicker } from "@/components/ui/color-picker";

export function Example() {
  const [color, setColor] = useState("#7a5ee4");
  return (
    <ColorPicker
      label="主题色"
      name="accent"
      required
      value={color}
      onValueChange={setColor}
      onValueCommit={(value) => saveTheme({ accent: value })}
      labels={{ presets: "品牌色板" }}
      presets={["#7a5ee4", "#10b981", "#f59e0b"]}
    />
  );
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "basic",
      name: "品牌色盘与预设色板",
      description: "支持二维饱和度/明度拖拽、色相滑轨、CSS 色值输入校验回退与预设色块快速切换。",
      file: "color-picker/basic.tsx",
    },
    {
      slug: "popover-trigger",
      name: "弹层触发取色胶囊",
      description: "结合 Popover 在紧凑工具栏中按需呼出拾色面板，实时同步胶囊色块与 HEX 值。",
      file: "color-picker/popover-trigger.tsx",
      directory: false,
    },
    {
      slug: "token-preview",
      name: "实时主题色卡联动",
      description: "将选定颜色实时注入右侧预览卡片与透明色阶条，直观校验品牌 Token 效果。",
      file: "color-picker/token-preview.tsx",
      directory: false,
    },
    {
      slug: "alpha-presets",
      name: "矿釉色卡与透明通道",
      description: '切换 space="hsl" 并开启 showAlpha，搭配矿釉色板调试半透明叠色。',
      file: "color-picker/alpha-presets.tsx",
      directory: false,
    },
    {
      slug: "oklch",
      name: "OKLCH 色域画布与通道输入",
      description:
        "逐像素绘制 sRGB 可显示色域曲面，搭配不透明度滑轨与 L / C / H / A 四通道数值微调。",
      file: "color-picker/oklch.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控 CSS 颜色字符串。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '"#7a5ee4"',
      description: "非受控初始 CSS 颜色字符串。",
    },
    {
      name: "space",
      type: '"hsv" | "hsl" | "srgb" | "oklch"',
      defaultValue: '"hsv"',
      description: "色盘编辑色彩空间。",
    },
    {
      name: "format",
      type: '"hex" | "hsl" | "srgb" | "oklch"',
      defaultValue: '"hex"',
      description: "输出色值字符串格式。",
    },
    {
      name: "gamut",
      type: '"srgb" | "p3" | false',
      defaultValue: '"srgb"',
      description: "色域边界裁剪策略。",
    },
    {
      name: "showAlpha",
      type: "boolean",
      defaultValue: "false",
      description: "显示不透明度滑轨。",
    },
    {
      name: "showInput",
      type: "boolean",
      defaultValue: "true",
      description: "显示底部色块预览与 CSS 色值输入框。",
    },
    {
      name: "showChannelInputs",
      type: "boolean",
      defaultValue: "false",
      description: "显示数值通道输入框。",
    },
    {
      name: "showEyeDropper",
      type: "boolean",
      defaultValue: "false",
      description: "显示屏幕吸管取色按钮。",
    },
    {
      name: "presets",
      type: "string[]",
      defaultValue: "—",
      description: "底部可方向键切换的预设颜色列表。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标题，同时作为分组的可访问名称。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "—",
      description: "无可见标题时的分组可访问名称。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，经隐藏输入提交。",
    },
    {
      name: "form",
      type: "string",
      defaultValue: "—",
      description: "关联的表单 id。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用全部交互。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可聚焦但不可修改。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误提示，渲染为 role=alert 并经 aria-describedby 关联。",
    },
    {
      name: "labels",
      type: "Partial<ColorPickerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖色盘、滑轨、输入框、吸管、通道与预设色板等内部无障碍文案。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "拖拽或按键过程中的实时色值回调。",
    },
    {
      name: "onValueCommit",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "交互结束或回车提交时的色值确认回调。",
    },
  ],
  accessibility: [
    "二维色盘拇指与各通道滑轨遵循 WAI-ARIA slider 模式，支持方向键单步微调与 Shift+方向键十倍步进。",
    "预设色板采用单一 Tab 停靠点的 listbox 模式，输入框遇到非法色值按 Enter 或 Escape 自动安全还原。",
    "全部内部无障碍名称可经 labels 本地化；error 以 role=alert 播报并经 aria-describedby 关联到拾色器分组。",
  ],
};
