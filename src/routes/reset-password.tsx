import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Definir senha — LOPES SOLUTIONS" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"checking" | "ok" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady("ok");
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady("ok");
      else if (!isRecovery) setReady((r) => (r === "ok" ? r : "invalid"));
    });
    const timer = window.setTimeout(() => setReady((r) => (r === "checking" ? "invalid" : r)), 6000);
    return () => {
      sub.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    if (password !== confirm) return setError("As senhas não coincidem.");
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(
        /pwned|weak|leaked/i.test(updateError.message)
          ? "Esta senha aparece em vazamentos conhecidos. Escolha outra."
          : "Não foi possível salvar a senha. Solicite um novo link.",
      );
      return;
    }
    await navigate({ to: "/admin" });
  };

  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card/80 p-7 shadow-card">
        <LogoMark className="h-9" title="LOPES SOLUTIONS" />
        <h1 className="mt-6 text-2xl font-semibold">Definir nova senha</h1>
        {ready === "checking" && (
          <p role="status" className="mt-6 flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Validando o link...
          </p>
        )}
        {ready === "invalid" && (
          <div className="mt-4 space-y-4">
            <p className="text-muted-foreground">
              Este link é inválido ou expirou. Solicite um novo na tela de login.
            </p>
            <Button asChild variant="outline">
              <Link to="/admin/login">Ir para o login</Link>
            </Button>
          </div>
        )}
        {ready === "ok" && (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova senha</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar senha</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Salvar senha
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
