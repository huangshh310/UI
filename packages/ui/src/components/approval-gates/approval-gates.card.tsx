import { cn } from "@matt-ui/utils";
import { ChevronDown, Lock, Pencil } from "lucide-react";
import { useState } from "react";
import { GateMark } from "./approval-gates.summary.js";
import type { ApprovalGate, GateDiff, GateLine, GateStatus } from "./approval-gates.types.js";
import {
  gateBadge,
  gateGhost,
  gateKindName,
  gateOutline,
  gatePanel,
  gateSolid,
} from "./approval-gates.variants.js";

const kindLabel: Record<ApprovalGate["kind"], string> = {
  file: "修改",
  message: "消息",
  tool: "参数",
  agent: "提示词",
};
function messageParts(input: string) {
  const [subject, ...body] = input.split("\n");
  return { subject, body: body.join("\n") };
}
function InputPanel({ gate }: { gate: ApprovalGate }) {
  if (!gate.input) return null;
  if (gate.kind === "message") {
    const { subject, body } = messageParts(gate.input);
    return (
      <div className="mt-2 rounded-lg bg-muted/60 px-3 py-2.5">
        <div className="font-medium wrap-anywhere">{subject}</div>
        {body && (
          <div className="mt-1 whitespace-pre-wrap text-muted-foreground wrap-anywhere">{body}</div>
        )}
      </div>
    );
  }
  const mono = gate.kind === "tool" || gate.kind === "file";
  return (
    <pre
      className={cn(
        "m-0 mt-2 overflow-x-auto rounded-lg bg-muted/60 px-3 py-2.5 text-[12px] leading-[18px] whitespace-pre-wrap wrap-anywhere",
        mono && "font-mono",
      )}
    >
      {gate.input}
    </pre>
  );
}
function lineMark(line: GateLine) {
  if (line.type === "ctx") return null;
  return <span className="sr-only">{line.type === "del" ? "Removed: " : "Added: "}</span>;
}
export function GateDiffBlock({ file, lines }: GateDiff) {
  return (
    <div className="mt-2 overflow-hidden rounded-lg bg-muted/60">
      <div className="px-3 pt-2 pb-1 font-mono text-[11.5px] text-muted-foreground">{file}</div>
      <div className="pb-2 font-mono text-[12px] leading-[18px]">
        {lines.map((line, index) => (
          <div
            key={`${file}-${index}`}
            className={cn(
              "flex gap-1.5 px-3 whitespace-pre-wrap wrap-anywhere",
              line.type === "del" && "bg-destructive/10",
              line.type === "add" && "bg-success/10",
            )}
          >
            <span aria-hidden className="shrink-0 text-muted-foreground">
              {line.type === "del" ? "−" : line.type === "add" ? "+" : " "}
            </span>
            {lineMark(line)}
            <span className="min-w-0">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function Context({ steps }: { steps?: readonly string[] }) {
  const [open, setOpen] = useState(false);
  if (!steps?.length) return null;
  return (
    <div className="mt-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(gateGhost, "h-6 gap-1 px-1.5 text-[12.5px] text-muted-foreground")}
      >
        完整上下文
        <ChevronDown
          aria-hidden
          size={13}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <ol className="m-0 mt-1 grid list-none gap-1 border-l border-border pl-3 text-[12.5px] text-muted-foreground">
          {steps.map((step) => (
            <li className="wrap-anywhere" key={step}>
              {step}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
function Editor({
  draft,
  onDraft,
  onCancel,
  onSave,
}: {
  draft: string;
  onDraft: (value: string) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-2">
      <textarea
        aria-label="修改内容"
        value={draft}
        onChange={(event) => onDraft(event.target.value)}
        rows={5}
        className="w-full resize-y rounded-lg border border-solid border-input bg-card px-3 py-2 font-sans text-[13px] leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="mt-2 flex justify-end gap-1">
        <button type="button" onClick={onCancel} className={gateGhost}>
          取消
        </button>
        <button type="button" onClick={onSave} className={gateSolid}>
          保存并批准
        </button>
      </div>
    </div>
  );
}
function GateTop({ gate }: { gate: ApprovalGate }) {
  return (
    <div className="flex items-center gap-2">
      <GateMark seed={gate.agent} />
      <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
        {gate.agent} · {gateKindName[gate.kind]}
        {gate.at ? ` · ${gate.at}` : ""}
      </span>
      {gate.holds?.length ? (
        <span className={cn(gateBadge, "bg-warning/16 text-warning")}>
          <Lock aria-hidden size={11} />
          Blocking
        </span>
      ) : null}
    </div>
  );
}
function GateBody({
  gate,
  editing,
  draft,
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  actions: GateCardActions;
}) {
  if (editing)
    return (
      <Editor
        draft={draft}
        onDraft={actions.onDraft}
        onCancel={actions.onCancel}
        onSave={actions.onSave}
      />
    );
  return (
    <>
      <InputPanel gate={gate} />
      {gate.diff?.map((file) => (
        <GateDiffBlock key={file.file} {...file} />
      ))}
      {gate.files?.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {gate.files.map((file) => (
            <span
              key={file.name}
              className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[11.5px]"
            >
              {file.name}
              {file.meta ? <span className="ml-1 text-muted-foreground">{file.meta}</span> : null}
            </span>
          ))}
        </div>
      ) : null}
      <Context steps={gate.context} />
    </>
  );
}
function GateFooter({ gate, actions }: { gate: ApprovalGate; actions: GateCardActions }) {
  return (
    <div className="mt-3.5 flex items-center gap-1 border-t border-border/70 pt-2.5">
      <button type="button" onClick={actions.onEdit} className={gateGhost}>
        <Pencil aria-hidden size={12} />
        {gate.kind === "file" ? "请求修改" : "编辑"}
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button type="button" onClick={actions.onReject} className={gateOutline}>
          拒绝
        </button>
        <button data-gate-approve type="button" onClick={actions.onApprove} className={gateSolid}>
          批准
        </button>
      </div>
    </div>
  );
}
export interface GateCardActions {
  onEdit: () => void;
  onCancel: () => void;
  onDraft: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
  onSave: () => void;
}
export function GateCard({
  gate,
  editing,
  draft,
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  actions: GateCardActions;
}) {
  return (
    <div data-slot="gate-card" className={cn(gatePanel, "relative px-4 pt-3.5 pb-3")}>
      <GateTop gate={gate} />
      <h3 className="m-0 mt-2.5 text-[15px] leading-6 font-semibold wrap-anywhere">
        {gate.action}
      </h3>
      <p className="m-0 mt-1 text-[13px] text-muted-foreground wrap-anywhere">{gate.reason}</p>
      <div className="mt-3 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {kindLabel[gate.kind]}
      </div>
      <GateBody gate={gate} editing={editing} draft={draft} actions={actions} />
      {!editing && <GateFooter gate={gate} actions={actions} />}
    </div>
  );
}
export type { GateStatus };
