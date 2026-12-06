import { useEffect, useMemo, useRef, useState } from 'react';
import type { Figure, Occluder, Room, VisitorPlacement } from '../data/types';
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

interface Member {
  key: number;
  placement: VisitorPlacement;
  figure: Figure;
  height: number;
  span: Span;
  leaving: boolean;
}

/** How long one person stays before somebody else takes their place. */
const STAY_MS = 30_000;
const STAY_JITTER_MS = 9_000;
/** Long enough that a figure fades rather than blinks. */
const FADE_MS = 2_400;

/**
 * How wide a figure stands, as a percentage of scene width. Heights are
 * given as a percentage of scene height, so converting across needs the
 * scene's own aspect as well as the cut-out's.
 */
const spanOf = (placement: VisitorPlacement, height: number, aspect: number, room: Room): Span => {
  const width = height * (room.height / room.width) * aspect;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: Span, b: Span) => a.from < b.to + 1 && b.from < a.to + 1;

const shuffled = <T,>(items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);

/**
 * Tries to stand somebody in the room: a placement nobody is using, a
 * figure nobody else is wearing, and a height that wanders a few percent
 * so the room is not full of people cut from one template. Returns null if
 * there is nowhere left that clears the keep-out zones and the people
 * already standing.
 */
function admit(room: Room, figures: Figure[], standing: Member[], key: number): Member | null {
  const takenSpots = new Set(standing.map((m) => m.placement.id));
  const takenFaces = new Set(standing.map((m) => m.figure.file));
  const pool = shuffled(figures.filter((f) => !takenFaces.has(f.file)));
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

      return { key, placement, figure, height, span, leaving: false };
    }
  }
  return null;
}

/**
 * Decorative figures standing on the floor. Entirely inert: no pointer
 * events, hidden from assistive technology.
 *
 * Each cut-out carries its own aspect, so a figure with an arm out takes
 * up the room an arm out actually takes. Spots are dropped if the figure
 * would overlap another figure or stand in front of something the room
 * marks as keep-out — the eternal mark, the welcome sign, the tablet.
 *
 * Nobody stays for ever. Every half minute or so one person walks out of
 * the room and, a beat later, somebody else is standing somewhere else, so
 * the entrance is never twice the same and never obviously on a loop. Both
 * the leaving and the arriving are slow fades; with reduced motion the
 * first arrangement simply stays put.
 */
export function Visitors({ room, figures }: VisitorsProps) {
  const reducedMotion = useReducedMotion();
  const nextKey = useRef(0);

  const initial = useMemo(() => {
    const wanted = Math.min(figures.length, room.visitorPlacements.length, 3);
    const standing: Member[] = [];
    while (standing.length < wanted) {
      const member = admit(room, figures, standing, nextKey.current);
      if (!member) break;
      nextKey.current += 1;
      standing.push(member);
    }
    return standing;
  }, [figures, room]);

  const [cast, setCast] = useState<Member[]>(initial);
  useEffect(() => setCast(initial), [initial]);

  useEffect(() => {
    if (reducedMotion || figures.length <= 1) return;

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

  if (cast.length === 0) return null;

  // Figures and the room's own furniture are drawn in one list, ordered
  // back to front by where each meets the floor, so the bench hides the
  // shins of anyone standing behind it and anyone out in front of it
  // passes across it.
  const standing = cast.map((member) => ({
    depth: member.placement.footY,
    node: (
      <div
        key={`figure-${member.key}`}
        className={`visitor${reducedMotion ? '' : ' visitor--fade'}${member.leaving ? ' visitor--leaving' : ''}`}
        style={{
          left: `${member.placement.footX}%`,
          top: `${member.placement.footY - member.height}%`,
          height: `${member.height}%`,
          transform: `translateX(-50%)${member.placement.flip ? ' scaleX(-1)' : ''}`,
        }}
      >
        <span className="visitor__shadow" />
        <img src={asset(`assets/visitors/${member.figure.file}`)} alt="" draggable={false} />
      </div>
    ),
  }));

  const furniture = room.occluders
    .filter((o): o is Occluder & { floorY: number } => o.floorY !== undefined)
    .map((occluder) => ({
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
    }));

  return (
    <div className="visitors" aria-hidden="true">
      {[...standing, ...furniture].sort((a, b) => a.depth - b.depth).map((item) => item.node)}
    </div>
  );
}
