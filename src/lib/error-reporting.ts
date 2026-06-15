// Client-side error reporting hook for IREI Agenda.
//
// Currently a no-op sink: errors caught by React error boundaries are passed
// here so a real provider (Sentry, GlassBox, custom endpoint, etc.) can be
// wired up later without touching the route components. Keep it dependency-free
// and safe to call during SSR (guards on `window`).

type ErrorReportOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

export function reportError(
  error: unknown,
  context: Record<string, unknown> = {},
  _options: ErrorReportOptions = {},
) {
  if (typeof window === "undefined") return;

  // No external reporting provider is configured yet. We log to the console so
  // the failure is still visible in the browser during development/QA.
  console.error("[irei-agenda] captured error", {
    error,
    route: window.location.pathname,
    ...context,
  });
}
