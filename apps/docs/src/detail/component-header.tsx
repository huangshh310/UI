/** 组件详情页头部：标题、当前事实描述与框架选择器。 */
import { FrameworkSelector } from "@/detail/framework-selector";
import type { FrameworkId } from "@/registry/framework-support";
import type { ComponentDoc } from "@/registry/registry.types";

export const ComponentHeader = ({
  component,
  framework,
  description,
}: {
  component: ComponentDoc;
  framework: FrameworkId;
  description: string;
}) => (
  <header>
    <h1 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{component.name}</h1>
    <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
      {description}
    </p>
    <div className="mt-5">
      <FrameworkSelector slug={component.slug} current={framework} />
    </div>
  </header>
);
