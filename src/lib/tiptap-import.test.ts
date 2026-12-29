import { describe, expect, it } from "vitest";
import {
  assertImportableFilename,
  plainTextToTiptap,
} from "./tiptap-import";

describe("plainTextToTiptap", () => {
  it("maps headings and bullet lists", () => {
    const doc = plainTextToTiptap("# Title\n\n- first\n- second");
    expect(doc.type).toBe("doc");
    expect(doc.content?.[0]).toMatchObject({
      type: "heading",
      attrs: { level: 1 },
    });
    const list = doc.content?.find((n) => n.type === "bulletList");
    expect(list?.content).toHaveLength(2);
  });
});

describe("assertImportableFilename", () => {
  it("rejects unsupported extensions", () => {
    expect(() => assertImportableFilename("notes.pdf")).toThrow(/Unsupported/);
  });
});