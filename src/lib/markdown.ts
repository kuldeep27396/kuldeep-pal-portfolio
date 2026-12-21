// Escape HTML special characters to prevent XSS from untrusted model output
const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Markdown-lite renderer for assistant replies (HTML-escapes input first). Lines are
// grouped into paragraphs, lists and headings so the output is semantic and compact.
export const formatMessage = (text: string) => {
  const renderInline = (line: string) =>
    escapeHtml(line).replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');

  const html: string[] = [];
  let paragraph: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    html.push(`<p class="my-2 first:mt-0 last:mb-0">${paragraph.map(renderInline).join("<br />")}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!listItems.length) return;
    const tag = listType ?? "ul";
    const marker = tag === "ul" ? "list-disc" : "list-decimal";
    html.push(
      `<${tag} class="my-2 ml-5 ${marker} space-y-1 first:mt-0 last:mb-0">${listItems
        .map((item) => `<li>${renderInline(item)}</li>`)
        .join("")}</${tag}>`,
    );
    listType = null;
    listItems = [];
  };

  for (const rawLine of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    const unordered = line.match(/^[-*+]\s+(.*)$/);
    const ordered = unordered ? null : line.match(/^\d+[.)]\s+(.*)$/);
    const listMatch = unordered ?? ordered;

    if (listMatch) {
      flushParagraph();
      const nextType = unordered ? "ul" : "ol";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push(listMatch[1] ?? "");
      continue;
    }

    flushList();

    if (!line) {
      flushParagraph();
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      flushParagraph();
      html.push(`<h3 class="mt-3 mb-1 text-sm font-semibold text-primary first:mt-0">${renderInline(heading[1] ?? "")}</h3>`);
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return html.join("");
};
