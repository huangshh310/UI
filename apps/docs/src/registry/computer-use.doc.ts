import type { ComponentDoc } from "./registry.types";

export const COMPUTER_USE_DOC: ComponentDoc = {
  slug: "computer-use",
  name: "Computer Use",
  description:
    "浏览器智能体控屏监控卡片：实时展示像素点阵状态、模拟浏览器视口与平滑滑行的智能体游标，支持随时接管屏幕与交还控制权。",
  category: "ai",
  registryName: "computer-use",
  createdAt: "2026-12-24",
  usage: `import { ComputerUse, type ComputerUseData } from "@/components/ui/computer-use";

export function Example({ data }: { data: ComputerUseData }) {
  return (
    <ComputerUse data={data} onTakeOver={() => console.log("take over")}>
      <div>浏览器视口画布</div>
    </ComputerUse>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "6 步工作区初始化演练与实时接管（默认）",
      description:
        "内置 6 步工作区初始化向导界面与自动循环演练，展示游标平滑滑行、点击按压反馈与底部步骤流光；点击「接管屏幕」暂停自动推进并可直接编辑表单或切换语气，点击「交还智能体」恢复运行。",
      file: "computer-use/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框 · 用户接管态与已停止失败态",
      description:
        "展示 Classic 显式边框表面下的用户接管降透明游标、深色主按钮「交还智能体」，以及失败态「已停止」状态胶囊。",
      file: "computer-use/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态提示与带重试按钮的错误状态视图。",
      file: "computer-use/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部浏览器会话映射与阶段切换",
      description:
        "通过 adapter 将自有后端控屏会话结构映射为组件数据模型，并联动切换运行中、已完成与已停止阶段。",
      file: "computer-use/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ComputerUseData | TSource",
      defaultValue: "—",
      description:
        "会话数据 { agent?, url?, status?, control?, cursor?, step?, progress? }；传入 adapter 可映射任意外部会话结构。",
    },
    {
      name: "agent / url / sessionStatus",
      type: 'ComputerUseAgent / string / "running" | "done" | "failed"',
      defaultValue: '"running"',
      description: "直传智能体信息、地址栏 URL 与运行阶段，优先级高于 data 对应字段。",
    },
    {
      name: "control / defaultControl",
      type: '"agent" | "you"',
      defaultValue: '"agent"',
      description: "受控或非受控的控制权状态；切换为 you 时游标降至 45% 透明度并显示交还按钮。",
    },
    {
      name: "cursor",
      type: "{ x: number; y: number; click?: number }",
      defaultValue: "—",
      description: "智能体游标百分比坐标与点击计数；click 递增时触发按压缩放动效。",
    },
    {
      name: "step / progress",
      type: "ComputerUseStep / { current: number; total: number }",
      defaultValue: "—",
      description: "底栏步骤类型图标、流光文案、详情及环形进度计数。",
    },
    {
      name: "onTakeOver / onHandBack",
      type: "() => void",
      defaultValue: "—",
      description: "点击「接管屏幕」或「交还智能体」时触发的回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换 14px 轻阴影白底卡片（clean）或 16px 显式边框卡片（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "加载骨架、空态提示与错误重试视图，支持通过自定义状态槽位覆盖。",
    },
    {
      name: "labels",
      type: "Partial<ComputerUseLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态胶囊文案、按钮文案、暂停/完成提示及无障碍标签。",
    },
  ],
  accessibility: [
    '外层卡片采用原生 <section> 地标，顶栏实时运行状态胶囊使用原生 <output>，操作控件使用原生 <button type="button">。',
    "游标叠层设置 pointer-events-none 与 aria-hidden，确保用户接管后可直接点击和输入浏览器视口内的全部真实控件。",
    "靠近视口右边缘时名牌自动约束最大宽度并截断溢出，防止内容裁切。",
    "像素点阵呼吸、游标滑行、点击缩放、旋转弧与流光文案均遵循 prefers-reduced-motion 系统偏好。",
  ],
};
