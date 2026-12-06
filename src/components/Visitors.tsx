import { useMemo } from 'react';
import type { Figure, Room, VisitorPlacement } from '../data/types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { asset } from '../assetUrl';

interface VisitorsProps {
  room: Room;
  /** The cut-outs present in public/assets/visitors/, from visitors.json. */
  figures: Figure[];
}

/**
 * How wide a figure stands, as a percentage of scene width. Heights are
 * given as a percentage of scene height, so converting across needs the
 * scene's own aspect as well as the cut-out's.
 */
const spanOf = (placement: VisitorPlacement, height: number, aspect: number, room: Room) => {
  const width = height * (room.height / room.width) * aspect;
  return { from: placement.footX - width / 2, to: placement.footX + width / 2 };
};

const overlaps = (a: { from: number; to: number }, b: { from: number; to: number }) =>
  a.from < b.to + 1 && b.from < a.to + 1;

/**
 * Decorative figures standing on the floor. Entirely inert: no pointer
 * events, hidden from assistive technology, and the arrangement is chosen
 * once per visit so nobody moves while the room is being looked at.
 *
 * Each cut-out carries its own aspect, so a figure with an arm out takes up
 * the room an arm out actually takes. A spot is dropped if the figure would
 * overlap another figure or stand in front of something the room marks as
 * keep-out — the eternal mark, the welcome sign, the tablet. Heights wander
 * a few percent either way, because nobody is the same height as anybody
 * else and a room of identical people reads as a diagram.
 */
export function Visitors({ room, figures }: VisitorsProps) {
  const reducedMotion = useReducedMotion();

  const cast = useMemo(() => {
    if (figures.length === 0) return [];

    const pool = [...figures].sort(() => Math.random() - 0.5);
    const wanted = Math.min(figures.length, 2 + Math.floor(Math.random() * 2));

    const chosen: { placement: VisitorPlacement; figure: Figure; height: number; span: { from: number; to: number } }[] = [];

    for (const placement of [...room.visitorPlacements].sort(() => Math.random() - 0.5)) {
      if (chosen.length === wanted) break;

      const figure = pool[chosen.length % pool.length];
      const height = placement.height * (0.94 + Math.random() * 0.12);
      const span = spanOf(placement, height, figure.aspect, room);
      const head = placement.footY - height;

      const blocked = room.keepOut.some((zone) => {
        const across = overlaps(span, { from: zone.left, to: zone.left + zone.width });
        const down = head < zone.top + zone.height && placement.footY > zone.top;
        return across && down;
      });
      if (blocked) continue;
      if (chosen.some((other) => overlaps(span, other.span))) continue;

      chosen.push({ placement, figure, height, span });
    }

    return chosen;
  }, [figures, room]);

  if (cast.length === 0) return null;

  return (
    <div className="visitors" aria-hidden="true">
      {cast.map(({ placement, figure, height }) => (
        <div
          key={placement.id}
          className={`visitor${reducedMotion ? '' : ' visitor--settle'}`}
          style={{
            left: `${placement.footX}%`,
            top: `${placement.footY - height}%`,
            height: `${height}%`,
            transform: `translateX(-50%)${placement.flip ? ' scaleX(-1)' : ''}`,
          }}
        >
          <span className="visitor__shadow" />
          <img src={asset(`assets/visitors/${figure.file}`)} alt="" draggable={false} />
        </div>
      ))}
    </div>
  );
}
