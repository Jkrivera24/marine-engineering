import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Engine Journal",
    short_name: "Journal",
    description: "Daily works and troubleshooting ideas for marine engineers.",
    start_url: "/",
    display: "standalone",
    background_color: "#e7eef2",
    theme_color: "#0a3a4a",
  };
}
