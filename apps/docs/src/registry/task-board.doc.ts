import type { ComponentDoc } from "./registry.types";

export const TASK_BOARD_DOC: ComponentDoc = {
  slug: "task-board",
  name: "Task Board",
  description:
    "多列迭代任务看板区块：集成路径面包屑、收藏切换、实时搜索、多标签筛选、紧凑模式、HTML5 拖拽跨列排序、列内行内新建及可编辑右侧任务详情抽屉。",
  category: "blocks",
  registryName: "task-board",
  createdAt: "2026-12-24",
  usage: `import { TaskBoard, type TaskBoardData } from "@/components/ui/task-board";

const board: TaskBoardData = {
  path: ["北风协作", "发布计划", "迭代 12"],
  statuses: [
    { id: "todo", label: "待办", icon: "todo" },
    { id: "review", label: "评审中", icon: "review" },
    { id: "progress", label: "进行中", icon: "progress" },
    { id: "done", label: "已完成", icon: "done" },
  ],
  tasks: [
    {
      id: "1",
      key: "NW-214",
      title: "为营销官网补充新版本发布横幅",
      status: "todo",
      priority: 2,
      labels: [],
      created: "10月2日",
    },
  ],
};

export function Example() {
  return <TaskBoard data={board} onChange={(next) => console.log(next)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简四列迭代看板（默认）",
      description:
        "单行集成顶栏配合四列任务卡片：支持关键词检索、多标签并集筛选、紧凑模式折叠元信息、悬停列底新建以及点击任意卡片展开可编辑详情抽屉。",
      file: "task-board/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 双行顶栏与胶囊标签卡片",
      description: "双行顶栏配列头常驻新建按钮、大圆角托盘列及带边框优先级胶囊的经典看板形态。",
      file: "task-board/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空看板提示与带重试操作的错误视图。",
      file: "task-board/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入外部研发工单并默认紧凑视图",
      description:
        "通过 adapter 将外部工单接口结构映射为 TaskBoardData，并以紧凑视图展示高密度看板。",
      file: "task-board/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "tasks / statuses / labels / people",
      type: "TaskItem[] / TaskStatusColumn[] / TaskLabelDef[] / TaskPerson[]",
      defaultValue: "—",
      description:
        "任务序列、按顺序排列的状态列、彩色标签定义与负责人列表；也可整体封装在 data 中或经 adapter 映射。",
    },
    {
      name: "path",
      type: "readonly string[]",
      defaultValue: '["工作区", "看板"]',
      description: "顶栏左侧面包屑路径，末级节点自动标记 aria-current='page'。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格变体：clean 为单行顶栏与极细描边等高卡片，classic 为双行顶栏与常驻列头新建按钮。",
    },
    {
      name: "defaultCompact / defaultFavorite",
      type: "boolean",
      defaultValue: "false / false",
      description: "初始是否开启紧凑卡片模式及收藏星标状态。",
    },
    {
      name: "pageSize",
      type: "number",
      defaultValue: "50",
      description: "单列默认展示的最大卡片数量，超出部分自动折叠为「显示更多」按钮。",
    },
    {
      name: "onChange",
      type: "(tasks: TaskItem[]) => void",
      defaultValue: "—",
      description: "每次拖拽移动、编辑属性、新建或删除任务后回调最新完整任务数组。",
    },
  ],
  accessibility: [
    "卡片具备原生按钮热区并标记 aria-haspopup='dialog'，Enter/Space 打开详情抽屉；详情抽屉采用原生 <dialog> 与 Escape 关闭并自动恢复焦点至原卡片或相邻卡片。",
    "标签筛选菜单实现 role='menu' 与 menuitemcheckbox，支持方向键、Home/End 与 Escape；详情抽屉内状态与优先级采用原生 radio 分组，支持方向键直接跨列移动卡片。",
    "临近与逾期徽章同时展示语义色与明确文字（今天/天/逾期），所有动画与过渡完整遵循 prefers-reduced-motion。",
  ],
};
