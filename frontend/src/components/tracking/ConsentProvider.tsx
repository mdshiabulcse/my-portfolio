"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CONSENT_KEY,
  parseConsentCookie,
  parseStoredConsent,
  serializeConsentCookie,
  serializeStoredConsent,
  type ConsentChoice,
} from "@/lib/consent";
import { setTrackingActive } from "@/lib/track";
import { hasTracking, type TrackingConfig } from "@/lib/tracking";

interface ConsentState {
  config: TrackingConfig;
  configured: boolean;
  /** False until the stored choice has been read on the client. */
  ready: boolean;
  choice: ConsentChoice | null;
  bannerOpen: boolean;
  /** True when scripts may be (or have been) loaded. */
  allowed: boolean;
  accept: () => void;
  decline: () => void;
  reopen: () => void;
}

const Ctx = createContext<ConsentState | null>(null);

export function useConsent(): ConsentState | null {
  return useContext(Ctx);
}

function readChoice(): ConsentChoice | null {
  try {
    return parseStoredConsent(window.localStorage.getItem(CONSENT_KEY)) ?? parseConsentCookie(document.cookie);
  } catch {
    return parseConsentCookie(document.cookie);
  }
}

function writeChoice(choice: ConsentChoice) {
  document.cookie = serializeConsentCookie(choice, window.location.protocol === "https:");
  try {
    window.localStorage.setItem(CONSENT_KEY, serializeStoredConsent(choice));
  } catch {
    // storage may be blocked; the cookie still holds the choice for CONSENT_DAYS
  }
}

export function ConsentProvider({ config, children }: { config: TrackingConfig; children: ReactNode }) {
  const configured = hasTracking(config);
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [reopened, setReopened] = useState(false);
  const [everGranted, setEverGranted] = useState(false);

  // Browser storage is only readable after hydration; reading it during render would mismatch the server HTML.
  useEffect(() => {
    const stored = readChoice();
    /* eslint-disable react-hooks/set-state-in-effect */
    setChoice(stored);
    if (stored === "granted") setEverGranted(true);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const consentOk = !config.requireConsent || choice === "granted";
  useEffect(() => {
    setTrackingActive(configured && consentOk);
  }, [configured, consentOk]);

  const decide = useCallback((next: ConsentChoice) => {
    writeChoice(next);
    setChoice(next);
    if (next === "granted") setEverGranted(true);
    setReopened(false);
    document.getElementById("cookie-settings")?.focus();
  }, []);

  const value = useMemo<ConsentState>(
    () => ({
      config,
      configured,
      ready,
      choice,
      bannerOpen: configured && config.requireConsent && ready && (choice === null || reopened),
      allowed: configured && ready && (!config.requireConsent || everGranted),
      accept: () => decide("granted"),
      decline: () => decide("denied"),
      reopen: () => setReopened(true),
    }),
    [config, configured, ready, choice, reopened, everGranted, decide],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

