import { describe, expect, it } from "vitest";

import { contactFormSchema, parseSettings, whatsappLink } from "@/lib/site-content";

describe("whatsappLink", () => {
  it("adds Brazil's country code to the official number", () => {
    expect(whatsappLink("85994282595")).toBe("https://wa.me/5585994282595");
  });
  it("returns null when there is no usable number", () => {
    expect(whatsappLink("")).toBeNull();
  });
});

describe("contactFormSchema", () => {
  const valid = { name: "Ana", email: "ana@exemplo.com", projectType: "Outro", message: "Preciso de um site novo." };
  it("accepts a complete message", () => {
    expect(contactFormSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects an invalid e-mail and an empty message", () => {
    expect(contactFormSchema.safeParse({ ...valid, email: "ana" }).success).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, message: "" }).success).toBe(false);
  });
});

describe("parseSettings", () => {
  it("falls back to defaults when a stored value is malformed", () => {
    const s = parseSettings([{ key: "hero", value: { title: 42 } }]);
    expect(s.hero.title).toBe("Transformando ideias em");
  });
});
