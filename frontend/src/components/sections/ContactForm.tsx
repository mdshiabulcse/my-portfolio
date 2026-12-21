"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { track } from "@/lib/track";
import { fieldErrors, type ContactField } from "@/lib/contact-schema";

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<ContactField, string>>;

const FIELDS: ContactField[] = ["name", "email", "message"];

export function ContactForm() {
  const t = useTranslations("contact");
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");

  function describe(field: ContactField, code: string | undefined) {
    return code ? (t.has(`errors.${field}`) ? t(`errors.${field}`) : code) : undefined;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const found = fieldErrors(data);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setStatus("error");
      setNotice(t("fixErrors"));
      form.querySelector<HTMLElement>(`[name="${FIELDS.find((f) => found[f])}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await response.json().catch(() => ({}))) as {
        code?: string;
        errors?: Record<string, string | string[]>;
      };
      if (response.ok) {
        form.reset();
        track({ google: "generate_lead", meta: "Lead" });
        setStatus("success");
        setNotice(t("success"));
        return;
      }
      if (response.status === 422 && body.errors) {
        const mapped: Errors = {};
        for (const f of FIELDS) {
          const raw = body.errors[f];
          if (raw) mapped[f] = Array.isArray(raw) ? raw[0] : raw;
        }
        setErrors(mapped);
        setStatus("error");
        setNotice(t("fixErrors"));
        return;
      }
      setStatus("error");
      setNotice(response.status === 429 ? t("rateLimited") : t("failed"));
    } catch {
      setStatus("error");
      setNotice(t("failed"));
    }
  }

  const sending = status === "sending";
  return (
    <form onSubmit={onSubmit} noValidate className="card grid gap-4 p-5 md:p-7">
      {FIELDS.map((field) => {
        const id = `${uid}-${field}`;
        const message = describe(field, errors[field]);
        const common = {
          id,
          name: field,
          required: true,
          disabled: sending,
          "aria-invalid": message ? true : undefined,
          "aria-describedby": message ? `${id}-error` : undefined,
          className: "input",
        } as const;
        return (
          <div key={field}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
              {t(`fields.${field}`)}
            </label>
            {field === "message" ? (
              <textarea {...common} rows={6} maxLength={3000} placeholder={t("placeholders.message")} />
            ) : (
              <input
                {...common}
                type={field === "email" ? "email" : "text"}
                autoComplete={field === "email" ? "email" : "name"}
                maxLength={field === "email" ? 254 : 100}
                placeholder={t(`placeholders.${field}`)}
              />
            )}
            {message && (
              <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-terra-dark">
                {message}
              </p>
            )}
          </div>
        );
      })}
      {/* Honeypot: invisible to people and assistive tech, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn w-full sm:w-auto" disabled={sending}>
          {sending ? t("sending") : t("send")}
        </button>
        <p className="text-sm text-muted">{t("replyTime")}</p>
      </div>
      <div role="status" aria-live="polite" className="min-h-6">
        {status === "success" && (
          <p className="rounded-2xl bg-sage-light px-4 py-3 font-semibold text-forest-deep">{notice}</p>
        )}
      </div>
      <div role="alert">
        {status === "error" && notice && (
          <p className="rounded-2xl bg-terra-light px-4 py-3 font-semibold text-olive">{notice}</p>
        )}
      </div>
    </form>
  );
}
