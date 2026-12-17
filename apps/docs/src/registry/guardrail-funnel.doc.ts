import { GuardrailFunnelBasic } from "@/demos/guardrail-funnel/basic";
import { GuardrailFunnelClassic } from "@/demos/guardrail-funnel/classic";
import type { ComponentDoc } from "./registry.types";

export const GUARDRAIL_FUNNEL_DOC: ComponentDoc = {
  slug: "guardrail-funnel",
  name: "Guardrail Funnel",
  category: "ai",
  registryName: "guardrail-funnel",
  createdAt: "2026-12-17",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "以居中阶梯漏斗展示智能体流量依次经过输入检查、敏感信息脱敏、工具权限校验与输出检查的通过与拦截分布；点击或键盘游走任一阶段，在底部固定高度槽位查看命中样本、构成拆解或执行人工放行。",
  usage: `import { GuardrailFunnel, type GuardrailStage } from "@/components/ui/guardrail-funnel";

const stages: GuardrailStage[] = [
  { id: "requests", label: "全部请求", tone: "neutral", passed: 18240, caption: "已进入" },
  {
    id: "pii",
    label: "敏感信息脱敏",
    tone: "violet",
    passed: 16636,
    changed: 2931,
    changedLabel: "已脱敏",
    examples: [
      {
        id: "pii-1",
        text: "我的卡号是 6222-0210-8812-4242",
        match: "6222-0210-8812-4242",
        replace: "•••• •••• •••• 4242",
        rule: "银行卡号",
      },
    ],
  },
  { id: "delivered", label: "最终送达", tone: "success", passed: 15236, caption: "到达用户" },
];

export function Demo() {
  return <GuardrailFunnel agent="客服智能体" live stages={stages} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "客服智能体护栏",
      description:
        "完整 6 阶段漏斗：左右两翼表示拦截减量，居中紫色胶囊表示敏感信息脱敏改写。支持切换 1h / 24h / 7d 时段，并可直接点击「单次放行」或「覆盖放行」。",
      file: "guardrail-funnel/basic.tsx",
      Demo: GuardrailFunnelBasic,
    },
    {
      slug: "classic",
      name: "Classic 实底风格",
      description:
        '切换 surface="classic" 使用实底分段器轨道、柔和填充详情卡与高对比胶囊操作按钮，适合运维与发布审查控制台。',
      file: "guardrail-funnel/classic.tsx",
      Demo: GuardrailFunnelClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "stages",
      type: "readonly GuardrailStage[]",
      defaultValue: "必填",
      description:
        "有序的护栏阶段数组。通过量与拦截量共同决定每层居中横条的宽度衔接，changed 在主条正中渲染改写色带。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"安全护栏"',
      description: "顶部栏主标题。",
    },
    {
      name: "agent",
      type: "string",
      defaultValue: "无",
      description: "被监控的智能体名称，渲染为带像素点阵徽标的胶囊。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "是否处于实时监控态，开启后显示脉动绿点与点阵微动。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片表面与按钮视觉风格预设。",
    },
    {
      name: "ranges / range / defaultRange / onRangeChange",
      type: "GuardrailRangeOption[] / string",
      defaultValue: "无",
      description: "顶部时间范围分段切换器及其受控/非受控状态。",
    },
    {
      name: "stage / defaultStage / onStageChange",
      type: "string / (stageId: string) => void",
      defaultValue: "首个含样本的阶段",
      description: "当前选中阶段 ID 及变更回调。",
    },
    {
      name: "onAction",
      type: "(stageId: string, exampleId: string) => void",
      defaultValue: "无",
      description: "点击样本操作按钮（如单次放行、覆盖放行）时触发。",
    },
    {
      name: "detailSlots",
      type: "number",
      defaultValue: "3",
      description: "底部详情区固定槽位数，确保切换不同阶段时不产生高度跳动。",
    },
  ],
  accessibility: [
    "阶段列表使用 WAI-ARIA listbox 与 aria-activedescendant，Tab 单次进入后可用上下方向键、Home 与 End 游走预览详情，Enter / Space 锁定当前阶段，Escape 返回已锁定阶段。",
    "时间范围切换器使用 radiogroup 语义；阶段切换、时段切换与人工放行均通过礼貌级 live region 播报。",
    "脱敏样本同时提供 match 与 replace 时，组件仅向 DOM 输出脱敏后的 replace 文本，原始敏感数据不会进入 DOM。",
    "所有入场展开、扫描光泽与实时脉动动效均包裹在 prefers-reduced-motion: no-preference 中；窄容器下自动隐藏次要说明与时间戳避免拥挤。",
  ],
};
