import { Loader2, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingState() {
  return (
    <div role="status" className="grid place-items-center py-20 text-muted-foreground">
      <Loader2 className="size-6 animate-spin" aria-hidden />
      <span className="sr-only">Carregando</span>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-8 text-center">
      <p>Não foi possível carregar os dados.</p>
      <Button variant="outline" className="mt-4" onClick={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-12 text-center">
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  multiline,
  rows = 3,
  hint,
  type,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  type?: string;
  id: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Editor de listas: cada item tem os campos indicados em `fields`. */
export function ListEditor<T extends Record<string, string>>({
  label,
  items,
  onChange,
  fields,
  blank,
  addLabel,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  fields: { key: keyof T & string; label: string; multiline?: boolean }[];
  blank: T;
  addLabel: string;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">{label}</legend>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Nenhum item.</p>}
      {items.map((item, i) => (
        <div
          key={i}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-lg border border-border bg-background/40 p-4"
        >
          <div className="min-w-0 space-y-3">
            {fields.map((f) => {
              const fid = `${label}-${i}-${f.key}`;
              const update = (v: string) =>
                onChange(items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)));
              return (
                <div key={f.key} className="space-y-1.5">
                  <Label htmlFor={fid} className="text-xs text-muted-foreground">
                    {f.label}
                  </Label>
                  {f.multiline ? (
                    <Textarea id={fid} rows={2} value={item[f.key] ?? ""} onChange={(e) => update(e.target.value)} />
                  ) : (
                    <Input id={fid} value={item[f.key] ?? ""} onChange={(e) => update(e.target.value)} />
                  )}
                </div>
              );
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remover item ${i + 1}`}
            onClick={() => onChange(items.filter((_, j) => j !== i))}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { ...blank }])}>
        <Plus /> {addLabel}
      </Button>
    </fieldset>
  );
}
