/**
 * BoardingPass 的类型定义。
 */
import type { UxElementProps } from "../ux-element/index.js";

export type BoardingPassProps = Omit<UxElementProps, "spec">;
