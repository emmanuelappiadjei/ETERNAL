import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Room as RoomType } from '../data/types';
import { ArtSlotView } from './ArtSlotView';
import { Visitors } from './Visitors';
import { useMediaQuery } from '../hooks/useMediaQuery';

interface RoomProps {
  room: RoomType;
  figures: string[];
  onOpenArtwork: (slug: string) => void;
  onOpenPanel: (id: 'welcome' | 'philosophy') => void;
  children?: ReactNode;
}

/**
 * Renders a room as one aspect-locked scene. Background, hung artwork,
 * hotspots, occluders and figures all share the same coordinate space, so
 * nothing can drift out of alignment as the viewport changes.
 *
 * On a narrow screen the scene is scaled to fill the height and panned
 * horizontally rather than shrunk to illegibility.
 */
export function Room({ room, figures, onOpenArtwork, onOpenPanel, children }: RoomProps) {
  const panning = useMediaQuery(`(max-aspect-ratio: 13/10)`);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(false);

  // Start the pan at the eternal mark, which is the heart of the wall.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !panning) return;
    const centre = scroller.scrollWidth / 2 - scroller.clientWidth / 2;
    scroller.scrollLeft = centre;
    setShowHint(scroller.scrollWidth - scroller.clientWidth > 24);
  }, [panning]);

  const scene = (
    <div
      className="scene"
      style={{ aspectRatio: `${room.width} / ${room.height}` }}
      data-room={room.id}
    >
      <picture>
        <source srcSet={room.background} type="image/webp" />
        <img
          className="scene__base"
          src={room.backgroundFallback}
          alt={`The entrance room of eternal: a deep burgundy gallery wall of gilded frames around a handwritten eternal mark, with a bench, a welcome sign and a palm.`}
          draggable={false}
        />
      </picture>

      <div className="scene__layer scene__layer--art">
        {room.slots.map((slot) => (
          <ArtSlotView key={slot.id} slot={slot} onOpen={onOpenArtwork} />
        ))}
      </div>

      <div className="scene__layer scene__layer--occluders" aria-hidden="true">
        {room.occluders.map((occluder) => (
          <img
            key={occluder.id}
            className="occluder"
            src={occluder.src}
            alt=""
            draggable={false}
            style={{
              left: `${occluder.rect.left}%`,
              top: `${occluder.rect.top}%`,
              width: `${occluder.rect.width}%`,
              height: `${occluder.rect.height}%`,
            }}
          />
        ))}
      </div>

      <Visitors room={room} figures={figures} />

      <div className="scene__layer scene__layer--hotspots">
        {room.panels.map((panel) => (
          <button
            key={panel.id}
            type="button"
            className={`hotspot hotspot--${panel.id}`}
            onClick={() => onOpenPanel(panel.id)}
            aria-label={panel.label}
            style={{
              left: `${panel.rect.left}%`,
              top: `${panel.rect.top}%`,
              width: `${panel.rect.width}%`,
              height: `${panel.rect.height}%`,
              transform: panel.rotate ? `rotate(${panel.rotate}deg)` : undefined,
            }}
          />
        ))}
      </div>

      {children}
    </div>
  );

  if (!panning) return <div className="stage">{scene}</div>;

  return (
    <div className="stage stage--panning">
      <div className="pan" ref={scrollerRef} tabIndex={0} aria-label="Pan around the room">
        {scene}
      </div>
      {showHint && (
        <p className="pan__hint" aria-hidden="true">
          drag to look around
        </p>
      )}
    </div>
  );
}
