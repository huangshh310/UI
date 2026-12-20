"use client";

import { ChatComposer } from "@matt-ui/ui";
import { useRef, useState } from "react";
import { DEMO_APPS, DEMO_DICTATION, DEMO_FOLDERS, DEMO_MODELS, DEMO_TOOLS } from "./data";

export default function ChatComposerBasic() {
  const [result, setResult] = useState("");
  const [approvalLoading, setApprovalLoading] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  function attach(toolId: string) {
    if (toolId === "files") {
      picker.current?.click();
      return;
    }
    const tool = DEMO_TOOLS.find((item) => item.id === toolId);
    if (tool) setResult(`已选择工具「${tool.name}」`);
  }

  function requestApproval() {
    setApprovalLoading(true);
    window.setTimeout(() => setApprovalLoading(false), 600);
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
        models={DEMO_MODELS}
        apps={DEMO_APPS}
        defaultConnectedApps={["mail"]}
        folders={DEMO_FOLDERS}
        tools={DEMO_TOOLS}
        dictation={DEMO_DICTATION}
        approvalLoading={approvalLoading}
        onRequestApproval={requestApproval}
        onAttach={attach}
        onSend={(message, details) => {
          const modelName = DEMO_MODELS.find((m) => m.id === details.model)?.name ?? "默认";
          setResult(`${details.plan ? "计划模式 · " : ""}${modelName} · ${message}`);
        }}
      />
      {result && (
        <output className="px-2 text-sm break-words text-muted-foreground">{result}</output>
      )}
    </div>
  );
}
