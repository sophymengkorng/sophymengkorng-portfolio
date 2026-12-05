import { describe, expect, it } from "vitest";
import { sectionFromPath, sectionHref } from "@/modules/portfolio/navigation";

describe("section routes", () => {
  it("builds a hash-free href for each section", () => {
    expect(sectionHref("projects")).toBe("/projects");
    expect(sectionHref("experience")).toBe("/experience");
  });

  it("reads the section back off a pathname", () => {
    expect(sectionFromPath("/projects")).toBe("projects");
    expect(sectionFromPath("/projects/")).toBe("projects");
    expect(sectionFromPath("/PROJECTS")).toBe("projects");
    expect(sectionFromPath("/experience")).toBe("experience");
  });

  it("returns null for the home route and for anything unknown", () => {
    expect(sectionFromPath("/")).toBeNull();
    expect(sectionFromPath("/resume")).toBeNull();
    expect(sectionFromPath("/projects/deep")).toBeNull();
  });

  it("does not resolve inherited Object.prototype keys as sections", () => {
    expect(sectionFromPath("/constructor")).toBeNull();
    expect(sectionFromPath("/toString")).toBeNull();
  });
});
