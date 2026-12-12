/**
 * TypingGuard 的文档数据：示例清单、API 表格、可访问性说明。
 */
import TypingGuardBasicDemo from "@/demos/typing-guard/basic";
import TypingGuardInspectorDemo from "@/demos/typing-guard/inspector";
import type { ComponentDoc } from "./registry.types";

export const TYPING_GUARD_DOC: ComponentDoc = {
  slug: "typing-guard",
  name: "TypingGuard",
  description:
    "打字守卫：纯状态机判定输入态，用户输入期间扣住新到达的审批与提问请求，停笔 1.5s、失焦或发送后统一释放，避免输入被弹层打断。",
  category: "ai",
  registryName: "typing-guard",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { TypingGuardOutlet, useTypingGuard } from "@/components/ui/typing-guard";

export function Demo() {
  const guard = useTypingGuard({ requestIds: pendingApprovals.map((a) => a.id) });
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
      Demo: TypingGuardBasicDemo,
    },
    {
      slug: "inspector",
      name: "状态机实时可视化",
      description:
        "实时展示 isTypingActive 与 heldIds：批量注入三条请求，观察输入期间逐条扣留、停笔后一次性清空。",
      file: "typing-guard/inspector.tsx",
      Demo: TypingGuardInspectorDemo,
    },
  ],
  api: [
    {
      name: "requestIds",
      type: "readonly string[]",
      defaultValue: "必填",
      description:
        "当前待响应的请求 id 列表；每次同步进来参与扣留判断，reducer 幂等，列表身份不稳定也不会造成额外渲染。",
    },
    {
      name: "idleMs",
      type: "number",
      defaultValue: "1500",
      description: "停笔多少毫秒后视为输入结束并释放扣留。",
    },
    {
      name: "heldIds / isTypingActive",
      type: "string[] / boolean",
      defaultValue: "—",
      description: "hook 返回的被扣请求列表与输入态指示，用于渲染出口与调试 UI。",
    },
    {
      name: "bind / notifySend",
      type: "{ onFocus, onBlur, onInput } / () => void",
      defaultValue: "—",
      description:
        "展开到 input/textarea 上的事件绑定；发送动作（提交消息）时调用 notifySend 立即释放。",
    },
    {
      name: "heldIds / children / heldHint（TypingGuardOutlet）",
      type: "readonly string[] / ReactNode / (count: number) => ReactNode",
      defaultValue: "必填 / 必填 / —",
      description:
        "薄出口组件：无扣留直接渲染 children；有扣留收起 children 并显示一行提示，heldHint 可定制文案。",
    },
    {
      name: "updateTypingGuard / createTypingGuardState",
      type: "纯函数",
      defaultValue: "—",
      description:
        "底层状态机：事件 type/focus/blur/send/idle/requests，now 显式注入，可脱离 React 独立测试与复用。",
    },
  ],
  accessibility: [
    "扣留期间请求面板被收起而非隐藏遮挡，一行文本提示说明原因与数量，不产生焦点陷阱或突兀弹层。",
    "释放是确定性的（停笔计时、失焦、发送三通道），键盘用户不会因输入节奏丢失对审批的访问。",
    "TypingGuardOutlet 提示为普通文本；如果扣留的请求本身紧急（如权限审批超时），使用方应额外提供醒目的入口而非依赖提示行。",
  ],
};
