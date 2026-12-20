import PlanUsageMeterBasicDemo from "@/demos/plan-usage-meter/basic";
import PlanUsageMeterClassicDemo from "@/demos/plan-usage-meter/classic";
import type { ComponentDoc } from "./registry.types";

export const PLAN_USAGE_METER_DOC: ComponentDoc = {
  slug: "plan-usage-meter",
  name: "Usage Meter",
  description:
    "套餐配额与分类消耗计量卡，支持多周期切换、分段堆叠进度条、每日消耗柱状趋势图、附属资源限额（含无限斜纹轨道）及预警/超限状态联动。",
  category: "commerce",
  registryName: "plan-usage-meter",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { PlanUsageMeter } from "@/components/ui/plan-usage-meter";

<PlanUsageMeter
  title="套餐额度用量"
  plan="Pro 团队版"
  total={50000}
  used={[{ label: "代码生成", value: 21400 }]}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 周期切换、每日趋势与限额卡",
      description:
        'surface="clean" 风格：切换本月（正常+每日趋势）、上月（100% 达上限触发红色警示与补充额度按钮）与近 7 天（精简模式）。',
      file: "plan-usage-meter/basic.tsx",
      Demo: PlanUsageMeterBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 达上限警示与柔和托盘表面",
      description:
        'surface="classic" 风格：外层托盘表面呈现 100% 超限状态与附属资源限额网格（含无限席位斜纹轨道）。',
      file: "plan-usage-meter/classic.tsx",
      Demo: PlanUsageMeterClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "total / used",
      type: "number / PlanUsageCategory[]",
      defaultValue: "必填",
      description: "总配额上限与按业务分类的消耗项数组。",
    },
    {
      name: "periods / period / onPeriodChange",
      type: "PlanUsagePeriod[] / string / (id: string) => void",
      defaultValue: "—",
      description: "统计周期选项及切换回调。",
    },
    {
      name: "daily / limits / resetAt",
      type: "PlanUsageDay[] / PlanUsageLimit[] / Date | string | number",
      defaultValue: "—",
      description: "每日消耗柱状图（未来日期传 null）、附属资源限额与重置时间。",
    },
    {
      name: "warnAt / onUpgrade / upgradeLabel / topUpLabel",
      type: "number / (state) => void / string / string",
      defaultValue: '0.8 / — / "升级方案" / "补充额度"',
      description: "预警阈值比例及底部行动按钮回调与文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "周期切换组使用 fieldset + aria-pressed，分段堆叠条与每日趋势柱条均带完整 aria-label 读数。",
    "超限状态除颜色外同时显示圆点与「已达上限」文字标识，符合 WCAG 非纯色传达准则。",
  ],
};
