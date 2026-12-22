import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
} from "lucide-react";

import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/lib/admin";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Painel — LOPES SOLUTIONS" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (session.status === "signed-out") throw redirect({ to: "/admin/login" });
    if (session.status === "denied") throw redirect({ to: "/admin/login", search: { denied: true } });
    return { adminEmail: session.email };
  },
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/projetos", label: "Projetos", icon: FolderKanban, exact: false },
  { to: "/admin/servicos", label: "Serviços", icon: Briefcase, exact: false },
  { to: "/admin/conteudo", label: "Conteúdo", icon: FileText, exact: false },
  { to: "/admin/mensagens", label: "Mensagens", icon: Mail, exact: false },
] as const;

function AdminLayout() {
  const { adminEmail } = Route.useRouteContext();
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    await navigate({ to: "/admin/login" });
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <Link to="/admin" className="flex items-center gap-3">
            <LogoMark className="h-6" />
            <span className="font-display text-sm font-semibold tracking-[0.18em]">PAINEL</span>
          </Link>
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={signOut}>
            <LogOut /> Sair
          </Button>
        </div>
        <nav
          aria-label="Painel"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              activeProps={{ className: "bg-sidebar-accent text-foreground" }}
            >
              <item.icon className="size-4 text-primary" aria-hidden />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-border p-4 lg:block">
          <p className="truncate text-xs text-muted-foreground" title={adminEmail}>
            {adminEmail}
          </p>
          <div className="mt-3 flex gap-2">
            <Button asChild variant="outline" size="sm" className="flex-1 bg-transparent">
              <Link to="/" target="_blank">
                <ExternalLink /> Ver site
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut /> Sair
            </Button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
