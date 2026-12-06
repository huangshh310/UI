/**
 * SpringSelect 的透明外壳。
 * 该文件是历史内部模块的兼容位置；现在只保留 data-slot 标记，不包含第二份下拉实现。
 */
import type { ReactNode } from "react";

export const SpringSelectShell = ({ children }: { children: ReactNode }) => (
  <div data-slot="spring-select" className="contents">
    {children}
  </div>
);
