/**
 * TypingGuard 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TYPING_GUARD_DOC: ComponentDoc = {
  slug: "typing-guard",
  name: "TypingGuard",
  description:
    "打字守卫：纯状态机判定输入态，用户输入期间扣住新到达的审批与提问请求，停笔 1.5s、失焦或发送后统一释放，避免输入被弹层打断。",
  category: "ai",
  registryName: "typing-guard",
  usage: `import { TypingGuardOutlet, useTypingGuard } from "@/components/ui/typing-guard";

export function Demo() {
  const guard = useTypingGuard({
    requestIds: pendingApprovals.map((a) => a.id),
    onHeldChange: (ids) => console.log("held:", ids),
  });
  return (
    <>
      <textarea {...guard.bind} onKeyDown={(e) => e.key === "Enter" && guard.notifySend()} />
      <TypingGuardOutlet heldIds={guard.heldIds}>
        <ApprovalPanel />
      </TypingGuardOutlet>
    </>
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "审批请求扣留与释放",
      description:
        "完整接入示例：闲置时审批卡立即出现；输入时到达的请求被扣成一行提示，停笔 1.5s、失焦或点击发送后释放。",
      file: "typing-guard/basic.tsx",
    },
    {
      slug: "inspector",
      name: "状态机实时可视化",
      description:
        "实时展示 isTypingActive 与 heldIds：批量注入三条请求，观察输入期间逐条扣留、停笔后一次性清空。",
      file: "typing-guard/inspector.tsx",
    },
  ],
  api: [
    {
      name: "requestIds",
      type: "readonly string[]",
      defaultValue: "必填",
      description:
        "useTypingGuard 参数：当前待响应的请求 id 列表；每次同步进来参与扣留判断，reducer 幂等。",
    },
    {
      name: "idleMs",
      type: "number",
      defaultValue: "1500",
      description: "useTypingGuard 参数：停笔多少毫秒后视为输入结束并释放扣留。",
    },
    {
      name: "onHeldChange",
      type: "(heldIds: string[]) => void",
      defaultValue: "—",
      description: "useTypingGuard 回调：被扣住的请求 id 列表变化时触发。",
    },
    {
      name: "heldIds",
      type: "readonly string[]",
      defaultValue: "必填",
      description:
        "TypingGuardOutlet 属性：当前被扣住的请求 id 列表（通常来自 useTypingGuard 返回值）；为空时直接渲染 children。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "必填",
      description: "TypingGuardOutlet 属性：正常内容（如审批面板）；有扣留时收起不渲染。",
    },
    {
      name: "labels",
      type: "Partial<TypingGuardOutletLabels>",
      defaultValue: "中文默认文案",
      description: "TypingGuardOutlet 属性：覆盖组件内部文案（heldHint）。",
    },
    {
      name: "heldHint",
      type: "(count: number) => ReactNode",
      defaultValue: "—",
      description: "TypingGuardOutlet 属性：自定义扣留提示内容，优先于 labels.heldHint。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "TypingGuardOutlet 属性：合并到扣留提示容器根节点。",
    },
  ],
  accessibility: [
    "扣留期间请求面板被收起而非隐藏遮挡，一行文本提示说明原因与数量，不产生焦点陷阱或突兀弹层。",
    "释放是确定性的（停笔计时、失焦、发送三通道），键盘用户不会因输入节奏丢失对审批的访问。",
    "TypingGuardOutlet 提示为普通文本；如果扣留的请求本身紧急（如权限审批超时），使用方应额外提供醒目的入口而非依赖提示行。",
  ],
};
