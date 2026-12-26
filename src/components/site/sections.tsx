import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, ImageOff } from "lucide-react";

import aboutImage from "@/assets/about-code.jpg.asset.json";
import heroImage from "@/assets/hero-notebook.jpg.asset.json";
import { WhatsAppIcon } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { getServiceIcon } from "@/lib/icons";
import { siteQuery } from "@/lib/queries";
import { whatsappLink, type PublicProject, type PublicService } from "@/lib/site-content";

import { Reveal } from "./Reveal";
import { SectionHeading } from "./SiteLayout";

export function Hero() {
  const { data } = useSuspenseQuery(siteQuery);
  const { hero, brand, contact } = data.settings;
  const wa = whatsappLink(contact.whatsapp, contact.whatsappMessage);

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div className="light-beam pointer-events-none absolute -left-72 -top-24 -z-10 h-[620px] w-[760px] opacity-70" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-24 lg:pt-44">
        <div className="rise-in">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/60 px-4 py-1.5 text-sm text-silver">
            <span className="size-2 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
            {hero.badge}
          </p>
          <h1 className="mt-7 text-[2.6rem] font-semibold leading-[1.05] text-balance sm:text-6xl xl:text-[4.25rem]">
            {hero.title} <span className="text-primary">{hero.highlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {hero.description}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-glow">
              <Link to="/projetos">
                {hero.primaryLabel}
                <ArrowRight />
              </Link>
            </Button>
            {wa ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-silver/40 bg-transparent px-7 text-base"
              >
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  {hero.secondaryLabel}
                </a>
              </Button>
            ) : (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-silver/40 bg-transparent px-7 text-base"
              >
                <Link to="/contato">{hero.secondaryLabel}</Link>
              </Button>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium tracking-wide text-muted-foreground">
            <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" /> Atendimento direto</span>
            <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" /> Soluções personalizadas</span>
            <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" /> Do conceito à entrega</span>
          </div>
        </div>

        <div className="hero-visual relative">
          <div className="hero-image-frame relative overflow-hidden rounded-2xl border border-border shadow-card">
            <img
              src={heroImage.url}
              alt="Notebook preto com o monograma LS iluminado por luz azul"
              width={1472}
              height={1104}
              fetchPriority="high"
              className="hero-image aspect-[4/3] w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/70 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-5 right-5 hidden rounded-xl border border-border bg-background/85 px-5 py-4 text-right backdrop-blur-md sm:block">
            <p className="text-[0.7rem] font-medium tracking-[0.3em] text-silver">{brand.name}</p>
            <span className="my-2 ml-auto block h-px w-16 bg-primary" aria-hidden />
            <p className="text-[0.6rem] tracking-[0.34em] text-muted-foreground">
              {brand.signature}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceCard({ service, index }: { service: PublicService; index: number }) {
  const Icon = getServiceIcon(service.icon);
  return (
    <Reveal delay={Math.min(index, 5) * 60}>
      <Link
        to="/servicos/$slug"
        params={{ slug: service.slug }}
        className="service-card group relative flex h-full flex-col rounded-xl border border-border bg-card/70 p-6 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Icon className="size-7 text-primary" strokeWidth={1.6} aria-hidden />
        <h3 className="mt-5 text-lg font-semibold">{service.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {service.short_description}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
          Saiba mais
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </Reveal>
  );
}

export function ServicesSection({ full = false }: { full?: boolean }) {
  const { data } = useSuspenseQuery(siteQuery);
  const { services } = data;
  const grid =
    services.length === 0 ? (
      <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
        Os serviços serão publicados em breve.
      </p>
    ) : (
      <div className={`grid gap-4 sm:grid-cols-2 ${full ? "lg:grid-cols-3" : "xl:grid-cols-3"}`}>
        {services.map((s, i) => (
          <ServiceCard key={s.id} service={s} index={i} />
        ))}
      </div>
    );

  if (full) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">{grid}</section>
    );
  }
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_2fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Meus serviços"
            title="Soluções sob medida para suas necessidades."
            description="Tecnologia, performance e qualidade em cada projeto."
          />
          <Link
            to="/servicos"
            className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline"
          >
            Ver todos os serviços <ArrowRight className="size-4" />
          </Link>
        </div>
        {grid}
      </div>
    </section>
  );
}

function CodeWindow() {
  const lines: [string, string][] = [
    ["text-muted-foreground", "// cada projeto começa por uma necessidade real"],
    ["text-silver", "const projeto = entender(suaIdeia);"],
    ["text-silver", "const plano = planejar(projeto);"],
    ["text-primary", "const solucao = desenvolver(plano);"],
    ["text-silver", "entregar(solucao);"],
  ];
  return (
    <div className="rounded-xl border border-border bg-background/90 shadow-card backdrop-blur-md">
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-muted-foreground/40" />
        <span className="size-2.5 rounded-full bg-muted-foreground/40" />
        <span className="size-2.5 rounded-full bg-primary" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">solucao.ts</span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[0.78rem] leading-7" aria-hidden>
        {lines.map(([cls, text], i) => (
          <code key={text} className="block">
            <span className="mr-4 select-none text-muted-foreground/50">{i + 1}</span>
            <span className={cls}>{text}</span>
          </code>
        ))}
      </pre>
    </div>
  );
}

export function AboutSection({ heading = true }: { heading?: boolean }) {
  const { data } = useSuspenseQuery(siteQuery);
  const { about } = data.settings;
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-28">
        <Reveal className="relative mx-auto w-full max-w-md lg:mx-0">
          <img
            src={aboutImage.url}
            alt="Monitor exibindo linhas de código em tons de azul"
            width={1152}
            height={1440}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-2xl border border-border object-cover"
          />
          <div className="absolute -bottom-8 -right-3 w-[88%] sm:-right-10">
            <CodeWindow />
          </div>
        </Reveal>
        <div className="pt-6 lg:pt-0">
          {heading && <SectionHeading eyebrow={about.eyebrow} title={about.title} />}
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {about.highlights.map((h, i) => (
              <li key={h.title}>
                <Reveal delay={i * 50} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-primary/40 bg-primary/10">
                    <Check className="size-3.5 text-primary" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-medium text-foreground">{h.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {h.description}
                    </span>
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ProjectCard({ project, index }: { project: PublicProject; index: number }) {
  return (
    <Reveal delay={Math.min(index, 4) * 80}>
      <Link
        to="/projetos/$slug"
        params={{ slug: project.slug }}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card/70 transition-[border-color,box-shadow] duration-300 hover:border-primary/50 hover:shadow-glow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          {project.cover_image_url ? (
            <img
              src={project.cover_image_url}
              alt={`Capa do projeto ${project.name}`}
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid size-full place-items-center text-muted-foreground">
              <ImageOff className="size-8" aria-hidden />
            </div>
          )}
          {project.category && (
            <span className="absolute left-4 top-4 rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-silver backdrop-blur-md">
              {project.category}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-xl font-semibold">{project.name}</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            Ver projeto
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

function ProjectsGrid({ projects }: { projects: PublicProject[] }) {
  if (projects.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
        Os projetos serão publicados em breve.
      </p>
    );
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {projects.map((p, i) => (
        <ProjectCard key={p.id} project={p} index={i} />
      ))}
    </div>
  );
}

export function PortfolioSection({ full = false }: { full?: boolean }) {
  const { data } = useSuspenseQuery(siteQuery);
  if (full) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <ProjectsGrid projects={data.projects} />
      </section>
    );
  }
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div className="light-beam pointer-events-none absolute -bottom-60 -right-60 -z-10 h-[520px] w-[720px] opacity-50" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_2fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Meu portfólio"
            title="Projetos que entregam resultados."
            description="Conheça alguns dos projetos que desenvolvi com foco em qualidade e performance."
          />
          <Button asChild variant="outline" className="mt-7 rounded-full bg-transparent px-6">
            <Link to="/projetos">
              Ver todos os projetos <ArrowRight />
            </Link>
          </Button>
        </div>
        <ProjectsGrid projects={data.projects.slice(0, 4)} />
      </div>
    </section>
  );
}

export function ProcessSection({ heading = true }: { heading?: boolean }) {
  const { data } = useSuspenseQuery(siteQuery);
  const { process } = data.settings;
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        {heading && (
          <SectionHeading
            eyebrow={process.eyebrow}
            title={process.title}
            description={process.description}
          />
        )}
        <ol className={`relative grid gap-10 lg:grid-cols-4 lg:gap-6 ${heading ? "mt-14" : ""}`}>
          <span
            aria-hidden
            className="absolute bottom-6 left-6 top-6 w-px bg-linear-to-b from-primary via-primary/40 to-border lg:bottom-auto lg:left-6 lg:right-6 lg:top-6 lg:h-px lg:w-auto lg:bg-linear-to-r"
          />
          {process.steps.map((step, i) => (
            <li key={step.title} className="relative">
              <Reveal delay={i * 110} className="flex gap-5 lg:block">
                <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-primary/50 bg-background font-display text-sm font-semibold text-primary shadow-glow">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="lg:mt-7 lg:pr-6">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ContactCta() {
  const { data } = useSuspenseQuery(siteQuery);
  const { contact } = data.settings;
  const wa = whatsappLink(contact.whatsapp, contact.whatsappMessage);
  return (
    <section className="relative isolate overflow-hidden">
      <div className="light-beam pointer-events-none absolute -left-60 -top-40 -z-10 h-[460px] w-[680px] opacity-50" />
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-24">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold leading-tight text-balance sm:text-4xl">
            {contact.title}
          </h2>
          {contact.description && (
            <p className="mt-4 text-lg text-muted-foreground">{contact.description}</p>
          )}
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-glow">
            <Link to="/contato">
              Enviar mensagem <ArrowUpRight />
            </Link>
          </Button>
          {wa && (
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-silver/40 bg-transparent px-7 text-base"
            >
              <a href={wa} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                Falar no WhatsApp
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}


const FAQ_ITEMS = [
  {
    question: "Que tipo de projeto você desenvolve?",
    answer: "Desenvolvimento de sites institucionais, landing pages e sistemas web personalizados. A solução é definida de acordo com o objetivo e a necessidade de cada negócio.",
  },
  {
    question: "Como funciona o orçamento?",
    answer: "Primeiro entendemos o que você precisa, quais funcionalidades são importantes e o resultado esperado. Com esse escopo, preparo uma proposta adequada ao projeto.",
  },
  {
    question: "Quanto tempo leva para ficar pronto?",
    answer: "O prazo depende do tamanho do projeto, das funcionalidades e dos materiais necessários. Depois de entender o escopo, apresento uma previsão realista antes de começar.",
  },
  {
    question: "Posso solicitar alterações durante o desenvolvimento?",
    answer: "Sim. O processo prevê alinhamentos para validar a direção do projeto. Mudanças que alterem o escopo podem exigir revisão de prazo e orçamento.",
  },
  {
    question: "Você oferece suporte depois da entrega?",
    answer: "Podemos combinar suporte e evolução após a publicação. O formato é definido conforme as necessidades do projeto.",
  },
] as const;

export function FaqSection() {
  return (
    <section className="faq-section border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Dúvidas frequentes"
            title="Tudo começa com uma boa conversa."
            description="Algumas respostas para você entender como podemos tirar sua ideia do papel, com clareza em cada etapa."
          />
          <Link to="/contato" className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline">
            Ainda tem dúvidas? Fale comigo <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="faq-list divide-y divide-border rounded-2xl border border-border bg-card/40 px-5 sm:px-7">
          {FAQ_ITEMS.map((item, index) => (
            <details key={item.question} className="faq-item group" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-left font-semibold marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <span>{item.question}</span>
                <span className="faq-toggle grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary transition-transform duration-300 group-open:rotate-45" aria-hidden>
                  <span className="text-xl font-normal leading-none">+</span>
                </span>
              </summary>
              <p className="max-w-2xl pb-6 pr-10 leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
