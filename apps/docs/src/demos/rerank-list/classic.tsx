"use client";

import { RerankList } from "@matt-ui/motion";
import { CLASSIC_RERANK_QUERIES } from "./data";

export default function RerankListClassic() {
  return (
    <RerankList
      surface="classic"
      autoPlay={false}
      data={CLASSIC_RERANK_QUERIES}
      topK={2}
      model={{ id: "workspace", name: "知识库检索", subtitle: "跨语言重排" }}
    />
  );
}
