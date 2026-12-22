/**
 * 组件详情页正文：React canonical 页与各框架内核页共用。
 * 每个框架是独立的静态路由，页面负载只包含当前框架的预览、源码与 API。
 */
import { ComponentFooterNav } from "@/detail/component-footer-nav";
import { ComponentHeader } from "@/detail/component-header";
import { ComponentMain } from "@/detail/component-main";
import {
  DetailAccessibility,
  DetailApi,
  DetailExamples,
  DetailInstall,
  DetailTypes,
} from "@/detail/detail-sections";
import {
  detailDescription,
  detailPreview,
  detailPrompt,
  detailUsage,
  isResponsiveDetail,
} from "@/detail/detail-selectors";
import { frameworkDoc } from "@/registry/framework-docs";
import type { FrameworkId } from "@/registry/framework-support";
import { entryKind } from "@/registry/helpers";
import type { ComponentDoc } from "@/registry/registry.types";

export const FrameworkArticle = async ({
  component,
  framework,
}: {
  component: ComponentDoc;
  framework: FrameworkId;
}) => {
  const kernel = frameworkDoc(component.slug, framework);
  const usage = await detailUsage(component, framework, kernel);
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
        usage={usage}
        sourceUrl={`/code/${component.slug}/${framework}`}
        prompt={detailPrompt(component, framework, kernel)}
        responsive={responsive}
        isTemplate={entryKind(component) === "template"}
      />
      <DetailInstall component={component} framework={framework} kernel={kernel} />
      <DetailApi component={component} framework={framework} kernel={kernel} />
      <DetailTypes component={component} framework={framework} kernel={kernel} />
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
