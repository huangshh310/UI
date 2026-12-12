/**
 * RollingNumber 的文档数据：示例清单、API 表格、可访问性说明。
 */
import RollingNumberBasicDemo from "@/demos/rolling-number/basic";
import type { ComponentDoc } from "./registry.types";

export const ROLLING_NUMBER_DOC: ComponentDoc = {
  slug: "rolling-number",
  name: "Rolling Number",
  description:
    "逐位垂直滚动的数字：每一位是独立的滚动列，内部 0–9 数字条按位移滚动；数值进位时高位自动补入新列，退位时低位列回收，适合计数、用量与积分等频繁变化的数值。",
  category: "display",
  registryName: "rolling-number",
  dependencies: [],
  usage: `import { RollingNumber } from "@/components/ui/rolling-number";

export function Example() {
  return <RollingNumber value={128} className="text-2xl font-semibold" />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "计数进位滚动",
      description:
        "点击按钮每次增加 7 次调用：99 滚动到 106 时百位列自动补入，每一位独立滚动归位。",
      file: "rolling-number/basic.tsx",
      Demo: RollingNumberBasicDemo,
    },
  ],
  api: [
    {
      name: "value",
      type: "number",
      defaultValue: "—",
      description: "展示的非负整数；小数取整、负值归零",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "整棵数字树 aria-hidden，滚动中间态不会进入读屏；需要播报数值时由外层文本或 aria-label 承载。",
    "prefers-reduced-motion 下取消滚动过渡，直接切换终态。",
  ],
};
