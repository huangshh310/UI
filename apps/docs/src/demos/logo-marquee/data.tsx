import type { MarqueeLogo } from "@matt-ui/motion";

export const LOGO_MARQUEE_SAMPLE_LOGOS: readonly MarqueeLogo[] = [
  {
    name: "Vektor",
    scale: 0.88,
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3 21.5 19.5H16.2L12 12.1 7.8 19.5H2.5L12 3Z" />
      </svg>
    ),
  },
  {
    name: "Meridian",
    color: "#5b5ce6",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="8.5" />
        <ellipse cx="12" cy="12" rx="8.5" ry="3.5" transform="rotate(-35 12 12)" />
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "Kestrel",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Zm3.5 2v9h2.2v-3.6l3.9 3.6h2.9l-4.5-4.2L16.3 7.5h-2.8l-3.8 3.7V7.5H7.5Z" />
      </svg>
    ),
  },
  {
    name: "Cobalt",
    color: "#4f46e5",
    scale: 0.96,
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.5 20 7.1v9.8L12 21.5 4 16.9V7.1L12 2.5Zm0 3.2L6.8 8.7v6.6L12 18.3l5.2-3V8.7L12 5.7Zm0 2.8 2.8 1.6v3.8L12 15.5l-2.8-1.6v-3.8L12 8.5Z" />
      </svg>
    ),
  },
  {
    name: "Solstice",
    color: "#e04f16",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.5 14.5 9.5 21.5 12 14.5 14.5 12 21.5 9.5 14.5 2.5 12 9.5 9.5 12 2.5Z" />
      </svg>
    ),
  },
  {
    name: "Trellis",
    color: "#dc2626",
    scale: 0.92,
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2" />
        <rect x="13" y="3.5" width="7.5" height="7.5" rx="3.75" />
        <rect x="3.5" y="13" width="7.5" height="7.5" rx="3.75" />
        <rect x="13" y="13" width="7.5" height="7.5" rx="2" />
      </svg>
    ),
  },
  {
    name: "Northwind",
    scale: 0.96,
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5A9.5 9.5 0 0 0 12 2.5Zm0 3.2 4.8 10.6-4.8-2.4-4.8 2.4L12 5.7Z" />
      </svg>
    ),
  },
  {
    name: "Boreal",
    color: "#15803d",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 16.5 12 5l8 11.5h-4.1L12 10.7l-3.9 5.8H4Zm3.2 2.5h9.6a1 1 0 0 1 0 2H7.2a1 1 0 0 1 0-2Z" />
      </svg>
    ),
  },
  {
    name: "Helios",
    color: "#16a34a",
    scale: 0.94,
    svg: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
      >
        <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
        <path
          strokeLinecap="round"
          d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"
        />
      </svg>
    ),
  },
  {
    name: "Lumen",
    color: "#e11d48",
    svg: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <rect x="4" y="4" width="10" height="10" rx="3" />
        <rect x="10" y="10" width="10" height="10" rx="3" />
      </svg>
    ),
  },
];
