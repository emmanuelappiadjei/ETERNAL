import type { ArtSlot, Artwork } from '../data/types';

interface PlacardProps {
  slot: ArtSlot;
  artwork: Artwork;
  /** True while the visitor is standing close to this work. */
  close: boolean;
}

/**
 * The card beside a work, the way a wall label sits beside a painting:
 * the work's name and who painted it, nothing else. Standing close makes
 * the label a link out to where the scan came from — the destination is
 * not named on the wall.
 *
 * It lives in its own layer above the wall rather than inside the opening,
 * because the opening clips its contents to the frame. It appears on hover
 * or keyboard focus and stays while you are standing close. It is never a
 * dialog and never takes focus on its own.
 */
export function Placard({ slot, artwork, close }: PlacardProps) {
  // Low on the wall there is no room beneath the frame for a card.
  const below = slot.rect.top + slot.rect.height < 72;
  const centreX = slot.rect.left + slot.rect.width / 2;

  const label = (
    <>
      <span className="placard__title">{artwork.title}</span>
      {/* A credit is printed only once it has been checked against the
          source; an unverified work shows its name alone. */}
      {artwork.verified && artwork.artist && (
        <span className="placard__artist">
          {artwork.artist}
          {artwork.date ? `, ${artwork.date}` : ''}
        </span>
      )}
    </>
  );

  return (
    <span
      className={`placard${close ? ' placard--close' : ''} placard--${below ? 'below' : 'above'}`}
      style={{
        left: `${centreX}%`,
        ...(below
          ? { top: `${slot.rect.top + slot.rect.height}%` }
          : { bottom: `${100 - slot.rect.top}%` }),
      }}
    >
      {close ? (
        <a
          className="placard__link"
          href={artwork.source}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => event.stopPropagation()}
        >
          {label}
        </a>
      ) : (
        label
      )}
    </span>
  );
}
