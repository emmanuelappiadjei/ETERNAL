import type { Artwork } from './types';
import { asset } from '../assetUrl';

const wall = (slug: string) => asset(`assets/artwork/wall/${slug}.webp`);
const full = (slug: string) => asset(`assets/artwork/${slug}.webp`);

/**
 * The seven originals supplied in the handoff pack.
 *
 * Every title, artist and date below was read off that work's own artvee
 * page, not recalled. `verified: true` means exactly that and nothing
 * more; it is the flag the wall label checks before it prints a credit.
 * Each page also describes the work as public domain, which is a claim by
 * artvee, not a cleared licence — reuse rights still need checking.
 */
export const ARTWORKS: Artwork[] = [
  {
    slug: 'bal-masque',
    title: 'Bal Masqué',
    artist: 'Charles Hermans',
    date: '1880',
    verified: true,
    source: 'https://artvee.com/dl/bal-masque',
    wall: wall('bal-masque'),
    full: full('bal-masque'),
    rights: 'verify before publishing',
  },
  {
    slug: 'portrait-of-emperor-napoleon-i',
    title: 'Portrait of Emperor Napoleon I',
    artist: 'François Gérard',
    date: 'c. 1805 – c. 1815',
    verified: true,
    source: 'https://artvee.com/dl/portrait-of-emperor-napoleon-i',
    wall: wall('portrait-of-emperor-napoleon-i'),
    full: full('portrait-of-emperor-napoleon-i'),
    rights: 'verify before publishing',
  },
  {
    slug: 'lilium-auratum',
    title: 'Lilium Auratum',
    artist: 'John Frederick Lewis',
    date: '1871',
    verified: true,
    source: 'https://artvee.com/dl/lilium-auratum',
    wall: wall('lilium-auratum'),
    full: full('lilium-auratum'),
    rights: 'verify before publishing',
  },
  {
    slug: 'christ-in-the-garden-of-gethsemane',
    title: 'Christ in the Garden of Gethsemane',
    artist: 'Juan Sariñena',
    verified: true,
    source: 'https://artvee.com/dl/christ-in-the-garden-of-gethsemane',
    wall: wall('christ-in-the-garden-of-gethsemane'),
    full: full('christ-in-the-garden-of-gethsemane'),
    rights: 'verify before publishing',
  },
  {
    slug: 'odysseus-and-polyphemus',
    title: 'Odysseus and Polyphemus',
    artist: 'Arnold Böcklin',
    date: '1896',
    verified: true,
    source: 'https://artvee.com/dl/odysseus-and-polyphemus',
    wall: wall('odysseus-and-polyphemus'),
    full: full('odysseus-and-polyphemus'),
    rights: 'verify before publishing',
  },
  {
    slug: 'die-sieben-schwestern-am-geirangerfjord',
    title: 'Die sieben Schwestern am Geirangerfjord',
    artist: 'Themistokles von Eckenbrecher',
    date: '1913',
    verified: true,
    source: 'https://artvee.com/dl/die-sieben-schwestern-am-geirangerfjord',
    wall: wall('die-sieben-schwestern-am-geirangerfjord'),
    full: full('die-sieben-schwestern-am-geirangerfjord'),
    rights: 'verify before publishing',
  },
  {
    slug: 'vicente-juan-macip-the-last-supper',
    title: 'The Last Supper',
    artist: 'Verlag von A. E. Seemann, after Vicente Juan Macip',
    date: '1900–1912',
    verified: true,
    source: 'https://artvee.com/dl/vicente-juan-macip-the-last-supper',
    wall: wall('vicente-juan-macip-the-last-supper'),
    full: full('vicente-juan-macip-the-last-supper'),
    rights: 'verify before publishing',
  },
];

const BY_SLUG = new Map(ARTWORKS.map((a) => [a.slug, a]));

export const getArtwork = (slug: string): Artwork | undefined => BY_SLUG.get(slug);
