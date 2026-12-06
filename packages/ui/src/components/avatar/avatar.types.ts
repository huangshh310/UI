/** Avatar 的类型定义。 */
import type { ReactNode } from "react";

export interface AvatarProps {
  name: string;
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}
