"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

/** Adds a "copy" button to every code block inside the element with `targetId`. */
export function CodeCopyButtons({ targetId }: { targetId: string }) {
  const t = useTranslations("article");

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const cleanups: (() => void)[] = [];

    root.querySelectorAll("pre").forEach((pre) => {
      pre.style.position = "relative";
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = t("copy");
      button.className =
        "absolute right-3 top-3 min-h-8 rounded-full bg-sage px-3 text-xs font-bold text-olive hover:bg-sand";
      let timer: number | undefined;
      const onClick = async () => {
        try {
          await navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? pre.textContent ?? "");
          button.textContent = t("copied");
        } catch {
          button.textContent = t("copyFailed");
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(() => (button.textContent = t("copy")), 1800);
      };
      button.addEventListener("click", onClick);
      pre.appendChild(button);
      cleanups.push(() => {
        window.clearTimeout(timer);
        button.removeEventListener("click", onClick);
        button.remove();
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [targetId, t]);

  return null;
}
