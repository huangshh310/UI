/**
 * llms.txt：面向 AI 助手的站点索引，列出文档、协议规范与全部组件及其安装命令。构建时生成。
 */
import { BLOCK_ITEMS, cliCommand, CORE_COMPONENTS, TEMPLATE_ITEMS } from "@/registry/registry";
import { SITE_NAME, SITE_URL } from "@/site/constants";

export const dynamic = "force-static";

const formatItem = (component: (typeof CORE_COMPONENTS)[number]) =>
  `- [${component.name}](${SITE_URL}/components/${component.slug}): ${component.description} 安装：\`${cliCommand(component)}\``;

const body = () =>
  [
    `# ${SITE_NAME}`,
    "",
    "> 开源的 React-first 现代 UI 组件平台，同时提供基于 Tailwind CSS v4 的单文件源码分发 Registry（@matt-ui/cli）、独立动效包（@matt-ui/motion）与零运行时依赖的跨框架 Web Components 内核（@matt-ui/web-components）。",
    "",
    "## 文档与规范",
    "",
    `- [快速开始](${SITE_URL}/docs): 安装组件、包入口边界、跨框架内核接入与双主题 WCAG 规范。`,
    `- [组件目录](${SITE_URL}/components): ${CORE_COMPONENTS.length} 个核心基础、AI 与动效组件的实时预览与 6 框架切换。`,
    `- [区块目录](${SITE_URL}/blocks): ${BLOCK_ITEMS.length} 个组合业务区块与扩展交互模块的工作台预览与源码分发。`,
    `- [页面模板](${SITE_URL}/templates): ${TEMPLATE_ITEMS.length} 套整页级应用骨架模板。`,
    `- [AI Surface 语义视图协议规范](${SITE_URL}/ai-surface-spec.txt): 受限语义节点词表、路径稳定 ID、流式增量 Patch、安全校验与协同状态机标准。`,
    "",
    "## 核心组件",
    "",
    ...CORE_COMPONENTS.map(formatItem),
    "",
    "## 页面模板",
    "",
    ...TEMPLATE_ITEMS.map(formatItem),
    "",
    "## 区块",
    "",
    ...BLOCK_ITEMS.map(formatItem),
    "",
  ].join("\n");

export const GET = () =>
  new Response(body(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
