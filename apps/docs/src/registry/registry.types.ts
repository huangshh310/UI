/**
 * 展示站清单的类型定义。
 * 清单描述「有哪些组件、每个组件有哪些示例」，目录页与详情页都从它生成。
 */
import type { ComponentType } from "react";

/** 展示站的三层资产定位：基础与交互组件、可复用业务/交互区块、整页级应用模板 */
export type EntryKind = "component" | "block" | "template";

/** 目录页的分类 */
export type CategoryId =
  | "buttons"
  | "forms"
  | "overlays"
  | "navigation"
  | "display"
  | "charts"
  | "editors"
  | "motion"
  | "ai"
  | "commerce"
  | "blocks";

/** 区块目录页的分类（含置顶的核心组合区块） */
export type BlockCategoryId = "featured" | CategoryId;

/** 目录页签的取值：全部、最近收录，或某个分类 */
export type DirectoryFilter = "all" | "recent" | CategoryId;

export interface Category {
  id: CategoryId;
  label: string;
}

/** 一个示例：一段可运行、可展示源码的组件用法 */
export interface Specimen {
  /** 在所属组件内唯一，同时用作详情页的锚点 */
  slug: string;
  name: string;
  description: string;
  /** 源码文件，相对于 src/demos */
  file: string;
  /** 实时渲染的示例组件 */
  Demo: ComponentType;
  /** 是否在组件目录页独立渲染卡片（默认 true；详情页补充场景可设为 false 避免目录拥挤） */
  directory?: boolean;
}

/** API 表格中的一行 */
export interface ApiProp {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

/** 一个组件的完整文档数据 */
export interface ComponentDoc {
  slug: string;
  name: string;
  description: string;
  category: CategoryId;
  /** 资产层级：默认由目录规则推导（核心组件 / 区块 / 页面模板） */
  kind?: EntryKind;
  /** 在源码分发 Registry 中的条目名，也是 CLI 安装命令的最后一段 */
  registryName: string;
  /** 手动安装时需要的 npm 依赖 */
  dependencies: string[];
  /** 最小用法示例的源码 */
  usage: string;
  /** 收录日期（YYYY-MM-DD），用于「最近」页签与 NEW 标记 */
  createdAt: string;
  specimens: Specimen[];
  api: ApiProp[];
  accessibility: string[];
}
