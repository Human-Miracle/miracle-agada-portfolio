import type { Metadata } from "next";
import ProjectSidebar from "@/components/ProjectSidebar";
import ProjectContent from "@/components/ProjectContent";
import FloatingCaseNav from "@/components/FloatingCaseNav";
import { getProject, projects } from "@/lib/projects";
import { getSections } from "@/lib/projectSections";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects
    .filter((p) => p.linkType === "internal")
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} | Miracle Agada`,
    description: project.heading,
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  const sections = getSections(slug);

  // Unknown slugs render the bare shell, matching the reference's 404.
  if (!project) return <div className="min-h-screen px-6" />;

  return (
    <div className="min-h-screen px-6">
      <main className="grid max-w-[1800px] mx-auto grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-0 md:gap-8">
        <ProjectSidebar
          sections={sections.map((s) => ({ id: s.id, title: s.title }))}
        />
        <ProjectContent project={project} sections={sections} />
        {/* Occupies the grid's third column on desktop; becomes bottom spacing
            once the grid collapses to one column. */}
        <div className="p-6 py-12 pointer-events-none" aria-hidden="true" />
      </main>
      <FloatingCaseNav />
    </div>
  );
}
