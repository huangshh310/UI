/**
 * 组件详情页：React canonical 文档与共享 Web Components 内核文档按 framework 明确分流。
 * 非 React 页的预览、用法、源码与 API 都来自同一内核事实源，不用 React 内容冒充。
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
  resolveFramework,
} from "@/detail/detail-selectors";
import { frameworkDoc } from "@/registry/framework-docs";
import type { FrameworkId } from "@/registry/framework-support";
import { COMPONENTS, findComponent } from "@/registry/registry";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ framework?: string }>;
}

export const generateStaticParams = () => COMPONENTS.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const component = findComponent((await params).slug);
  return component ? { title: component.name, description: component.description } : {};
};

const ComponentPage = async ({ params, searchParams }: PageProps) => {
  const component = findComponent((await params).slug);
  if (!component) notFound();

  const requested = (await searchParams).framework as FrameworkId | undefined;
  const framework = resolveFramework(component.slug, requested);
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

export default ComponentPage;
