import type { Room } from '../data/types';
import { getArtwork } from '../data/artworks';
import { Overlay } from './Overlay';

interface WorksIndexProps {
  room: Room;
  open: boolean;
  onClose: () => void;
  onStepTo: (slotId: string) => void;
}

/**
 * A plain list of everything hanging in the room. The wall itself is the
 * way in; this is the way in for a keyboard, a screen reader or a small
 * screen, and it names the openings that are still waiting on a file.
 */
export function WorksIndex({ room, open, onClose, onStepTo }: WorksIndexProps) {
  if (!open) return null;
  const hung = room.slots.filter((slot) => slot.artwork);
  const awaiting = room.slots.length - hung.length;

  return (
    <Overlay open onClose={onClose} labelledBy="index-title">
      <div className="index">
        <h2 id="index-title" className="index__title">
          works in {room.name}
        </h2>
        <p className="index__lede">Choosing one walks you up to it.</p>
        <ul className="index__list">
          {hung.map((slot) => {
            const artwork = getArtwork(slot.artwork as string);
            if (!artwork) return null;
            return (
              <li key={slot.id}>
                <button type="button" onClick={() => onStepTo(slot.id)}>
                  <img src={artwork.wall} alt="" loading="lazy" />
                  <span>{artwork.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {awaiting > 0 && (
          <p className="index__awaiting">
            {awaiting} {awaiting === 1 ? 'opening is' : 'openings are'} still empty, awaiting the
            original {awaiting === 1 ? 'file' : 'files'}.
          </p>
        )}
      </div>
    </Overlay>
  );
}
