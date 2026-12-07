import { useEffect, useMemo, useRef, useState } from 'react';
import type { Figure, Room, VisitorPlacement } from '../data/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { asset } from '../assetUrl';

interface Span {
  from: number;
  to: number;
}

interface VisitorsProps {
  room: Room;
  /** The cut-outs present in public/assets/visitors/, from visitors.json. */
  figures: Figure[];
  /**
   * The stretch of wall the visitor has walked up to, if any. Anybody
   * standing across it goes sheer rather than blocking the work.
   */
  clearFor?: Span | null;
}

interface Stander {
  key: number;
  placement: VisitorPlacement;
  figure: Figure;
  height: number;
  span: Span;
  flip: boolean;
  /** When they will start to leave, and when they are gone. */
  leaveAt: number;
  goneAt: number;
  /** Set when the fade has actually been handed to the browser. */
  leaving: boolean;
}

/** How many people are in the room at once. */
const MOST = 2;

/**
 * How long one person stands there. Each gets their own span of it, so
 * two people who arrived together do not leave together — the room
 * changes continuously instead of resetting.
 */
const STAY_MIN_MS = 5_000;
const STAY_MAX_MS = 10_000;

/** The wait before the first arrival, and between the ones after it. */
const FIRST_MS = 2_600;
const GAP_MIN_MS = 2_500;
const GAP_MAX_MS = 9_000;

/** Long enough that somebody fades rather than blinks. */
const FADE_MS = 1_600;

/** How often the room is looked at. */
const TICK_MS = 400;

/**
 * How far apart, in scene percentages, two people standing must be. Spots
 * close together put two strangers shoulder to shoulder, which reads as a
 * couple arriving rather than as a room with people in it.
 */
const APART = 20;

/**
 * How much the room remembers. Picking at random from twelve figures and
 * eight spots still puts the same person back in the same place often
 * enough to notice, because random is lumpy. So the last few faces and
 * the last few spots are held back, and a face is never returned to the
 * spot it last stood in.
 */
const RECENT_FACES = 5;
const RECENT_SPOTS = 3;

const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

const spanOf = (placement: VisitorPlacement, height: number, aspect: number, room: Room): Span => {
  const width = height * (room.height / room.width) * aspect;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: Span, b: Span) => a.from < b.to + 1 && b.from < a.to + 1;

/**
 * How far down a figure is taken by being near. The grade is baked into
 * the file, so it scales with the figure — which means a figure four
 * times the size shows four times the coat texture through the same
 * blur. Nearness has to buy darkness back, or the ones at your elbow
 * stop being silhouettes and start being people.
 */
const dimFor = (footY: number) => Math.max(0.52, Math.min(1, 1 - (footY - 93) * 0.028));

/**
 * How far back the wall is. A figure standing at the wall throws a shadow
 * onto it, and so onto whatever hangs there; one standing a few feet in
 * front of you is nowhere near it and throws nothing.
 */
const AT_THE_WALL = 96;

const shuffled = <T,>(items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);

/**
 * Tries to stand somebody still in the room: a spot nobody is using, a
 * figure nobody else is wearing, and a height that wanders a few percent
 * so the room is not full of people cut from one template. Returns null
 * if nowhere is left that clears the keep-out zones and the people
 * already standing.
 */
interface Memory {
  faces: string[];
  spots: string[];
  /** Where each face last stood, so nobody repeats their own position. */
  lastSpot: Map<string, string>;
}

function admit(
  room: Room,
  figures: Figure[],
  standing: Stander[],
  key: number,
  now: number,
  memory: Memory,
  relaxed = false,
): Stander | null {
  const takenSpots = new Set(standing.map((m) => m.placement.id));
  const takenFaces = new Set(standing.map((m) => m.figure.file));
  const tiredFaces = relaxed ? new Set<string>() : new Set(memory.faces);
  const tiredSpots = relaxed ? new Set<string>() : new Set(memory.spots);

  const pool = shuffled(
    figures.filter((f) => !takenFaces.has(f.file) && !tiredFaces.has(f.file)),
  );
  if (pool.length === 0) return relaxed ? null : admit(room, figures, standing, key, now, memory, true);

  for (const placement of shuffled(room.visitorPlacements)) {
    if (takenSpots.has(placement.id)) continue;
    if (tiredSpots.has(placement.id)) continue;
    if (standing.some((other) => Math.abs(other.placement.footX - placement.footX) < APART)) {
      continue;
    }

    for (const figure of pool) {
      // Nobody stands twice running where they last stood.
      if (memory.lastSpot.get(figure.file) === placement.id) continue;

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
      const leaveAt = now + between(STAY_MIN_MS, STAY_MAX_MS);

      memory.faces.push(figure.file);
      if (memory.faces.length > RECENT_FACES) memory.faces.shift();
      memory.spots.push(placement.id);
      if (memory.spots.length > RECENT_SPOTS) memory.spots.shift();
      memory.lastSpot.set(figure.file, placement.id);
      return {
        key,
        placement,
        figure,
        height,
        span,
        flip,
        leaveAt,
        goneAt: leaveAt + FADE_MS,
        leaving: false,
      };
    }
  }
  // Nowhere left that is both free and unfamiliar; take a familiar one
  // rather than leave the room empty.
  return relaxed ? null : admit(room, figures, standing, key, now, memory, true);
}

/**
 * The people in the room. Entirely inert: no pointer events, hidden from
 * assistive technology.
 *
 * The room starts empty. Somebody arrives a couple of seconds in, stands
 * somewhere there is a reason to stand — out from a frame, or a few feet
 * in front of you — for between five and ten seconds, and goes. Each
 * person keeps their own clock, so arrivals and departures drift out of
 * step with one another and the room is never seen to reset. At most two
 * at a time, and often none: they are decoration, and a room that always
 * has somebody in it has staff rather than visitors.
 *
 * Each cut-out carries its own aspect, so a figure with a bag on one arm
 * takes up the floor that bag actually takes, and a figure is dropped if
 * it would overlap another or stand in front of something the room marks
 * as keep-out. They are drawn interleaved with the room's own floor-
 * standing furniture, ordered by where each meets the floor, so the
 * bench cuts the shins of anyone behind it. With reduced motion the
 * first arrangement simply stays put.
 */
export function Visitors({ room, figures, clearFor }: VisitorsProps) {
  const reducedMotion = useReducedMotion();
  const nextKey = useRef(0);
  const nextArrival = useRef(0);
  const memory = useRef<Memory>({ faces: [], spots: [], lastSpot: new Map() });

  // Reduced motion gets one arrangement that never changes; everyone else
  // gets an empty room that fills.
  const initial = useMemo(() => {
    if (!reducedMotion) return [];
    const standing: Stander[] = [];
    for (let i = 0; i < MOST; i += 1) {
      const member = admit(room, figures, standing, nextKey.current, 0, memory.current);
      if (!member) break;
      nextKey.current += 1;
      standing.push({ ...member, leaveAt: Infinity, goneAt: Infinity, leaving: false });
    }
    return standing;
  }, [figures, room, reducedMotion]);

  const [cast, setCast] = useState<Stander[]>(initial);
  useEffect(() => setCast(initial), [initial]);

  useEffect(() => {
    if (reducedMotion || figures.length === 0) return;
    nextArrival.current = Date.now() + FIRST_MS;

    const timer = window.setInterval(() => {
      const now = Date.now();
      setCast((current) => {
        let changed = false;

        // Gone, then going. The fade has to be put on the element and
        // left there for its full length before the element is taken
        // away, or somebody blinks out of existence instead of leaving.
        const staying = current.filter((m) => {
          if (m.goneAt <= now) {
            changed = true;
            return false;
          }
          return true;
        });
        const next = staying.map((m) => {
          if (!m.leaving && m.leaveAt <= now) {
            changed = true;
            return { ...m, leaving: true };
          }
          return m;
        });

        if (next.length < MOST && now >= nextArrival.current) {
          const member = admit(room, figures, next, nextKey.current, now, memory.current);
          nextArrival.current = now + between(GAP_MIN_MS, GAP_MAX_MS);
          if (member) {
            nextKey.current += 1;
            return [...next, member];
          }
        }
        return changed ? next : current;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [figures, room, reducedMotion]);

  // Figures and the room's own furniture are drawn in one list, ordered
  // back to front by where each meets the floor, so the bench takes the
  // shins of anyone behind it and anyone in front of it passes across.
  const drawn: { depth: number; node: JSX.Element }[] = [];

  for (const member of cast) {
    // Stepping up to a work does not move the people in the room, so
    // anybody standing across it stays where they are and goes sheer
    // instead: you look through them at the work, and they are solid again
    // once you step back.
    const aside = !!clearFor && overlaps(member.span, clearFor);

    // The track lights run overhead down the middle of the room, so a
    // shadow on the wall is thrown outwards from the centre and leans
    // outwards as it rises.
    const fromMiddle = (member.placement.footX - 50) / 50;
    const atWall = member.placement.footY <= AT_THE_WALL;

    drawn.push({
      depth: member.placement.footY,
      node: (
        <div
          key={`stand-${member.key}`}
          className={`visitor${reducedMotion ? '' : ' visitor--fade'}${
            member.leaving ? ' visitor--leaving' : ''
          }${aside ? ' visitor--aside' : ''}`}
          style={
            {
              left: `${member.placement.footX}%`,
              top: `${member.placement.footY - member.height}%`,
              height: `${member.height}%`,
              transform: 'translateX(-50%)',
              '--dim': dimFor(member.placement.footY).toFixed(3),
            } as React.CSSProperties
          }
        >
          {/* The shadow the figure throws back onto the wall, and so onto
              whatever hangs on it. The same cut-out again, blackened and
              blurred well past the figure's own softness, thrown clear of
              the figure on the side away from the lights. Drawn before the
              floor shadow, so both lie behind the person casting them. */}
          {atWall && (
            <span
              className="visitor__wall"
              style={
                {
                  '--throw': `${(fromMiddle * 30).toFixed(1)}%`,
                  '--slant': `${(-fromMiddle * 5).toFixed(2)}deg`,
                  '--wall-shadow': (0.3 - Math.abs(fromMiddle) * 0.05).toFixed(3),
                } as React.CSSProperties
              }
            >
              <img src={asset(`assets/visitors/${member.figure.file}`)} alt="" draggable={false} />
            </span>
          )}

          {/* The shadow the figure throws on the floor: the same cut-out,
              flipped under its own feet, flattened and leaned away from the
              middle of the room, where the track lighting is. Drawn first,
              so the figure stands on it. */}
          <span
            className="visitor__cast"
            style={
              {
                '--lean': `${(member.placement.footX - 50) * 0.42}deg`,
              } as React.CSSProperties
            }
          >
            <img src={asset(`assets/visitors/${member.figure.file}`)} alt="" draggable={false} />
          </span>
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
