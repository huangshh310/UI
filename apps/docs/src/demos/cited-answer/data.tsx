import type { CitedAnswerData, CitedSegment, CitedSource } from "@matt-ui/ui";
import { BookOpen } from "lucide-react";

export const DEMO_SOURCES: CitedSource[] = [
  {
    id: "mdn",
    site: "MDN Web Docs",
    title: "HTTP 缓存",
    url: "https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching",
    date: "2026 年 7 月 1 日",
    quote:
      "HTTP 缓存会存储与请求关联的响应，并将存储的响应复用于后续请求。\n\n可复用性有几个优点。首先，由于不需要将请求传递到源服务器，因此客户端和缓存越近，响应速度就越快。",
    highlight: ["复用于后续请求", "不需要将请求传递到源服务器", "响应速度就越快"],
  },
  {
    id: "web",
    site: "web.dev",
    title: "使用 HTTP 缓存防止不必要的网络请求",
    url: "https://web.dev/articles/http-cache?hl=zh-cn",
    date: "2018 年 11 月 5 日",
    quote:
      "浏览器发出的所有 HTTP 请求都会先路由到浏览器缓存，以检查是否存在可用于满足请求的有效缓存响应。如果匹配，系统会从缓存中读取响应，从而消除网络延迟和传输产生的数据费用。",
    highlight: ["有效缓存响应", "从缓存中读取响应", "网络延迟和传输产生的数据费用"],
  },
  {
    id: "tools",
    site: "Chrome DevTools",
    title: "网络功能参考 · 通过停用浏览器缓存来模拟初访者",
    url: "https://developer.chrome.com/docs/devtools/network/reference?hl=zh-cn#disable-cache",
    date: "2024 年 7 月 16 日",
    quote:
      "如需模拟初次使用的用户体验，请选中 Disable cache 复选框。开发者工具会停用浏览器缓存。这样可以更准确地模拟初次使用的用户的体验，因为在重复访问时，请求是从浏览器缓存中传送的。",
    highlight: ["选中 Disable cache 复选框", "停用浏览器缓存", "在重复访问时"],
  },
];

export const ANSWER_SEGMENTS: CitedSegment[] = [
  {
    text: "第二次打开同一个网页时，图片和样式表往往加载得更快，因为浏览器可以通过 HTTP 缓存复用上次请求得到的响应。",
    cite: ["mdn"],
  },
  {
    text: "命中本地缓存时，浏览器可以直接取回文件，省去一次往返源服务器的等待。对于离源服务器较远的访客，这段等待时间往往更长。",
    cite: ["mdn"],
  },
  {
    text: "例如，从文章列表进入详情页时，只要两页共用的站点图标仍在缓存有效期内，浏览器就有机会省下重复下载它的时间和流量。",
    cite: ["web", "mdn"],
  },
  {
    paragraph: true,
    text: "要测出新访客第一次打开页面需要等多久，可以在开发者工具的网络面板中勾选 Disable cache。",
    cite: ["tools"],
  },
  {
    text: "保持开发者工具打开，刷新网页。这时浏览器会重新请求资源。取消勾选后，再次访问时就能看到浏览器复用缓存的效果。",
    cite: ["tools"],
  },
  {
    text: "建议保持网络条件一致，在网络面板里分别记录图片、脚本和样式表的传输量与耗时，对比两次加载结果，看看哪些资源节省的时间最多。",
  },
];

export const FOLLOW_UP_SEGMENTS: CitedSegment[] = [
  { text: "如何判断网页加载变快是不是缓存的功劳？" },
  {
    paragraph: true,
    text: "先打开网络面板，勾选 Disable cache，刷新页面，记下图片和样式表的传输量。",
    cite: ["tools"],
  },
  { text: "然后取消勾选，重新加载页面以填充缓存，再刷新一次。", cite: ["tools", "mdn"] },
  { text: "如果浏览器可以直接复用有效响应，这次就不需要通过网络重新传输这些文件。", cite: ["web"] },
];

export const BASIC_ANSWER_DATA: CitedAnswerData = {
  segments: ANSWER_SEGMENTS,
  sources: DEMO_SOURCES,
  pagesRead: 12,
};

export const FOLLOW_UP_ANSWER_DATA: CitedAnswerData = {
  segments: FOLLOW_UP_SEGMENTS,
  sources: DEMO_SOURCES,
  pagesRead: 12,
};

export const PREVIEW_SOURCE: CitedSource = {
  id: "private",
  title: "HTTP 缓存 · 私有缓存",
  site: "MDN Web Docs",
  icon: <BookOpen />,
  url: "https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching#私有缓存",
  quote: "如果响应包含个性化内容并且你只想将响应存储在私有缓存中，则必须指定 private 指令。",
  highlight: ["个性化内容", "必须指定 private 指令"],
};

export const PREVIEW_DATA: CitedAnswerData = {
  sources: [PREVIEW_SOURCE],
  segments: [
    {
      text: "希望个人资料页只在用户自己的浏览器中缓存时，可以设置 Cache-Control: private。",
      cite: ["private"],
    },
  ],
};

export interface SearchApiResponse {
  scannedPages: number;
  claims: { body: string; refIds?: string[]; newParagraph?: boolean }[];
  references: {
    refId: string;
    domain: string;
    heading: string;
    href: string;
    publishedAt: string;
    excerpt: string;
    keyTerms: string[];
  }[];
}

export const SEARCH_API_RESPONSE: SearchApiResponse = {
  scannedPages: 6,
  claims: [
    {
      body: "Using immutable cache directives lets browsers skip revalidation for hashed static assets.",
      refIds: ["rfc"],
    },
    {
      body: "Always pair immutable with content-hashed filenames so deployments invalidate cleanly.",
      refIds: ["rfc"],
      newParagraph: true,
    },
  ],
  references: [
    {
      refId: "rfc",
      domain: "RFC 8246",
      heading: "HTTP Immutable Responses",
      href: "https://www.rfc-editor.org/rfc/rfc8246",
      publishedAt: "2017-09-01",
      excerpt:
        "The immutable HTTP response Cache-Control extension allows servers to identify resources that will not be updated during their freshness lifetime.",
      keyTerms: ["will not be updated", "freshness lifetime"],
    },
  ],
};

export const toCitedAnswerData = (res: SearchApiResponse): CitedAnswerData => ({
  pagesRead: res.scannedPages,
  segments: res.claims.map((claim) => ({
    text: claim.body,
    cite: claim.refIds,
    paragraph: claim.newParagraph,
  })),
  sources: res.references.map((ref) => ({
    id: ref.refId,
    site: ref.domain,
    title: ref.heading,
    url: ref.href,
    date: ref.publishedAt,
    quote: ref.excerpt,
    highlight: ref.keyTerms,
  })),
});
