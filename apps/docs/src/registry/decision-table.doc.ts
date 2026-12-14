/**
 * DecisionTable 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { DecisionTableBasic } from "@/demos/decision-table/basic";
import type { ComponentDoc } from "./registry.types";

export const DECISION_TABLE_DOC: ComponentDoc = {
  slug: "decision-table",
  name: "Decision Table",
  description:
    "按 DMN 决策表逐行检查请求，高亮命中规则并给出输出；可打开任意规则查看逐项条件、请求值与命中原因，并从页脚历史请求重新发起检查。",
  category: "ai",
  registryName: "decision-table",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { DecisionTable, type DecisionInput, type DecisionOutput, type DecisionRule } from "@/components/ui/decision-table";

const inputs: DecisionInput[] = [
  { id: "amount", label: "Amount", type: "number", format: (v) => \`$\${v}\` },
  { id: "tier", label: "Tier", type: "string" },
  { id: "days", label: "Days", type: "number" },
];
const outputs: DecisionOutput[] = [{ id: "decision", label: "Decision" }];
const rules: DecisionRule[] = [
  { id: "r1", when: { amount: "> 500" }, then: { decision: { text: "Review", tone: "warn" } } },
  { id: "r2", when: { tier: '"Gold", "Platinum"', days: "<= 60" }, then: { decision: { text: "Approve", tone: "ok" } } },
  { id: "r3", when: {}, then: { decision: { text: "Reject", tone: "bad" } }, note: "Anything else" },
];

export function RefundApproval({ request }) {
  return <DecisionTable name="Refund approval" hitPolicy="F" inputs={inputs} outputs={outputs} rules={rules} request={request} />;
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "退款审批与历史请求",
      description:
        "7 条 DMN 规则按 F 策略逐行检查。点击规则行打开明细卡片，查看每项条件的请求值、真/假/未知结果与备注；点击 Recent 人脸可在四位客户的请求间切换，分别命中不同规则。",
      file: "decision-table/basic.tsx",
      Demo: DecisionTableBasic,
    },
  ],
  api: [
    {
      name: "name",
      type: "string",
      defaultValue: "必填",
      description: "决策名称，显示在卡片头部，并作为表格与根节点的可访问名称。",
    },
    {
      name: "inputs",
      type: "DecisionInput[]",
      defaultValue: "必填",
      description:
        "输入列：{ id, label, type?, format?, width? }。type 为 number、string 或 boolean；format 把请求值转成请求芯片文本；width 为列宽权重（默认 1）。",
    },
    {
      name: "outputs",
      type: "DecisionOutput[]",
      defaultValue: "必填",
      description: "输出列：{ id, label, width? }，位于输入列右侧的安静分隔线之后。",
    },
    {
      name: "rules",
      type: "DecisionRule[]",
      defaultValue: "必填",
      description:
        '规则行：{ id, when, then, note? }。when 把输入 id 映射到 DMN 一元测试，缺失或 "-" 表示任意值；支持数字比较、[a..b]/(a..b) 区间、逗号列表、带引号字符串、布尔与 not(...)。then 把输出 id 映射到文本或 { text, tone?, logo? }；tone 为 ok、warn、bad 或 info 时显示徽章，logo 为显示在文本前的图标节点。',
    },
    {
      name: "hitPolicy",
      type: '"U" | "F" | "P" | "A" | "C"',
      defaultValue: '"F"',
      description:
        "对应 Unique、First、Priority、Any 与 Collect，显示在头部与表格左上角。F 命中首条后跳过其余规则；其余策略检查全部规则并显示每个命中项。",
    },
    {
      name: "request",
      type: "DecisionRequest",
      defaultValue: "必填",
      description:
        "待判定请求：{ id, name, photo?, source?, sourceLogo?, detail?, values }。新的 id 会重新开始逐行检查；相同 id 不会重复检查；缺失的请求值求值为 unknown。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string }",
      defaultValue: "无",
      description: "执行决策的智能体，其 3×3 像素标记在检查期间闪烁。",
    },
    {
      name: "version",
      type: "string",
      defaultValue: "无",
      description: '名称旁的小标签，例如 "v3"。',
    },
    {
      name: "history",
      type: "DecisionRequest[]",
      defaultValue: "无",
      description: "页脚 Recent 区域中的历史请求头像；当前请求会显示强调描边。",
    },
    {
      name: "onPick",
      type: "(requestId: string) => void",
      defaultValue: "无",
      description: "点击页脚历史头像时回传请求 id；不提供时头像为静态展示。",
    },
    {
      name: "onDecide",
      type: "(ruleIds: string[]) => void",
      defaultValue: "无",
      description: "一次检查结束时调用一次，返回命中的规则 id 列表；无命中时为空数组。",
    },
    {
      name: "pace",
      type: "number",
      defaultValue: "420",
      description:
        "检查每条规则的毫秒数。0 或系统开启减少动态效果时跳过逐格动画，立即展示最终结果。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "无",
      description:
        "根节点附加类名。可在其上覆盖 --ui-dmnc-blue、--ui-dmnc-ok、--ui-dmnc-warn、--ui-dmnc-bad、--ui-dmnc-info 变量定制局部配色。",
    },
  ],
  accessibility: [
    "规则区域使用 table、row、columnheader、cell 语义；每行名称播报规则编号与是否命中，已检查单元格通过可读标签给出 true、false 或 unknown。",
    "键盘在规则间只保留一个 Tab 停靠点：↑/↓ 移动前后规则，Home/End 跳到首尾，Enter 或 Space 打开/关闭明细卡片，Esc 关闭；卡片打开时方向键会同步切换卡片。之后 Tab 进入页脚历史头像。",
    "明细卡片通过 aria-describedby 关联当前规则，列出全部输入条件、格式化后的请求值、条件表达式、真/假/未知结果与备注；点击组件外部也会关闭。",
    "页脚使用 aria-live=polite 的 output 区域播报“Checking rule X of N…”以及命中的规则编号。",
    "开启 prefers-reduced-motion 时立即显示结果并关闭所有关键帧动画；容器宽度小于 800px 时隐藏 Note 列但卡片仍展示备注，窄屏请求芯片换行且表格在容器内横向滚动，溢出时滚动框可键盘聚焦。",
    "仅使用项目主题 Token 与标准语义色，深色主题随祖先 .dark 或 data-theme=dark 自动切换；组件独立重置盒模型、边框与按钮样式。",
  ],
};
