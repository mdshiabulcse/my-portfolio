import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shiabul Islam — Software Engineer",
    short_name: "Shiabul",
    description: "Portfolio, blog and research journal of Md. Shiabul Islam.",
    start_url: "/en",
    display: "standalone",
    background_color: "#F4F1DE",
    theme_color: "#2D6A4F",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
