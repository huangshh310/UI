/**
 * SharedElementDetail 的类型定义。
 */
import type { UxElementProps } from "../ux-element/index.js";

export type SharedElementDetailProps = Omit<UxElementProps, "spec">;
