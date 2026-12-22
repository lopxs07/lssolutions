import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import { useSuspenseQuery } from "@tanstack/react-query";

import { ContactCta, ProcessSection } from "@/components/site/sections";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/processo")({
  head: () => ({
    meta: [
      { title: "Processo — LOPES SOLUTIONS" },
      { name: "description", content: "Do planejamento à entrega: entendimento, planejamento, desenvolvimento e entrega." },
      { property: "og:title", content: "Processo — LOPES SOLUTIONS" },
      { property: "og:description", content: "Do planejamento à entrega: entendimento, planejamento, desenvolvimento e entrega." },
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
  const { process } = data.settings;
  return (
    <SiteLayout>
      <PageHero eyebrow={process.eyebrow} title={process.title} description={process.description} />
      <ProcessSection heading={false} />
      <ContactCta />
    </SiteLayout>
  );
}
