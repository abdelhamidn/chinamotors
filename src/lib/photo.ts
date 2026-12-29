/**
 * A photo is either a Wikimedia Commons thumbnail ("https://…/960px-x.jpg")
 * or, after `npm run photos`, a local file stem ("/cars/byd-seal").
 */
const REMOTE = [330, 500, 960, 1280, 1920];
export const LOCAL = [480, 960, 1600];

export function photoSet(path: string, width: number) {
  if (path.startsWith("/")) {
    const sizes = LOCAL.filter((w, i) => i === 0 || w <= width);
    return {
      src: `${path}-${sizes[Math.min(1, sizes.length - 1)]}.avif`,
      srcSet: sizes.map((w) => `${path}-${w}.avif ${w}w`).join(", "),
    };
  }
  return {
    src: path,
    srcSet: REMOTE.filter((w) => w < width)
      .map((w) => `${path.replace("/960px-", `/${w}px-`)} ${w}w`)
      .join(", "),
  };
}
