"use client";

import { CodeBlock } from "@matt-ui/ui";

const CODE = `import { Bubble, BubbleContent, BubbleGroup } from "@matt-ui/ui";

export function StudioThread() {
  return (
    <BubbleGroup align="end">
      <Bubble tail variant="signal">
        <BubbleContent>新版陶瓷釉面样张已归档。</BubbleContent>
      </Bubble>
    </BubbleGroup>
  );
}`;

export default function CodeBlockBasicDemo() {
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock
        code={CODE}
        filename="studio-thread.tsx"
        language="tsx"
        highlightLines={[6, 7, 8]}
      />
    </div>
  );
}
