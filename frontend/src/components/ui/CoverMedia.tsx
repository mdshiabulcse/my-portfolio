import Image from "next/image";
import { Scene, isSceneName, type SceneName } from "@/components/scenes/Scene";

interface Props {
  coverUrl: string | null;
  scene: string | null;
  fallbackScene: SceneName;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Which part of an uploaded image stays visible when cropped (website screenshots use "top"). */
  position?: "center" | "top";
}

/** Uploaded cover image when present, otherwise the village illustration chosen in the admin. */
export function CoverMedia({ coverUrl, scene, fallbackScene, alt = "", className = "", sizes, priority, position = "center" }: Props) {
  if (coverUrl) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={coverUrl}
          alt={alt}
          fill
          sizes={sizes ?? "(min-width: 768px) 400px, 100vw"}
          priority={priority}
          className={`object-cover ${position === "top" ? "object-top" : "object-center"}`}
        />
      </div>
    );
  }
  return <Scene name={isSceneName(scene) ? scene : fallbackScene} className={className} />;
}
