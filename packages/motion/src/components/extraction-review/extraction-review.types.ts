/**
 * ExtractionReview 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 文档来源：输入通道的名称与标识。 */
export interface ReviewSource {
  name: string;
  logo?: ReactNode;
}

/** 字段在外部系统中的来源与调用记录。 */
export interface FieldOrigin {
  source: string;
  logo?: ReactNode;
  call?: string;
  record?: string;
}

/** 从文档中抽取出的单个字段。 */
export interface ReviewField {
  id: string;
  label: string;
  type: string;
  value: string;
  quote?: string;
  from?: FieldOrigin;
}

/** 一页待核对的来源文档。 */
export interface ReviewDoc {
  id: string;
  short?: string;
  title: string;
  text: string;
  source?: ReviewSource;
  meta?: string;
  fields: readonly ReviewField[];
}

/** 执行抽取的智能体，像素标记由 id 决定。 */
export interface ReviewModel {
  id: string;
  name: string;
  subtitle?: string;
}

/** 已保存的失败案例。 */
export interface FailureCase {
  id: string;
  field: string;
  source: string;
  wrong: string;
  right?: string;
  reason: string;
  lesson: string;
  logo?: ReactNode;
  avoided?: number;
}

/** 纠错原因及根据字段与来源生成教训文案。 */
export interface ReviewReason {
  label: string;
  lesson: (field: string, source: string) => string;
}

export interface ExtractionReviewProps extends ComponentProps<"section"> {
  docs: readonly ReviewDoc[];
  model: ReviewModel;
  cases?: readonly FailureCase[];
  reasons?: readonly ReviewReason[];
  onSaveCase?: (failureCase: FailureCase, doc: ReviewDoc) => void;
  initialDoc?: string;
  initialField?: string;
}
