import { ThreatModelBasic } from "@/demos/threat-model/basic";
import { ThreatModelClassic } from "@/demos/threat-model/classic";
import type { ComponentDoc } from "./registry.types";

export const THREAT_MODEL_DOC: ComponentDoc = {
  slug: "threat-model",
  name: "Threat Model",
  category: "ai",
  registryName: "threat-model",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "智能体系统数据流与安全信任边界威胁建模图，标注节点角色、加密/脱敏状态与跨边界高危风险，支持逐条核验与标记已处置。",
  usage: `import { ThreatModel } from "@/components/ui/threat-model";

export function Demo() {
  return (
    <ThreatModel
      name="数据流威胁模型"
      nodes={[
        { id: "u", name: "用户", kind: "person", col: 0, row: 0 },
        { id: "a", name: "智能体", kind: "agent", col: 1, row: 0 },
      ]}
      boundaries={[{ id: "b1", label: "VPC 边界", nodes: ["a"] }]}
      flows={[{ id: "f1", from: "u", to: "a", label: "提交请求", encrypted: true }]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 信任边界与高危风险处置",
      description: "展示跨 VPC 边界的 PII 外发风险，点击任意数据流可查看修复建议并标记已处置。",
      file: "threat-model/basic.tsx",
      Demo: ThreatModelBasic,
    },
    {
      slug: "classic",
      name: "Classic · CI 沙箱权限模型",
      description: "Classic 托盘容器下的威胁模型图，适合安全评审文档与架构检查表。",
      file: "threat-model/classic.tsx",
      Demo: ThreatModelClassic,
      directory: false,
    },
  ],
  api: [
    { name: "name", type: "string", defaultValue: "必填", description: "威胁模型面板名称。" },
    {
      name: "nodes / boundaries / flows",
      type: "ThreatNode[] / ThreatBoundary[] / ThreatFlow[]",
      defaultValue: "必填",
      description: "拓扑节点、信任边界分组及带风险标注的数据流。",
    },
    {
      name: "trace / pace",
      type: "readonly string[] / number",
      defaultValue: "undefined",
      description: "可选演示回放流 ID 序列及播放节拍。",
    },
    {
      name: "onResolve / surface",
      type: "(flowId: string) => void / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "标记风险处置回调与外观模式。",
    },
  ],
  accessibility: [
    "数据流清单按钮提供清晰的风险等级文字标签与键盘焦点环，窄屏图表支持键盘滚动。",
    "遵循 prefers-reduced-motion，减弱动态偏好下停用路径流动粒子动效。",
  ],
};
