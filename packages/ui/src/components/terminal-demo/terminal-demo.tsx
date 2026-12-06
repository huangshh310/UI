"use client";

/**
 * TerminalDemo：模拟逐字敲击安装与启动命令的终端演示窗，步骤完成后生成可点击弹出微预览的本地地址。
 */
import { UxElement } from "../ux-element/index.js";
import { TERMINAL_DEMO_SPEC } from "./terminal-demo.data.js";
import type { TerminalDemoProps } from "./terminal-demo.types.js";

export const TerminalDemo = (props: TerminalDemoProps) => (
  <UxElement spec={TERMINAL_DEMO_SPEC} {...props} />
);
