import { useTranslations } from "next-intl";
import { Scene } from "@/components/scenes/Scene";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <Scene name="pond" className="mx-auto mb-6 h-44 rounded-[32px]" />
      <p className="kicker">404</p>
      <h1 className="t-title mt-1">{t("notFoundTitle")}</h1>
      <p className="mt-3 text-muted">{t("notFoundBody")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton href="/">{t("home")}</LinkButton>
        <LinkButton href="/blog" variant="ghost">
          {t("blog")}
        </LinkButton>
      </div>
    </div>
  );
}
