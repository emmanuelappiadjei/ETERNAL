import { useCallback, useEffect, useState } from 'react';
import { ROOM_01 } from './data/room-01';
import { Room } from './components/Room';
import { NotePanel } from './components/NotePanel';
import { WorksIndex } from './components/WorksIndex';
import { asset } from './assetUrl';
import type { Figure } from './data/types';

type PanelId = 'welcome' | 'philosophy';

export default function App() {
  const [focusedSlot, setFocusedSlot] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<PanelId | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [figures, setFigures] = useState<Figure[]>([]);

  // The visitor pack is optional. If the manifest is absent or empty the
  // feature simply stays off; nothing is invented to stand in for it.
  useEffect(() => {
    let cancelled = false;
    fetch(asset('assets/visitors/visitors.json'))
      .then((response) => (response.ok ? response.json() : []))
      .then((list: unknown) => {
        if (cancelled || !Array.isArray(list)) return;
        setFigures(
          list.filter(
            (item): item is Figure =>
              typeof item === 'object' &&
              item !== null &&
              typeof (item as Figure).file === 'string' &&
              typeof (item as Figure).aspect === 'number',
          ),
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const stepBack = useCallback(() => setFocusedSlot(null), []);

  // Escape steps back from a work, the same key that closes a note.
  useEffect(() => {
    if (!focusedSlot) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') stepBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedSlot, stepBack]);

  const stepTo = useCallback((slotId: string) => {
    setOpenPanel(null);
    setIndexOpen(false);
    setFocusedSlot(slotId);
  }, []);

  const closePanels = useCallback(() => {
    setOpenPanel(null);
    setIndexOpen(false);
  }, []);

  return (
    <main className="app">
      <h1 className="sr-only">eternal — {ROOM_01.name}</h1>

      <Room
        room={ROOM_01}
        figures={figures}
        focusedSlot={focusedSlot}
        onStepTo={stepTo}
        onStepBack={stepBack}
        onOpenPanel={(id) => {
          setFocusedSlot(null);
          setOpenPanel(id);
        }}
      />

      {/* No chrome on the wall. The way to every work for a keyboard or a
          screen reader is here, out of sight until it is tabbed to. */}
      <button type="button" className="quiet-link" onClick={() => setIndexOpen(true)}>
        works in this room
      </button>

      <NotePanel id={openPanel} onClose={closePanels} />
      <WorksIndex room={ROOM_01} open={indexOpen} onClose={closePanels} onStepTo={stepTo} />
    </main>
  );
}
