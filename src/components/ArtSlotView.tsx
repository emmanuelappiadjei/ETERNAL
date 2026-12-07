import type { ArtSlot } from '../data/types';
import { getArtwork } from '../data/artworks';
import { warm } from '../lib/prefetch';

interface ArtSlotViewProps {
  slot: ArtSlot;
  /** True while the visitor is standing close to this work. */
  focused: boolean;
  /** True while they are standing close to some other work. */
  dimmed: boolean;
  onStepTo: (slotId: string) => void;
  /** Raised as the pointer or focus enters and leaves the opening. */
  onHover: (slotId: string | null) => void;
}

/**
 * One opening in the wall. The artwork is clipped to the measured inner
 * rectangle and never stretched: 'cover' crops the long edge, 'mat' shows
 * the whole work against the frame's own paper.
 *
 * Standing close swaps in the full-resolution original, so the work stays
 * sharp as the room scales up around it.
 */
export function ArtSlotView({ slot, focused, dimmed, onStepTo, onHover }: ArtSlotViewProps) {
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
      className={[
        'slot',
        'slot--filled',
        `slot--${fit}`,
        focused ? 'slot--close' : '',
        dimmed ? 'slot--dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onClick={(event) => {
        event.stopPropagation();
        onStepTo(slot.id);
      }}
      onMouseEnter={() => {
        onHover(slot.id);
        // A hover is a second or two of warning that this is the one being
        // walked up to — long enough to have the original ready.
        warm(artwork.full);
      }}
      onPointerDown={() => warm(artwork.full)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => {
        onHover(slot.id);
        warm(artwork.full);
      }}
      onBlur={() => onHover(null)}
      aria-pressed={focused}
      aria-label={focused ? `Step back from ${artwork.title}` : `Step closer to ${artwork.title}`}
    >
      <img
        className="slot__art"
        src={focused ? artwork.full : artwork.wall}
        alt=""
        loading={focused ? 'eager' : 'lazy'}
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
