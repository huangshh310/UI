"use client";

import { RerankList } from "@matt-ui/motion";
import { BASIC_RERANK_QUERIES } from "./data";

export default function RerankListBasic() {
  return <RerankList data={BASIC_RERANK_QUERIES} />;
}
