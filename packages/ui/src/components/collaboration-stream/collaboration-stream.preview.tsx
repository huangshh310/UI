import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { type RefObject, useRef } from "react";
import { StreamFileIcon, StreamMark, streamAgentName } from "./collaboration-stream.mark.js";
import type {
  CollaborationStreamLabels,
  StreamAgent,
  StreamAttachment,
  StreamMessage,
} from "./collaboration-stream.types.js";
import { streamButton } from "./collaboration-stream.variants.js";

type StreamPreviewProps = {
  agents: readonly StreamAgent[];
  message?: StreamMessage;
  attachment: StreamAttachment | null;
  labels: CollaborationStreamLabels;
  formatDate: (value: Date | string | number) => string;
  onClose: () => void;
};

export function StreamPreview({
  agents,
  message,
  attachment,
  labels,
  formatDate,
  onClose,
}: StreamPreviewProps) {
  const container = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  return (
    <div ref={container} className="contents">
      <BaseDialog.Root
        open={attachment !== null}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <BaseDialog.Portal container={container}>
          <BaseDialog.Backdrop className="absolute inset-0 z-(--ui-z-overlay) bg-background/75 motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast) data-starting-style:opacity-0 data-ending-style:opacity-0" />
          <BaseDialog.Viewport className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center px-4 py-6">
            <BaseDialog.Popup
              data-slot="stream-preview"
              initialFocus={close}
              className="flex max-h-[min(100%,440px,90dvh)] w-full max-w-[560px] min-w-0 flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-lg ring-1 ring-border outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-(--ui-duration-fast) data-starting-style:scale-[.98] data-starting-style:opacity-0 data-ending-style:opacity-0"
            >
              <PreviewHeading
                agents={agents}
                message={message}
                attachment={attachment}
                labels={labels}
                formatDate={formatDate}
                close={close}
              />
              <FileContents attachment={attachment} emptyLabel={labels.noPreviewContent} />
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </div>
  );
}

function PreviewDescription({
  agents,
  message,
  meta,
  labels,
  formatDate,
}: {
  agents: readonly StreamAgent[];
  message?: StreamMessage;
  meta?: string;
  labels: CollaborationStreamLabels;
  formatDate: (value: Date | string | number) => string;
}) {
  if (!message && !meta) return null;
  const formattedAt = message?.at !== undefined ? formatDate(message.at) : undefined;
  return (
    <BaseDialog.Description className="m-0 truncate text-xs leading-4 text-muted-foreground">
      {message && (
        <>
          <StreamMark agents={agents} id={message.from} size={10} />{" "}
          {streamAgentName(agents, message.from, labels)}
          {formattedAt && ` · ${formattedAt}`}
        </>
      )}
      {message && meta && " · "}
      {meta}
    </BaseDialog.Description>
  );
}

function PreviewHeading({
  agents,
  message,
  attachment,
  labels,
  formatDate,
  close,
}: Omit<StreamPreviewProps, "onClose"> & { close: RefObject<HTMLButtonElement | null> }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 py-3 pr-3 pl-3.5">
      <span className="inline-grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        {attachment && <StreamFileIcon attachment={attachment} size={14} />}
      </span>
      <div className="min-w-0 flex-1">
        <BaseDialog.Title className="m-0 truncate text-[13px] leading-5 font-medium">
          {attachment?.label}
        </BaseDialog.Title>
        <PreviewDescription
          agents={agents}
          message={message}
          meta={attachment?.meta}
          labels={labels}
          formatDate={formatDate}
        />
      </div>
      <BaseDialog.Close
        ref={close}
        aria-label={labels.closePreviewAria}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        )}
      >
        <X size={15} strokeWidth={1.75} aria-hidden />
      </BaseDialog.Close>
    </div>
  );
}

function FileContents({
  attachment,
  emptyLabel,
}: Pick<StreamPreviewProps, "attachment"> & { emptyLabel: string }) {
  return (
    <div
      {...{ tabIndex: 0 }}
      className="min-h-0 overflow-auto overscroll-contain p-3.5 pt-2 text-[13px] leading-5 [overflow-wrap:anywhere] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {typeof attachment?.preview === "string" ? (
        <div className="whitespace-pre-wrap">{attachment.preview}</div>
      ) : (
        (attachment?.preview ?? (
          <div className="py-6 text-center text-muted-foreground">{emptyLabel}</div>
        ))
      )}
    </div>
  );
}
