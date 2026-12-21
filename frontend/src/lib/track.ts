type Win = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

export interface TrackEvent {
  /** Google event name, e.g. "generate_lead". */
  google?: string;
  /** Meta standard event name, e.g. "Lead". */
  meta?: string;
  params?: Record<string, string | number | boolean>;
}

let active = false;

/** Called by the consent provider: true when tracking may send events (consent given or not required). */
export function setTrackingActive(value: boolean): void {
  active = value;
}

/** Safe no-op without consent, ids or loaded scripts. */
export function track(event: TrackEvent): void {
  if (!active || typeof window === "undefined") return;
  const w = window as Win;
  try {
    if (event.google && typeof w.gtag === "function") w.gtag("event", event.google, event.params ?? {});
    if (event.meta && typeof w.fbq === "function") w.fbq("track", event.meta, event.params ?? {});
  } catch {
    // tracking must never break the page
  }
}
