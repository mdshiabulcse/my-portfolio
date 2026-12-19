"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/** River-style reading progress bar fixed to the top; `targetId` is the article element being read. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const t = useTranslations("article");
  const fillRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    let frame = 0;

    function update() {
      frame = 0;
      const rect = target!.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const progress = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total));
      if (fillRef.current) fillRef.current.style.width = `${progress * 100}%`;
      barRef.current?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div
      ref={barRef}
      role="progressbar"
      aria-label={t("progress")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="fixed inset-x-0 top-0 z-[55] h-[6px] bg-sage-light"
    >
      <div ref={fillRef} className="relative h-[6px] w-0 rounded-r-full bg-forest">
        <span
          aria-hidden="true"
          className="absolute -top-[6px] -right-[6px] h-[18px] w-[18px] -rotate-[20deg] rounded-[50%_0_50%_0] bg-terra"
        />
      </div>
    </div>
  );
}
