/**
 * 组件详情页正文（共享 Web Components 内核各框架视图）：不引入任何 React 示例加载图。
 */
import { ComponentFooterNav } from "@/detail/component-footer-nav";
import { ComponentHeader } from "@/detail/component-header";
import { ComponentMain } from "@/detail/component-main";
import { DetailAccessibility, DetailApi, DetailInstall } from "@/detail/detail-sections";
import {
  detailDescription,
  detailPrompt,
  detailUsage,
  isResponsiveDetail,
} from "@/detail/detail-selectors";
import { KernelExamples } from "@/detail/kernel-examples";
import { KernelPreview } from "@/detail/kernel-preview";
import { MissingFrameworkCard } from "@/detail/missing-framework-card";
import { frameworkDoc } from "@/registry/framework-docs";
import type { FrameworkId } from "@/registry/framework-support";
import { entryKind } from "@/registry/helpers";
import type { ComponentDoc } from "@/registry/registry.types";

export const KernelFrameworkArticle = async ({
  component,
  framework,
}: {
  component: ComponentDoc;
  framework: Exclude<FrameworkId, "react">;
}) => {
  const kernel = frameworkDoc(component.slug, framework);
  const usage = await detailUsage(component, framework, kernel);
  const responsive = isResponsiveDetail(component);
  const preview = kernel ? (
    <KernelPreview markup={kernel.markup} />
  ) : (
    <MissingFrameworkCard title="预览" />
  );

  return (
    <article className="flex min-w-0 flex-col gap-8">
      <ComponentHeader
        component={component}
        framework={framework}
        description={detailDescription(component, framework, kernel)}
      />
      <ComponentMain
        key={`${component.slug}:${framework}`}
        preview={preview}
        usage={usage}
        sourceUrl={`/code/${component.slug}/${framework}`}
        prompt={detailPrompt(component, framework, kernel)}
        responsive={responsive}
        isTemplate={entryKind(component) === "template"}
      />
      <DetailInstall component={component} framework={framework} kernel={kernel} />
      <DetailApi component={component} framework={framework} kernel={kernel} />
      {kernel ? <KernelExamples examples={kernel.examples} /> : null}
      <DetailAccessibility component={component} framework={framework} kernel={kernel} />
      <ComponentFooterNav component={component} />
    </article>
  );
};
