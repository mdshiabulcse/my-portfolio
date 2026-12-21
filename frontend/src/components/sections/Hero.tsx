import { useTranslations } from "next-intl";
import { Scene } from "@/components/scenes/Scene";
import { Avatar } from "@/components/ui/Avatar";
import { LinkButton } from "@/components/ui/Button";
import { splitTagline } from "@/lib/format";
import type { HeroScene, Profile } from "@/lib/types";

export function Hero({ profile, scene = "land" }: { profile: Profile; scene?: HeroScene }) {
  const t = useTranslations("home");
  const brand = useTranslations("meta")("brand");
  const { lead, highlight } = splitTagline(profile.tagline);
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-6xl px-4 pt-4 md:px-9 md:pt-8">
      <div className="flex flex-col gap-9 md:flex-row md:items-stretch md:gap-8">
        <div className="order-2 flex-1 md:order-1 md:pt-3">
          {profile.available_for_work && <span className="eyebrow">{t("available")}</span>}
          <h1 id="hero-title" className="t-hero mb-3 mt-3">
            {t("greeting", { name: brand })} {lead}
            <span className="squiggle text-forest">{highlight}</span>
          </h1>
          {profile.tagline_secondary && (
            <p lang="bn" className="mb-2 font-semibold text-forest">
              {profile.tagline_secondary}
            </p>
          )}
          <p className="line-clamp-4 max-w-[34rem] leading-relaxed text-muted">{profile.intro || profile.summary}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton href="/projects">
              {t("seeWork")} <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton href="/blog" variant="ghost">
              {t("readBlog")}
            </LinkButton>
          </div>
          <dl className="mt-7 flex flex-wrap gap-x-9 gap-y-3">
            {profile.stats.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dd className="font-heading order-first text-[1.4rem] font-semibold leading-none text-forest">{s.value}</dd>
                <dt className="mt-1 text-[0.72rem] text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative order-1 mb-6 md:order-2 md:mb-0 md:self-start md:w-[470px] md:flex-none lg:w-[520px]">
          <Scene
            name={scene}
            className="h-[150px] rounded-[26px_26px_26px_8px] shadow-[0_24px_40px_-26px_rgba(27,38,33,0.6)] md:h-[250px] md:rounded-[40px_40px_40px_10px]"
          />
          <Avatar
            name={profile.name}
            url={profile.avatar_url}
            size={84}
            priority
            className="absolute -bottom-7 left-2 md:-left-6 md:-bottom-8"
          />
        </div>
      </div>
    </section>
  );
}
