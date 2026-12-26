import { supabase } from "@/integrations/supabase/client";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Confere a sessão no servidor de autenticação e o papel de administrador. */
export async function getAdminSession(): Promise<
  { status: "signed-out" } | { status: "denied"; email: string } | { status: "admin"; email: string }
> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { status: "signed-out" };
  const email = (data.user.email ?? "").trim().toLowerCase();
  if (email !== "lopxs33@gmail.com") return { status: "denied", email };
  const { data: isAdmin } = await supabase.rpc("has_role", {
    _user_id: data.user.id,
    _role: "admin",
  });
  return isAdmin ? { status: "admin", email } : { status: "denied", email };
}

/** Envia uma imagem ao armazenamento e devolve o endereço usado pelo site. */
export async function uploadProjectImage(file: File): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new Error("Use uma imagem PNG, JPG, WebP, GIF ou AVIF.");
  }
  if (file.size > MAX_IMAGE_BYTES) throw new Error("A imagem pode ter até 8 MB.");
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `projects/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("project-images")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("Não foi possível enviar a imagem.");
  return `/api/public/media/${path}`;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
