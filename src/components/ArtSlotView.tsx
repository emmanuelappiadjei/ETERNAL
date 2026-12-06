import type { ArtSlot } from '../data/types';
import { getArtwork } from '../data/artworks';

interface ArtSlotViewProps {
  slot: ArtSlot;
  onOpen: (slug: string) => void;
}

/**
 * One opening in the wall. The artwork is clipped to the measured inner
 * rectangle and never stretched: 'cover' crops the long edge, 'mat' shows
 * the whole work against the frame's own paper.
 */
export function ArtSlotView({ slot, onOpen }: ArtSlotViewProps) {
  const artwork = slot.artwork ? getArtwork(slot.artwork) : undefined;
  const style = {
    left: `${slot.rect.left}%`,
    top: `${slot.rect.top}%`,
    width: `${slot.rect.width}%`,
    height: `${slot.rect.height}%`,
  } as const;

  if (!artwork) {
    // Awaiting an original file. The opening is left as bare paper rather
    // than filled with anything invented, and it is not interactive.
    return <div className="slot slot--empty" style={style} aria-hidden="true" />;
  }

  const fit = slot.fit ?? 'cover';
  const focusX = slot.focusX ?? 0.5;
  const focusY = slot.focusY ?? 0.5;

  return (
    <button
      type="button"
      className={`slot slot--filled slot--${fit}`}
      style={style}
      onClick={() => onOpen(artwork.slug)}
      aria-label={`View ${artwork.title}`}
    >
      <img
        className="slot__art"
        src={artwork.wall}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        style={
          fit === 'cover'
            ? { objectFit: 'cover', objectPosition: `${focusX * 100}% ${focusY * 100}%` }
            : { objectFit: 'contain' }
        }
      />
      <span className="slot__glaze" aria-hidden="true" />
      <span className="slot__seat" aria-hidden="true" />
    </button>
  );
}
