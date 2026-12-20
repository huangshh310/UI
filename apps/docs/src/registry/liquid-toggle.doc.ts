/**
 * Liquid Toggle 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const LIQUID_TOGGLE_DOC: ComponentDoc = {
  slug: "liquid-toggle",
  name: "Liquid Toggle",
  description: "滑块移动时像液滴一样拉长、到位后回弹成圆形的开关。",
  category: "forms",
  registryName: "liquid-toggle",
  usage: `import { LiquidToggle } from "@/components/ui/liquid-toggle";

export function Demo() {
  const [enabled, setEnabled] = useState(false);
  return (
    <LiquidToggle
      tone="emerald"
      aria-label="推送通知"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "liquid-toggle-basic",
      name: "液滴开关",
      description: "切换时滑块沿移动方向拉伸。",
      file: "liquid-toggle/basic.tsx",
    },
    {
      slug: "controlled",
      name: "受控状态卡片开关",
      description: "以受控方式绑定开关状态，实时同步右侧文本与可访问标签。",
      file: "liquid-toggle/controlled.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "三档尺寸、语义色调与微描边轨道",
      description:
        "对比 sm / md / lg 尺寸、primary / signal / emerald / destructive 色调及 subtle 轨道。",
      file: "liquid-toggle/variants.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "checked", type: "boolean", defaultValue: "-", description: "受控的开关状态。" },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控时的初始状态。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "-",
      description: "状态变化时调用。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "开关尺寸，滑块行程自动按尺寸比例匹配。",
    },
    {
      name: "tone",
      type: '"signal" | "primary" | "emerald" | "destructive"',
      defaultValue: '"signal"',
      description: "开启状态的语义色调。",
    },
    {
      name: "variant",
      type: '"filled" | "subtle"',
      defaultValue: '"filled"',
      description: "轨道材质：实底凹槽或细描边柔底。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用开关，不可聚焦与切换。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：保持可聚焦，但不响应切换（aria-readonly）。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "必填标记，写入 aria-required。",
    },
    {
      name: "invalid",
      type: "boolean",
      defaultValue: "false",
      description: "校验失败：显示警示描边并写入 aria-invalid；错误提示经 aria-describedby 关联。",
    },
  ],
  accessibility: [
    `语义上是 role="switch" 的按钮，空格与 Enter 切换。`,
    "没有可见标签时需要提供 aria-label。",
    "invalid 时以 aria-invalid 与警示描边同时提示，错误文案请通过 aria-describedby 关联。",
    "用户要求减少动态效果时滑块直接到位，不做形变。",
  ],
};
