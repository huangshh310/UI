/**
 * 跨框架文档数据的类型契约。
 * 这里描述的是共享 Web Components 内核，不是 canonical React props。
 */
import type { FrameworkId } from "../framework-support";
import type { ApiProp } from "../registry.types";

export type KernelFrameworkId = Exclude<FrameworkId, "react">;

/** 一个可直接实时渲染的内核示例 */
export interface KernelExample {
  slug: string;
  name: string;
  description: string;
  markup: string;
}

/** 一个需要在框架示例中展示真实绑定方式的交互事件 */
export interface KernelInteraction {
  /** 绑定在自定义元素上的事件名，例如 change / input */
  eventName: string;
  /** 从 Event 中读取最新跨框架状态的 TypeScript 表达式 */
  readout: string;
}

/** 一个 canonical 组件在共享内核中的真实形态 */
export interface KernelComponentDoc {
  /** 非 React 页头部展示的内核能力摘要，不复用 canonical React 变体描述 */
  summary: string;
  /** 可直接放进框架模板/ JSX 的自定义元素片段 */
  markup: string;
  /** Web Components 的 attribute API；名称使用元素前缀避免与 React props 混淆 */
  api: ApiProp[];
  /** 展示站「代码」页签读取的内核源码文件，相对于 packages/web-components/src/components */
  sourceFiles: string[];
  /** 需要在用法示例中展示框架专属绑定语义的交互事件；纯展示组件可以为空 */
  interaction?: KernelInteraction;
  /** 当前框架共享的内核示例 */
  examples: KernelExample[];
  /** 内核真实实现的键盘与可访问性说明 */
  accessibility: string[];
}

/** 某个具体框架下已经验证过的文档 */
export interface FrameworkDoc extends KernelComponentDoc {
  usage: string;
  importPath: string;
  setupNotes: string[];
}
