import { CoverMedia } from "@/components/ui/CoverMedia";
import { ProjectStatusBadge } from "@/components/ui/StatusBadge";
import { Link } from "@/i18n/navigation";
import type { ProjectSummary } from "@/lib/types";

interface Props {
  project: ProjectSummary;
  /** Compact variant used in the home page strip. */
  compact?: boolean;
  priority?: boolean;
}

export function ProjectCard({ project, compact, priority }: Props) {
  return (
    <article className="card card-link relative p-2">
      <CoverMedia
        coverUrl={project.cover_url}
        scene={project.scene}
        fallbackScene="paddy"
        position="top"
        className={`${compact ? "h-[88px]" : "h-[150px]"} rounded-[20px]`}
        priority={priority}
      />
      <div className="px-2 pb-2 pt-3">
        <h3 className="text-[0.95rem] leading-snug">
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:rounded-[28px] after:content-['']">
            {project.title}
          </Link>
        </h3>
        {!compact && <p className="mb-2 mt-1 text-[0.8rem] leading-relaxed text-muted">{project.summary}</p>}
        <div className={`flex flex-wrap items-center gap-x-2 ${compact ? "mt-1.5" : ""}`}>
          <ProjectStatusBadge status={project.status} />
          {!compact && (
            <span className="ml-1 flex flex-wrap">
              {project.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="tag !mb-0">
                  {tag}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
