import { CaseModelBasic } from "@/demos/case-model/basic";
import { CaseModelManual } from "@/demos/case-model/manual";
import type { ComponentDoc } from "./registry.types";
export const CASE_MODEL_DOC: ComponentDoc = {
  slug: "case-model",
  name: "CaseModel",
  category: "ai",
  registryName: "case-model",
  createdAt: "2026-12-13",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  description:
    "按阶段查看案件材料、任务与里程碑。打开任务查看尚缺的条件，安排可选工作或批准人工任务。",
  usage: `import { CaseModel } from "@/components/ui/case-model";

export function Demo() {
  return <CaseModel name="报销申请" autoApprove={false} loop={false}
    stages={[{ id: "review", label: "审核" }]}
    items={[{ id: "invoice", label: "发票", at: 1500 }]}
    tasks={[{ id: "approve", label: "核准报销", stage: "review", kind: "person", by: "财务主管", entry: ["invoice"] }]}
    milestones={[{ id: "end", label: "审核完成", stage: "review", entry: ["approve"] }]} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "保险理赔",
      description:
        "切换案件查看不同材料与处理路径。第一份案件中，提前计划现场查勘会为赔付增加一道条件。",
      file: "case-model/basic.tsx",
      Demo: CaseModelBasic,
    },
    {
      slug: "manual",
      name: "人工审批",
      description: "打开「确认退款」并批准，支付服务完成后停止。",
      file: "case-model/manual.tsx",
      Demo: CaseModelManual,
      directory: false,
    },
  ],
  api: [
    {
      name: "cases",
      type: "readonly CaseFile[]",
      defaultValue: "无",
      description:
        "多案件以唯一 id 区分。每个案件包含 name、stages、tasks，可设置 detail、color、items、milestones 和 planned。切换后从头运行。",
    },
    {
      name: "defaultCase / onCaseChange",
      type: "string / (id: string) => void",
      defaultValue: "首项",
      description: "指定初始案件，切换时返回案件 id。",
    },
    {
      name: "name / detail / color",
      type: "string",
      defaultValue: "单案件需提供 name",
      description: "文件夹标题、悬停说明和图标颜色。",
    },
    {
      name: "stages",
      type: "readonly CaseStage[]",
      defaultValue: "必填",
      description: "每阶段包含 id 和 label，按数组顺序横向排列。",
    },
    {
      name: "items",
      type: "readonly CaseItem[]",
      defaultValue: "无",
      description: "材料包含 id、label 和到达时间 at（毫秒），省略时间时立即到达。",
    },
    {
      name: "tasks",
      type: "readonly CaseTask[]",
      defaultValue: "必填",
      description:
        "提供 id、stage、label、by 和 kind（agent、person 或 tool）。可指定 agentId、color、photo、logo、optional 和耗时 takes（默认 2000 毫秒）。entry 列出所需材料、任务及里程碑的 id，三类 id 在同一案件内唯一。",
    },
    {
      name: "milestones",
      type: "readonly CaseMilestone[]",
      defaultValue: "无",
      description: "指定 id、stage、label 和 entry。全部条件满足后达成。",
    },
    {
      name: "planned",
      type: "readonly string[]",
      defaultValue: "无",
      description: "初始计划的可选任务 id。未计划的可选任务不阻塞后续工作。",
    },
    {
      name: "autoApprove / loop",
      type: "boolean",
      defaultValue: "均为 true",
      description: "自动批准人工任务、结案后循环回放。人工审批场景请关闭自动批准。",
    },
    {
      name: "onApprove / onPlan",
      type: "(taskId: string) => void",
      defaultValue: "无",
      description: "点击批准或计划任务时返回任务 id。自动完成不会触发。",
    },
  ],
  accessibility: [
    "左右方向键、Home 和 End 切换案件。Enter 或空格打开详情，Esc 关闭并恢复焦点。",
    "详情打开时暂停进度，任务和里程碑变化通过实时区域播报。窄屏可横向滚动。",
  ],
};
