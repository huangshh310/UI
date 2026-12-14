"use client";

import { CitedAnswer, type CitedSource } from "@matt-ui/ui";
import { BookOpen } from "lucide-react";
import { useState } from "react";

const source: CitedSource = {
  id: "private",
  title: "HTTP 缓存 · 私有缓存",
  site: "MDN Web Docs",
  icon: <BookOpen />,
  url: "https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching#私有缓存",
  quote: "如果响应包含个性化内容并且你只想将响应存储在私有缓存中，则必须指定 private 指令。",
  highlight: ["个性化内容", "必须指定 private 指令"],
};

export function CitedAnswerPreview() {
  const [reading, setReading] = useState<CitedSource | null>(null);
  return (
    <div className="w-full max-w-[340px]">
      <CitedAnswer
        sources={[source]}
        segments={[
          {
            text: "希望个人资料页只在用户自己的浏览器中缓存时，可以设置 Cache-Control: private。",
            cite: ["private"],
          },
        ]}
        defaultOpen="private"
        onOpenSource={setReading}
        onPreviewChange={() => setReading(null)}
      />
      {reading && (
        <section aria-label="延伸阅读" className="mt-4 space-y-2 text-sm text-muted-foreground">
          <h4 className="font-medium text-foreground">{reading.title}</h4>
          <p>
            共享缓存可能会将同一个响应交给多位用户。即使请求中包含
            Cookie，也应在响应头中明确标注私有缓存策略。
          </p>
          <a
            className="text-foreground underline underline-offset-4"
            href="https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching#私有缓存"
            target="_blank"
            rel="noopener noreferrer"
          >
            在 {reading.site} 阅读全文
          </a>
        </section>
      )}
    </div>
  );
}
