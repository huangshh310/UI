/**
 * 首页首屏：克制的居中编排式头图，与顶栏悬浮导航保持同一中轴；
 * 仅保留事实型统计、直白定位、主操作与单行 CLI 安装命令，让真实组件网格在首屏内自然承接。
 */
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { CopyButton } from "@/detail/copy-button";
import { FRAMEWORKS } from "@/registry/framework-support";
import { BLOCK_ITEMS, CORE_COMPONENTS, TEMPLATE_ITEMS } from "@/registry/registry";
import { REGISTRY_ADDRESS } from "@/site/constants";
import { LinkButton } from "@/site/link-button";

const order = (index: number) => ({ "--i": index }) as CSSProperties;

const QUICK_CLI = `pnpm dlx @matt-ui/cli add ${REGISTRY_ADDRESS}/button`;

const HeroStats = () => (
  <p style={order(0)} className="rise m-0 text-xs tracking-wide text-muted-foreground">
    <span className="font-mono font-medium text-foreground tabular-nums">
      {CORE_COMPONENTS.length}
    </span>{" "}
    个核心组件 ·{" "}
    <span className="font-mono font-medium text-foreground tabular-nums">{BLOCK_ITEMS.length}</span>{" "}
    个区块 ·{" "}
    <span className="font-mono font-medium text-foreground tabular-nums">
      {TEMPLATE_ITEMS.length}
    </span>{" "}
    套模板 ·{" "}
    <span className="font-mono font-medium text-foreground tabular-nums">{FRAMEWORKS.length}</span>{" "}
    大框架
  </p>
);

export const HeroSection = () => (
  <section className="relative overflow-x-clip">
    <div
      aria-hidden="true"
      className="hero-drafting-grid pointer-events-none absolute inset-x-0 top-0 h-full opacity-75 dark:opacity-55"
    />

    <div className="relative mx-auto flex max-w-[1400px] flex-col items-center px-5 pt-10 pb-9 text-center md:px-9 md:pt-12 md:pb-10">
      <HeroStats />

      <h1
        style={order(1)}
        className="rise mt-3.5 text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] text-foreground sm:text-[44px] md:text-[50px]"
      >
        开源跨框架 UI 组件库
      </h1>

      <p
        style={order(2)}
        className="rise mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-muted-foreground md:text-[16px]"
      >
        收录基础控件、物理动效与 AI 交互组件。React 支持 CLI 按需复制源码，Vue、Svelte、Solid 与
        Angular 直接接入零依赖 Web Components 内核。
      </p>

      <div
        style={order(3)}
        className="rise mt-7 flex w-full max-w-full flex-wrap items-center justify-center gap-3"
      >
        <LinkButton href="/components" tone="solid">
          <span>浏览组件</span>
          <ArrowRightIcon weight="bold" aria-hidden="true" />
        </LinkButton>

        <LinkButton href="/blocks" tone="outline">
          <span>探索区块</span>
        </LinkButton>

        <div className="flex h-11 max-w-full min-w-0 items-center gap-2 rounded-full bg-(--site-surface) py-1 pr-1.5 pl-4 shadow-2xs ring-1 ring-border">
          <span aria-hidden="true" className="font-mono text-xs text-muted-foreground select-none">
            $
          </span>
          <code className="truncate font-mono text-xs text-foreground">{QUICK_CLI}</code>
          <CopyButton text={QUICK_CLI} label="复制快速安装命令" />
        </div>
      </div>
    </div>
  </section>
);
