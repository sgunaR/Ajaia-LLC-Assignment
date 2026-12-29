import type { JSONContent } from "@tiptap/react";

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export const SUPPORTED_IMPORT_EXTENSIONS = [".txt", ".md", ".docx"] as const;

export function assertImportableFilename(filename: string) {
  const lower = filename.toLowerCase();
  const ok = SUPPORTED_IMPORT_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!ok) {
    throw new Error(
      `Unsupported file type. Supported: ${SUPPORTED_IMPORT_EXTENSIONS.join(", ")}`,
    );
  }
}

export function assertImportSize(bytes: number) {
  if (bytes > MAX_IMPORT_BYTES) {
    throw new Error("File exceeds 2MB import limit");
  }
}

/** Convert plain text / markdown-lite lines into TipTap JSON. */
export function plainTextToTiptap(text: string): JSONContent {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const content: JSONContent[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^#{1,3}\s+/.test(line)) {
      const level = line.match(/^#+/)?.[0].length ?? 1;
      const headingLevel = Math.min(level, 3);
      content.push({
        type: "heading",
        attrs: { level: headingLevel },
        content: [{ type: "text", text: line.replace(/^#{1,3}\s+/, "") }],
      });
      i += 1;
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: JSONContent[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\d+\.\s+/, "");
        items.push({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: itemText ? [{ type: "text", text: itemText }] : [],
            },
          ],
        });
        i += 1;
      }
      content.push({ type: "orderedList", content: items });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: JSONContent[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^[-*]\s+/, "");
        items.push({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: itemText ? [{ type: "text", text: itemText }] : [],
            },
          ],
        });
        i += 1;
      }
      content.push({ type: "bulletList", content: items });
      continue;
    }

    content.push({
      type: "paragraph",
      content: line ? [{ type: "text", text: line }] : [],
    });
    i += 1;
  }

  if (content.length === 0) {
    content.push({ type: "paragraph", content: [] });
  }

  return { type: "doc", content };
}

export function parseStoredContent(raw: string): JSONContent | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as JSONContent;
  } catch {
    return plainTextToTiptap(raw);
  }
}

export function defaultEmptyDoc(): JSONContent {
  return {
    type: "doc",
    content: [{ type: "paragraph", content: [] }],
  };
}