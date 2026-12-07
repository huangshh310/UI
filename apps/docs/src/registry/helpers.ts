/**
 * 零组件依赖的轻量查询常量与纯函数工具，供客户端组件安全导入，避免拉入全量 Demo 组件图。
 */
import { REGISTRY_ADDRESS } from "@/site/constants";
import type { Category, ComponentDoc, Specimen } from "./registry.types";

export const CATEGORIES: Category[] = [
  { id: "buttons", label: "按钮" },
  { id: "forms", label: "表单" },
  { id: "overlays", label: "浮层" },
  { id: "navigation", label: "导航与布局" },
  { id: "display", label: "展示" },
  { id: "charts", label: "数据与图表" },
  { id: "editors", label: "编辑与工具" },
  { id: "motion", label: "动效" },
  { id: "ai", label: "AI 与智能体" },
  { id: "commerce", label: "商业与营销" },
  { id: "blocks", label: "区块" },
];

/** 目录页的一个条目：示例，加上它所属的组件 */
export interface DirectoryEntry {
  specimen: Specimen;
  component: ComponentDoc;
}

/** 示例在详情页上的地址 */
export const specimenHref = ({ specimen, component }: DirectoryEntry): string =>
  `/components/${component.slug}#${specimen.slug}`;

/** 通过 CLI 安装组件的命令 */
export const cliCommand = ({ registryName }: Pick<ComponentDoc, "registryName">): string =>
  `pnpm dlx @matt-ui/cli add ${REGISTRY_ADDRESS}/${registryName}`;
