import { z } from "zod";

/** Conteúdo editável do site. Cada chave é uma linha em site_settings. */
export type BrandContent = { name: string; signature: string; description: string };
export type HeroContent = {
  badge: string;
  title: string;
  highlight: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
};
export type TitledItem = { title: string; description: string };
export type AboutContent = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  highlights: TitledItem[];
};
export type ProcessContent = {
  eyebrow: string;
  title: string;
  description: string;
  steps: TitledItem[];
};
export type ContactContent = {
  eyebrow: string;
  title: string;
  description: string;
  whatsapp: string;
  whatsappMessage: string;
  email: string;
  projectTypes: string[];
};
export type SocialLink = { label: string; url: string };
export type FooterContent = { text: string; rights: string; socials: SocialLink[] };

export type SiteSettings = {
  brand: BrandContent;
  hero: HeroContent;
  about: AboutContent;
  process: ProcessContent;
  contact: ContactContent;
  footer: FooterContent;
};
export type SettingsKey = keyof SiteSettings;

const titled = z.object({ title: z.string(), description: z.string() });

export const settingsSchemas = {
  brand: z.object({ name: z.string(), signature: z.string(), description: z.string() }),
  hero: z.object({
    badge: z.string(),
    title: z.string(),
    highlight: z.string(),
    description: z.string(),
    primaryLabel: z.string(),
    secondaryLabel: z.string(),
  }),
  about: z.object({
    eyebrow: z.string(),
    title: z.string(),
    paragraphs: z.array(z.string()),
    highlights: z.array(titled),
  }),
  process: z.object({
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    steps: z.array(titled),
  }),
  contact: z.object({
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    whatsapp: z.string(),
    whatsappMessage: z.string(),
    email: z.string(),
    projectTypes: z.array(z.string()),
  }),
  footer: z.object({
    text: z.string(),
    rights: z.string(),
    socials: z.array(z.object({ label: z.string(), url: z.string() })),
  }),
};

export const defaultSettings: SiteSettings = {
  brand: {
    name: "LOPES SOLUTIONS",
    signature: "INDEPENDENT DEVELOPER",
    description: "Desenvolvimento de sites, sistemas web e soluções digitais personalizadas.",
  },
  hero: {
    badge: "Desenvolvedor Independente",
    title: "Transformando ideias em",
    highlight: "soluções digitais.",
    description:
      "Desenvolvimento de sites, sistemas e soluções personalizadas para impulsionar o seu negócio.",
    primaryLabel: "Conheça meus projetos",
    secondaryLabel: "Fale comigo",
  },
  about: {
    eyebrow: "Sobre mim",
    title: "Desenvolvimento independente. Grandes ideias.",
    paragraphs: [],
    highlights: [],
  },
  process: { eyebrow: "Processo", title: "Do planejamento à entrega.", description: "", steps: [] },
  contact: {
    eyebrow: "Contato",
    title: "Vamos transformar sua ideia em um projeto real?",
    description: "",
    whatsapp: "",
    whatsappMessage: "",
    email: "",
    projectTypes: ["Site institucional", "Sistema web", "Outro"],
  },
  footer: { text: "", rights: "Todos os direitos reservados.", socials: [] },
};

/** Monta as configurações a partir das linhas do banco; um valor inválido cai no padrão. */
export function parseSettings(rows: { key: string; value: unknown }[]): SiteSettings {
  const out: SiteSettings = structuredClone(defaultSettings);
  const target = out as Record<SettingsKey, unknown>;
  for (const key of Object.keys(settingsSchemas) as SettingsKey[]) {
    const row = rows.find((r) => r.key === key);
    if (!row || typeof row.value !== "object" || row.value === null) continue;
    const merged = { ...(defaultSettings[key] as object), ...(row.value as object) };
    const parsed = settingsSchemas[key].safeParse(merged);
    if (parsed.success) target[key] = parsed.data;
  }
  return out;
}

/** Link do WhatsApp. Números brasileiros sem DDI (10 ou 11 dígitos) recebem o 55. */
export function whatsappLink(phone: string, message?: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const full = digits.length <= 11 ? `55${digits}` : digits;
  const text = message?.trim();
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100, "Nome muito longo."),
  email: z.string().trim().max(255, "E-mail muito longo.").email("Informe um e-mail válido."),
  projectType: z.string().trim().min(1, "Selecione o tipo de projeto.").max(100),
  message: z
    .string()
    .trim()
    .min(10, "Escreva pelo menos 10 caracteres.")
    .max(3000, "A mensagem pode ter até 3000 caracteres."),
  trap: z.string().max(200).optional(),
});
export type ContactFormInput = z.infer<typeof contactFormSchema>;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type PublicService = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  icon: string;
};
export type PublicProject = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  content: string;
  cover_image_url: string | null;
  technologies: string[];
  demo_url: string | null;
};
export type ProjectImage = { id: string; image_url: string; alt: string };
export type SiteData = {
  settings: SiteSettings;
  services: PublicService[];
  projects: PublicProject[];
};
