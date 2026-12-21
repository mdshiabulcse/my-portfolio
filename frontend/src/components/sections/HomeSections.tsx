import { useLocale, useTranslations } from "next-intl";
import { Scene } from "@/components/scenes/Scene";
import { ExternalButton, LinkButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import type { Experience, PostSummary, Profile, ProjectSummary, ResearchSummary, Testimonial } from "@/lib/types";
import { PostCard } from "./PostCard";
import { ProjectCard } from "./ProjectCard";
import { ResearchCard } from "./ResearchCard";

export function LatestWork({ projects, total }: { projects: ProjectSummary[]; total: number }) {
  const t = useTranslations("home");
  if (projects.length === 0) return null;
  return (
    <section aria-labelledby="latest-work-title" className="mx-auto mt-14 max-w-6xl px-4 md:px-9">
      <SectionHeading id="latest-work-title" title={t("latestWork")} subtitle={t("harvest")} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard project={p} compact priority={i === 0} />
          </li>
        ))}
        <li>
          <Link
            href="/projects"
            className="card card-link flex h-full min-h-[120px] items-center justify-center !border-none bg-terra-light p-5 text-center text-[0.9rem] font-bold"
          >
            {t("allProjects", { count: total })} <span aria-hidden="true" className="ml-1">→</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

export function AboutBento({ profile }: { profile: Profile }) {
  const t = useTranslations("home");
  const skills = profile.skills.flatMap((g) => g.items).slice(0, 6);
  const [factA, factB] = profile.facts;
  return (
    <section aria-labelledby="about-title" className="mx-auto mt-14 max-w-6xl px-4 md:px-9">
      <SectionHeading id="about-title" title={t("aboutTitle")} subtitle={t("aboutSub")} />
      <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr] md:grid-rows-[repeat(2,minmax(110px,auto))]">
        <div className="card flex flex-col overflow-hidden sm:flex-row md:row-span-2">
          <Scene name="village" className="h-36 sm:h-auto sm:w-[170px] sm:flex-none" />
          <div className="p-5">
            <h3 className="mb-2 text-[1.15rem] leading-snug">
              {t("storyLead")} <span className="squiggle">{t("storyHighlight")}</span>
            </h3>
            <p className="line-clamp-5 text-[0.85rem] leading-[1.7] text-muted">{profile.summary}</p>
            <ul className="mt-3 flex flex-wrap">
              {skills.map((s) => (
                <li key={s} className="tag">
                  {s}
                </li>
              ))}
            </ul>
            <Link href="/about" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-forest underline underline-offset-4">
              {t("moreAbout")}
            </Link>
          </div>
        </div>
        {factA && (
          <div className="card !border-none bg-sage-light p-5">
            <b className="font-heading text-[1.6rem] text-forest">{factA.value}</b>
            <p className="text-[0.8rem] text-olive">{factA.label}</p>
          </div>
        )}
        {factB && (
          <div className="card !border-none bg-forest p-5">
            <b className="font-heading text-[1.6rem] text-sand">{factB.value}</b>
            <p className="text-[0.8rem] text-sand/90">{factB.label}</p>
          </div>
        )}
        <div className="card p-5">
          <div className="kicker">{t("basedIn")}</div>
          <b className="font-heading text-base">{profile.location}</b>
          <p className="text-[0.8rem] text-muted">{t("roots")}</p>
        </div>
        {profile.cv_url ? (
          <a href={profile.cv_url} download className="card card-link block !border-none bg-terra p-5 text-olive">
            <b className="font-heading text-[0.95rem]">
              {t("downloadCv")} <span aria-hidden="true">↓</span>
            </b>
            <p className="text-[0.8rem]">{t("cvMeta")}</p>
          </a>
        ) : (
          <Link href="/contact" className="card card-link block !border-none bg-terra p-5 text-olive">
            <b className="font-heading text-[0.95rem]">
              {t("sayHello")} <span aria-hidden="true">→</span>
            </b>
            <p className="text-[0.8rem]">{t("replyTime")}</p>
          </Link>
        )}
      </div>
    </section>
  );
}

function groupByCompany(items: Experience[]): Experience[][] {
  const groups: Experience[][] = [];
  for (const e of items) {
    const last = groups[groups.length - 1];
    if (last && last[0].company === e.company) last.push(e);
    else groups.push([e]);
  }
  return groups;
}

export function ExperienceTimeline({ items, limit }: { items: Experience[]; limit?: number }) {
  const t = useTranslations("home");
  const locale = useLocale();
  const present = useTranslations("common")("present");
  const groups = groupByCompany(items);
  const shown = limit ? groups.slice(0, limit) : groups;
  const period = (from: Experience, to: Experience) =>
    `${formatDate(from.start, locale, "month")} — ${to.end ? formatDate(to.end, locale, "month") : present}`;
  return (
    <ol>
      {shown.map((roles) => {
        const newest = roles[0];
        const oldest = roles[roles.length - 1];
        if (roles.length === 1) {
          return (
            <li key={newest.id} className="timeline-item">
              <h3 className="text-[0.95rem] leading-snug">
                {newest.role} · {newest.company}
              </h3>
              <p className="kicker my-0.5 !text-[0.65rem]">
                {period(newest, newest)}
                {newest.location ? ` · ${newest.location}` : ""}
              </p>
              {newest.description && <p className="text-[0.85rem] leading-relaxed text-muted">{newest.description}</p>}
            </li>
          );
        }
        return (
          <li key={newest.id} className="timeline-item">
            <h3 className="text-[0.95rem] leading-snug">{newest.company}</h3>
            <p className="kicker my-0.5 !text-[0.65rem]">
              {period(oldest, newest)}
              {newest.location ? ` · ${newest.location}` : ""}
            </p>
            <ol className="mt-3 grid gap-3">
              {roles.map((r) => (
                <li key={r.id} className="rounded-2xl bg-sage-light/60 px-4 py-3">
                  <h4 className="text-[0.9rem] font-semibold leading-snug">{r.role}</h4>
                  <p className="kicker my-0.5 !text-[0.65rem]">{period(r, r)}</p>
                  {r.description && <p className="text-[0.82rem] leading-relaxed text-muted">{r.description}</p>}
                </li>
              ))}
            </ol>
          </li>
        );
      })}
      {shown.length === 0 && <li className="sr-only">{t("noExperience")}</li>}
    </ol>
  );
}

export function LatestJournal({ posts, research }: { posts: PostSummary[]; research: ResearchSummary[] }) {
  const t = useTranslations("home");
  const r = useTranslations("research");
  if (posts.length === 0 && research.length === 0) return null;
  const both = posts.length > 0 && research.length > 0;
  const moreLink = "inline-flex min-h-11 items-center text-sm font-bold text-forest underline underline-offset-4";
  return (
    <div className={`mx-auto mt-14 grid max-w-6xl gap-10 px-4 md:px-9 ${both ? "md:grid-cols-2" : ""}`}>
      {posts.length > 0 && (
        <section aria-labelledby="writing-title">
          <SectionHeading
            id="writing-title"
            title={t("writingTitle")}
            subtitle={t("writingSub")}
            action={
              <Link href="/blog" className={moreLink}>
                {t("allPosts")}
              </Link>
            }
          />
          <ul className="grid gap-2.5">
            {posts.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} variant="row" />
              </li>
            ))}
          </ul>
        </section>
      )}
      {research.length > 0 && (
        <section aria-labelledby="research-title">
          <SectionHeading
            id="research-title"
            title={t("researchTitle")}
            subtitle={r("subtitle")}
            action={
              <Link href="/research" className={moreLink}>
                {t("allResearch")}
              </Link>
            }
          />
          <ul className="grid gap-2.5">
            {research.map((n) => (
              <li key={n.slug}>
                <ResearchCard item={n} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function ExperienceAndWords({
  experiences,
  testimonials,
  showExperience = true,
  showTestimonials = true,
}: {
  experiences: Experience[];
  testimonials: Testimonial[];
  showExperience?: boolean;
  showTestimonials?: boolean;
}) {
  const t = useTranslations("home");
  const about = useTranslations("about");
  const words = showTestimonials && testimonials.length > 0;
  if (!showExperience && !words) return null;
  return (
    <div className={`mx-auto mt-14 grid max-w-6xl gap-10 px-4 md:px-9 ${showExperience && words ? "md:grid-cols-2" : ""}`}>
      {showExperience && (
        <section aria-labelledby="exp-title">
          <SectionHeading id="exp-title" title={t("experienceTitle")} subtitle={t("experienceSub")} />
          <ExperienceTimeline items={experiences} limit={3} />
        </section>
      )}
      {words && (
        <section aria-labelledby="words-title">
          <SectionHeading id="words-title" title={about("testimonials")} />
          <ul className="grid gap-3">
            {testimonials.slice(0, 2).map((q) => (
              <li key={q.id} className="card p-5">
                <blockquote>
                  <p className="text-[0.9rem] leading-relaxed">“{q.quote}”</p>
                  <footer className="mt-2.5 text-sm">
                    <b>{q.name}</b>
                    <span className="text-muted"> · {q.role}</span>
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function CtaBand({ cvUrl }: { cvUrl: string | null }) {
  const t = useTranslations("home");
  return (
    <section aria-labelledby="cta-title" className="mx-auto mt-14 max-w-6xl px-4 md:px-9">
      <div className="relative overflow-hidden rounded-[32px] bg-forest text-sand">
        <Scene name="strip" className="h-20 opacity-90" />
        <div className="flex flex-col items-start gap-5 px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <h2 id="cta-title" className="t-section">
              {t("ctaTitle")}
            </h2>
            <p className="mt-1.5 max-w-lg text-sand/85">{t("ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/contact" variant="accent">
              {t("ctaButton")}
            </LinkButton>
            {cvUrl && (
              <ExternalButton href={cvUrl} download variant="ghost" className="!border-sand !text-sand">
                {t("downloadCv")} <span aria-hidden="true">↓</span>
              </ExternalButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

