/**
 * 设计规范页面（/design-system）：统一呈现 @matt-ui/tokens 的色彩、排印、圆角、阴影、间距、动效、焦点与层级规范。
 */
import type { Metadata } from "next";
import { DesignSystemOverviewGrid } from "@/design-system/overview-grid";
import { DesignSystemSections } from "@/design-system/spec-sections";

export const metadata: Metadata = {
  title: "设计规范",
  description:
    "matt-ui 统一设计 Token 规范：纯净中性灰白表面阶梯、深墨主按钮、系统蔚蓝焦点信号、0.5px 细环微影、同心圆角与无障碍对比度约束。",
};

const DesignSystemPage = () => (
  <div className="mx-auto max-w-[1040px] px-5 pt-10 pb-24 md:px-9 md:pt-14">
    <header className="mb-10">
      <h1 className="m-0 text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-4xl">
        设计规范
      </h1>
      <p className="m-0 mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        全部组件、区块与 72 套整页屏幕模板共享同一套 @matt-ui/tokens 变量体系：纯净中性表面阶梯、
        0.5px 细环微影、同心嵌套圆角与浅深双主题 WCAG AA 对比度保障。切换顶部浅色 /
        深色主题可实时核对每一项变量表现。
      </p>
    </header>
    <div className="flex flex-col gap-12">
      <DesignSystemOverviewGrid />
      <DesignSystemSections />
    </div>
  </div>
);

export default DesignSystemPage;
