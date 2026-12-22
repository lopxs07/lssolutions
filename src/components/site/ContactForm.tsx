import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { contactFormSchema } from "@/lib/site-content";
import { submitContact } from "@/lib/site.functions";

type Errors = Partial<Record<"name" | "email" | "projectType" | "message", string>>;
const empty = { name: "", email: "", projectType: "", message: "", trap: "" };

export function ContactForm({ projectTypes }: { projectTypes: string[] }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const send = useServerFn(submitContact);

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (res) => {
      if (res.ok) {
        setSent(true);
        setValues(empty);
        toast.success("Mensagem enviada.");
      } else {
        toast.error("Não foi possível enviar sua mensagem. Tente novamente.");
      }
    },
    onError: () => toast.error("Não foi possível enviar sua mensagem. Tente novamente."),
  });

  const set = (key: keyof typeof empty, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      const next = { ...e };
      delete next[key as keyof Errors];
      return next;
    });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactFormSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "projectType" || key === "message") {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    mutation.mutate({ data: parsed.data });
  };

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-2xl border border-primary/40 bg-card/70 p-8"
      >
        <CheckCircle2 className="size-10 text-primary" aria-hidden />
        <h2 className="text-2xl font-semibold">Mensagem recebida.</h2>
        <p className="text-muted-foreground">
          Obrigado pelo contato. Sua mensagem foi registrada e será lida em breve.
        </p>
        <Button variant="outline" className="rounded-full bg-transparent" onClick={() => setSent(false)}>
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  const fieldClass = "h-11 bg-background/60";
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-border bg-card/70 p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Nome</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={fieldClass}
          />
          {errors.name && (
            <p id="contact-name-error" className="text-sm text-destructive">
              {errors.name}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">E-mail</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={fieldClass}
          />
          {errors.email && (
            <p id="contact-email-error" className="text-sm text-destructive">
              {errors.email}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-type">Tipo de projeto</Label>
        <Select value={values.projectType} onValueChange={(v) => set("projectType", v)}>
          <SelectTrigger
            id="contact-type"
            aria-invalid={!!errors.projectType}
            className={`${fieldClass} w-full`}
          >
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {projectTypes.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.projectType && <p className="text-sm text-destructive">{errors.projectType}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Mensagem</Label>
        <Textarea
          id="contact-message"
          rows={6}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className="bg-background/60"
        />
        {errors.message && (
          <p id="contact-message-error" className="text-sm text-destructive">
            {errors.message}
          </p>
        )}
      </div>
      {/* Campo armadilha para robôs: pessoas não o veem nem preenchem. */}
      <div className="hidden" aria-hidden>
        <label>
          Site
          <input
            tabIndex={-1}
            autoComplete="off"
            value={values.trap}
            onChange={(e) => set("trap", e.target.value)}
          />
        </label>
      </div>
      <Button
        type="submit"
        size="lg"
        disabled={mutation.isPending}
        className="h-12 w-full rounded-full text-base shadow-glow sm:w-auto sm:px-8"
      >
        {mutation.isPending ? <Loader2 className="animate-spin" /> : <Send />}
        {mutation.isPending ? "Enviando..." : "Enviar mensagem"}
      </Button>
    </form>
  );
}
