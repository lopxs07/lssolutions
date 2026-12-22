import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/lib/admin";
import { ensureAdminAccount } from "@/lib/site.functions";

export const Route = createFileRoute("/admin_/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { denied?: boolean } =>
    s["denied"] === true || s["denied"] === "true" ? { denied: true } : {},
  head: () => ({
    meta: [
      { title: "Entrar no painel — LOPES SOLUTIONS" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (session.status === "admin") throw redirect({ to: "/admin" });
  },
  component: LoginPage,
});

function LoginPage() {
  const { denied } = Route.useSearch();
  const navigate = useNavigate();
  const ensureAccount = useServerFn(ensureAdminAccount);
  const [mode, setMode] = useState<"login" | "access">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    denied ? "Esta conta não tem permissão para acessar o painel." : null,
  );
  const [info, setInfo] = useState<string | null>(null);

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setBusy(false);
      setError("E-mail ou senha incorretos.");
      return;
    }
    const session = await getAdminSession();
    if (session.status !== "admin") {
      await supabase.auth.signOut();
      setBusy(false);
      setError("Esta conta não tem permissão para acessar o painel.");
      return;
    }
    await navigate({ to: "/admin" });
  };

  const onAccess = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await ensureAccount({ data: { email: email.trim() } });
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setInfo(
        "Se este e-mail for de um administrador autorizado, você receberá um link para definir a senha.",
      );
    } catch {
      setError("Não foi possível enviar o link agora. Tente novamente em alguns minutos.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-background px-5 py-12">
      <div className="light-beam pointer-events-none absolute -left-60 -top-40 -z-10 h-[520px] w-[720px] opacity-60" />
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Voltar ao site
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card/80 p-7 shadow-card">
          <LogoMark className="h-9" title="LOPES SOLUTIONS" />
          <h1 className="mt-6 text-2xl font-semibold">
            {mode === "login" ? "Painel administrativo" : "Definir ou recuperar senha"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {mode === "login"
              ? "Acesso restrito a administradores autorizados."
              : "Informe o e-mail de administrador para receber o link."}
          </p>

          <form onSubmit={mode === "login" ? onLogin : onAccess} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">E-mail</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {mode === "login" && (
              <div className="space-y-2">
                <Label htmlFor="login-password">Senha</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {info && (
              <p role="status" className="text-sm text-success">
                {info}
              </p>
            )}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {mode === "login" ? "Entrar" : "Enviar link"}
            </Button>
          </form>

          <button
            type="button"
            className="mt-5 text-sm text-primary hover:underline"
            onClick={() => {
              setMode(mode === "login" ? "access" : "login");
              setError(null);
              setInfo(null);
            }}
          >
            {mode === "login" ? "Primeiro acesso ou esqueceu a senha?" : "Voltar para o login"}
          </button>
        </div>
      </div>
    </div>
  );
}
