import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { contactFormSchema } from "./site-content";
import { fetchProject, fetchSite } from "./site.server";

export const getSite = createServerFn({ method: "GET" }).handler(async () => fetchSite());

export const getProject = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => fetchProject(data.slug));

/** Salva a mensagem de contato e avisa o dono do projeto por e-mail. */
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactFormSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      id,
      name: data.name,
      email: data.email,
      project_type: data.projectType,
      message: data.message,
    });
    if (error) {
      console.error("submitContact insert failed", error.message);
      return { ok: false };
    }
    if (data.trap) return { ok: true }; // robô: fica salvo, sem e-mail
    const { notifyOwner } = await import("@lovable.dev/email-js");
    const result = await notifyOwner(
      {
        subject: "Nova mensagem pelo site LOPES SOLUTIONS",
        text: `Nome: ${data.name}\nE-mail: ${data.email}\nTipo de projeto: ${data.projectType}\n\n${data.message}`,
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true };
  });

/**
 * Primeiro acesso: cria a conta apenas para e-mails da lista de administradores.
 * A senha é definida pelo link enviado ao e-mail, então só o dono do endereço entra.
 */
export const ensureAdminAccount = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().email().max(255) }).parse(d))
  .handler(async ({ data }): Promise<{ ok: true }> => {
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed } = await supabaseAdmin
      .from("admin_allowlist")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (allowed) {
      const { error } = await supabaseAdmin.auth.admin.createUser({
        email,
        email_confirm: true,
        password: `${crypto.randomUUID()}${crypto.randomUUID()}`,
      });
      if (error && !/already|registered|exists/i.test(error.message)) {
        console.error("ensureAdminAccount failed", error.message);
      }
    }
    return { ok: true };
  });
