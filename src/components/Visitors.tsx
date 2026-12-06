import { useMemo } from 'react';
import type { Room, VisitorPlacement } from '../data/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { asset } from '../assetUrl';

interface VisitorsProps {
  room: Room;
  /** File names present in public/assets/visitors/, from visitors.json. */
  figures: string[];
}

/**
 * A standing figure is roughly 0.42 as wide as it is tall. Heights are
 * given as a percentage of scene height, so converting to a percentage of
 * scene width needs the scene's own aspect.
 */
const FIGURE_ASPECT = 0.42;

const spanOf = (placement: VisitorPlacement, room: Room) => {
  const width = placement.height * (room.height / room.width) * FIGURE_ASPECT;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: { from: number; to: number }, b: { from: number; to: number }) =>
  a.from < b.to + 1 && b.from < a.to + 1;

/**
 * Decorative figures standing on the floor. Entirely inert: no pointer
 * events, hidden from assistive technology, and the arrangement is chosen
 * once per visit so nobody moves while the room is being looked at.
 *
 * Positions come from the room's own list of plausible standing spots. A
 * spot is dropped if the figure would overlap another figure or stand in
 * front of something the room marks as keep-out — the eternal mark, the
 * welcome sign, the tablet.
 */
export function Visitors({ room, figures }: VisitorsProps) {
  const reducedMotion = useReducedMotion();

  const cast = useMemo(() => {
    if (figures.length === 0) return [];

    const clear = room.visitorPlacements.filter((placement) => {
      const span = spanOf(placement, room);
      const head = placement.footY - placement.height;
      return !room.keepOut.some((zone) => {
        const horizontal = overlaps(span, { from: zone.left, to: zone.left + zone.width });
        const vertical = head < zone.top + zone.height && placement.footY > zone.top;
        return horizontal && vertical;
      });
    });

    const wanted = Math.min(figures.length, 2 + Math.floor(Math.random() * 2));
    const chosen: VisitorPlacement[] = [];
    for (const placement of [...clear].sort(() => Math.random() - 0.5)) {
      if (chosen.length === wanted) break;
      const span = spanOf(placement, room);
      if (chosen.some((other) => overlaps(span, spanOf(other, room)))) continue;
      chosen.push(placement);
    }

    const pool = [...figures].sort(() => Math.random() - 0.5);
    return chosen.map((placement, index) => ({
      placement,
      file: pool[index % pool.length],
    }));
  }, [figures, room]);

  if (cast.length === 0) return null;

  return (
    <div className="visitors" aria-hidden="true">
      {cast.map(({ placement, file }) => (
        <div
          key={placement.id}
          className={`visitor${reducedMotion ? '' : ' visitor--settle'}`}
          style={{
            left: `${placement.footX}%`,
            top: `${placement.footY - placement.height}%`,
            height: `${placement.height}%`,
            transform: `translateX(-50%)${placement.flip ? ' scaleX(-1)' : ''}`,
          }}
        >
          <span className="visitor__shadow" />
          <img src={asset(`assets/visitors/${file}`)} alt="" draggable={false} />
        </div>
      ))}
    </div>
  );
}
