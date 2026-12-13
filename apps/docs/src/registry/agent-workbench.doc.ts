import { AgentWorkbenchBasic } from "@/demos/agent-workbench/basic";
import { AgentWorkbenchSummary } from "@/demos/agent-workbench/summary";
import type { ComponentDoc } from "./registry.types";

export const AGENT_WORKBENCH_DOC: ComponentDoc = {
  slug: "agent-workbench",
  name: "AgentWorkbench",
  description:
    "展示一个智能体如何处理请求。连线标出当前使用的文件或工具，点击卡片可以查看权限、进度和调用记录。",
  category: "ai",
  registryName: "agent-workbench",
  createdAt: "2026-12-13",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentWorkbench, type WorkbenchStep } from "@/components/ui/agent-workbench";

const steps: WorkbenchStep[] = [
  { id: "request", at: "user", text: "读取会议请求" },
  { id: "book", at: "calendar", text: "查询日历", running: true },
];

export function Demo() {
  return (
    <AgentWorkbench
      user={{ name: "林晨", message: "下周安排一次半小时的会议。" }}
      agent={{ id: "assistant", name: "日程助手" }}
      tools={[{ id: "calendar", name: "日历", scope: "查询与预订" }]}
      files={[{ id: "budget", name: "预算表.xlsx", meta: "48 KB" }]}
      steps={steps}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "日程助手",
      description:
        "回放读取请求、查看预算表、预订会议和发送邀请的过程。点击智能体、文件或工具查看详情。",
      file: "agent-workbench/basic.tsx",
      Demo: AgentWorkbenchBasic,
    },
    {
      slug: "summary",
      name: "已完成的请求",
      description: "没有附件时只显示请求和智能体。工具超过四个时，最后一张卡片汇总其余工具。",
      file: "agent-workbench/summary.tsx",
      Demo: AgentWorkbenchSummary,
      directory: false,
    },
  ],
  api: [
    {
      name: "user",
      type: "{ name, message, photo?, avatar? }",
      defaultValue: "必填",
      description:
        "请求人的姓名与消息。优先使用 avatar 节点，其次使用 photo 地址，加载失败时显示像素标记。",
    },
    {
      name: "agent",
      type: "{ id, name, subtitle?, details? }",
      defaultValue: "必填",
      description: "智能体标识、名称、副标题和详情。details 为 label、value 键值对数组。",
    },
    {
      name: "tools",
      type: "readonly WorkbenchTool[]",
      defaultValue: "空",
      description:
        "工具包含 id、name，可提供 logo、scope、last、when 和 details。调用期间显示当前步骤。",
    },
    {
      name: "files",
      type: "readonly WorkbenchFile[]",
      defaultValue: "空",
      description: "每个附件包含 id、name，可提供 logo、meta 和 details。列表展示前四项。",
    },
    {
      name: "steps",
      type: "readonly WorkbenchStep[]",
      defaultValue: "空",
      description:
        "按时间追加带唯一 id 的步骤。text 描述操作，at 指向 user、files 或工具 id。running 标识正在执行的步骤。",
    },
    { name: "reading", type: "string", defaultValue: "无", description: "当前读取的文件 id。" },
    {
      name: "done",
      type: "boolean",
      defaultValue: "false",
      description: "结束执行并清除活动高亮，保留已用工具和调用记录。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "智能体工作台",
      description: "工作台区域的无障碍名称。",
    },
  ],
  accessibility: [
    "工作区按最新步骤优先展示三条记录，读屏器会播报新增步骤。",
    "Tab 移动焦点，Enter 或空格打开详情，Escape 关闭并返回触发按钮。",
    "宽度小于 720 像素时按请求、智能体、附件、工具的顺序堆叠。减少动态效果模式下直接展示回放结果。",
  ],
};
