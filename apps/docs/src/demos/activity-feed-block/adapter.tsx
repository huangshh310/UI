"use client";

import { ActivityFeedBlock } from "@matt-ui/ui";
import { useState } from "react";
import { AUDIT_EVENTS, toActivityItems } from "./data";

export default function ActivityFeedBlockAdapterDemo() {
  const [events, setEvents] = useState(AUDIT_EVENTS);

  return (
    <ActivityFeedBlock
      title="Audit log"
      description="Raw audit events converted by an adapter."
      data={events}
      adapter={toActivityItems}
      onMarkRead={(item) =>
        setEvents((prev) =>
          prev.map((event) =>
            event.event_id === item.id ? { ...event, acknowledged: true } : event,
          ),
        )
      }
      labels={{
        tabAll: "All",
        tabUnread: "Unread",
        deploy: "Deploy",
        security: "Security",
        team: "Team",
        unread: "Unread",
        markRead: "Mark read",
        unreadCount: (count) => `${count} unread`,
        allRead: "All caught up",
        emptyUnread: "No unread events",
        emptyDeploy: "No deploy events",
        emptySecurity: "No security events",
        emptyTeam: "No team events",
        emptyDescription: "New events will appear here.",
      }}
      variant="list"
    />
  );
}
