import { AgentFinderBasic } from "@/demos/agent-finder/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_FINDER_DOC: ComponentDoc = {
  slug: "agent-finder",
  name: "Agent Finder",
  description:
    "像浏览文件夹一样查看多智能体任务。进入助手目录查看子任务，打开文件核对工具调用的请求和响应。",
  category: "ai",
  registryName: "agent-finder",
  dependencies: ["@base-ui/react", "lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentFinder } from "@/components/ui/agent-finder";

export function Demo() {
  return (
    <AgentFinder
      title="发布 v2.4"
      agents={[{
        id: "planner",
        name: "规划助手",
        status: "running",
        progress: 0.62,
        children: [{ id: "scope", name: "需求梳理", status: "done" }],
        files: [{
          id: "release-plan",
          name: "发布计划.pdf",
          tool: "drive.files.get",
          request: '{ "fileId": "1Qn8kcP4bXjA2tW9Rsz6", "fields": "name" }',
          response: '{ "name": "发布计划.pdf" }',
        }],
      }]}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "发布 v2.4",
      description:
        "双击「规划助手」查看「发布计划.pdf」，或在「文案助手」中右键重试「更新日志.md」。拖动图标可调整位置，右键菜单可暂停、启动或复制助手。示例使用 @lobehub/icons 展示模型和工具标识，操作只更新本地数据。",
      file: "agent-finder/basic.tsx",
      Demo: AgentFinderBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly FinderAgent[]",
      defaultValue: "必填",
      description:
        "根目录中的助手。每项包含唯一 id 和 name，可提供 model、logo、task、tokens、cost 和 updated。",
    },
    {
      name: "FinderAgent.status",
      type: '"running" | "waiting" | "failed" | "done" | "idle"',
      defaultValue: '"idle"',
      description: "分别表示运行中、等待中、失败、已完成和空闲。",
    },
    {
      name: "FinderAgent.progress",
      type: "number",
      defaultValue: "省略",
      description: "运行进度，取值 0 到 1。运行中未提供进度时显示不定进度条。",
    },
    {
      name: "FinderAgent.children",
      type: "readonly FinderAgent[]",
      defaultValue: "省略",
      description: "子助手，可递归嵌套。目录中先显示助手，再显示文件。",
    },
    {
      name: "FinderAgent.files",
      type: "readonly FinderFile[]",
      defaultValue: "省略",
      description:
        "工具调用记录。每项包含唯一 id 和 name，可提供 tool、logo、detail、size、duration、updated 和 failed。type 默认取文件扩展名，request 和 response 用于预览与复制。",
    },
    { name: "title", type: "string", defaultValue: "省略", description: "根目录名称。" },
    {
      name: "subtitle",
      type: "string",
      defaultValue: "省略",
      description: "标题下的补充信息，例如任务开始时间。",
    },
    {
      name: "defaultView",
      type: '"icons" | "list"',
      defaultValue: '"icons"',
      description: "初始视图，可在图标和列表之间切换。",
    },
    {
      name: "onOpen",
      type: "(agent: FinderAgent) => void",
      defaultValue: "省略",
      description: "打开助手目录时触发。",
    },
    {
      name: "onOpenFile",
      type: "(file: FinderFile, agent: FinderAgent) => void",
      defaultValue: "省略",
      description: "打开文件时传回文件和所属助手。",
    },
    {
      name: "onSelect",
      type: "(agent: FinderAgent | null, file?: FinderFile) => void",
      defaultValue: "省略",
      description: "选中文件时同时传回所属助手；清除选择时传回 null。",
    },
    {
      name: "onAction",
      type: "(action: FinderAction, agent: FinderAgent, file?: FinderFile) => void",
      defaultValue: "省略",
      description:
        "菜单操作回调。调用方处理 pause、start、restart、duplicate、retry 和 remove 并更新 agents。打开、预览、查看信息及复制到剪贴板由组件处理。",
    },
    {
      name: "onArrange",
      type: "(positions: Record<string, { x: number; y: number }>, folder: FinderAgent | null) => void",
      defaultValue: "省略",
      description: "调整图标位置后传回当前目录各项的像素坐标。根目录的 folder 为 null。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "用方向键移动选择，Home 和 End 跳到首项或末项。列表视图中可用左右方向键折叠和展开目录。",
    "Enter 打开目录或文件，空格键快速预览，Backspace 返回上一级。",
    "在图标视图中按 Alt 加方向键调整图标位置，无需拖动。",
    "按 Shift + F10 打开操作菜单，触屏可长按。按 Esc 关闭菜单或预览并返回原来的焦点。",
    "开启系统的减弱动态效果后，示例停止自动推进进度，仍可手动操作助手和文件。",
  ],
};
