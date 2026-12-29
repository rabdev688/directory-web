"use client";

import { ArrowUpRight } from "lucide-react";
import type { ProjectGallery } from "@/lib/types";
import { AccordionGallery } from "@/components/effects/AccordionGallery";
import { ScrollStack } from "@/components/effects/ScrollStack";
import { SplitText } from "@/components/effects/TextEffect";

interface ProjectFoldersProps {
  projects: ProjectGallery[];
  onOpen: (images: string[], index: number, title: string) => void;
}

function FolderCard({
  project,
  index,
  total,
  onOpen,
}: {
  project: ProjectGallery;
  index: number;
  total: number;
  onOpen: ProjectFoldersProps["onOpen"];
}) {
  const meta = [String(project.year), project.location].filter(Boolean).join(" · ");

  return (
    <div className="relative pt-4">
      <div aria-hidden="true" className="glass-strong absolute left-7 top-0 h-10 w-28 rounded-t-[18px]" />

      <div className="glass-strong relative overflow-hidden rounded-panel p-2.5">
        <AccordionGallery
          className="h-[220px] sm:h-[360px]"
          items={project.images.map((src, idx) => ({
            src,
            label: project.title,
            caption: `${meta ? `${meta} · ` : ""}Frame ${idx + 1} of ${project.images.length}`,
          }))}
          onOpen={(i) => onOpen(project.images, i, project.title)}
        />

        <div className="glass-strong relative mx-2 mt-2.5 rounded-tile p-4 sm:mx-3 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="meta tabular">
              Work — {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
              {project.images.length} {project.images.length === 1 ? "image" : "images"}
            </span>
            {meta && <span className="meta tabular ml-auto">{meta}</span>}
          </div>

          <h3 className="mt-2 font-display text-[clamp(1.45rem,2.8vw,2.4rem)] leading-[1.02]">{project.title}</h3>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-soft">{project.description}</p>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => onOpen(project.images, 0, project.title)}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-accent"
            >
              View project
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectFolders({ projects, onOpen }: ProjectFoldersProps) {
  const n = projects.length;
  if (n === 0) return null;

  return (
    <section aria-label="Selected work" className="wrap mt-8 sm:mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="glass-chip meta inline-flex items-center gap-2 px-3.5 py-1.5 text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Selected work
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.8rem)] leading-[0.94] tracking-[-0.05em]">
            <SplitText text="Projects." />
          </h2>
        </div>
        <p className="glass-chip tabular px-3.5 py-1.5 text-xs font-medium text-ink">
          {String(n).padStart(2, "0")} {n === 1 ? "project" : "projects"}
        </p>
      </div>

      <ScrollStack className="mt-5 sm:mt-6">
        {projects.map((project, i) => (
          <FolderCard
            key={`${project.title}-${i}`}
            project={project}
            index={i}
            total={n}
            onOpen={onOpen}
          />
        ))}
      </ScrollStack>

      {n > 1 && (
        <p className="meta mt-4 hidden text-center sm:block">
          Scroll to stack the folders. Open any frame to enlarge it.
        </p>
      )}
    </section>
  );
}
