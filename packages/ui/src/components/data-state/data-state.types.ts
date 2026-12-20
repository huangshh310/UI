/**
 * DataState 的类型定义：全部数据驱动组件共用的数据来源、数据适配与数据状态契约。
 */
import type { ComponentProps, ReactNode } from "react";

/** 数据驱动组件的数据状态 */
export type DataStatus = "loading" | "empty" | "error" | "success";

/** 数据状态的默认文案；各组件的 labels 类型继承它，一并支持覆盖 */
export interface DataStateLabels {
  /** 加载态的读屏文案 */
  loading: string;
  /** 空态标题 */
  empty: string;
  /** 未提供 error 时错误态展示的文案 */
  error: string;
  /** 重试按钮文字 */
  retry: string;
}

/** 数据驱动组件统一暴露的状态属性 */
export interface DataStatusProps {
  /** 数据状态；省略时按数据是否为空推导为 "empty" 或 "success" */
  status?: DataStatus;
  /** status 为 "error" 时展示的错误信息 */
  error?: ReactNode;
  /** 提供时错误态显示重试按钮，点击调用 */
  onRetry?: () => void;
  /** 替换默认加载态 */
  loadingState?: ReactNode;
  /** 替换默认空态 */
  emptyState?: ReactNode;
  /** 替换默认错误态 */
  errorState?: ReactNode;
}

/** 把使用者自有的数据结构转换为组件数据模型的适配函数 */
export type DataAdapter<TSource, TData> = (source: TSource) => TData;

/**
 * 数据来源：直接传入组件数据模型；或传入任意结构的源数据并提供 adapter。
 * 未提供 adapter 时 data 必须是组件数据模型，类型检查阻止未经转换的接口数据直接进入组件。
 */
export type DataSourceProps<TData, TSource = TData> =
  { data?: TData; adapter?: undefined } | { data?: TSource; adapter: DataAdapter<TSource, TData> };

/** DataState 组件的 Props：按已解析的状态渲染加载、空、错误三种状态视图，成功时渲染 children */
export interface DataStateProps extends DataStatusProps, Omit<ComponentProps<"div">, "children"> {
  /** 已解析的数据状态 */
  status: DataStatus;
  /** 覆盖默认状态文案 */
  labels?: Partial<DataStateLabels>;
  /** 默认加载骨架的行数 */
  skeletonRows?: number;
  /** 成功态内容 */
  children?: ReactNode;
}
