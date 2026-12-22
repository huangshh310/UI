/** canonical React 示例列表：默认呈现实时交互预览，示例代码在悬停或切换到「代码」页签时按需加载。 */
import { SpecimenBlock } from "@/detail/specimen-block";
import { DemoRenderer } from "@/gallery/demo-renderer";
import type { ComponentDoc } from "@/registry/registry.types";

export const ReactSpecimens = ({
  component,
  responsive,
}: {
  component: ComponentDoc;
  responsive: boolean;
}) => {
  const specimensUrl = `/code/${component.slug}/specimens`;

  return (
    <section aria-labelledby="examples-title" className="flex flex-col gap-5">
      <h2 id="examples-title" className="px-1 text-lg font-semibold tracking-tight">
        示例
      </h2>
      {component.specimens.map(({ slug, name, description, file }) => (
        <SpecimenBlock
          key={slug}
          id={slug}
          name={name}
          description={description}
          preview={<DemoRenderer file={file} />}
          specimensUrl={specimensUrl}
          responsive={responsive}
        />
      ))}
    </section>
  );
};
