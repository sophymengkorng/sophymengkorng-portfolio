import { describe, expect, it } from "vitest";
import { SOCIAL_LINKS } from "@/modules/portfolio/content";
import {
  ALTERNATE_NAMES,
  buildJsonLd,
  buildLlmsTxt,
  KEYWORDS,
  serializeJsonLd,
} from "@/modules/seo/seo";

describe("buildJsonLd", () => {
  const graph = buildJsonLd()["@graph"];
  const person = graph.find((node) => node["@type"] === "Person");

  it("names the person with every searchable alias", () => {
    expect(person).toMatchObject({ name: "Somonor Hong" });
    expect(person?.alternateName).toEqual(expect.arrayContaining(["Hong Somonor", "CacheWraith"]));
  });

  it("links every social profile through sameAs", () => {
    expect(person?.sameAs).toEqual(expect.arrayContaining(SOCIAL_LINKS.map((link) => link.href)));
  });

  it("points the website and profile page at the same person id", () => {
    const ids = graph.flatMap((node) => [node.publisher?.["@id"], node.mainEntity?.["@id"]].filter(Boolean));
    expect(ids).toEqual([person?.["@id"], person?.["@id"]]);
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so a value can't close the script tag", () => {
    expect(serializeJsonLd({ x: "</script>" })).toBe('{"x":"\\u003c/script>"}');
  });
});

describe("KEYWORDS", () => {
  it("covers the name, its aliases, and the location searches", () => {
    expect(KEYWORDS).toEqual(expect.arrayContaining(["Somonor Hong", ...ALTERNATE_NAMES, "developer Cambodia"]));
  });
});

describe("buildLlmsTxt", () => {
  it("opens with the name as an H1 and lists contacts", () => {
    const text = buildLlmsTxt();
    expect(text.startsWith("# Somonor Hong\n")).toBe(true);
    expect(text).toContain("somonorhong011@gmail.com");
    expect(text).toContain("https://github.com/cachewraith");
  });
});
