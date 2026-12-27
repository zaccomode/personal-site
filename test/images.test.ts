import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { detectImageType, stripMetadata } from "#lib/server/images.ts";

const fixture = (name: string) =>
  new Uint8Array(readFileSync(new URL(`fixtures/${name}`, import.meta.url)));
const text = (bytes: Uint8Array) => new TextDecoder("latin1").decode(bytes);

it("tells image types apart by their contents", () => {
  expect(detectImageType(fixture("5x3-exif.jpg"))).toBe("jpg");
  expect(detectImageType(fixture("5x3-text.png"))).toBe("png");
  expect(detectImageType(fixture("5x3-exif.webp"))).toBe("webp");
  expect(detectImageType(fixture("5x3.gif"))).toBe("gif");
  expect(detectImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
});

it("removes photo details before an upload", () => {
  const photo = fixture("5x3-exif.jpg");
  expect(text(photo)).toContain("Phone");
  expect(text(stripMetadata(photo, "jpg"))).not.toContain("Phone");
  const screenshot = fixture("5x3-text.png");
  expect(text(screenshot)).toContain("secret location");
  expect(text(stripMetadata(screenshot, "png"))).not.toContain("secret location");
});
