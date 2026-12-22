import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import {
  parseSettings,
  type ProjectImage,
  type PublicProject,
  type SiteData,
} from "./site-content";

/** Cliente público do servidor: lê só o que as regras de acesso liberam para visitantes. */
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend não configurado.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const PROJECT_COLUMNS =
  "id, slug, name, category, description, content, cover_image_url, technologies, demo_url";

export async function fetchSite(): Promise<SiteData> {
  const db = publicClient();
  const [settings, services, projects] = await Promise.all([
    db.from("site_settings").select("key, value"),
    db
      .from("services")
      .select("id, slug, title, short_description, description, icon")
      .eq("published", true)
      .order("sort_order")
      .order("id"),
    db.from("projects").select(PROJECT_COLUMNS).eq("published", true).order("sort_order").order("id"),
  ]);
  const failed = settings.error ?? services.error ?? projects.error;
  if (failed) {
    console.error("fetchSite failed", failed.message);
    throw new Error("Não foi possível carregar o conteúdo do site.");
  }
  return {
    settings: parseSettings(settings.data ?? []),
    services: services.data ?? [],
    projects: projects.data ?? [],
  };
}

export async function fetchProject(
  slug: string,
): Promise<{ project: PublicProject; images: ProjectImage[] } | null> {
  const db = publicClient();
  const { data: project, error } = await db
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("fetchProject failed", error.message);
    throw new Error("Não foi possível carregar o projeto.");
  }
  if (!project) return null;
  const { data: images } = await db
    .from("project_images")
    .select("id, image_url, alt")
    .eq("project_id", project.id)
    .order("sort_order")
    .order("id");
  return { project, images: images ?? [] };
}
