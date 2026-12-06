/**
 * AiCitation 视觉变体与内置 RAG 检索来源。
 */
import { cva } from "class-variance-authority";
import type { AiCitationSource } from "./ai-citation.types.js";

export const citationShellVariants = cva("flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-card p-5 shadow-[0_12px_34px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
      popover:
        "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-5 text-popover-foreground shadow-[0_18px_46px_-18px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12",
      inline: "gap-3.5 bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const CITATION_DEFAULT_ANSWER =
  "组件平台遵循单交互底座规约，在浅色与深色下自动维持 WCAG AA 对比度，并通过扁平化生成器输出零冗余 Registry 单文件。";

export const CITATION_DEFAULT_SOURCES: AiCitationSource[] = [
  {
    id: "adr",
    index: 1,
    title: "ADR-001 交互底座选型规约",
    domain: "docs/architecture",
    badge: "ADR",
    score: "98% 匹配",
    publishedAt: "2026-11",
    snippet: "一个组件的交互行为只来自一个交互底座；对外统一暴露自有类型接口，保持底层实现可替换。",
  },
  {
    id: "wcag",
    index: 2,
    title: "WCAG 1.4.11 双主题对比度门禁",
    domain: "packages/tokens",
    badge: "SPEC",
    score: "95% 匹配",
    publishedAt: "2026-11",
    snippet: "所有前景与表面对比度不低于 4.5:1，输入框边线与焦点环对背景不低于 3:1。",
  },
  {
    id: "reg",
    index: 3,
    title: "组件 Registry 源码扁平化器",
    domain: "scripts/registry",
    badge: "CODE",
    score: "91% 匹配",
    publishedAt: "2026-11",
    snippet: "兄弟目录导入自动登记为 registryDependencies，使用者单条命令即可拉取完整依赖图。",
  },
];
