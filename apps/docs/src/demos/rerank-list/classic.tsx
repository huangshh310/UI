"use client";

import { RerankList, type RerankQuery } from "@matt-ui/motion";
import { BookOpen, MessageSquareText, ScrollText } from "lucide-react";

const manual = { name: "产品手册", logo: <BookOpen className="text-trail-strong" /> };
const policy = { name: "访问策略", logo: <ScrollText className="text-success" /> };
const help = { name: "工单", logo: <MessageSquareText className="text-info" /> };

const queries: RerankQuery[] = [
  {
    id: "share",
    query: "如何让外部协作者只能查看设计稿？",
    chunks: [
      {
        id: "invite",
        title: "邀请工作区成员",
        snippet: "通过邮箱邀请团队成员，成员默认可以新建和编辑文件。",
        source: manual,
        similarity: 0.94,
        relevance: 0.22,
      },
      {
        id: "guest",
        title: "外部访客的权限边界",
        snippet: "访客仅能访问明确授权的文件，不能浏览其他项目。",
        source: policy,
        similarity: 0.88,
        relevance: 0.86,
      },
      {
        id: "link",
        title: "分享链接 › 仅查看",
        snippet: "选择指定访客，将访问权限设为仅查看，并关闭另存副本。",
        source: manual,
        similarity: 0.83,
        relevance: 0.98,
        reason: "同时限定了访问对象和操作权限。",
      },
      {
        id: "remove",
        title: "撤回文件访问权限",
        snippet: "在共享列表中移除访客，原链接会立即失效。",
        source: help,
        similarity: 0.72,
        relevance: 0.45,
      },
      {
        id: "export",
        title: "导出设计稿",
        snippet: "导出前可设置画板范围和图像分辨率。",
        source: manual,
        similarity: 0.69,
        relevance: 0.14,
      },
    ],
  },
];

export function RerankListClassic() {
  return (
    <RerankList
      surface="classic"
      autoPlay={false}
      queries={queries}
      topK={2}
      model={{ id: "workspace", name: "知识库检索", subtitle: "跨语言重排" }}
    />
  );
}
