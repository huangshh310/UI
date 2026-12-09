/**
 * 组件详情页：在构建期静态预渲染（SSG）React canonical 与共享 Web Components 内核各框架面板，
 * 非 React 页的预览、用法、源码与 API 全部来自同一内核事实源，不用 React 内容冒充。
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentFooterNav } from "@/detail/component-footer-nav";
import { ComponentHeader } from "@/detail/component-header";
import { ComponentMain } from "@/detail/component-main";
import {
  DetailAccessibility,
  DetailApi,
  DetailExamples,
  DetailInstall,
} from "@/detail/detail-sections";
import {
  detailDescription,
  detailPreview,
  detailPrompt,
  highlightDetail,
  isResponsiveDetail,
} from "@/detail/detail-selectors";
import { FrameworkSwitcher } from "@/detail/framework-switcher";
import { frameworkDoc } from "@/registry/framework-docs";
import { supportedFrameworks, type FrameworkId } from "@/registry/framework-support";
import { COMPONENTS, findComponent } from "@/registry/registry";
import type { ComponentDoc } from "@/registry/registry.types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** 全部详情页在构建期静态预渲染；禁止动态写入 route-cache，避免大小写不敏感文件系统上误访大写路径污染静态缓存 */
export const dynamicParams = false;

export const generateStaticParams = () => COMPONENTS.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const component = findComponent((await params).slug);
  return component ? { title: component.name, description: component.description } : {};
};

const renderFrameworkArticle = async (component: ComponentDoc, framework: FrameworkId) => {
  const kernel = frameworkDoc(component.slug, framework);
  const { usageHtml, sourceHtml } = await highlightDetail(component, framework, kernel);
  const responsive = isResponsiveDetail(component);

  return (
    <article className="flex min-w-0 flex-col gap-8">
      <ComponentHeader
        component={component}
        framework={framework}
        description={detailDescription(component, framework, kernel)}
      />
      <ComponentMain
        preview={detailPreview(component, framework, kernel)}
        usageHtml={usageHtml}
        sourceHtml={sourceHtml}
        prompt={detailPrompt(component, framework, kernel)}
        responsive={responsive}
      />
      <DetailInstall component={component} framework={framework} kernel={kernel} />
      <DetailApi component={component} framework={framework} kernel={kernel} />
      <DetailExamples
        component={component}
        framework={framework}
        kernel={kernel}
        responsive={responsive}
      />
      <DetailAccessibility component={component} framework={framework} kernel={kernel} />
      <ComponentFooterNav component={component} />
    </article>
  );
};

const ComponentPage = async ({ params }: PageProps) => {
  const component = findComponent((await params).slug);
  if (!component) notFound();

  const frameworks = supportedFrameworks(component.slug);
  if (frameworks.length <= 1) {
    return renderFrameworkArticle(component, "react");
  }

  const entries = await Promise.all(
    frameworks.map(
      async (framework) => [framework, await renderFrameworkArticle(component, framework)] as const,
    ),
  );
  const panels = Object.fromEntries(entries);
  return <FrameworkSwitcher panels={panels} fallback={panels.react} />;
};

export default ComponentPage;
