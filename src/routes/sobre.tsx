import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import { useSuspenseQuery } from "@tanstack/react-query";

import { AboutSection, ContactCta } from "@/components/site/sections";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre — LOPES SOLUTIONS" },
      { name: "description", content: "Desenvolvimento independente, personalizado e conduzido de ponta a ponta por um único desenvolvedor." },
      { property: "og:title", content: "Sobre — LOPES SOLUTIONS" },
      { property: "og:description", content: "Desenvolvimento independente, personalizado e conduzido de ponta a ponta por um único desenvolvedor." },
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
  const { data } = useSuspenseQuery(siteQuery);
  const { about } = data.settings;
  return (
    <SiteLayout>
      <PageHero eyebrow={about.eyebrow} title={about.title} />
      <AboutSection heading={false} />
      <ContactCta />
    </SiteLayout>
  );
}
