import { DecisionTreeBasic } from "@/demos/decision-tree/basic";
import type { ComponentDoc } from "./registry.types";
export const DECISION_TREE_DOC: ComponentDoc = {
  slug: "decision-tree",
  name: "Decision Tree",
  category: "ai",
  registryName: "decision-tree",
  createdAt: "2026-12-14",
  description: "在选项旁比较决策后果，查看标记说明，选择后续分支或发送自定义指令。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { DecisionTree } from "@/components/ui/decision-tree";\n\nexport function Billing() {\n  return <DecisionTree decisions={[{ id:"1", agent:"账单助手", question:"如何处理重复订阅？", risk:"high", options:[{label:"取消新订阅",pick:true,effects:["保留历史账单"]},{label:"联系客户"}] }]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "处理重复订阅和续约",
      description: "在选项旁比较决策后果，查看标记说明，选择后续分支或发送自定义指令。",
      file: "decision-tree/basic.tsx",
      Demo: DecisionTreeBasic,
    },
  ],
  api: [
    {
      name: "decisions",
      type: "TreeDecision[]",
      defaultValue: "必填",
      description: "包含问题、上下文、智能体、风险、可选分支及其后果。",
    },
    {
      name: "options",
      type: "TreeDecisionOption[]",
      defaultValue: "必填",
      description:
        "icon 提供分支图标，pick 标记推荐，effects 支持带来源的注释，apps 展示受影响的应用图标，next 可跟进子问题。",
    },
    {
      name: "onChoose",
      type: "(decision, choice) => Promise<string | void> | string | void",
      defaultValue: "-",
      description: "接收选项索引和选项或 other 指令。返回的文本显示为答复。",
    },
    {
      name: "allowOther / title",
      type: "boolean / string",
      defaultValue: "true / Decisions",
      description: "是否允许自定义指令及标题。",
    },
    {
      name: "ref",
      type: "DecisionTreeHandle",
      defaultValue: "-",
      description: "支持 hover、choose、setOther、send、next、previous 和 peek。",
    },
  ],
  accessibility: [
    "数字键选择分支，F 依次查看标记，左右方向键或 J/K 翻页。",
    "Enter 发送，Shift + Enter 换行，Esc 关闭说明、输入框或返回上一层选项。",
  ],
};
