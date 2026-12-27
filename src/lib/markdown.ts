import { Marked, type Token, type Tokens } from "marked";
import { parseImageUrl } from "./image-url.ts";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Only links a reader can safely follow: web, email, and paths on this site. */
export const isSafeUrl = (url: string) => /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(url.trim());

const isOnlyImages = (tokens: Token[]) =>
  tokens.some((t) => t.type === "image") &&
  tokens.every((t) => t.type === "image" || t.type === "br" || !t.raw.trim());

const marked = new Marked({
  gfm: true,
  renderer: {
    // The page's title is its only h1.
    heading({ tokens, depth }) {
      const level = Math.max(2, depth);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    // Images stand alone as figures, which can't sit inside a paragraph.
    paragraph({ tokens }) {
      const content = this.parser.parseInline(tokens);
      return isOnlyImages(tokens) ? `${content}\n` : `<p>${content}</p>\n`;
    },
    image({ href, title, text }: Tokens.Image) {
      if (!isSafeUrl(href)) return escapeHtml(text);
      const { src, width, height } = parseImageUrl(href);
      const size = width ? ` width="${width}" height="${height}"` : "";
      const img = `<img src="${escapeHtml(src)}" alt="${escapeHtml(text)}"${size} loading="lazy" decoding="async">`;
      return title
        ? `<figure>${img}<figcaption>${escapeHtml(title)}</figcaption></figure>`
        : `<figure>${img}</figure>`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      if (!isSafeUrl(href)) return text;
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}>${text}</a>`;
    },
    // Markdown only: raw HTML shows as text.
    html({ text, block }) {
      return block ? `<p>${escapeHtml(text.trim())}</p>\n` : escapeHtml(text);
    },
  },
});

export const renderMarkdown = (source: string): string => marked.parse(source, { async: false });

function plainText(tokens: Token[]): string {
  return tokens
    .map((token) => {
      if (token.type === "image") return "";
      if (token.type === "br") return " ";
      if ("tokens" in token && token.tokens) return plainText(token.tokens);
      return "text" in token ? String(token.text) : "";
    })
    .join("");
}

/** The body's first paragraph as plain text, for cards and descriptions. */
export function firstParagraph(source: string): string {
  for (const token of marked.lexer(source)) {
    if (token.type !== "paragraph") continue;
    const text = plainText(token.tokens ?? [])
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text;
  }
  return "";
}
