import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import {
  AboutSection,
  ContactCta,
  Hero,
  FaqSection,
  PortfolioSection,
  ProcessSection,
  ServicesSection,
} from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LOPES SOLUTIONS — Desenvolvedor independente de sites e sistemas" },
      { name: "description", content: "Desenvolvimento de sites, sistemas e soluções personalizadas para impulsionar o seu negócio." },
      { property: "og:title", content: "LOPES SOLUTIONS — Desenvolvedor independente de sites e sistemas" },
      { property: "og:description", content: "Desenvolvimento de sites, sistemas e soluções personalizadas para impulsionar o seu negócio." },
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
      <Hero />
      <ServicesSection />
      <AboutSection />
      <PortfolioSection />
      <ProcessSection />
      <FaqSection />
      <ContactCta />
    </SiteLayout>
  );
}
