/**
 * 文档页：无框线卡片与直接命令示例，集中呈现源码安装、包入口、跨框架内核、双主题与规范索引。
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BLOCK_ITEMS, COMPONENTS, CORE_COMPONENTS, TEMPLATE_ITEMS } from "@/registry/registry";
import { REGISTRY_ADDRESS, REPOSITORY_URL } from "@/site/constants";
import { DocCommand } from "@/site/doc-command";

export const metadata: Metadata = {
  title: "快速开始",
};

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded-md bg-(--site-stage) px-1.5 py-0.5 font-mono text-xs text-foreground">
    {children}
  </code>
);

const DocLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
  >
    {children}
  </a>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-3xl bg-(--site-surface) p-6 shadow-xs md:p-7">
    <h2 className="mb-3 text-lg font-semibold tracking-tight">{title}</h2>
    <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
      {children}
    </div>
  </section>
);

const InstallSections = () => (
  <>
    <Section title="项目要求">
      <p>
        React 源码分发需要 React 19 与 Tailwind CSS v4 项目。CLI 会向上自动识别包管理器（
        <Code>pnpm</Code> / <Code>yarn</Code> / <Code>bun</Code> / <Code>npm</Code>
        ），并按序检测 <Code>src/index.css</Code>、<Code>src/app/globals.css</Code> 或{" "}
        <Code>app/globals.css</Code> 合并缺失变量；都不存在时创建 <Code>src/index.css</Code>。
      </p>
    </Section>

    <Section title="安装组件（源码分发）">
      <p>
        以安装 Button 为例（当前共收录 {COMPONENTS.length} 个条目，涵盖 {CORE_COMPONENTS.length}{" "}
        个核心组件、{BLOCK_ITEMS.length} 个区块与 {TEMPLATE_ITEMS.length} 套页面模板）：
      </p>
      <DocCommand command={`pnpm dlx @matt-ui/cli add ${REGISTRY_ADDRESS}/button`} />
      <p>
        源文件写入 <Code>src/components/ui/</Code>（无 <Code>src/</Code> 目录时写入{" "}
        <Code>components/ui/</Code>），工具函数写入 <Code>lib/utils.ts</Code>
        ，所有 npm 依赖均按锁定的精确 SemVer 安装，并默认保护既有文件不被误覆盖。
      </p>
    </Section>
  </>
);

const ArchitectureSections = () => (
  <>
    <Section title="包入口与跨框架内核">
      <p>
        使用 npm 包时，<Code>@matt-ui/ui</Code> 主入口提供 109 个核心/AI/区块组件（自带无 Preflight{" "}
        <Code>styles.css</Code>），480 个扩展规格目录组件独立拆分在 <Code>@matt-ui/ui/catalog</Code>
        ；物理弹簧与布局动效独立位于 <Code>@matt-ui/motion</Code>。
      </p>
      <p>
        多框架项目可直接引入零运行时依赖的 Light DOM SSR-first 内核{" "}
        <Code>@matt-ui/web-components</Code>（提供 <Code>/react</Code>、<Code>/vue</Code>、
        <Code>/svelte</Code>、<Code>/solid</Code>、<Code>/angular</Code> 适配入口与按需{" "}
        <Code>/ux</Code> 规格入口），支持原生表单 <Code>FormData</Code> / <Code>reset</Code> 与 Top
        Layer 浮层。
      </p>
    </Section>

    <Section title="主题、刻度与可访问性">
      <p>
        所有设计变量以 <Code>--ui-*</Code> 为前缀，默认浅色主题，在任意祖先节点添加{" "}
        <Code>.dark</Code> 或 <Code>data-theme=&quot;dark&quot;</Code> 即可切换深色。
      </p>
      <p>
        双主题语义色与柔和状态徽章底色全部满足 WCAG AA（前景对比度 &gt;= 4.5:1，输入边框与焦点环
        &gt;= 3:1），全系统统一深邃紫信号色 <Code>--ui-signal</Code>，浮层统一遵循{" "}
        <Code>--ui-z-*</Code> 层级刻度，动效遵循 <Code>prefers-reduced-motion</Code>。
      </p>
    </Section>

    <Section title="协议规范与源码仓库">
      <p>
        AI 智能体集成可直接读取机器可读协议端点{" "}
        <DocLink href="/ai-surface-spec.txt">/ai-surface-spec.txt</DocLink> 与全站组件索引{" "}
        <DocLink href="/llms.txt">/llms.txt</DocLink>；完整研发规范（<Code>docs/specs/</Code>
        ）、架构决策与测试见 <DocLink href={REPOSITORY_URL}>GitHub 仓库</DocLink>（MIT 许可）。
      </p>
    </Section>
  </>
);

const DocsPage = () => (
  <div className="mx-auto max-w-3xl px-5 pt-10 pb-24 md:px-9 md:pt-14">
    <header className="mb-9">
      <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] md:text-[44px]">
        快速开始
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        支持源码所有权分发、无 Tailwind npm 包直引与跨框架 Web Components 共享内核。
      </p>
    </header>

    <div className="flex flex-col gap-5">
      <InstallSections />
      <ArchitectureSections />
    </div>
  </div>
);

export default DocsPage;
