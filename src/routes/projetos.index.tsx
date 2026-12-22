import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import { ContactCta, PortfolioSection } from "@/components/site/sections";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/projetos/")({
  head: () => ({
    meta: [
      { title: "Projetos — LOPES SOLUTIONS" },
      { name: "description", content: "Conheça os projetos desenvolvidos pela LOPES SOLUTIONS." },
      { property: "og:title", content: "Projetos — LOPES SOLUTIONS" },
      { property: "og:description", content: "Conheça os projetos desenvolvidos pela LOPES SOLUTIONS." },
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
        eyebrow="Meu portfólio"
        title="Projetos que entregam resultados."
        description="Conheça alguns dos projetos que desenvolvi com foco em qualidade e performance."
      />
      <PortfolioSection full />
      <ContactCta />
    </SiteLayout>
  );
}
