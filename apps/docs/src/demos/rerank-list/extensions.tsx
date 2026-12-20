"use client";

import { RerankList } from "@matt-ui/motion";
import { useState } from "react";
import { EXTENSIONS_RERANK_QUERIES } from "./data";

export default function RerankListExtensions() {
  const [topK, setTopK] = useState(3);
  return (
    <RerankList
      autoPlay={false}
      data={EXTENSIONS_RERANK_QUERIES}
      topK={topK}
      onTopKChange={setTopK}
      model={{ id: "postgres", name: "数据库运维手册", subtitle: "检索结果复核" }}
    />
  );
}
