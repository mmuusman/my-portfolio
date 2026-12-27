import { projectBySlug, projects } from "@/data/projects";
import { ogImage, ogSize } from "@/lib/og";
import { findPreview } from "@/lib/previews";

export const alt = "Project title beside its preview image";
export const size = ogSize;
export const contentType = "image/png";
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = projectBySlug((await params).slug)!;
  const preview = findPreview(project.slug);
  return ogImage({ title: project.title, subtitle: project.tags.slice(0, 3).join(", "), image: preview?.endsWith("webp") ? null : preview?.slice(1) });
}
