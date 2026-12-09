/**
 * ColorPicker 的文档数据：多色彩空间拾色器、OKLCH 色域画布与无障碍说明。
 */
import ColorPickerAlphaPresetsDemo from "@/demos/color-picker/alpha-presets";
import { ColorPickerBasic } from "@/demos/color-picker/basic";
import { ColorPickerOklch } from "@/demos/color-picker/oklch";
import ColorPickerPopoverTriggerDemo from "@/demos/color-picker/popover-trigger";
import ColorPickerTokenPreviewDemo from "@/demos/color-picker/token-preview";
import type { ComponentDoc } from "./registry.types";

export const COLOR_PICKER_DOC: ComponentDoc = {
  slug: "color-picker",
  name: "Color Picker",
  description:
    "多色彩空间拾色器，支持二维色盘、OKLCH 色域画布、色相与不透明度滑轨、弹层触发、键盘导航预设色板及 CSS 色值输入。",
  category: "forms",
  registryName: "color-picker",
  dependencies: ["@ui-sdk/react@0.1.0-beta.13", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ColorPicker } from "@/components/ui/color-picker";

export function Example() {
  return <ColorPicker label="主题色" defaultValue="#7a5ee4" />;
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "basic",
      name: "品牌色盘与预设色板",
      description: "支持二维饱和度/明度拖拽、色相滑轨、CSS 色值输入校验回退与预设色块快速切换。",
      file: "color-picker/basic.tsx",
      Demo: ColorPickerBasic,
    },
    {
      slug: "popover-trigger",
      name: "弹层触发取色胶囊",
      description: "结合 Popover 在紧凑工具栏中按需呼出拾色面板，实时同步胶囊色块与 HEX 值。",
      file: "color-picker/popover-trigger.tsx",
      Demo: ColorPickerPopoverTriggerDemo,
      directory: false,
    },
    {
      slug: "token-preview",
      name: "实时主题色卡联动",
      description: "将选定颜色实时注入右侧预览卡片与透明色阶条，直观校验品牌 Token 效果。",
      file: "color-picker/token-preview.tsx",
      Demo: ColorPickerTokenPreviewDemo,
      directory: false,
    },
    {
      slug: "alpha-presets",
      name: "矿釉色卡与透明通道",
      description: '切换 space="hsl" 并开启 showAlpha，搭配矿釉色板调试半透明叠色。',
      file: "color-picker/alpha-presets.tsx",
      Demo: ColorPickerAlphaPresetsDemo,
      directory: false,
    },
    {
      slug: "oklch",
      name: "OKLCH 色域画布与通道输入",
      description:
        "逐像素绘制 sRGB 可显示色域曲面，搭配不透明度滑轨与 L / C / H / A 四通道数值微调。",
      file: "color-picker/oklch.tsx",
      Demo: ColorPickerOklch,
      directory: false,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: "string",
      defaultValue: '"#7a5ee4"',
      description: "受控或非受控 CSS 颜色字符串",
    },
    {
      name: "space / format",
      type: '"hsv" | "hsl" | "srgb" | "oklch" / "hex" | "hsl" | "srgb" | "oklch"',
      defaultValue: '"hsv" / "hex"',
      description: "色盘编辑色彩空间与输出字符串格式",
    },
    {
      name: "showAlpha / showChannelInputs / showInput",
      type: "boolean",
      defaultValue: "false / false / true",
      description: "控制不透明度滑轨、数值通道输入与底部 CSS 输入栏显隐",
    },
    {
      name: "presets / presetsLabel",
      type: "string[] / string",
      defaultValue: '— / "预设色板"',
      description: "底部可键盘方向键切换的预设颜色列表及其无障碍分组名称",
    },
  ],
  accessibility: [
    "二维色盘拇指与各通道滑轨遵循 WAI-ARIA slider 模式，支持方向键单步微调与 Shift+方向键十倍步进。",
    "预设色板采用单一 Tab 停靠点的 listbox 模式，输入框遇到非法色值按 Enter 或 Escape 自动安全还原。",
  ],
};
