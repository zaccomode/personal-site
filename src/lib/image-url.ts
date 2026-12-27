/**
 * An image URL can end in `#WIDTHxHEIGHT` so the page leaves room for the
 * image before it loads. The signed-in area and the importer add it.
 */
export function parseImageUrl(url: string) {
  const size = /#(\d+)x(\d+)$/.exec(url);
  if (!size) return { src: url };
  return { src: url.slice(0, size.index), width: Number(size[1]), height: Number(size[2]) };
}
