import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Room as RoomType } from '../data/types';
import { ArtSlotView } from './ArtSlotView';
import { Placard } from './Placard';
import { getArtwork } from '../data/artworks';
import { Visitors } from './Visitors';
import { useMediaQuery } from '../hooks/useMediaQuery';

interface RoomProps {
  room: RoomType;
  figures: string[];
  /** Id of the slot the visitor is standing close to, if any. */
  focusedSlot: string | null;
  onStepTo: (slotId: string) => void;
  onStepBack: () => void;
  onOpenPanel: (id: 'welcome' | 'philosophy') => void;
  children?: ReactNode;
}

/** How much of the room's height the opening should take up once close. */
const CLOSE_TARGET = 0.52;
const MAX_STEP = 4.2;
const MIN_STEP = 1.7;

/**
 * Renders a room as one scene that fills the window. Background, hung
 * artwork, hotspots, occluders and figures all share the same coordinate
 * space, so nothing can drift out of alignment as the viewport changes.
 *
 * Clicking a work moves the camera towards it — the whole room scales and
 * shifts so that work is in front of you, the rest falling gently out of
 * focus, rather than a panel opening on top of the room.
 */
export function Room({
  room,
  figures,
  focusedSlot,
  onStepTo,
  onStepBack,
  onOpenPanel,
  children,
}: RoomProps) {
  const narrow = useMediaQuery('(max-aspect-ratio: 13/10)');
  const [hovered, setHovered] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(false);

  // On a narrow screen the room is wider than the window, so you look
  // around it rather than being shown a shrunken copy. Start at the
  // eternal mark.
  //
  // The camera centres a work within the room, which only puts it in
  // front of you if the room itself is centred in the window — so the
  // view is returned to the middle whenever the camera moves.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !narrow) return;
    scroller.scrollLeft = scroller.scrollWidth / 2 - scroller.clientWidth / 2;
    setShowHint(!focusedSlot && scroller.scrollWidth - scroller.clientWidth > 24);
  }, [narrow, focusedSlot]);

  // The one line of instruction in the place. It goes as soon as you have
  // looked around, and never comes back.
  useEffect(() => {
    if (!showHint) return;
    const scroller = scrollerRef.current;
    const dismiss = () => setShowHint(false);
    const timer = window.setTimeout(dismiss, 5200);
    scroller?.addEventListener('scroll', dismiss, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      scroller?.removeEventListener('scroll', dismiss);
    };
  }, [showHint]);

  // The camera: a scale and an offset that bring the chosen opening to the
  // middle of the view.
  const camera = useMemo(() => {
    if (!focusedSlot) return { transform: 'none', step: 1 };
    const slot = room.slots.find((candidate) => candidate.id === focusedSlot);
    if (!slot) return { transform: 'none', step: 1 };
    const step = Math.min(MAX_STEP, Math.max(MIN_STEP, CLOSE_TARGET / (slot.rect.height / 100)));
    const centreX = slot.rect.left + slot.rect.width / 2;
    const centreY = slot.rect.top + slot.rect.height / 2;
    return {
      transform: `scale(${step}) translate(${50 - centreX}%, ${50 - centreY}%)`,
      step,
    };
  }, [focusedSlot, room.slots]);

  const scene = (
    <div
      className={`scene${focusedSlot ? ' scene--close' : ''}`}
      style={
        {
          aspectRatio: `${room.width} / ${room.height}`,
          transform: camera.transform,
          // Lets anything inside the scene undo the camera's scale, so a
          // wall label stays label-sized however close you stand.
          '--step': camera.step,
        } as React.CSSProperties
      }
      data-room={room.id}
    >
      <picture>
        <source srcSet={room.background} type="image/webp" />
        <img
          className="scene__base"
          src={room.backgroundFallback}
          alt="The entrance room of eternal: a deep burgundy gallery wall of gilded frames around a handwritten eternal mark, with a bench, a welcome sign and a palm."
          draggable={false}
        />
      </picture>

      <div className="scene__layer scene__layer--art">
        {room.slots.map((slot) => (
          <ArtSlotView
            key={slot.id}
            slot={slot}
            focused={slot.id === focusedSlot}
            dimmed={focusedSlot !== null && slot.id !== focusedSlot}
            onStepTo={focusedSlot === slot.id ? onStepBack : onStepTo}
            onHover={setHovered}
          />
        ))}
      </div>

      {/* Wall labels sit above the frames, outside the openings, which clip
          to the picture. Only one is ever shown. */}
      <div className="scene__layer scene__layer--labels">
        {(() => {
          const labelled = focusedSlot ?? hovered;
          if (!labelled) return null;
          const slot = room.slots.find((candidate) => candidate.id === labelled);
          const artwork = slot?.artwork ? getArtwork(slot.artwork) : undefined;
          if (!slot || !artwork) return null;
          return <Placard slot={slot} artwork={artwork} close={slot.id === focusedSlot} />;
        })()}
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
            onClick={(event) => {
              event.stopPropagation();
              onOpenPanel(panel.id);
            }}
            aria-label={panel.label}
            tabIndex={focusedSlot ? -1 : 0}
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

  const looseInRoom = narrow && !focusedSlot;

  return (
    <div
      className={`viewport${looseInRoom ? ' viewport--roaming' : ''}`}
      ref={scrollerRef}
      tabIndex={looseInRoom ? 0 : -1}
      aria-label={looseInRoom ? 'Look around the room' : undefined}
      onClick={() => {
        if (focusedSlot) onStepBack();
      }}
    >
      {scene}
      {showHint && !focusedSlot && (
        <p className="room-hint" aria-hidden="true">
          look around
        </p>
      )}
    </div>
  );
}
