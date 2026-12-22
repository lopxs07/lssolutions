import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import { ContactCta, ServicesSection } from "@/components/site/sections";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/servicos/")({
  head: () => ({
    meta: [
      { title: "Serviços — LOPES SOLUTIONS" },
      { name: "description", content: "Sites institucionais, landing pages, sistemas web, painéis administrativos, e-commerce, plataformas SaaS e automações." },
      { property: "og:title", content: "Serviços — LOPES SOLUTIONS" },
      { property: "og:description", content: "Sites institucionais, landing pages, sistemas web, painéis administrativos, e-commerce, plataformas SaaS e automações." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Meus serviços"
        title="Soluções sob medida para suas necessidades."
        description="Tecnologia, performance e qualidade em cada projeto."
      />
      <ServicesSection full />
      <ContactCta />
    </SiteLayout>
  );
}
