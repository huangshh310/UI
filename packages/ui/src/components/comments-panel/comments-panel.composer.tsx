"use client";

/** CommentsPanel 底部输入区：当前用户头像、/edit 快捷提示与 Enter 发送。 */
import { ArrowUp } from "lucide-react";
import { useId, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { cn } from "@matt-ui/utils";
import { Avatar } from "../avatar/index.js";
import type { CommentsPanelAuthor } from "./comments-panel.types.js";
import { COMMENTS_PANEL_FOCUS } from "./comments-panel.variants.js";

const ComposerInput = ({
  inputId,
  placeholder,
  value,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
}: {
  inputId: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) => (
  <>
    <label htmlFor={inputId} className="sr-only">
      添加评论
    </label>
    <input
      id={inputId}
      type="text"
      value={value}
      autoComplete="off"
      enterKeyHint="send"
      placeholder={placeholder}
      onChange={(event) => onValueChange(event.target.value)}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
      className={cn(
        "h-7 min-w-0 flex-1 rounded-sm bg-transparent text-[13px] leading-5 text-foreground placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base",
        COMMENTS_PANEL_FOCUS,
      )}
    />
  </>
);

const SendButton = ({ disabled }: { disabled: boolean }) => (
  <button
    type="submit"
    aria-label="发送评论"
    disabled={disabled}
    className={cn(
      "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-opacity duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-30 pointer-coarse:size-11",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
  </button>
);

const ComposerForm = ({
  inputId,
  currentUser,
  placeholder,
  value,
  composing,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: {
  inputId: string;
  currentUser: CommentsPanelAuthor;
  placeholder: string;
  value: string;
  composing: boolean;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => (
  <form
    onSubmit={onSubmit}
    className="flex shrink-0 items-center gap-2 border-t border-solid border-border py-2 pr-2 pl-4"
  >
    <Avatar
      name={currentUser.name}
      src={currentUser.avatarUrl}
      alt=""
      size="sm"
      className="size-5 border-0 text-[10px]"
    />
    <ComposerInput
      inputId={inputId}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
    />
    <SendButton disabled={!value.trim() || composing} />
  </form>
);

export const CommentsPanelComposer = ({
  currentUser,
  placeholder,
  onSubmit,
}: {
  currentUser: CommentsPanelAuthor;
  placeholder: string;
  onSubmit: (text: string) => boolean;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    if (onSubmit(draft)) setDraft("");
  };

  const guardComposition = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && (composing || event.nativeEvent.isComposing)) {
      event.preventDefault();
    }
  };

  return (
    <ComposerForm
      inputId={inputId}
      currentUser={currentUser}
      placeholder={placeholder}
      value={draft}
      composing={composing}
      onValueChange={setDraft}
      onCompositionStart={() => setComposing(true)}
      onCompositionEnd={() => setComposing(false)}
      onKeyDown={guardComposition}
      onSubmit={submit}
    />
  );
};
