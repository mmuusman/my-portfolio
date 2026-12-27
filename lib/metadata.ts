import type { Metadata } from "next";
import { profile } from "@/data/profile";

type PageMetadata = {
  title: string;
  description: string;
  path: string;
  /** Used on share cards when the page title is too short to stand alone. */
  shareTitle?: string;
  type?: "website" | "article" | "profile";
  /** Set when the route has its own opengraph-image file, which then takes over. */
  ownImage?: boolean;
};

/** Next.js replaces nested metadata instead of merging it, so every page states its complete share card here. */
export function pageMetadata({ title, description, path, shareTitle = `${title} | ${profile.name}`, type = "website", ownImage = false }: PageMetadata): Metadata {
  const images = ownImage ? undefined : [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${profile.name}, ${profile.positioning}` }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, title: shareTitle, description, url: path, siteName: `${profile.name} — Portfolio`, locale: "en_US", ...(images && { images }) },
    twitter: { card: "summary_large_image", title: shareTitle, description, ...(images && { images }) },
  };
}
