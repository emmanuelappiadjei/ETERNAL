import type { Artwork } from '../data/types';
import { Overlay } from './Overlay';

interface ArtworkViewerProps {
  artwork: Artwork | null;
  onClose: () => void;
}

/** The detail view for a single work: full original image, title, source. */
export function ArtworkViewer({ artwork, onClose }: ArtworkViewerProps) {
  if (!artwork) return null;
  const host = new URL(artwork.source).hostname.replace(/^www\./, '');

  return (
    <Overlay open onClose={onClose} labelledBy="artwork-title" variant="viewer">
      <figure className="viewer">
        <div className="viewer__plate">
          <img src={artwork.full} alt={artwork.title} decoding="async" />
        </div>
        <figcaption className="viewer__caption">
          <h2 id="artwork-title">{artwork.title}</h2>
          {/* Artist and date are shown only once checked against the source. */}
          {artwork.verified && (artwork.artist || artwork.date) && (
            <p className="viewer__credit">
              {[artwork.artist, artwork.date].filter(Boolean).join(' · ')}
            </p>
          )}
          <a className="viewer__source" href={artwork.source} target="_blank" rel="noreferrer">
            source · {host}
          </a>
        </figcaption>
      </figure>
    </Overlay>
  );
}
