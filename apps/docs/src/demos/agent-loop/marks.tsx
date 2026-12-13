"use client";

export function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function VercelLogo() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M12 3 22 20H2z" />
    </svg>
  );
}

export function LinearLogo() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#5E6AD2" />
      <path
        d="M5.5 13.5 10.5 18.5M4.5 10.2 13.8 19.5M7.2 7.2 16.8 16.8"
        stroke="#fff"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NotionLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="3.5" />
      <path d="M8.5 16V8l7 8V8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChromeLogo() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#FBBC05" />
      <path
        d="M12 2a10 10 0 0 1 8.66 5H12a5 5 0 0 0-4.33 2.5L3.34 7A10 10 0 0 1 12 2Z"
        fill="#EA4335"
      />
      <path d="M3.34 7 7.67 14.5A5 5 0 0 0 12 17l-2.89 5A10 10 0 0 1 3.34 7Z" fill="#34A853" />
      <circle cx="12" cy="12" r="4.8" fill="#fff" />
      <circle cx="12" cy="12" r="3.6" fill="#4285F4" />
    </svg>
  );
}

export function SentryLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <path
        d="M12 4 20 19h-4.5c0-3.2-1.8-6-4.5-7.4M12 4 4 19h4.2c0-1.6.6-3.1 1.6-4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MobileCheckoutMock() {
  return (
    <div className="flex h-full w-[48%] flex-col gap-1.5 rounded-md bg-card p-1.5 shadow-2xs ring-1 ring-border/70">
      <div className="flex items-center gap-0.5">
        <span className="size-1 rounded-full bg-border" />
        <span className="size-1 rounded-full bg-border" />
        <span className="size-1 rounded-full bg-border" />
      </div>
      <div className="h-5 w-full rounded-xs bg-muted" />
      <div className="h-1.5 w-3/4 rounded-full bg-muted" />
      <div className="h-1.5 w-1/2 rounded-full bg-muted" />
      <div className="mt-auto h-2.5 w-full rounded-xs bg-muted-foreground/25" />
    </div>
  );
}

export function DesktopCheckoutMock({ error }: { error?: boolean }) {
  return (
    <div className="flex h-full w-[88%] flex-col gap-1.5 rounded-md bg-card p-1.5 shadow-2xs ring-1 ring-border/70">
      <div className="flex items-center gap-0.5 border-b border-border/60 pb-1">
        <span className="size-1 rounded-full bg-border" />
        <span className="size-1 rounded-full bg-border" />
        <span className="size-1 rounded-full bg-border" />
      </div>
      <div className="grid flex-1 grid-cols-5 gap-1.5">
        <div className="col-span-3 flex flex-col gap-1">
          <div className="h-4 rounded-xs bg-muted" />
          <div className="h-1.5 w-3/4 rounded-full bg-muted" />
        </div>
        <div className="col-span-2 flex flex-col gap-1">
          <div className="h-2.5 rounded-xs bg-muted" />
          <div
            className={
              error
                ? "mt-auto h-3 rounded-xs bg-destructive/15 ring-1 ring-destructive/75"
                : "mt-auto h-3 rounded-xs bg-muted-foreground/25"
            }
          />
        </div>
      </div>
    </div>
  );
}
