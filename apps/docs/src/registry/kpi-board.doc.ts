import type { ComponentDoc } from "./registry.types";

export const KPI_BOARD_DOC: ComponentDoc = {
  slug: "kpi-board",
  name: "KPI Board",
  description:
    "核心经营指标看板区块：顶部集成时间周期切换器，首行三张带迷你面积图与正反向涨跌徽章的趋势指标卡，次行支持细分维度过滤的双序列对比总览图与单品聚焦卡片，切换周期时全部数值平滑滚动过渡。",
  category: "blocks",
  registryName: "kpi-board",
  createdAt: "2026-12-24",
  usage: `import { KpiBoard, type KpiBoardDataset } from "@/components/ui/kpi-board";

export function Example({ data }: { data: KpiBoardDataset }) {
  return (
    <KpiBoard
      title="经营看板"
      data={data}
      ranges={[
        { id: "90d", label: "过去 90 天" },
        { id: "30d", label: "过去 30 天" },
      ]}
      segments={[
        { id: "all", label: "全部项目" },
        { id: "pro", label: "专业版" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 经营指标看板（默认）",
      description:
        "六列容器响应式网格：切换时间周期触发全部五张卡片数值平滑滚动与曲线更新，切换销售概览细分维度仅过滤总览双序列图。",
      file: "kpi-board/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与人民币格式化",
      description:
        "展示 Classic 20px 圆角显式边框、加粗无底色涨跌文字及自定义人民币货币格式化函数。",
      file: "kpi-board/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空指标提示与带重试回调的错误视图。",
      file: "kpi-board/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部数仓映射与受控周期",
      description: "通过 adapter 接入外部数仓快照响应，并演示外部按钮受控联动看板统计周期。",
      file: "kpi-board/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "KpiBoardDataset | TSource",
      defaultValue: "—",
      description: "按周期 ID 索引的指标数据集（含 stats、overview、focus）及可选外部适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉表面风格：clean 为微描边卡片与柔和涨跌胶囊，classic 为显式边框与 20px 圆角。",
    },
    {
      name: "ranges / range / defaultRange / onRangeChange",
      type: "KpiBoardOption[] / string / (id) => void",
      defaultValue: "首个周期",
      description: "顶栏时间周期下拉选项与受控/非受控周期状态。",
    },
    {
      name: "segments / segment / defaultSegment / onSegmentChange",
      type: "KpiBoardOption[] / string / (id) => void",
      defaultValue: "首个维度",
      description: "销售概览卡右上角细分维度筛选器，仅过滤总览双序列曲线与汇总值。",
    },
    {
      name: "compareLabel / currentLabel / previousLabel",
      type: "string",
      defaultValue: '"较上一周期" / "本周期" / "上一周期"',
      description: "涨跌幅后缀文案、对比浮层与聚焦卡底部图例标签。",
    },
    {
      name: "formatMoney",
      type: "(value: number) => string",
      defaultValue: "USD 格式化",
      description: "自定义金额型指标与对比提示的格式化函数。",
    },
    {
      name: "icon / setup / action",
      type: "ReactNode / KpiBoardAction",
      defaultValue: "—",
      description: "聚焦卡顶部产品图标、右上角配置动作按钮与底部全宽分析跳转按钮。",
    },
  ],
  accessibility: [
    "周期与细分维度选择器采用 role='menu' 与 role='menuitemradio'，支持方向键、Home/End 与 Escape 键盘导航及焦点回退。",
    "全部五张趋势图均内置全覆层原生 range 滑块，支持 ArrowLeft / ArrowRight / Home / End / Escape 逐日巡检；聚焦卡通过 sr-only live 区域播报单日数值。",
    "涨跌徽章同时包含三角方向符、语义色与读屏方向文字，并完整遵循 prefers-reduced-motion。",
  ],
};
