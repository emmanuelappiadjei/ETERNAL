import { useEffect, useMemo, useRef, useState } from 'react';
import type { Figure, Room, VisitorPlacement, VisitorWalk } from '../data/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { asset } from '../assetUrl';

interface VisitorsProps {
  room: Room;
  /** The cut-outs present in public/assets/visitors/, from visitors.json. */
  figures: Figure[];
}

interface Span {
  from: number;
  to: number;
}

interface Stander {
  key: number;
  placement: VisitorPlacement;
  figure: Figure;
  height: number;
  span: Span;
  leaving: boolean;
}

interface Walker {
  key: number;
  walk: VisitorWalk;
  figure: Figure;
}

/**
 * How many people are in the room at once. Two standing and one crossing
 * is a quiet Tuesday in a gallery; four was a crowd, and a crowd is the
 * thing you look at instead of the paintings.
 */
const MAX_STANDERS = 2;
const MAX_WALKERS = 1;

/**
 * How far apart, in scene percentages, two people standing must be. Spots
 * close together put two strangers shoulder to shoulder, which reads as a
 * couple arriving rather than as a room with people in it.
 */
const APART = 20;

/** How long somebody stands before they move on. */
const STAY_MS = 10_000;
const STAY_JITTER_MS = 3_500;
/** Long enough that a figure fades rather than blinks. */
const FADE_MS = 1_400;
/** The gap between one person crossing the room and the next. */
const WALK_GAP_MS = 7_000;
const WALK_GAP_JITTER_MS = 6_000;

const spanOf = (placement: VisitorPlacement, height: number, aspect: number, room: Room): Span => {
  const width = height * (room.height / room.width) * aspect;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: Span, b: Span) => a.from < b.to + 1 && b.from < a.to + 1;

const shuffled = <T,>(items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);
const pick = <T,>(items: readonly T[]): T | undefined =>
  items.length ? items[Math.floor(Math.random() * items.length)] : undefined;

/**
 * Tries to stand somebody still in the room: a spot nobody is using, a
 * figure nobody else is wearing, and a height that wanders a few percent
 * so the room is not full of people cut from one template. Returns null if
 * nowhere is left that clears the keep-out zones and the people already
 * standing.
 */
function admit(room: Room, figures: Figure[], standing: Stander[], key: number): Stander | null {
  const takenSpots = new Set(standing.map((m) => m.placement.id));
  const takenFaces = new Set(standing.map((m) => m.figure.file));
  const pool = shuffled(figures.filter((f) => f.pose === 'standing' && !takenFaces.has(f.file)));
  if (pool.length === 0) return null;

  for (const placement of shuffled(room.visitorPlacements)) {
    if (takenSpots.has(placement.id)) continue;

    for (const figure of pool) {
      const height = placement.height * (0.94 + Math.random() * 0.12);
      const span = spanOf(placement, height, figure.aspect, room);
      const head = placement.footY - height;

      const blocked = room.keepOut.some((zone) => {
        const across = overlaps(span, { from: zone.left, to: zone.left + zone.width });
        const down = head < zone.top + zone.height && placement.footY > zone.top;
        return across && down;
      });
      if (blocked) continue;
      if (standing.some((other) => overlaps(span, other.span))) continue;
      if (standing.some((other) => Math.abs(other.placement.footX - placement.footX) < APART))
        continue;

      return { key, placement, figure, height, span, leaving: false };
    }
  }
  return null;
}

/**
 * The people in the room. Entirely inert: no pointer events, hidden from
 * assistive technology.
 *
 * Two kinds, because the cut-outs come in two kinds. A figure standing
 * still takes a spot near the camera, stays about ten seconds and is
 * replaced by somebody else somewhere else — nobody is there long enough
 * to become furniture. A figure caught mid-stride is never parked: it is
 * only ever used crossing the far side of the floor, at the wall's own
 * depth, where the bench takes its shins on the way past. A frozen
 * mid-step is the single thing that makes a room like this read as a
 * render, so the pose in visitors.json decides which job a cut-out gets.
 *
 * Each cut-out carries its own aspect, so a figure with an arm out takes
 * up the floor an arm out actually takes, and a stander is dropped if it
 * would overlap another or stand in front of something the room marks as
 * keep-out. With reduced motion nobody walks and the first arrangement
 * simply stays put.
 */
export function Visitors({ room, figures }: VisitorsProps) {
  const reducedMotion = useReducedMotion();
  const nextKey = useRef(0);

  const initial = useMemo(() => {
    const standing: Stander[] = [];
    for (let i = 0; i < MAX_STANDERS; i += 1) {
      const member = admit(room, figures, standing, nextKey.current);
      if (!member) break;
      nextKey.current += 1;
      standing.push(member);
    }
    return standing;
  }, [figures, room]);

  const [cast, setCast] = useState<Stander[]>(initial);
  const [walkers, setWalkers] = useState<Walker[]>([]);
  useEffect(() => setCast(initial), [initial]);

  // One person leaves, and a beat later somebody else is standing
  // somewhere else.
  useEffect(() => {
    if (reducedMotion) return;
    if (figures.filter((f) => f.pose === 'standing').length <= 1) return;

    let leaveTimer: number;
    let arriveTimer: number;

    const schedule = () => {
      leaveTimer = window.setTimeout(() => {
        let goingKey: number | null = null;

        setCast((current) => {
          const staying = current.filter((m) => !m.leaving);
          if (staying.length === 0) return current;
          const going = staying[Math.floor(Math.random() * staying.length)];
          goingKey = going.key;
          return current.map((m) => (m.key === going.key ? { ...m, leaving: true } : m));
        });

        arriveTimer = window.setTimeout(() => {
          setCast((current) => {
            const staying = current.filter((m) => m.key !== goingKey);
            const member = admit(room, figures, staying, nextKey.current);
            if (!member) return staying;
            nextKey.current += 1;
            return [...staying, member];
          });
          schedule();
        }, FADE_MS);
      }, STAY_MS + Math.random() * STAY_JITTER_MS);
    };

    schedule();
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(arriveTimer);
    };
  }, [figures, room, reducedMotion]);

  // And every so often somebody walks through. One at a time, never the
  // same person twice over, and never two down the same line of floor.
  useEffect(() => {
    if (reducedMotion || room.visitorWalks.length === 0) return;
    const walking = figures.filter((f) => f.pose === 'walking');
    if (walking.length === 0) return;

    let timer: number;
    const schedule = (first: boolean) => {
      timer = window.setTimeout(
        () => {
          setWalkers((current) => {
            if (current.length >= MAX_WALKERS) return current;

            const onFoot = new Set(current.map((w) => w.figure.file));
            const inUse = new Set(current.map((w) => w.walk.id));
            const walk = pick(room.visitorWalks.filter((w) => !inUse.has(w.id)));
            const figure = pick(walking.filter((f) => !onFoot.has(f.file)));
            if (!walk || !figure) return current;

            const key = nextKey.current;
            nextKey.current += 1;
            window.setTimeout(
              () => setWalkers((live) => live.filter((w) => w.key !== key)),
              walk.seconds * 1000 + 400,
            );
            return [...current, { key, walk, figure }];
          });
          schedule(false);
        },
        (first ? 2_000 : WALK_GAP_MS) + Math.random() * WALK_GAP_JITTER_MS,
      );
    };

    schedule(true);
    return () => window.clearTimeout(timer);
  }, [figures, room, reducedMotion]);

  // Figures and the room's own furniture are drawn in one list, ordered
  // back to front by where each meets the floor, so the bench takes the
  // shins of anyone behind it and anyone in front of it passes across.
  const drawn: { depth: number; node: JSX.Element }[] = [];

  for (const walker of walkers) {
    const { walk, figure } = walker;
    drawn.push({
      depth: walk.footY,
      node: (
        <div
          key={`walk-${walker.key}`}
          className="visitor visitor--walking"
          style={
            {
              left: 0,
              top: `${walk.footY - walk.height}%`,
              height: `${walk.height}%`,
              '--from': `${walk.fromX}%`,
              '--to': `${walk.toX}%`,
              '--walk-ms': `${walk.seconds * 1000}ms`,
            } as React.CSSProperties
          }
        >
          <span className="visitor__body" style={walk.flip ? { transform: 'scaleX(-1)' } : undefined}>
            <img src={asset(`assets/visitors/${figure.file}`)} alt="" draggable={false} />
          </span>
        </div>
      ),
    });
  }

  for (const member of cast) {
    drawn.push({
      depth: member.placement.footY,
      node: (
        <div
          key={`stand-${member.key}`}
          className={`visitor${reducedMotion ? '' : ' visitor--fade'}${member.leaving ? ' visitor--leaving' : ''}`}
          style={{
            left: `${member.placement.footX}%`,
            top: `${member.placement.footY - member.height}%`,
            height: `${member.height}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <span className="visitor__shadow" />
          <span
            className="visitor__body"
            style={member.placement.flip ? { transform: 'scaleX(-1)' } : undefined}
          >
            <img src={asset(`assets/visitors/${member.figure.file}`)} alt="" draggable={false} />
          </span>
        </div>
      ),
    });
  }

  for (const occluder of room.occluders) {
    if (occluder.floorY === undefined) continue;
    drawn.push({
      depth: occluder.floorY,
      node: (
        <img
          key={`occluder-${occluder.id}`}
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
      ),
    });
  }

  if (drawn.length === 0) return null;

  return (
    <div className="visitors" aria-hidden="true">
      {drawn.sort((a, b) => a.depth - b.depth).map((item) => item.node)}
    </div>
  );
}
