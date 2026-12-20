import TokenForecastBasicDemo from "@/demos/token-forecast/basic";
import TokenForecastClassicDemo from "@/demos/token-forecast/classic";
import type { ComponentDoc } from "./registry.types";

export const TOKEN_FORECAST_DOC: ComponentDoc = {
  slug: "token-forecast",
  name: "Token Forecast",
  description:
    "历史用量与未来预测趋势图，支持历史实线、中位数预测虚线、大概率/可能双层置信区间扇形带、里程碑事件锚点标记及交互式十字准星读数。",
  category: "charts",
  registryName: "token-forecast",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { TokenForecast } from "@/components/ui/token-forecast";

<TokenForecast
  title="月度 Token 消耗预测"
  points={points}
  events={events}
  unit="M tokens"
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双层置信扇形与周期切换",
      description:
        'surface="clean" 风格：支持 6 个月 / 12 个月窗口切换，沿图表移动鼠标或切换焦点可实时查看历史实测值与预测上下界区间。',
      file: "token-forecast/basic.tsx",
      Demo: TokenForecastBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与里程碑事件锚点",
      description:
        'surface="classic" 风格：外层柔和托盘包裹内层图表画布，顶部展示模型切换与任务批处理等关键事件标记。',
      file: "token-forecast/classic.tsx",
      Demo: TokenForecastClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "title / points",
      type: "string / ForecastPoint[]",
      defaultValue: "必填",
      description: "图表标题与时间序列点（历史 value、预测中位数 forecast 与置信区间 low/high）。",
    },
    {
      name: "events",
      type: "ForecastEvent[]",
      defaultValue: "—",
      description: "叠加在时间轴上的里程碑事件图标与标签。",
    },
    {
      name: "periods / period / onPeriodChange",
      type: "ForecastPeriodOption[] / string / (id: string) => void",
      defaultValue: "—",
      description: "时间跨度切换选项及受控回调。",
    },
    {
      name: "unit / format",
      type: "string / (n: number) => string",
      defaultValue: "—",
      description: "数值单位与 Y 轴/浮层格式化函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "时间周期切换采用 fieldset 与 aria-pressed 按钮组，图例与数值栏均为语义文本。",
    "SVG 绘图使用等比例 viewBox，并在窄屏下自动维持完整可视区域不产生横向溢出。",
  ],
};
