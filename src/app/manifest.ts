import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BaunBaje",
    short_name: "BaunBaje",
    description: "Book Hindu priests, prepare puja samagri, and read the Nepali patro and rashifal.",
    start_url: "/en",
    display: "standalone",
    background_color: "#2b0c0a",
    theme_color: "#2b0c0a",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
