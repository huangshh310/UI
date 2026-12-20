import { TaintFlowBasic } from "@/demos/taint-flow/basic";
import { TaintFlowClassic } from "@/demos/taint-flow/classic";
import type { ComponentDoc } from "./registry.types";

export const TAINT_FLOW_DOC: ComponentDoc = {
  slug: "taint-flow",
  name: "Taint Flow",
  category: "ai",
  registryName: "taint-flow",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "智能体安全污点传播时序图，清晰标示不可信外部源、污点载荷跨角色传递路径以及策略护栏的实时拦截点。",
  usage: `import { TaintFlow } from "@/components/ui/taint-flow";

export function Demo() {
  return (
    <TaintFlow
      guard="Egress 污点防护"
      participants={[
        { id: "web", name: "外部网页", kind: "source", untrusted: true },
        { id: "agent", name: "助手", kind: "agent" },
        { id: "mail", name: "外发工具", kind: "tool" },
      ]}
      messages={[
        { id: "m1", from: "web", to: "agent", label: "返回含注入片段文本", tainted: true },
        { id: "m2", from: "agent", to: "mail", label: "send_email", tainted: true, blocked: "策略拦截" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 不可信输入传播与拦截",
      description: "展示外部网页不可信数据进入代理上下文并在调用外发工具时被策略拦截的完整链路。",
      file: "taint-flow/basic.tsx",
      Demo: TaintFlowBasic,
    },
    {
      slug: "classic",
      name: "Classic · 运行中沙箱防护监控",
      description: "采用 Classic 外托盘样式与 running 运行状态标识，直观呈现命令执行阻断。",
      file: "taint-flow/classic.tsx",
      Demo: TaintFlowClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "participants",
      type: "readonly TaintParticipant[]",
      defaultValue: "必填",
      description: "泳道参与方列表，支持 person / agent / tool / source 与 untrusted 标记。",
    },
    {
      name: "messages",
      type: "readonly TaintMessage[]",
      defaultValue: "必填",
      description: "按时间顺序排列的调用与返回消息，支持 tainted 与 blocked 原因。",
    },
    {
      name: "guard / running",
      type: "string / boolean",
      defaultValue: "undefined / false",
      description: "策略护栏名称与是否显示实时监控状态。",
    },
    {
      name: "title / surface",
      type: "string / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "卡片标题与外观风格。",
    },
  ],
  accessibility: [
    "消息泳道提供清晰的文本化状态标识与可键盘滚动区域，不依赖颜色单独传递拦截结果。",
    "点击消息节点可展开详情说明，支持键盘焦点操作与 prefers-reduced-motion。",
  ],
};
