import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type MailComposeSurface = "clean" | "classic";

export type MailVariableTone = "purple" | "pink" | "blue" | "teal" | "green" | "amber";

export interface MailContact {
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  initials?: string;
  color?: string;
}

export interface MailVariableSegment {
  variable: string;
  tone?: MailVariableTone;
}

export interface MailLinkChipSegment {
  chip: string;
  icon?: ReactNode;
  href?: string;
}

export type MailSegment = string | MailVariableSegment | MailLinkChipSegment;

export interface MailModel {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface MailComposeData {
  from: MailContact;
  to: readonly MailContact[];
  contacts?: readonly MailContact[];
  subject: string;
  body: readonly (readonly MailSegment[])[];
  models?: readonly MailModel[];
  modelId?: string;
  activityText?: string;
}

export interface MailComposeDraft {
  subject: string;
  body: string;
  lines: readonly (readonly MailSegment[])[];
  recipients: readonly MailContact[];
}

export interface MailComposeLabels extends DataStateLabels {
  retry: string;
  fromLabel: string;
  toLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  bodyAriaLabel: string;
  bodyPlaceholder: string;
  editBody: string;
  addRecipient: string;
  removeRecipient: (name: string) => string;
  copyEmail: string;
  copiedEmail: string;
  contactDetails: (name: string) => string;
  overflowRecipientsAria: (count: number) => string;
  pickerTitle: string;
  pickerSearchPlaceholder: string;
  pickerSelectedCount: (count: number) => string;
  pickerDone: string;
  pickerEmpty: string;
  attachFiles: string;
  removeAttachment: (name: string) => string;
  draftWithAi: string;
  writingActivity: string;
  selectModel: string;
  promptPlaceholder: string;
  promptSubmit: string;
  discard: string;
  send: string;
  sent: string;
  sentAnnouncement: string;
  discardedAnnouncement: string;
}

export interface MailComposeBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onChange">, DataStatusProps {
  surface?: MailComposeSurface;
  writing?: boolean;
  speed?: number;
  onWritten?: () => void;
  onModelChange?: (model: MailModel) => void;
  onDraft?: (model?: MailModel) => void;
  onPrompt?: (prompt: string, model?: MailModel) => void;
  onChange?: (draft: MailComposeDraft) => void;
  onRecipientsChange?: (recipients: readonly MailContact[]) => void;
  onAttach?: (files: readonly File[]) => void;
  onSend?: (draft: MailComposeDraft, attachments: readonly File[]) => void;
  onDiscard?: () => void;
  labels?: Partial<MailComposeLabels>;
}

export type MailComposeProps<TSource = MailComposeData> = MailComposeBaseProps &
  DataSourceProps<MailComposeData, TSource>;

export interface MailHeaderProps {
  from: MailContact;
  recipients: readonly MailContact[];
  contacts: readonly MailContact[];
  labels: MailComposeLabels;
  onRecipientsChange: (next: readonly MailContact[]) => void;
}

export interface MailSubjectRowProps {
  subject: string;
  streamedSubject: string;
  streaming: boolean;
  cursorInSubject: boolean;
  labels: MailComposeLabels;
  onSubjectChange: (value: string) => void;
}

export interface MailBodyAreaProps {
  lines: readonly (readonly MailSegment[])[];
  streaming: boolean;
  streamedLines: readonly (readonly MailSegment[])[];
  cursorLineIndex: number;
  editing: boolean;
  editText: string;
  labels: MailComposeLabels;
  onStartEdit: () => void;
  onEditChange: (value: string) => void;
  onEndEdit: () => void;
}

export interface MailAttachmentsRowProps {
  files: readonly File[];
  labels: MailComposeLabels;
  onRemove: (index: number) => void;
}

export interface MailPromptBarProps {
  activeModel?: MailModel;
  writing: boolean;
  labels: MailComposeLabels;
  focusSignal: number;
  onSubmit: (prompt: string) => void;
}

export interface MailFooterProps {
  writing: boolean;
  isBlank: boolean;
  sent: boolean;
  activityText?: string;
  models: readonly MailModel[];
  activeModel?: MailModel;
  labels: MailComposeLabels;
  onAttach: (files: readonly File[]) => void;
  onDraft: () => void;
  onModelSelect: (model: MailModel) => void;
  onDiscard: () => void;
  onSend: () => void;
}
