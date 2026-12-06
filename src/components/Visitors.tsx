import { useEffect, useMemo, useRef, useState } from 'react';
import type { Figure, Room, VisitorPlacement } from '../data/types';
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
  flip: boolean;
}

/**
 * How many people are in the room at once. One or two; four was a crowd,
 * and a crowd is the thing you look at instead of the paintings.
 */
const MOST = 2;

/** How long they stand there before they go. */
const STAY_MS = 10_000;
const STAY_JITTER_MS = 2_500;

/**
 * And how long the room is empty afterwards. They are decoration: the
 * room should not always have somebody in it, or they stop being a
 * detail you notice and become part of the furniture.
 */
const EMPTY_MS = 7_000;
const EMPTY_JITTER_MS = 7_000;

/** Long enough that somebody fades rather than blinks. */
const FADE_MS = 1_600;

/**
 * How far apart, in scene percentages, two people standing must be. Spots
 * close together put two strangers shoulder to shoulder, which reads as a
 * couple arriving rather than as a room with people in it.
 */
const APART = 20;

const spanOf = (placement: VisitorPlacement, height: number, aspect: number, room: Room): Span => {
  const width = height * (room.height / room.width) * aspect;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: Span, b: Span) => a.from < b.to + 1 && b.from < a.to + 1;

const shuffled = <T,>(items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);

/**
 * Tries to stand somebody still in the room: a spot nobody is using, a
 * figure nobody else is wearing, and a height that wanders a few percent
 * so the room is not full of people cut from one template. Returns null
 * if nowhere is left that clears the keep-out zones and the people
 * already standing.
 */
function admit(room: Room, figures: Figure[], standing: Stander[], key: number): Stander | null {
  const takenSpots = new Set(standing.map((m) => m.placement.id));
  const takenFaces = new Set(standing.map((m) => m.figure.file));
  const pool = shuffled(figures.filter((f) => !takenFaces.has(f.file)));
  if (pool.length === 0) return null;

  for (const placement of shuffled(room.visitorPlacements)) {
    if (takenSpots.has(placement.id)) continue;
    if (standing.some((other) => Math.abs(other.placement.footX - placement.footX) < APART)) {
      continue;
    }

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

      // The spot says which way it faces, but a figure that turns the
      // other way in the next group is what keeps eight cut-outs from
      // looking like eight cut-outs.
      const flip = Math.random() < 0.5 ? !placement.flip : !!placement.flip;
      return { key, placement, figure, height, span, flip };
    }
  }
  return null;
}

function assemble(room: Room, figures: Figure[], from: number): Stander[] {
  const standing: Stander[] = [];
  const wanted = 1 + Math.floor(Math.random() * MOST);
  for (let i = 0; i < wanted; i += 1) {
    const member = admit(room, figures, standing, from + i);
    if (!member) break;
    standing.push(member);
  }
  return standing;
}

/**
 * The people in the room. Entirely inert: no pointer events, hidden from
 * assistive technology.
 *
 * One or two of them stand somewhere there is a reason to stand — out
 * from a frame, at the tablet, or a few feet in front of you — for about
 * ten seconds. Then they go, and for a while the room is empty, and then
 * somebody else is somewhere else. They are decoration; a room that
 * always has somebody in it has staff, not visitors.
 *
 * Each cut-out carries its own aspect, so a figure with a bag on one arm
 * takes up the floor that bag actually takes, and a figure is dropped if
 * it would overlap another or stand in front of something the room marks
 * as keep-out. They are drawn interleaved with the room's own floor-
 * standing furniture, ordered by where each meets the floor, so the
 * bench and the plinth cut the shins of anyone behind them. With reduced
 * motion the first arrangement simply stays put.
 */
export function Visitors({ room, figures }: VisitorsProps) {
  const reducedMotion = useReducedMotion();
  const nextKey = useRef(0);

  const initial = useMemo(() => {
    const group = assemble(room, figures, nextKey.current);
    nextKey.current += group.length;
    return group;
  }, [figures, room]);

  const [cast, setCast] = useState<Stander[]>(initial);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    setCast(initial);
    setLeaving(false);
  }, [initial]);

  useEffect(() => {
    if (reducedMotion || figures.length === 0) return;

    let goTimer: number;
    let emptyTimer: number;
    let backTimer: number;

    const cycle = () => {
      goTimer = window.setTimeout(
        () => {
          setLeaving(true);
          emptyTimer = window.setTimeout(() => {
            setCast([]);
            backTimer = window.setTimeout(
              () => {
                const group = assemble(room, figures, nextKey.current);
                nextKey.current += group.length;
                setLeaving(false);
                setCast(group);
                cycle();
              },
              EMPTY_MS + Math.random() * EMPTY_JITTER_MS,
            );
          }, FADE_MS);
        },
        STAY_MS + Math.random() * STAY_JITTER_MS,
      );
    };

    cycle();
    return () => {
      window.clearTimeout(goTimer);
      window.clearTimeout(emptyTimer);
      window.clearTimeout(backTimer);
    };
  }, [figures, room, reducedMotion]);

  // Figures and the room's own furniture are drawn in one list, ordered
  // back to front by where each meets the floor, so the bench takes the
  // shins of anyone behind it and anyone in front of it passes across.
  const drawn: { depth: number; node: JSX.Element }[] = [];

  for (const member of cast) {
    drawn.push({
      depth: member.placement.footY,
      node: (
        <div
          key={`stand-${member.key}`}
          className={`visitor${reducedMotion ? '' : ' visitor--fade'}${leaving ? ' visitor--leaving' : ''}`}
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
            style={member.flip ? { transform: 'scaleX(-1)' } : undefined}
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
