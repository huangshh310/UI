/**
 * McpInstall 的文档数据：示例清单、API 表格与可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const MCP_INSTALL_DOC: ComponentDoc = {
  slug: "mcp-install",
  name: "MCP Install",
  description:
    "面向 MCP 服务的多编辑器安装引导卡片：按所选编辑器（Cursor、Claude Code、Claude、Windsurf、Zed）实时生成 JSON 配置、CLI 命令或连接器引导，支持远程 / 本地运行切换、项目 / 全局作用域、API Key 现场创建与等待 / 已连接状态回执。",
  category: "ai",
  registryName: "mcp-install",
  createdAt: "2026-12-21",
  usage: `import { McpInstall, type McpClient } from "@/components/ui/mcp-install";

export function ServerInstallCard({
  clients,
  status,
  onCreateKey,
}: {
  clients: readonly McpClient[];
  status?: "idle" | "waiting" | "connected";
  onCreateKey: () => Promise<string>;
}) {
  return (
    <McpInstall
      name="Northwind"
      slug="northwind"
      url="https://mcp.northwind.dev/mcp"
      icon={<span>//</span>}
      description="访问项目、部署与日志"
      clients={clients}
      pkg="@northwind/mcp"
      envVar="NORTHWIND_API_KEY"
      tools={10}
      status={status}
      onCreateKey={onCreateKey}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多编辑器配置生成与连接状态闭环",
      description:
        "在 Cursor、Claude Code、Claude、Windsurf、Zed 之间切换实时生成各自格式的配置或终端命令，支持本地 API Key 创建与复制后等待 -> 已连接状态演进。",
      file: "mcp-install/basic.tsx",
    },
    {
      slug: "remote-only",
      name: "纯远程 MCP 服务（OAuth）",
      description:
        "仅配置远程 URL 而不提供 pkg 时自动隐藏“远程 / 本地”切换，默认定位到 Claude Code。",
      file: "mcp-install/remote-only.tsx",
      directory: false,
    },
    {
      slug: "local-key",
      name: "本地 npx 运行与现场创建 API Key",
      description:
        "配置 pkg 与 envVar 后提供本地运行模式，点击“立即创建”自动生成密钥并脱敏写入配置。",
      file: "mcp-install/local-key.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "name / slug / url / icon",
      type: "string / string / string / ReactNode",
      defaultValue: "必填",
      description: "MCP 服务展示名称、配置键名、远程服务地址（仅允许 http/https）与服务图标。",
    },
    {
      name: "clients",
      type: "readonly McpClient[]",
      defaultValue: "必填",
      description: "可选客户端编辑器列表，包含 id、label、icon 与可选的等待态边框辉光色 tint。",
    },
    {
      name: "description / auth / tools",
      type: "string / string / number",
      defaultValue: '— / "OAuth" / —',
      description: "服务能力简述、远程认证方式标签，以及已连接状态下展示的暴露工具数。",
    },
    {
      name: "client / defaultClient / onClientChange",
      type: "McpClientId / (id) => void",
      defaultValue: "首项",
      description: "受控或非受控当前选中的编辑器客户端。",
    },
    {
      name: "pkg / envVar / apiKey / onCreateKey",
      type: "string / () => string | Promise<string>",
      defaultValue: "—",
      description: "本地 npx 包名、密钥环境变量、外部密钥以及点击“立即创建”时的异步生成回调。",
    },
    {
      name: "transport / defaultTransport / scope / defaultScope",
      type: '"remote" | "local" / "project" | "global"',
      defaultValue: '"remote" / "global"',
      description: "运行方式与配置作用域；不支持项目级配置的客户端会自动禁用“当前项目”。",
    },
    {
      name: "status / onStatusChange / onCopy",
      type: '"idle" | "waiting" | "connected" / callbacks',
      defaultValue: '"idle"',
      description: "连接生命周期状态（受控时由业务驱动，非受控时复制自动转入 waiting）与复制回调。",
    },
    {
      name: "data / labels",
      type: "McpInstallData / Partial<McpInstallLabels>",
      defaultValue: "中文默认文案",
      description: "支持统一 data 对象传入与组件内部全部可见文案覆盖。",
    },
  ],
  accessibility: [
    "编辑器选择栏使用 role=tablist / role=tab，支持左右方向键与 Home/End 在编辑器之间移动并同步更新 tabpanel。",
    "运行方式与生效范围采用原生 radio 单选组，不支持项目级配置的编辑器自动设置 disabled。",
    "横向可滚动配置代码块设置 tabIndex=0 支持键盘聚焦滚动，底部连接状态以 aria-live=polite 播报。",
    "外链与服务地址严格校验 http/https 协议白名单，屏蔽不安全协议。",
  ],
};
