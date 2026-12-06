/**
 * WordCube 的类型定义。
 */
import type { UxElementProps } from "../ux-element/index.js";

export type WordCubeProps = Omit<UxElementProps, "spec">;
