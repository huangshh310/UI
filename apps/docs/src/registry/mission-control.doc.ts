import type { ComponentDoc } from "./registry.types";

export const MISSION_CONTROL_DOC: ComponentDoc = {
  slug: "mission-control",
  name: "Mission Control",
  description:
    "多智能体总控台区块：顶部四态弹簧筛选栏、离开期间活动曲线与事件悬停联动、左下主从智能体编队树及右下需你处理收件箱三区实时同步。",
  category: "blocks",
  registryName: "mission-control",
  createdAt: "2026-12-24",
  usage: `import { MissionControl, type MissionControlData } from "@/components/ui/mission-control";

export function Example({ data }: { data: MissionControlData }) {
  return (
    <MissionControl
      data={data}
      onResolve={(agent, action) => console.log("resolve", agent.id, action)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 多智能体总控台（默认）",
      description:
        "组合展示四态弹簧筛选栏、离开期间活动曲线与事件气泡、主从智能体编队树及右侧需你处理收件箱，支持审批、拒绝与重试三区实时同步。",
      file: "mission-control/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 托盘风格",
      description:
        "启用 Classic 托盘层次与圆角轮廓，清晰区隔活动曲线、编队树与收件箱三块协作区域。",
      file: "mission-control/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误",
      description: "通过 status 切换聚合加载骨架、空状态提示与带重试回调的错误视图。",
      file: "mission-control/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部集群快照适配与受控筛选",
      description:
        "通过 adapter 将外部调度快照映射为 MissionControlData，并演示受控 filter 切换与操作回调联动。",
      file: "mission-control/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "MissionControlData | TSource",
      defaultValue: "—",
      description: "多智能体编队树与离开期间事件序列数据源及可选外部适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "面板外观风格：clean 为细描边轻托盘，classic 为柔和浅灰托盘与抬升卡片。",
    },
    {
      name: "filter / defaultFilter / onFilterChange",
      type: '"all" | "running" | "waiting" | "failed"',
      defaultValue: '"all"',
      description: "受控或非受控的四态状态筛选值，联动同步活动曲线、编队树与收件箱。",
    },
    {
      name: "openLeadId / defaultOpenLeadId / onOpenLeadChange",
      type: "string | null",
      defaultValue: "首个主智能体 ID",
      description: "受控或非受控控制编队树当前展开的主智能体 ID，悬停事件或待办时自动联动展开。",
    },
    {
      name: "onResolve",
      type: "(agent: MissionControlAgent, action: FleetAction) => void",
      defaultValue: "—",
      description: "在收件箱或编队树中执行批准、拒绝、重试或忽略动作时触发。",
    },
    {
      name: "onSelectAgent",
      type: "(agent: MissionControlAgent) => void",
      defaultValue: "—",
      description: "在编队树中选中任意智能体卡片时触发。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "实时时钟",
      description: "可选固定时间戳（毫秒），用于快照预览或确定性测试；不传时按秒刷新等待时长。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: '"$0.00"',
      description: "自定义编队树费用格式化函数。",
    },
    {
      name: "label / labels",
      type: "string / Partial<MissionControlLabels>",
      defaultValue: "—",
      description: "外层区域无障碍名称及全部界面文案覆写项。",
    },
  ],
  accessibility: [
    '顶部状态筛选栏采用 role="radiogroup" + role="radio" 漫游焦点模式，支持 ArrowLeft / ArrowRight / Home / End 键盘切换并遵循 prefers-reduced-motion。',
    "离开期间活动曲线中的每个事件点均为可键盘聚焦按钮，聚焦与悬停均放大 1.6 倍并弹出时间与事件标题气泡，同时联动高亮对应收件箱待办。",
    "右侧需你处理收件箱支持单手风琴展开（aria-expanded）与 Escape 键快速折叠，并锁定最小高度避免筛选切换造成布局跳动。",
  ],
};
