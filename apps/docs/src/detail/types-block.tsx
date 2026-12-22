/**
 * 公开类型：直接展示组件目录中的 <name>.types.ts，与安装到项目中的类型声明一致，可一键复制。
 */
import { CodeTabs } from "./code-tabs";

export const TypesBlock = ({
  fileName,
  code,
  html,
}: {
  fileName: string;
  code: string;
  html: string;
}) => (
  <section
    data-testid="types-block"
    aria-labelledby="types-title"
    className="rounded-2xl bg-(--site-surface) p-5 shadow-xs"
  >
    <h2 id="types-title" className="mb-4 text-lg font-semibold tracking-tight">
      类型
    </h2>
    <CodeTabs
      files={[{ name: fileName, code, html, copyLabel: "复制类型定义" }]}
      maxHeightClass="max-h-[520px]"
    />
  </section>
);
