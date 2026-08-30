import type { Art as ArtSpec } from '../assets';

interface Props {
  art: ArtSpec;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
  width?: number;
  height?: number;
}

/**
 * Renders local artwork. WebP variants are offered where they exist, with the
 * source SVG as the fallback, and everything lazy-loads except the two heroes.
 */
export function Art({ art, className, priority = false, decorative = false, width, height }: Props) {
  const img = (
    <img
      src={art.src}
      alt={decorative ? '' : art.alt}
      className={className}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'low'}
      draggable={false}
    />
  );

  if (!art.srcSet) return img;
  return (
    <picture>
      <source type="image/webp" srcSet={art.srcSet} sizes={art.sizes} />
      {img}
    </picture>
  );
}
