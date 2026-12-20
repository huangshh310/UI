/**
 * 共享内核组件的示例列表：每个示例同时提供真实自定义元素预览与同一份 markup 源码。
 */
import { highlightCode } from "@/registry/source";
import type { KernelExample } from "@/registry/framework-docs/types";
import { KernelPreview } from "./kernel-preview";
import { SpecimenBlock } from "./specimen-block";

export const KernelExamples = async ({ examples }: { examples: KernelExample[] }) => {
  const codes = await Promise.all(examples.map(({ markup }) => highlightCode(markup)));

  return (
    <section aria-labelledby="examples-title" className="flex flex-col gap-5">
      <h2 id="examples-title" className="px-1 text-lg font-semibold tracking-tight">
        示例
      </h2>
      {examples.map(({ slug, name, description, markup }, index) => (
        <SpecimenBlock
          key={slug}
          id={slug}
          name={name}
          description={description}
          preview={<KernelPreview markup={markup} showLabel={false} />}
          files={[{ name: `${slug}.html`, code: markup, html: codes[index] ?? "" }]}
          responsive={false}
          compact
        />
      ))}
    </section>
  );
};
