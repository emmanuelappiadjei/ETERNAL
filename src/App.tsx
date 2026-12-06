import { useCallback, useEffect, useState } from 'react';
import { ROOM_01 } from './data/room-01';
import { getArtwork } from './data/artworks';
import { Room } from './components/Room';
import { ArtworkViewer } from './components/ArtworkViewer';
import { NotePanel } from './components/NotePanel';
import { WorksIndex } from './components/WorksIndex';

type PanelId = 'welcome' | 'philosophy';

export default function App() {
  const [openArtwork, setOpenArtwork] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<PanelId | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [figures, setFigures] = useState<string[]>([]);

  // The visitor pack is optional. If the manifest is absent or empty the
  // feature simply stays off; nothing is invented to stand in for it.
  useEffect(() => {
    let cancelled = false;
    fetch('/assets/visitors/visitors.json')
      .then((response) => (response.ok ? response.json() : []))
      .then((list: unknown) => {
        if (cancelled || !Array.isArray(list)) return;
        setFigures(list.filter((item): item is string => typeof item === 'string'));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const closeAll = useCallback(() => {
    setOpenArtwork(null);
    setOpenPanel(null);
    setIndexOpen(false);
  }, []);

  const showArtwork = useCallback((slug: string) => {
    setIndexOpen(false);
    setOpenPanel(null);
    setOpenArtwork(slug);
  }, []);

  return (
    <main className="app">
      <h1 className="sr-only">eternal — {ROOM_01.name}</h1>

      <Room
        room={ROOM_01}
        figures={figures}
        onOpenArtwork={showArtwork}
        onOpenPanel={(id) => {
          setOpenArtwork(null);
          setOpenPanel(id);
        }}
      />

      <div className="wayfinding">
        <button type="button" className="wayfinding__link" onClick={() => setIndexOpen(true)}>
          works in this room
        </button>
        <span className="wayfinding__next" aria-disabled="true">
          room 02 — coming later
        </span>
      </div>

      <ArtworkViewer artwork={openArtwork ? getArtwork(openArtwork) ?? null : null} onClose={closeAll} />
      <NotePanel id={openPanel} onClose={closeAll} />
      <WorksIndex room={ROOM_01} open={indexOpen} onClose={closeAll} onOpenArtwork={showArtwork} />
    </main>
  );
}
