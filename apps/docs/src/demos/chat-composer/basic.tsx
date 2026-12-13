"use client";

import Claude from "@lobehub/icons/es/Claude";
import OpenAI from "@lobehub/icons/es/OpenAI";
import { ChatComposer, defaultModels, type ChatAttachment } from "@matt-ui/ui";
import { useRef, useState } from "react";

const models = defaultModels.map((model) => {
  if (model.id === "auto") return model;
  return {
    ...model,
    logo: model.id.startsWith("gpt") ? <OpenAI size={19} /> : <Claude.Color size={19} />,
  };
});
const toolNames = {
  claude: "添加 Claude",
  skill: "录制技能",
  draw: "绘图",
  documents: "文档",
  pdf: "PDF",
  goal: "目标",
};
export function ChatComposerBasic() {
  const [result, setResult] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  function attach(item: ChatAttachment) {
    if (item === "files") {
      picker.current?.click();
      return;
    }
    if (item === "folder" || item === "plan") return;
    setResult(`已选择工具「${toolNames[item]}」`);
  }
  return (
    <div className="grid w-full max-w-[680px] min-w-0 gap-3">
      <input
        hidden
        type="file"
        multiple
        ref={picker}
        onChange={(event) =>
          setResult(Array.from(event.target.files ?? [], (file) => file.name).join("、"))
        }
      />
      <ChatComposer
        models={models}
        onAttach={attach}
        onSend={(message, details) =>
          setResult(
            `${details.plan ? "计划模式 · " : ""}${models.find((model) => model.id === details.model)?.name} · ${message}`,
          )
        }
      />
      {result && (
        <output className="px-2 text-sm break-words text-muted-foreground">{result}</output>
      )}
    </div>
  );
}
