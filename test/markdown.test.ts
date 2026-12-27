import { describe, expect, it } from "vitest";
import { parseImageUrl } from "#lib/image-url.ts";
import { firstParagraph, renderMarkdown } from "#lib/markdown.ts";

describe("renderMarkdown", () => {
  it("shows raw HTML as text", () => {
    const html = renderMarkdown("<script>alert(1)</script>\n\nHi <img src=x onerror=alert(1)>");
    expect(html).not.toMatch(/<(script|img)/);
    expect(html).toContain("&lt;script&gt;");
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "//evil.example", " javascript:alert(1)"])(
    "drops an unsafe link to %s",
    (url) => {
      expect(renderMarkdown(`[text](<${url}>)`)).toBe("<p>text</p>\n");
      expect(renderMarkdown(`![text](<${url}>)`)).not.toContain("<img");
    },
  );

  it("escapes quotes in attributes", () => {
    const html = renderMarkdown(`![a "quoted" one](https://x.test/a.png 'It is "it"')`);
    expect(html).toContain('alt="a &quot;quoted&quot; one"');
    expect(html).toContain("<figcaption>It is &quot;it&quot;</figcaption>");
  });

  it("shows an image as a figure with its size, outside any paragraph", () => {
    expect(renderMarkdown("![Alt](https://x.test/a.png#900x500)")).toBe(
      '<figure><img src="https://x.test/a.png" alt="Alt" width="900" height="500" loading="lazy" decoding="async"></figure>\n',
    );
  });

  it("keeps the page title as the only h1", () => {
    expect(renderMarkdown("# One")).toBe("<h2>One</h2>\n");
  });
});

describe("firstParagraph", () => {
  it("skips headings and images, and drops formatting", () => {
    const body = "## Title\n\n![Alt](https://x.test/a.png)\n\nSome **bold** and [linked](/x) text.";
    expect(firstParagraph(body)).toBe("Some bold and linked text.");
  });

  it("is empty for an empty body", () => {
    expect(firstParagraph("")).toBe("");
  });
});

describe("parseImageUrl", () => {
  it("splits off the size", () => {
    expect(parseImageUrl("/a.png#10x20")).toEqual({ src: "/a.png", width: 10, height: 20 });
    expect(parseImageUrl("/a.png")).toEqual({ src: "/a.png" });
  });
});
