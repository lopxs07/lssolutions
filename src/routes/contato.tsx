import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { siteQuery } from "@/lib/queries";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Mail } from "lucide-react";

import { WhatsAppIcon } from "@/components/brand/Logo";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/site-content";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — LOPES SOLUTIONS" },
      { name: "description", content: "Vamos transformar sua ideia em um projeto real? Envie uma mensagem ou fale pelo WhatsApp." },
      { property: "og:title", content: "Contato — LOPES SOLUTIONS" },
      { property: "og:description", content: "Vamos transformar sua ideia em um projeto real? Envie uma mensagem ou fale pelo WhatsApp." },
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
  const { contact } = data.settings;
  const wa = whatsappLink(contact.whatsapp, contact.whatsappMessage);
  return (
    <SiteLayout>
      <PageHero eyebrow={contact.eyebrow} title={contact.title} description={contact.description} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm projectTypes={contact.projectTypes} />
        <aside className="space-y-5">
          {wa && (
            <div className="rounded-2xl border border-border bg-card/70 p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Prefere conversar agora?</h2>
              <p className="mt-2 text-muted-foreground">Fale diretamente pelo WhatsApp.</p>
              <Button asChild size="lg" className="mt-6 h-12 w-full rounded-full text-base shadow-glow">
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Falar no WhatsApp
                </a>
              </Button>
            </div>
          )}
          {contact.email && (
            <div className="rounded-2xl border border-border bg-card/70 p-6 sm:p-8">
              <h2 className="text-xl font-semibold">E-mail</h2>
              <a
                href={`mailto:${contact.email}`}
                className="mt-3 inline-flex items-center gap-2 break-all text-primary hover:underline"
              >
                <Mail className="size-4 shrink-0" aria-hidden />
                {contact.email}
              </a>
            </div>
          )}
        </aside>
      </section>
    </SiteLayout>
  );
}
