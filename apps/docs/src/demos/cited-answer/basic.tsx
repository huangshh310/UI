"use client";

import { CitedAnswer } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_ANSWER_DATA, FOLLOW_UP_ANSWER_DATA } from "./data";

export default function CitedAnswerBasic() {
  const [following, setFollowing] = useState(false);
  return (
    <CitedAnswer
      className="max-w-[440px]"
      key={String(following)}
      data={following ? FOLLOW_UP_ANSWER_DATA : BASIC_ANSWER_DATA}
      actionLabel={following ? "返回回答" : "继续追问"}
      onAction={() => setFollowing(!following)}
    />
  );
}
