import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { ContactCta } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { projectQuery, siteQuery } from "@/lib/queries";

export const Route = createFileRoute("/projetos/$slug")({
  loader: async ({ context, params }) => {
    const [, result] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(projectQuery(params.slug)),
    ]);
    if (!result) throw notFound();
    return { name: result.project.name, description: result.project.description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Projeto — LOPES SOLUTIONS" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.name} — Projeto LOPES SOLUTIONS`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(projectQuery(slug));
  if (!data) return <RouteNotFound />;
  const { project, images } = data;

  return (
    <SiteLayout>
      <article>
        <header className="relative isolate overflow-hidden pt-36 sm:pt-44">
          <div className="light-beam pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[720px] opacity-60" />
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <Link
              to="/projetos"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Todos os projetos
            </Link>
            {project.category && <p className="eyebrow mt-8 text-primary!">{project.category}</p>}
            <h1 className="rise-in mt-4 text-4xl font-semibold leading-[1.08] text-balance sm:text-6xl">
              {project.name}
            </h1>
            <p className="mt-5 max-w-2xl text-xl text-muted-foreground">{project.description}</p>
            {project.demo_url && (
              <Button asChild size="lg" className="mt-8 h-12 rounded-full px-7 text-base shadow-glow">
                <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                  Ver demonstração <ExternalLink />
                </a>
              </Button>
            )}
          </div>
          {project.cover_image_url && (
            <div className="mx-auto mt-12 max-w-6xl px-5 sm:px-8">
              <img
                src={project.cover_image_url}
                alt={`Capa do projeto ${project.name}`}
                fetchPriority="high"
                className="aspect-[16/10] w-full rounded-2xl border border-border object-cover shadow-card"
              />
            </div>
          )}
        </header>

        <div className="mx-auto grid max-w-5xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            {(project.content || project.description)
              .split(/\n+/)
              .filter(Boolean)
              .map((p) => (
                <p key={p}>{p}</p>
              ))}
          </div>
          <dl className="space-y-6 rounded-xl border border-border bg-card/70 p-6 lg:self-start">
            {project.category && (
              <div>
                <dt className="eyebrow">Categoria</dt>
                <dd className="mt-2 text-foreground">{project.category}</dd>
              </div>
            )}
            {project.technologies.length > 0 && (
              <div>
                <dt className="eyebrow">Tecnologias</dt>
                <dd className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border px-3 py-1 text-sm text-silver"
                    >
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {!project.category && project.technologies.length === 0 && (
              <p className="text-sm text-muted-foreground">Mais detalhes em breve.</p>
            )}
          </dl>
        </div>

        {images.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
            <h2 className="text-2xl font-semibold">Galeria</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {images.map((img) => (
                <img
                  key={img.id}
                  src={img.image_url}
                  alt={img.alt || `Imagem do projeto ${project.name}`}
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl border border-border object-cover"
                />
              ))}
            </div>
          </section>
        )}
      </article>
      <div className="border-t border-border">
        <ContactCta />
      </div>
    </SiteLayout>
  );
}
