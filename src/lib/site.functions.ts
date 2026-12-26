import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest } from "@tanstack/react-start/server";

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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const trap = typeof data.trap === "string" && data.trap.length > 0;
    const request = getRequest();
    const headers = request.headers;
    const visitorIp =
      headers.get("cf-connecting-ip") ??
      headers.get("x-real-ip") ??
      headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ??
      "unknown";
    const hashSecret = process.env["RATE_LIMIT_HASH_SECRET"];
    if (!hashSecret || hashSecret.length < 32 || visitorIp === "unknown") {
      console.error("submitContact rate limiter is not configured safely");
      return { ok: false };
    }
    const hmacKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(hashSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const digest = await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(visitorIp));
    const visitorHash = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    const { data: allowed, error: rateLimitError } = await supabaseAdmin.rpc(
      "consume_contact_rate_limit",
      {
        p_visitor_hash: visitorHash,
        p_max_attempts: 5,
        p_window_seconds: 900,
      },
    );
    if (rateLimitError || allowed !== true) {
      if (rateLimitError) console.error("submitContact rate limit failed", rateLimitError.message);
      return { ok: false };
    }
    // Honeypot: return a neutral success without persisting bot submissions.
    if (trap) return { ok: true };
    const id = crypto.randomUUID();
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
    const email = data.email.trim().toLowerCase();
    // Keep the first-access endpoint closed to every address except the sole owner.
    if (email !== "lopxs33@gmail.com") return { ok: true };

    const request = getRequest();
    const headers = request.headers;
    const visitorIp =
      headers.get("cf-connecting-ip") ??
      headers.get("x-real-ip") ??
      headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ??
      "unknown";
    const hashSecret = process.env["RATE_LIMIT_HASH_SECRET"];
    if (!hashSecret || hashSecret.length < 32 || visitorIp === "unknown") return { ok: true };

    const hmacKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(hashSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const digest = await crypto.subtle.sign(
      "HMAC",
      hmacKey,
      new TextEncoder().encode(`admin-access:${email}:${visitorIp}`),
    );
    const visitorHash = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed, error: allowlistError } = await supabaseAdmin
      .from("admin_allowlist")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (allowlistError || !allowed) return { ok: true };

    const { data: rateAllowed, error: rateError } = await supabaseAdmin.rpc(
      "consume_contact_rate_limit",
      { p_visitor_hash: visitorHash, p_max_attempts: 3, p_window_seconds: 900 },
    );
    if (rateError || rateAllowed !== true) return { ok: true };

    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      email_confirm: true,
      password: `${crypto.randomUUID()}${crypto.randomUUID()}`,
    });

    if (created.user) return { ok: true };
    if (createError && !/already|registered|exists/i.test(createError.message)) {
      console.error("ensureAdminAccount failed", createError.message);
      return { ok: true };
    }

    // Existing accounts are promoted only through the DB trigger's allowlist check.
    const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (listError) {
      console.error("ensureAdminAccount list users failed", listError.message);
      return { ok: true };
    }
    const existing = users.users.find((user) => user.email?.trim().toLowerCase() === email);
    if (!existing) return { ok: true };

    const { error: confirmError } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
      email_confirm: true,
    });
    if (confirmError) {
      console.error("ensureAdminAccount confirmation failed", confirmError.message);
      return { ok: true };
    }
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: existing.id, role: "admin" }, { onConflict: "user_id,role" });
    if (roleError) console.error("ensureAdminAccount role grant failed", roleError.message);
    return { ok: true };
  });