import type { ComponentDoc } from "./registry.types";

export const MISSION_TIMELINE_DOC: ComponentDoc = {
  slug: "mission-timeline",
  name: "Mission Timeline",
  description:
    "多智能体任务时间轴区块：顶部四态筛选栏、离开期间活动曲线、左下多泳道实时滚动任务时间轴与右下需你处理收件箱三区实时同步。",
  category: "blocks",
  registryName: "mission-timeline",
  createdAt: "2026-12-24",
  usage: `import { MissionTimeline, type MissionTimelineData } from "@/components/ui/mission-timeline";

export function Example({ data }: { data: MissionTimelineData }) {
  return (
    <MissionTimeline
      data={data}
      onApprove={(task) => console.log("approve", task.id)}
      onReject={(task) => console.log("reject", task.id)}
      onRetryTask={(task) => console.log("retry", task.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 多智能体任务时间轴（默认）",
      description:
        "7 名智能体在最近 30 分钟内的连续泳道与跨泳道交接连线，与顶部离开期间活动曲线及右侧需你处理收件箱三区实时联动。",
      file: "mission-timeline/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框卡片风格",
      description: "切换至 Classic 边框层次样式，呈现清晰边界的曲线面板、多泳道视图与收件箱卡片。",
      file: "mission-timeline/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 属性切换加载骨架、空数据提示与带重试回调的错误警告态。",
      file: "mission-timeline/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部数据适配与受控筛选",
      description:
        "通过 adapter 将外部接口快照映射为 MissionTimelineData，并与外部受控 filter 状态双向同步。",
      file: "mission-timeline/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "MissionTimelineData | TSource",
      defaultValue: "—",
      description: "任务时间轴数据源（智能体、泳道任务与离开期间事件）及可选外部接口适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "区块外观层次：clean 为细描边圆角卡片，classic 为显式边框大圆角卡片。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"任务时间轴"',
      description: "顶部二级标题文案，未传入时优先取 data.title，缺省使用默认中文标题。",
    },
    {
      name: "span",
      type: "number",
      defaultValue: "1800000",
      description: "泳道时间窗口长度（毫秒），默认展示最近 30 分钟。",
    },
    {
      name: "now / live",
      type: "number / boolean",
      defaultValue: "data.now / 自动",
      description: "指定基准时间戳与是否开启每秒时钟推进；固定 now 且未显式开启 live 时保持静态。",
    },
    {
      name: "filter / defaultFilter / onFilterChange",
      type: "MissionTimelineFilter",
      defaultValue: '"all"',
      description: "顶部四态筛选（all / running / waiting / failed）的受控与非受控状态及变更回调。",
    },
    {
      name: "onApprove / onReject / onRetryTask / onOpenTask",
      type: "(task: LaneTask) => void",
      defaultValue: "—",
      description: "收件箱或泳道浮层触发批准、拒绝、重试或打开任务时的事件回调。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "自动推导",
      description: "外层 DataState 状态控制：支持 loading、empty 与带重试回调的 error 态。",
    },
  ],
  accessibility: [
    "顶部四态筛选栏实现 WAI-ARIA radiogroup 语义，支持 ArrowLeft / ArrowRight / Home / End 方向键漫游切换，滑块动画遵循 prefers-reduced-motion。",
    "离开期间活动曲线上的事件圆点采用原生按钮元素，支持键盘 Tab 聚焦并弹出深色提示气泡，同步联动收件箱高亮。",
    "右侧需你处理收件箱使用单展开手风琴结构，支持 aria-expanded / aria-controls 语义及 Escape 键快速折叠。",
  ],
};
