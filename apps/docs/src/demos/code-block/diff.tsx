"use client";

import { CodeBlock } from "@matt-ui/ui";

const DIFF_CODE = `// 升级主题对比度与微光边框 Token
const theme = {
  signal: "#7c65e0",
  signal: "#6547d4", // 双主题 WCAG AA 6.17:1
  specular: "rgba(255, 255, 255, 0.24)",
  radius: "0.75rem",
};`;

export default function CodeBlockDiffDemo() {
  return (
    <div className="w-full max-w-xl">
      <CodeBlock
        code={DIFF_CODE}
        filename="tokens.ts"
        language="ts"
        variant="elevated"
        removedLines={[3]}
        addedLines={[4, 5]}
      />
    </div>
  );
}
