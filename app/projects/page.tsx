import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectExplorer } from "@/components/projects/project-explorer";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { allPreviews } from "@/lib/previews";
import { pageMetadata } from "@/lib/metadata";

const description = "Four public software projects by Mian Muhammad Usman. Search them, filter by technology, and compare how they were built.";
export const metadata: Metadata = pageMetadata({ title: "Projects", description, path: "/projects" });

export default function ProjectsPage() {
  return (
    <main id="main" className={pageShell}>
      <PageHeader title="Projects">Every project here has a public repository you can read. Find one by name or technology, or put a few side by side.</PageHeader>
      <div className="mt-12">
        <Suspense>
          <ProjectExplorer previews={allPreviews()} />
        </Suspense>
      </div>
    </main>
  );
}
