/**
 * Build a URL for one of the site's own asset files.
 *
 * Always go through this. A hard-coded "/assets/..." string breaks the
 * moment the site is served from anywhere but a domain root, and because
 * some of those strings are template literals they survive a naive
 * find-and-replace over a build. BASE_URL is set by Vite's --base, so one
 * helper keeps every path correct in every build.
 */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`;
