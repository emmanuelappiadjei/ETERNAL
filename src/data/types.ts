/** Shared types for the eternal museum. Rooms are data, not bespoke code. */

/** A rectangle expressed in percentages of the scene box (0–100). */
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** How a painting is seated inside its opening. */
export type Fit =
  /** Fill the opening, cropping the long edge. Default. */
  | 'cover'
  /** Show the whole work, matted against the frame's paper. For panoramas. */
  | 'mat';

export interface Artwork {
  slug: string;
  title: string;
  /** Only ever rendered when verified === true. */
  artist?: string;
  date?: string;
  verified: boolean;
  source: string;
  /** Downscaled derivative used on the wall. */
  wall: string;
  /** Full-resolution original, used in the viewer. */
  full: string;
  rights: string;
}

export interface ArtSlot {
  id: string;
  /** Inner opening of the frame, measured from the base render. */
  rect: Rect;
  /** Slug of the artwork hung here, or null while awaiting a file. */
  artwork: string | null;
  fit?: Fit;
  /** Horizontal bias when cropping, 0 = left, 0.5 = centre, 1 = right. */
  focusX?: number;
  /** Vertical bias when cropping, 0 = top, 0.5 = centre, 1 = bottom. */
  focusY?: number;
}

export type PanelId = 'welcome' | 'philosophy';

export interface PanelHotspot {
  id: PanelId;
  rect: Rect;
  label: string;
  /** Slight rotation to follow objects that are not square to the camera. */
  rotate?: number;
}

/** A layer of the base render that must sit in front of the hung artwork. */
export interface Occluder {
  /**
   * Set on a piece of furniture standing on the floor: the footY, as a
   * percentage of the scene, at which it meets the floor. Anyone standing
   * further back is drawn behind it and cut off at the shin; anyone nearer
   * the camera walks in front of it.
   */
  floorY?: number;
  id: string;
  src: string;
  rect: Rect;
}

export interface VisitorPlacement {
  id: string;
  /** Where the figure's feet meet the floor, in scene percentages. */
  footX: number;
  footY: number;
  /** Figure height as a percentage of scene height. */
  height: number;
  /** Mirror the figure horizontally. */
  flip?: boolean;
}

export interface Room {
  id: string;
  name: string;
  /** Intrinsic pixel size of the base render; the whole coordinate system. */
  width: number;
  height: number;
  background: string;
  backgroundFallback: string;
  slots: ArtSlot[];
  panels: PanelHotspot[];
  occluders: Occluder[];
  /** Inert objects, listed so decorative figures never stand in front of them. */
  keepOut: Rect[];
  /** Spots on the floor where a figure stands still. */
  visitorPlacements: VisitorPlacement[];
  /** Paths across the room for figures caught mid-stride. */
  visitorWalks: VisitorWalk[];
}

/** A cut-out visitor PNG, listed in public/assets/visitors/visitors.json. */
export interface Figure {
  /** File name inside public/assets/visitors/. */
  file: string;
  /** The trimmed cut-out's own width / height, so its footprint is real. */
  aspect: number;
  /**
   * Whether the cut-out is standing still or caught mid-stride. A stander
   * takes a spot on the floor; a walker is only ever used crossing the
   * room, because a figure frozen mid-step is the thing that makes a
   * render look like a render.
   */
  pose: 'standing' | 'walking';
}

/** A path across the room for a figure that is caught mid-stride. */
export interface VisitorWalk {
  id: string;
  /** Where their feet are, as a percentage of scene height. */
  footY: number;
  /** Their height, as a percentage of scene height. */
  height: number;
  /** Start and end, as percentages of scene width; off-frame is fine. */
  fromX: number;
  toX: number;
  /** How long the crossing takes. A gallery is not a railway station. */
  seconds: number;
  /** True if the cut-out has to be mirrored to face the way it is going. */
  flip?: boolean;
}
