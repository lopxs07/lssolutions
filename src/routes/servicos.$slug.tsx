import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { ContactCta, ServiceCard } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { getServiceIcon } from "@/lib/icons";
import { siteQuery } from "@/lib/queries";

export const Route = createFileRoute("/servicos/$slug")({
  loader: async ({ context, params }) => {
    const site = await context.queryClient.ensureQueryData(siteQuery);
    const service = site.services.find((s) => s.slug === params.slug);
    if (!service) throw notFound();
    return { title: service.title, summary: service.short_description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Serviço — LOPES SOLUTIONS" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} — LOPES SOLUTIONS`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.summary },
        { property: "og:type", content: "website" },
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
  const { data } = useSuspenseQuery(siteQuery);
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <RouteNotFound />;
  const Icon = getServiceIcon(service.icon);
  const others = data.services.filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <SiteLayout>
      <section className="relative isolate overflow-hidden border-b border-border pt-36 pb-16 sm:pt-44 sm:pb-20">
        <div className="light-beam pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[720px] opacity-60" />
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Link
            to="/servicos"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Todos os serviços
          </Link>
          <span className="mt-8 grid size-14 place-items-center rounded-xl border border-primary/40 bg-primary/10">
            <Icon className="size-7 text-primary" strokeWidth={1.6} aria-hidden />
          </span>
          <h1 className="rise-in mt-6 text-4xl font-semibold leading-[1.08] text-balance sm:text-5xl">
            {service.title}
          </h1>
          <p className="mt-5 text-xl text-silver">{service.short_description}</p>
          <div className="mt-8 space-y-4 text-lg leading-relaxed text-muted-foreground">
            {service.description
              .split(/\n+/)
              .filter(Boolean)
              .map((p) => (
                <p key={p}>{p}</p>
              ))}
          </div>
          <Button asChild size="lg" className="mt-10 h-12 rounded-full px-7 text-base shadow-glow">
            <Link to="/contato">
              Solicitar este serviço <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      {others.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <h2 className="text-2xl font-semibold">Outros serviços</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
        </section>
      )}
      <ContactCta />
    </SiteLayout>
  );
}
