import { expect, it } from "vitest";
import { formatDate, slugify, today, truncate } from "#lib/text.ts";

it("formats dates as the design does", () => {
  expect(formatDate("2026-08-19")).toBe("19 August, 2026");
});

it("uses Brisbane's date", () => {
  expect(today(new Date("2026-12-31T13:59:00Z"))).toBe("2026-12-31");
  expect(today(new Date("2026-12-31T14:00:00Z"))).toBe("2027-01-01");
});

it("makes addresses from titles", () => {
  expect(slugify("Agentic AI in 2026: The 3D Printer of Software")).toBe(
    "agentic-ai-in-2026-the-3d-printer-of-software",
  );
  expect(slugify("  It’s a Café! ")).toBe("its-a-cafe");
  expect(slugify("???")).toBe("");
});

it("truncates at a word", () => {
  expect(truncate("One two, three", 9)).toBe("One two…");
  expect(truncate("Short", 9)).toBe("Short");
});
