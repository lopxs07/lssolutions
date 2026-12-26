import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUp, Menu, Send } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Logo, WhatsAppIcon } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { siteQuery } from "@/lib/queries";
import { whatsappLink } from "@/lib/site-content";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Sobre" },
  { to: "/servicos", label: "Serviços" },
  { to: "/projetos", label: "Projetos" },
  { to: "/processo", label: "Processo" },
  { to: "/contato", label: "Contato" },
] as const;

function Header() {
  const { data } = useSuspenseQuery(siteQuery);
  const { brand } = data.settings;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-border bg-background/80 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
        <Link to="/" aria-label={`${brand.name} — início`} className="shrink-0">
          <Logo name={brand.name} signature={brand.signature} />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="relative rounded-md px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{
                className:
                  "text-foreground after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary",
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="hidden rounded-full border-primary/60 bg-transparent px-5 hover:border-primary hover:bg-primary/10 sm:inline-flex"
          >
            <Link to="/contato">
              <Send />
              Vamos conversar
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
                <Menu className="size-5!" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm border-border bg-background p-6">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Logo name={brand.name} signature={brand.signature} />
              <nav aria-label="Menu móvel" className="mt-10 flex flex-col">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: item.to === "/" }}
                    className="border-b border-border py-4 font-display text-lg text-muted-foreground"
                    activeProps={{ className: "text-foreground" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Button asChild className="mt-8 w-full rounded-full" size="lg">
                <Link to="/contato" onClick={() => setOpen(false)}>
                  <Send />
                  Vamos conversar
                </Link>
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { data } = useSuspenseQuery(siteQuery);
  const { brand, footer, contact } = data.settings;
  const wa = whatsappLink(contact.whatsapp, contact.whatsappMessage);
  const socials = footer.socials.filter((s) => s.label && s.url);

  return (
    <footer className="relative border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo name={brand.name} signature={brand.signature} />
          {footer.text && (
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {footer.text}
            </p>
          )}
        </div>
        <nav aria-label="Rodapé">
          <h2 className="eyebrow">Navegação</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-muted-foreground hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="eyebrow">Contato</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {wa && (
              <li>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <WhatsAppIcon className="text-primary" />
                  WhatsApp
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {contact.email}
                </a>
              </li>
            )}
            <li>
              <Link to="/contato" className="text-muted-foreground hover:text-foreground">
                Formulário de contato
              </Link>
            </li>
            {socials.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} {brand.name}. {footer.rights}
        </p>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(siteQuery);
  const { contact } = data.settings;
  const wa = whatsappLink(contact.whatsapp, contact.whatsappMessage);
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0);
        setShowTop(window.scrollY > 520);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="site-shell flex min-h-screen flex-col overflow-x-clip bg-background">
      <div className="scroll-progress" style={{ transform: "scaleX(" + progress / 100 + ")" }} aria-hidden="true" />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="site-main flex-1">
        {children}
      </main>
      <Footer />
      <div className="floating-actions" aria-label="Ações rápidas">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-whatsapp"
            aria-label="Conversar pelo WhatsApp"
          >
            <WhatsAppIcon className="size-5" />
            <span>Vamos conversar</span>
          </a>
        )}
        <button
          type="button"
          className={cn("back-to-top", showTop && "back-to-top-visible")}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Voltar ao topo"
          tabIndex={showTop ? 0 : -1}
        >
          <ArrowUp className="size-5" />
        </button>
      </div>
    </div>
  );
}

/** Cabeçalho das páginas internas. */
export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border pt-36 pb-16 sm:pt-44 sm:pb-20">
      <div className="light-beam pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[720px] opacity-60" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-8 bg-primary" aria-hidden />
          <p className="eyebrow">{eyebrow}</p>
        </div>
        <h1 className="rise-in mt-5 max-w-3xl text-4xl font-semibold leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Tag = "h2",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="h-0.5 w-8 bg-primary" aria-hidden />
        <p className="eyebrow">{eyebrow}</p>
      </div>
      <Tag className="mt-5 text-3xl font-semibold leading-[1.12] text-balance sm:text-4xl">
        {title}
      </Tag>
      {description && (
        <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
