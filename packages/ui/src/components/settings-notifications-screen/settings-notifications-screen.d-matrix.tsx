"use client";

import { Check, ExternalLink } from "lucide-react";
import {
  formatSettingsNotificationsNumber,
  getNotificationChannelLabel,
  isSafeSettingsNotificationsHref,
  SETTINGS_NOTIFICATION_CHANNELS,
} from "./settings-notifications-screen.a-model.js";
import type {
  SettingsNotificationCategoryItem,
  SettingsNotificationChannel,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";
import {
  settingsNotificationsCardClass,
  settingsNotificationsChannelBtnVariants,
} from "./settings-notifications-screen.variants.js";

export interface SettingsNotificationsMatrixRowItem extends SettingsNotificationCategoryItem {
  resolvedChannel: SettingsNotificationChannel;
}

export interface SettingsNotificationsMatrixCardProps {
  items: readonly SettingsNotificationsMatrixRowItem[];
  labels: SettingsNotificationsScreenLabels;
  formatValue?: (value: number) => string;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}

const MatrixCategoryInfoCell = ({
  item,
  labels,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
}) => {
  const safeHref = isSafeSettingsNotificationsHref(item.helpHref) ? item.helpHref : undefined;

  return (
    <td className="py-3 pr-3 align-top">
      <div className="flex min-w-44 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{item.title}</span>
          {item.critical && (
            <span className="rounded-full bg-warning/14 px-2 py-0.5 text-[10px] font-medium text-warning">
              {labels.criticalBadge}
            </span>
          )}
        </div>
        {item.description && (
          <p className="m-0 text-[11px] leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
        {safeHref && (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex w-fit items-center gap-1 text-[11px] text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.learnMoreLabel}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </td>
  );
};

const NotificationMatrixRow = ({
  item,
  labels,
  onChangeChannel,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}) => (
  <tr
    data-slot="settings-notifications-matrix-row"
    data-category-id={item.id}
    className="border-t border-border"
  >
    <MatrixCategoryInfoCell item={item} labels={labels} />
    {SETTINGS_NOTIFICATION_CHANNELS.map((channel) => {
      const selected = item.resolvedChannel === channel;
      const channelText = getNotificationChannelLabel(channel, labels);
      return (
        <td key={channel} className="px-1.5 py-3 text-center align-middle">
          <button
            type="button"
            aria-pressed={selected}
            aria-label={labels.channelCellAriaLabel(item.title, channelText)}
            onClick={() => onChangeChannel(item.id, channel)}
            className={settingsNotificationsChannelBtnVariants({ selected })}
          >
            {selected && <Check className="size-3 shrink-0 text-info" aria-hidden="true" />}
            <span>{channelText}</span>
          </button>
        </td>
      );
    })}
  </tr>
);

const MatrixTableHeader = ({ labels }: { labels: SettingsNotificationsScreenLabels }) => (
  <thead>
    <tr>
      <th scope="col" className="py-2.5 pr-3 text-[11px] font-semibold text-muted-foreground">
        {labels.matrixCategoryColumn}
      </th>
      {SETTINGS_NOTIFICATION_CHANNELS.map((channel) => (
        <th
          key={channel}
          scope="col"
          className="px-1.5 py-2.5 text-center text-[11px] font-semibold text-muted-foreground"
        >
          {getNotificationChannelLabel(channel, labels)}
        </th>
      ))}
    </tr>
  </thead>
);

export const SettingsNotificationsMatrixCard = ({
  items,
  labels,
  formatValue,
  onChangeChannel,
}: SettingsNotificationsMatrixCardProps) => {
  if (items.length === 0) return null;

  return (
    <section data-slot="settings-notifications-matrix" className={settingsNotificationsCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.matrixSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.matrixSectionDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
          {labels.matrixCountSummary(formatSettingsNotificationsNumber(items.length, formatValue))}
        </span>
      </div>
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="w-full overflow-x-auto rounded-xl border border-border bg-background px-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <table className="w-full min-w-[600px] border-collapse text-left">
          <MatrixTableHeader labels={labels} />
          <tbody>
            {items.map((item) => (
              <NotificationMatrixRow
                key={item.id}
                item={item}
                labels={labels}
                onChangeChannel={onChangeChannel}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
