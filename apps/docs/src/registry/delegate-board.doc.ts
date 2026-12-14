import { DelegateBoardBasic } from "@/demos/delegate-board/basic";
import type { ComponentDoc } from "./registry.types";
export const DELEGATE_BOARD_DOC: ComponentDoc = {
  slug: "delegate-board",
  name: "Delegate Board",
  category: "ai",
  registryName: "delegate-board",
  createdAt: "2026-12-14",
  description:
    "拖动任务或按数字键分派给智能体，比较队列预计完成时间和费用。自动模式优先选择最早空闲的智能体。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { DelegateBoard } from "@/components/ui/delegate-board";\n\nexport function Dispatch() {\n  return <DelegateBoard agents={[{id:"writer", name:"写作助手", rate:0.03}]} tasks={[{id:"notes", title:"准备发布说明", estimate:12}]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "发布任务分配",
      description:
        "拖动任务或按数字键分派给智能体，比较队列预计完成时间和费用。自动模式优先选择最早空闲的智能体。",
      file: "delegate-board/basic.tsx",
      Demo: DelegateBoardBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "DelegateAgent[]",
      defaultValue: "必填",
      description: "智能体 id、name、model、avatar、当前任务剩余分钟数 current 和每分钟费率 rate。",
    },
    {
      name: "tasks",
      type: "DelegateTask[]",
      defaultValue: "必填",
      description: "提供 id、title、estimate（分钟）、tools 和可选的 agentId。",
    },
    {
      name: "onAssign",
      type: "(taskId, agentId) => void",
      defaultValue: "-",
      description: "指定回调后由调用方更新数据，null 表示移回未分配区。",
    },
    {
      name: "mode / defaultMode / onModeChange",
      type: "DelegateMode / 回调",
      defaultValue: "manual",
      description: "manual 手动分配，auto 每秒分配一个任务。",
    },
    {
      name: "suggestion",
      type: "{ taskId, agentId }",
      defaultValue: "-",
      description: "预览派发后的预计时间和费用。",
    },
    {
      name: "title / now / formatCost",
      type: "string / number / 函数",
      defaultValue: "Delegate / 当前时间 / 美元",
      description: "标题、毫秒时间戳和费用格式。",
    },
  ],
  accessibility: [
    "Enter 拾取和确认，上下键移动目标，Esc 取消，数字键直接指派。",
    "任务转移后播报目标，拖拽支持鼠标和触摸。",
  ],
};
