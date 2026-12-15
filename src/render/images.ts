/** Every image of src/assets, by file name without extension. They come from design/art/detourer.py. */
const IMAGES = new Map(
  Object.entries(import.meta.glob<string>('../assets/*.webp', { eager: true, import: 'default' })).map(([path, src]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.webp'.length),
    Object.assign(new Image(), { src }),
  ]),
);

/** The image, or null while it loads (or if loading failed). */
export function loaded(name: string): HTMLImageElement | null {
  const img = IMAGES.get(name);
  return img && img.naturalWidth > 0 ? img : null;
}
