import { PermissionRequestBasicDemo } from "@/demos/permission-request/basic";
import { PermissionRequestClassicDemo } from "@/demos/permission-request/classic";
import type { ComponentDoc } from "./registry.types";

export const PERMISSION_REQUEST_DOC: ComponentDoc = {
  slug: "permission-request",
  name: "Permission Request",
  category: "ai",
  registryName: "permission-request",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "Agent 细粒度权限审批卡片：展示发起者、目标工具、风险等级、执行原因与影响预览，支持仅本次、限时与始终允许三种授权时长；确认或拒绝后折叠为单行状态条，限时授权附带实时倒计时进度条与一键撤销。",
  usage: `import { Claude } from "@lobehub/icons";
import { PermissionRequest } from "@/components/ui/permission-request";

export function Demo() {
  return (
    <PermissionRequest
      agent={{ name: "Coder", avatar: <Claude.Color size={16} /> }}
      action="推送至 main 分支"
      target="acme/web"
      risk="risky"
      reason="结账测试修复已通过评审并完成全部 214 项检查。"
      preview={[
        { id: "1", label: "src/checkout/cart.ts", meta: "+12 −4" },
      ]}
      onDecisionChange={(decision) => console.log(decision)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格、预览折叠与限时倒计时",
      description:
        "默认 Clean 紧凑风格，展示风险标签、文件/收件人预览折叠展开、三档授权时长切换及限时授权底栏消耗进度条。",
      file: "permission-request/basic.tsx",
      Demo: PermissionRequestBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与破坏性操作防护",
      description:
        '使用 surface="classic" 与 risk="destructive"：自动屏蔽“始终允许”并显示说明文案，主确认按钮切换为警示红色。',
      file: "permission-request/classic.tsx",
      Demo: PermissionRequestClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "agent / action / target / toolIcon",
      type: "PermissionAgent / string / string / ReactNode",
      defaultValue: "agent 与 action 必填",
      description: "发起请求的 Agent 信息（名称、模型、头像）、待授权动作、目标位置及工具图标。",
    },
    {
      name: "risk / reason",
      type: '"safe" | "risky" | "destructive" / string',
      defaultValue: '"risky" / 无',
      description:
        "风险等级与请求原因；destructive 会屏蔽始终允许选项、追加提示并将主确认按钮置为红色。",
    },
    {
      name: "preview / previewTitle / previewLimit",
      type: "readonly PermissionPreviewItem[] / string / number",
      defaultValue: '[] / "将执行的操作" / 3',
      description: "影响范围预览条目、标题及折叠阈值，超出后可点击展开并在 320px 内滚动。",
    },
    {
      name: "scopes / scope / defaultScope / onScopeChange / duration",
      type: "PermissionScope[] / PermissionScope / PermissionScope / (scope) => void / number",
      defaultValue: '["once","timed","always"] / "once" / 60（分钟）',
      description: "可选授权时长范围、受控/非受控选中项及限时授权分钟数。",
    },
    {
      name: "decision / defaultDecision / onDecisionChange / now",
      type: "PermissionDecision | null / ... / number",
      defaultValue: "null / Date.now()",
      description:
        "审批决策状态与变更回调（点击撤销、更改、重新请求时回调 null）；未传 now 时限时授权每秒自动刷新剩余时间。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 单卡紧凑风格或 Classic 外托盘分段轨道风格。",
    },
  ],
  accessibility: [
    '待审批态容器使用 role="dialog" 关联标题与原因说明；授权时长使用 role="radiogroup" 支持方向键切换。',
    '卡片内支持 Esc 快捷拒绝，决策折叠态使用 role="status" 播报授权、拒绝或过期结果。',
    "超长预览列表展开后赋予 tabIndex={0} 与焦点环以支持纯键盘滚动；全部入场、图标弹出与消耗条过渡遵循 prefers-reduced-motion。",
  ],
};
