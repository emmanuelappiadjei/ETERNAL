import { Overlay } from './Overlay';
import { PHILOSOPHY, WELCOME_NOTE } from '../data/copy';
import { asset } from '../assetUrl';

interface NotePanelProps {
  id: 'welcome' | 'philosophy' | null;
  onClose: () => void;
}

/** The welcome note and the short note on what eternal is. */
export function NotePanel({ id, onClose }: NotePanelProps) {
  if (!id) return null;
  const content = id === 'welcome' ? WELCOME_NOTE : PHILOSOPHY;
  const signoff = id === 'welcome' ? WELCOME_NOTE.signoff : null;

  return (
    <Overlay open onClose={onClose} labelledBy="note-title">
      <article className="note">
        {id === 'philosophy' ? (
          <>
            {/* The supplied mark already carries the word, so it is not set
                again in type underneath it. */}
            <img className="note__mark" src={asset('assets/branding/original-logo.png')} alt="eternal" />
            <h2 id="note-title" className="sr-only">
              {content.title}
            </h2>
          </>
        ) : (
          <h2 id="note-title" className="note__title">
            {content.title}
          </h2>
        )}
        {content.body.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {signoff && (
          <p className="note__signoff">
            {signoff.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
      </article>
    </Overlay>
  );
}
