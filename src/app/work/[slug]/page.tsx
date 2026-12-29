import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { projects } from "@/data/projects";
import {
  ORGANIZATION_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
  pageMetadata,
} from "@/lib/seo";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  return pageMetadata({
    path: `/work/${project.slug}`,
    title: `${project.title} — ${project.category} Case Study`,
    description: project.shortDescription,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projectIndex = projects.findIndex((p) => p.slug === slug);
  const project = projects[projectIndex];

  if (!project) {
    notFound();
  }

  const prevProject = projectIndex > 0 ? projects[projectIndex - 1] : null;
  const nextProject = projectIndex < projects.length - 1 ? projects[projectIndex + 1] : null;

  // `url` is "#" for projects whose live link lives only in `liveUrl`.
  const liveSite = project.liveUrl ?? (project.url !== "#" ? project.url : undefined);
  const pageUrl = absoluteUrl(`/work/${project.slug}`);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "@id": `${pageUrl}#work`,
      name: project.title,
      headline: `${project.title} — ${project.category}`,
      description: project.shortDescription,
      url: pageUrl,
      ...(project.image && { image: absoluteUrl(project.image) }),
      ...(liveSite && { sameAs: liveSite }),
      keywords: project.technology.join(", "),
      creator: { "@id": ORGANIZATION_ID },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Work", path: "/work" },
      { name: project.title, path: `/work/${project.slug}` },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <article className="tone-ivory bg-[linear-gradient(to_bottom_in_oklab,var(--dusty)_0,var(--dusty)_420px,var(--ivory)_1100px)] pb-24 pt-32 md:pb-32 md:pt-40">
        <Container>
          <div className="tone-dusty">
            <Link href="/work" className="clay-btn-soft inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to work
            </Link>
            <p className="mt-10 text-[17px] text-ink-soft md:mt-14">{project.category}</p>
            <h1 className="display mt-3 text-[length:clamp(48px,9vw,140px)]">{project.title}</h1>
            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
              <p className="max-w-2xl text-[19px] leading-relaxed text-ink md:text-[23px] lg:col-span-7">{project.shortDescription}</p>
              <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end">
                {liveSite && (
                  <Button asChild size="lg">
                    <a href={liveSite} target="_blank" rel="noopener noreferrer">
                      Visit Live Site
                      <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </Button>
                )}
                <ul aria-label="Technology" className="flex flex-wrap gap-2 lg:justify-end">
                  {project.technology.map((tech) => (
                    <li key={tech} className="clay-sm rounded-full px-4 py-2 text-sm font-medium">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="tone-peach clay mt-12 rounded-[30px] p-2.5 md:mt-16 md:rounded-[52px] md:p-5">
            {project.image ? (
              <div className="relative aspect-[16/10] overflow-hidden rounded-[21px] md:rounded-[34px]">
                <Image
                  src={project.image}
                  alt={`The ${project.title} website on a desktop browser and a phone`}
                  fill
                  sizes="(max-width: 1400px) 94vw, 1300px"
                  className="object-cover"
                  preload
                />
                <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_4px_6px_14px_rgba(60,47,58,0.38)]" aria-hidden="true" />
              </div>
            ) : (
              <div className="clay-well flex aspect-video items-center justify-center rounded-[21px] p-8 md:rounded-[34px]" aria-hidden="true">
                <span className="display text-center text-[length:clamp(36px,8vw,110px)]">{project.title}</span>
              </div>
            )}
          </div>

          <div className="mt-20 grid grid-cols-1 gap-x-14 gap-y-5 md:mt-28 lg:grid-cols-12">
            <h2 className="title text-[24px] lg:col-span-4 lg:text-[28px]">The Challenge</h2>
            <p className="max-w-[60ch] text-[20px] leading-[1.6] text-ink md:text-[26px] lg:col-span-8">{project.challenge}</p>

            <h2 className="title mt-12 text-[24px] md:mt-20 lg:col-span-4 lg:text-[28px]">The Approach</h2>
            <p className="max-w-[62ch] text-[18px] leading-[1.7] text-ink-soft md:text-[21px] lg:col-span-8 lg:mt-20">{project.approach}</p>

            <h2 className="title mt-12 text-[24px] md:mt-20 lg:col-span-4 lg:text-[28px]">Key Features</h2>
            <ul className="grid gap-3.5 lg:col-span-8 lg:mt-20">
              {project.features.map((feature) => (
                <li key={feature} className="tone-peach clay flex items-center gap-4 rounded-[22px] px-5 py-4 text-[17px] font-medium md:text-[19px]">
                  <span className="clay-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="More projects" className="mt-24 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-32">
            {[
              { project: prevProject, label: "Previous", tone: "tone-dusty" },
              { project: nextProject, label: "Next", tone: "tone-plum sm:col-start-2 sm:text-right" },
            ].map(
              (item) =>
                item.project && (
                  <Link
                    key={item.label}
                    href={`/work/${item.project.slug}`}
                    className={`${item.tone} clay clay-lift block rounded-[30px] p-7 motion-safe:hover:-translate-y-1 md:p-9`}
                  >
                    <span className="text-base text-ink-soft">{item.label}</span>
                    <span className="display mt-2 block text-[length:clamp(28px,3.6vw,48px)]">{item.project.title}</span>
                  </Link>
                )
            )}
          </nav>
        </Container>
      </article>
    </>
  );
}
