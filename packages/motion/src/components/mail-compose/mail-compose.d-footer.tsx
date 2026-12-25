"use client";

import { Check, ChevronDown, Paperclip, Send } from "lucide-react";
import { type ChangeEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { AiPixelMatrix, ModelGlyph, ModelMenu } from "./mail-compose.d-ai.js";
import type { MailComposeLabels, MailFooterProps, MailModel } from "./mail-compose.types.js";
import { MCMP_CLS, mcmpSendBtnClass } from "./mail-compose.variants.js";

function DraftTriggerButton({
  writing,
  activityText,
  labels,
  onDraft,
}: {
  writing: boolean;
  activityText?: string;
  labels: MailComposeLabels;
  onDraft: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="mcmp-draft-btn"
      onClick={onDraft}
      className={MCMP_CLS.aiDraftBtn}
    >
      <AiPixelMatrix writing={writing} />
      {writing ? (
        <span data-slot="mcmp-shimmer">{activityText ?? labels.writingActivity}</span>
      ) : (
        <span>{labels.draftWithAi}</span>
      )}
    </button>
  );
}

function ModelTriggerButton({
  btnRef,
  activeModel,
  menuOpen,
  selectLabel,
  onToggle,
}: {
  btnRef: RefObject<HTMLButtonElement | null>;
  activeModel?: MailModel;
  menuOpen: boolean;
  selectLabel: string;
  onToggle: () => void;
}) {
  const aria = activeModel ? `${selectLabel}：${activeModel.label}` : selectLabel;
  return (
    <>
      <span aria-hidden="true" className="h-3.5 w-px bg-border" />
      <button
        ref={btnRef}
        type="button"
        data-slot="mcmp-model-btn"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={aria}
        onClick={onToggle}
        className={MCMP_CLS.aiModelBtn}
      >
        <ModelGlyph model={activeModel} />
        <ChevronDown size={11} strokeWidth={2} aria-hidden="true" />
      </button>
    </>
  );
}

function useMenuOutsideClose(
  menuOpen: boolean,
  getWrap: () => HTMLDivElement | null,
  onClose: () => void,
) {
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      const box = getWrap();
      if (box && !box.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen, getWrap, onClose]);
}

interface AiSplitControlProps {
  writing: boolean;
  activityText?: string;
  models: readonly MailModel[];
  activeModel?: MailModel;
  labels: MailComposeLabels;
  onDraft: () => void;
  onModelSelect: (model: MailModel) => void;
}

function AiSplitControl(p: AiSplitControlProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const getWrap = useCallback(() => wrapRef.current, []);
  const hideMenu = useCallback(() => setMenuOpen(false), []);
  useMenuOutsideClose(menuOpen, getWrap, hideMenu);
  const closeMenu = () => {
    setMenuOpen(false);
    btnRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="relative inline-flex">
      <div data-slot="mcmp-ai-control" className={MCMP_CLS.aiSplit}>
        <DraftTriggerButton
          writing={p.writing}
          activityText={p.activityText}
          labels={p.labels}
          onDraft={p.onDraft}
        />
        {p.models.length > 0 ? (
          <ModelTriggerButton
            btnRef={btnRef}
            activeModel={p.activeModel}
            menuOpen={menuOpen}
            selectLabel={p.labels.selectModel}
            onToggle={() => setMenuOpen((v) => !v)}
          />
        ) : null}
      </div>
      {menuOpen ? (
        <ModelMenu
          models={p.models}
          activeId={p.activeModel?.id}
          labels={p.labels}
          onSelect={(model) => {
            p.onModelSelect(model);
            closeMenu();
          }}
          onClose={closeMenu}
        />
      ) : null}
    </div>
  );
}

function FooterRightActions(p: {
  writing: boolean;
  isBlank: boolean;
  sent: boolean;
  labels: MailComposeLabels;
  onDiscard: () => void;
  onSend: () => void;
}) {
  const blocked = p.writing || p.isBlank;
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        data-slot="mcmp-discard-btn"
        onClick={p.onDiscard}
        className={MCMP_CLS.discardBtn}
      >
        {p.labels.discard}
      </button>
      <button
        type="button"
        data-slot="mcmp-send-btn"
        disabled={blocked || p.sent}
        onClick={p.onSend}
        className={mcmpSendBtnClass(p.sent, blocked)}
      >
        {p.sent ? (
          <Check size={13} strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <Send size={12} strokeWidth={2} aria-hidden="true" />
        )}
        <span>{p.sent ? p.labels.sent : p.labels.send}</span>
      </button>
    </div>
  );
}

export function MailFooter(p: MailFooterProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (list && list.length > 0) p.onAttach(Array.from(list));
    e.target.value = "";
  };

  return (
    <footer data-slot="mcmp-footer" className={MCMP_CLS.footer}>
      <div className="flex items-center gap-1.5">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          data-slot="mcmp-file-input"
          onChange={handleFileChange}
          className="sr-only"
        />
        <button
          type="button"
          data-slot="mcmp-attach-btn"
          aria-label={p.labels.attachFiles}
          onClick={() => fileInputRef.current?.click()}
          className={MCMP_CLS.iconBtn}
        >
          <Paperclip size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <AiSplitControl
          writing={p.writing}
          activityText={p.activityText}
          models={p.models}
          activeModel={p.activeModel}
          labels={p.labels}
          onDraft={p.onDraft}
          onModelSelect={p.onModelSelect}
        />
      </div>
      <FooterRightActions
        writing={p.writing}
        isBlank={p.isBlank}
        sent={p.sent}
        labels={p.labels}
        onDiscard={p.onDiscard}
        onSend={p.onSend}
      />
    </footer>
  );
}
