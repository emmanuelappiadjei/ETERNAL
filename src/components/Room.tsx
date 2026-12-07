import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Figure, Occluder, Room as RoomType } from '../data/types';
import { ArtSlotView } from './ArtSlotView';
import { Placard } from './Placard';
import { getArtwork } from '../data/artworks';
import { warmAllWhenIdle } from '../lib/prefetch';
import { Visitors } from './Visitors';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  APPROACH_MS,
  RETREAT_MS,
  approachKeyframes,
  retreatKeyframes,
  type Approach,
} from '../lib/walk';

interface RoomProps {
  room: RoomType;
  figures: Figure[];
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

const renderOccluder = (occluder: Occluder) => (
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
);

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
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<string | null>(null);
  const cameraMove = useRef<Animation | null>(null);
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

  // Once the room is up, pull the originals down quietly in the
  // background, so a work is already sharp when it is walked up to rather
  // than sharpening a few seconds after you get there.
  useEffect(() => {
    const originals = room.slots
      .map((slot) => (slot.artwork ? getArtwork(slot.artwork)?.full : undefined))
      .filter((src): src is string => !!src);
    return warmAllWhenIdle(originals);
  }, [room.slots]);

  // How big the scene is laid out, and how big the window onto it is. The
  // camera needs both: how far the room may be shifted before its own edge
  // comes into view depends entirely on how much of it is off-screen, and
  // that changes with every resize.
  const [frame, setFrame] = useState({ window: { w: 0, h: 0 }, scene: { w: 0, h: 0 } });

  useEffect(() => {
    const measure = () => {
      const scroller = scrollerRef.current;
      const element = sceneRef.current;
      if (!scroller || !element) return;
      setFrame({
        window: { w: scroller.clientWidth, h: scroller.clientHeight },
        // offsetWidth/Height are the laid-out size, before the camera's
        // own transform, which is what the arithmetic below needs.
        scene: { w: element.offsetWidth, h: element.offsetHeight },
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Where the visitor ends up: how close they stand, and how far the room
  // has to shift for the work to be in front of them.
  //
  // A work near the end of a wall cannot be brought to the middle of the
  // window: the room would have to slide so far that you would see past
  // its edge to the page behind. So the shift is clamped to the point just
  // before that happens, and such a work settles off-centre instead. The
  // alternative is inventing wall that the render does not have.
  //
  // The scene is laid out centred across the window and pinned to its
  // bottom, and `scale(k) translate(x%, y%)` offsets it by k * x% of its
  // own width. Both edges have to stay outside the window, which bounds
  // the shift as below.
  const approachFor = useCallback(
    (slotId: string): Approach | null => {
      const slot = room.slots.find((candidate) => candidate.id === slotId);
      if (!slot) return null;
      const step = Math.min(MAX_STEP, Math.max(MIN_STEP, CLOSE_TARGET / (slot.rect.height / 100)));

      let shiftX = 50 - (slot.rect.left + slot.rect.width / 2);
      let shiftY = 50 - (slot.rect.top + slot.rect.height / 2);

      const { window: view, scene: box } = frame;
      if (view.w > 0 && box.w > 0 && box.h > 0) {
        // Half the room, less half the window, as a percentage of the room.
        const roomX = 50 - (50 * view.w) / (step * box.w);
        shiftX = Math.max(-roomX, Math.min(roomX, shiftX));

        // Vertically the room is pinned to the bottom of the window rather
        // than centred, so the two limits are not mirror images.
        const upTo = 50 + 50 / step - (100 * view.h) / (step * box.h);
        const downTo = 50 / step - 50;
        shiftY = Math.max(Math.min(downTo, upTo), Math.min(Math.max(downTo, upTo), shiftY));
      }

      return { step, shiftX, shiftY };
    },
    [room.slots, frame],
  );

  /** The work being stood in front of, if any. */
  const focused = useMemo(
    () => (focusedSlot ? (room.slots.find((s) => s.id === focusedSlot) ?? null) : null),
    [focusedSlot, room.slots],
  );

  const camera = useMemo(() => {
    const approach = focusedSlot ? approachFor(focusedSlot) : null;
    if (!approach) return { transform: 'none', step: 1 };
    return {
      transform: `scale(${approach.step}) translate(${approach.shiftX}%, ${approach.shiftY}%)`,
      step: approach.step,
    };
  }, [focusedSlot, approachFor]);

  // Walk, rather than cut. The transform the scene settles on is the one
  // above; this plays the journey to it, so the final state is correct
  // even if the animation is interrupted or never runs.
  useEffect(() => {
    const scene = sceneRef.current;
    const leaving = previousFocus.current;
    previousFocus.current = focusedSlot;
    if (!scene || reducedMotion) return;
    if (typeof scene.animate !== 'function') return;

    if (focusedSlot) {
      const approach = approachFor(focusedSlot);
      if (!approach) return;
      // Only the camera's own move is cancelled. scene.getAnimations()
      // would also return the room's drift, which has to outlive every
      // approach and retreat.
      cameraMove.current?.cancel();
      cameraMove.current = scene.animate(approachKeyframes(approach), {
        duration: APPROACH_MS,
        fill: 'none',
      });
    } else if (leaving) {
      const approach = approachFor(leaving);
      if (!approach) return;
      cameraMove.current?.cancel();
      cameraMove.current = scene.animate(retreatKeyframes(approach), {
        duration: RETREAT_MS,
        fill: 'none',
      });
    }
  }, [focusedSlot, approachFor, reducedMotion]);

  const scene = (
    <div
      ref={sceneRef}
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

      {/* Standing close blurs the wall, which would take the frame with
          it — and the frame is half of what you walked up to look at. So
          a second, sharp copy of the render is laid over the blurred one,
          masked to a soft ellipse around this opening: the gold stays
          crisp and the wall falls away around it. */}
      {focused && (
        <img
            className="scene__base scene__base--focus"
            src={room.backgroundSharp}
            alt=""
            draggable={false}
            style={
              {
                '--fx': `${focused.rect.left + focused.rect.width / 2}%`,
                '--fy': `${focused.rect.top + focused.rect.height / 2}%`,
                '--fr-x': `${focused.rect.width * 1.25}%`,
                '--fr-y': `${focused.rect.height * 1.15}%`,
              } as React.CSSProperties
            }
          />
      )}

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
        {room.occluders.filter((o) => o.floorY === undefined).map(renderOccluder)}
      </div>

      {/* Furniture standing on the floor is drawn by Visitors, interleaved
          with the figures so that depth decides who is in front. */}
      <Visitors
        room={room}
        figures={figures}
        clearFor={
          focused
            ? { from: focused.rect.left, to: focused.rect.left + focused.rect.width }
            : null
        }
      />

      <span className="scene__vignette" aria-hidden="true" />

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
      className={`viewport${narrow ? ' viewport--narrow' : ''}${
        looseInRoom ? ' viewport--roaming' : ''
      }`}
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
