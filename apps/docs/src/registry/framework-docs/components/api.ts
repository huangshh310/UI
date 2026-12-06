/** Web Components attribute API 行生成助手，保证文档措辞一致。 */
import type { ApiProp } from "../../registry.types";
import type { KernelExample } from "../types";

export const booleanAttribute = (name: string, description: string): ApiProp => ({
  name,
  type: "boolean attribute",
  defaultValue: "false",
  description,
});

export const stringAttribute = (
  name: string,
  description: string,
  defaultValue = '""',
): ApiProp => ({
  name,
  type: "string",
  defaultValue,
  description,
});

export const numberAttribute = (
  name: string,
  description: string,
  defaultValue: string,
): ApiProp => ({
  name,
  type: "number string",
  defaultValue,
  description,
});

const ID_REFERENCE_ATTRIBUTES = ["aria-controls", "aria-labelledby", "aria-describedby", "for"];

/** 为同页示例隔离内部 id 引用与 radio name；只改写 markup 中真实存在的 id，避免破坏外部引用。 */
const scopeExampleMarkup = (markup: string, prefix: string): string => {
  const ids = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  let scoped = markup.replace(/\sid="([^"]+)"/g, (_match, id: string) => ` id="${prefix}-${id}"`);
  for (const attribute of ID_REFERENCE_ATTRIBUTES) {
    scoped = scoped.replace(
      new RegExp(`${attribute}="([^"]+)"`, "g"),
      (_match, references: string) => {
        const mapped = references
          .split(/\s+/)
          .map((reference) => (ids.has(reference) ? `${prefix}-${reference}` : reference))
          .join(" ");
        return `${attribute}="${mapped}"`;
      },
    );
  }
  return scoped.replace(/<input\b[^>]*>/g, (tag) =>
    tag.replace(
      /\sname="([^"]+)"/,
      (_match, inputName: string) => ` name="${prefix}-${inputName}"`,
    ),
  );
};

export const kernelExample = (
  slug: string,
  name: string,
  description: string,
  markup: string,
): KernelExample => ({ slug, name, description, markup: scopeExampleMarkup(markup, slug) });
