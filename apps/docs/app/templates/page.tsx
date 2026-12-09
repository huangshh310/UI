/**
 * 页面模板目录页：整页级控制台壳、AI 工作台、智能体驾驶舱与认证引导等完整应用骨架。
 */
import type { Metadata } from "next";
import { TemplatesDirectory } from "@/gallery/templates-directory";
import { recentComponentSlugs } from "@/registry/registry";

export const metadata: Metadata = {
  title: "页面模板",
  description: "整页级应用骨架与多模态工作台模板，支持响应式视口预览与一键源码安装。",
};

const TemplatesPage = () => {
  const recentSlugs = recentComponentSlugs();

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 md:px-9 md:pt-14">
      <header className="mb-7">
        <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] md:text-[42px]">
          页面模板
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          面向真实产品交付的整页级应用骨架，涵盖控制台、AI
          工作台、智能体驾驶舱、文件管理、初始化引导与认证页面。
        </p>
      </header>
      <TemplatesDirectory recentSlugs={recentSlugs} />
    </div>
  );
};

export default TemplatesPage;
