/**
 * TypeToDelete 的类型定义。
 */
import type { UxElementProps } from "../ux-element/index.js";

export type TypeToDeleteProps = Omit<UxElementProps, "spec">;
