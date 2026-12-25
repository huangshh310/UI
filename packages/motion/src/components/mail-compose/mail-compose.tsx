"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  DEFAULT_MAIL_COMPOSE_LABELS,
  MCMP_DEFAULT_SPEED,
  omitMailComposeProps,
} from "./mail-compose.a-model.js";
import { MailHeader } from "./mail-compose.b-recipients.js";
import {
  MailAttachmentsRow,
  MailBodyArea,
  MailPromptBar,
  MailSubjectRow,
} from "./mail-compose.c-body.js";
import { MailFooter } from "./mail-compose.d-footer.js";
import {
  type MailCardViewProps,
  useCardSendShortcut,
  useMailCardActions,
  useMailDraftFields,
  useMailModelPicker,
  useMailStream,
} from "./mail-compose.e-hooks.js";
import type {
  MailComposeData,
  MailComposeLabels,
  MailComposeProps,
  MailComposeSurface,
} from "./mail-compose.types.js";
import {
  MAIL_COMPOSE_CSS,
  mcmpCardClass,
  mcmpRootClass,
  mcmpStateWrapClass,
} from "./mail-compose.variants.js";

function MailComposeTopSections({
  card,
  f,
  stream,
}: {
  card: MailCardViewProps;
  f: ReturnType<typeof useMailDraftFields>;
  stream: ReturnType<typeof useMailStream>;
}) {
  return (
    <>
      <MailHeader
        from={card.data.from}
        recipients={f.recipients}
        contacts={card.data.contacts ?? []}
        labels={card.labels}
        onRecipientsChange={f.updateRecipients}
      />
      <MailSubjectRow
        subject={f.draft.subject}
        streamedSubject={stream.streamedSubject}
        streaming={card.writing}
        cursorInSubject={stream.cursorInSubject}
        labels={card.labels}
        onSubjectChange={f.setSubject}
      />
      <MailBodyArea
        lines={f.draft.lines}
        streaming={card.writing}
        streamedLines={stream.streamedLines}
        cursorLineIndex={stream.cursorLineIndex}
        editing={f.editing}
        editText={f.editText}
        labels={card.labels}
        onStartEdit={f.startEdit}
        onEditChange={f.setBodyText}
        onEndEdit={() => f.setEditing(false)}
      />
    </>
  );
}

function MailComposeBottomSections({
  card,
  f,
  mp,
  actions,
  promptFocus,
}: {
  card: MailCardViewProps;
  f: ReturnType<typeof useMailDraftFields>;
  mp: ReturnType<typeof useMailModelPicker>;
  actions: ReturnType<typeof useMailCardActions>;
  promptFocus: number;
}) {
  return (
    <>
      <MailAttachmentsRow
        files={f.files.attachments}
        labels={card.labels}
        onRemove={f.files.removeFile}
      />
      {card.onPrompt ? (
        <MailPromptBar
          activeModel={mp.activeModel}
          writing={card.writing}
          labels={card.labels}
          focusSignal={promptFocus}
          onSubmit={(txt) => card.onPrompt?.(txt, mp.activeModel)}
        />
      ) : null}
      <MailFooter
        writing={card.writing}
        isBlank={f.blank}
        sent={f.draft.sent}
        activityText={card.data.activityText}
        models={mp.models}
        activeModel={mp.activeModel}
        labels={card.labels}
        onAttach={f.files.addFiles}
        onDraft={actions.handleDraft}
        onModelSelect={mp.selectModel}
        onDiscard={actions.handleDiscard}
        onSend={actions.handleSend}
      />
    </>
  );
}

function MailComposeCard(p: MailCardViewProps) {
  const f = useMailDraftFields(p);
  const mp = useMailModelPicker(p.data, p.onModelChange);
  const [promptFocus, setPromptFocus] = useState(0);
  const cardRef = useRef<HTMLElement | null>(null);
  const getCard = useCallback(() => cardRef.current, []);
  const stream = useMailStream(
    p.writing,
    p.speed,
    p.reducedMotion,
    f.draft.subject,
    f.draft.lines,
    p.onWritten,
  );
  const actions = useMailCardActions(p, f, mp.activeModel, () => setPromptFocus((n) => n + 1));
  useCardSendShortcut(getCard, actions.handleSend);

  return (
    <section
      ref={cardRef}
      data-slot="mcmp-card"
      data-writing={p.writing ? "true" : "false"}
      data-sent={f.draft.sent ? "true" : "false"}
      aria-label={f.draft.subject || p.labels.subjectLabel}
      className={mcmpCardClass(p.surface)}
    >
      <MailComposeTopSections card={p} f={f} stream={stream} />
      <MailComposeBottomSections
        card={p}
        f={f}
        mp={mp}
        actions={actions}
        promptFocus={promptFocus}
      />
      <output className="sr-only" aria-live="polite">
        {f.announcement}
      </output>
    </section>
  );
}

function buildCardProps<TSource>(
  props: MailComposeProps<TSource>,
  data: MailComposeData,
  surface: MailComposeSurface,
  reducedMotion: boolean,
  labels: MailComposeLabels,
): MailCardViewProps {
  return {
    data,
    surface,
    writing: Boolean(props.writing),
    speed: props.speed ?? MCMP_DEFAULT_SPEED,
    reducedMotion,
    labels,
    onWritten: props.onWritten,
    onModelChange: props.onModelChange,
    onDraft: props.onDraft,
    onPrompt: props.onPrompt,
    onChange: props.onChange,
    onRecipientsChange: props.onRecipientsChange,
    onAttach: props.onAttach,
    onSend: props.onSend,
    onDiscard: props.onDiscard,
  };
}

export function MailCompose<TSource = MailComposeData>(props: MailComposeProps<TSource>) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<MailComposeData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<MailComposeLabels>(
    () => ({ ...DEFAULT_MAIL_COMPOSE_LABELS, ...props.labels }),
    [props.labels],
  );
  const cardProps = resolved
    ? buildCardProps(props, resolved, surface, reducedMotion, labels)
    : null;

  return (
    <div
      data-slot="mail-compose"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={mcmpRootClass(props.className)}
      {...omitMailComposeProps(props as MailComposeProps<unknown>)}
    >
      <style>{MAIL_COMPOSE_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
        className={mcmpStateWrapClass(surface)}
      >
        {cardProps ? <MailComposeCard {...cardProps} /> : null}
      </DataState>
    </div>
  );
}
