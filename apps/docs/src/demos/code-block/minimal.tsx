"use client";

import { CodeBlock } from "@matt-ui/ui";

const CMD = `# 通过 CLI 按需拷贝源码到当前项目
pnpm dlx @matt-ui/cli add huangshh310/UI/code-block`;

export default function CodeBlockMinimalDemo() {
  return (
    <div className="w-full max-w-xl">
      <CodeBlock code={CMD} language="bash" variant="minimal" showLineNumbers={false} />
    </div>
  );
}
