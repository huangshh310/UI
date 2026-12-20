"use client";

/** CommentsPanel 底部输入区：当前用户头像、/edit 快捷提示与 Enter 发送。 */
import { ArrowUp } from "lucide-react";
import { useId, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { cn } from "@matt-ui/utils";
import { Avatar } from "../avatar/index.js";
import type { CommentsPanelAuthor, CommentsPanelLabels } from "./comments-panel.types.js";
import { COMMENTS_PANEL_FOCUS } from "./comments-panel.variants.js";

const ComposerInput = ({
  inputId,
  label,
  placeholder,
  value,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
}: {
  inputId: string;
  label: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) => (
  <>
    <label htmlFor={inputId} className="sr-only">
      {label}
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

const SendButton = ({ label, disabled }: { label: string; disabled: boolean }) => (
  <button
    type="submit"
    aria-label={label}
    disabled={disabled}
    className={cn(
      "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-opacity duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-30 pointer-coarse:size-11",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
  </button>
);

const CurrentUserAvatar = ({ user }: { user?: CommentsPanelAuthor }) =>
  user ? (
    <Avatar
      name={user.name}
      src={user.avatarUrl}
      alt=""
      size="sm"
      className="size-5 border-0 text-[10px]"
    />
  ) : null;

const ComposerForm = ({
  inputId,
  currentUser,
  placeholder,
  labels,
  value,
  composing,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: {
  inputId: string;
  currentUser?: CommentsPanelAuthor;
  placeholder: string;
  labels: CommentsPanelLabels;
  value: string;
  composing: boolean;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => (
  <form
    data-slot="comments-panel-composer"
    onSubmit={onSubmit}
    className="flex shrink-0 items-center gap-2 border-t border-solid border-border py-2 pr-2 pl-4"
  >
    <CurrentUserAvatar user={currentUser} />
    <ComposerInput
      inputId={inputId}
      label={labels.addComment}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
    />
    <SendButton label={labels.send} disabled={!value.trim() || composing} />
  </form>
);

export const CommentsPanelComposer = ({
  currentUser,
  placeholder,
  labels,
  onSubmit,
}: {
  currentUser?: CommentsPanelAuthor;
  placeholder: string;
  labels: CommentsPanelLabels;
  onSubmit: (text: string) => void;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSubmit(text);
    setDraft("");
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
      labels={labels}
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
