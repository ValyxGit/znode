import type { Screen } from "@/types/navigation";

export type AvatarColor = "brand" | "info" | "success" | "warning" | "danger" | "neutral";
export type UserRole = "ceo" | "engineering" | "design" | "pm" | "other";

/**
 * Frontend user shape. After Phase 3, `id` IS the Discord snowflake.
 * `avatarUrl` is the Discord CDN avatar (when set); `avatarColor` is the
 * stable fallback for the initials bubble.
 */
export interface User {
  id: string;
  name: string;
  email?: string | null;
  role: UserRole;
  avatarColor: AvatarColor;
  avatarUrl?: string | null;
  initials: string;
}

export interface AnchorPayload {
  /** Layer 1: opt-in stable id from `data-comment-anchor` */
  stableId?: string;
  /** Layer 2: react component name from fiber traversal */
  componentName?: string;
  /** Layer 3: best-effort CSS path to the clicked element */
  domPath?: string;
  /**
   * Layer 3 companion: px offset from the clicked element's top-left to the
   * click point. Paired with `domPath` so the pin tracks the element through
   * scrolls and reflows (the element's `getBoundingClientRect()` updates on
   * scroll, which is what the parent-offset layer can't do for non-scrolling
   * parents like `<main>`).
   */
  elementOffset?: { x: number; y: number };
  /**
   * Layer 3 disambiguator: text content snippet of the clicked element (or
   * its nearest rich-text ancestor) at capture time. Used to detect when a
   * structural `domPath` re-find lands on a DIFFERENT element than the
   * original — typical after a list reorder (drag-drop, sort change). On
   * mismatch the resolver searches the stable parent for an element whose
   * text still contains this fingerprint and re-anchors to it.
   */
  domPathFingerprint?: string;
  /** Layer 4: bbox %-offset within nearest stable parent */
  parentSelector?: string;
  parentOffset?: { xPct: number; yPct: number };
  /** Layer 5: absolute fallback */
  fallback: { x: number; y: number; scrollY: number };
  /** Captured viewport so we can sanity-check on relocate */
  viewport: { width: number; height: number };
  /**
   * Optional UI-state scope captured at click time. When the user clicks
   * inside a transient container (side panel, drawer, modal) the nearest
   * `[data-comment-scope="<id>"]` ancestor's id is stored here. On re-open
   * the CommentsContext invokes the scope's registered opener BEFORE
   * trying to anchor the pin, so clicking a comment that lived inside a
   * panel re-opens that panel automatically.
   */
  scope?: string;
}

export interface ContextSnapshot {
  componentName?: string;
  componentPath?: string;
  label?: string;
}

export type ThreadStatus = "open" | "resolved";

export interface CommentThread {
  id: string;
  screen: Screen;
  pinNumber: number;
  context: ContextSnapshot;
  anchor: AnchorPayload;
  status: ThreadStatus;
  resolvedBy?: string;
  resolvedAt?: number;
  createdAt: number;
  participantIds: string[];
  /** userId → last-read timestamp */
  unreadFor: Record<string, number>;
}

export interface Comment {
  id: string;
  threadId: string;
  authorId: string;
  body: string;
  mentionIds: string[];
  createdAt: number;
  editedAt?: number;
  deletedAt?: number;
}

/** Existing comments API response envelope; timestamps remain milliseconds. */
/** API wire shape — server returns ms timestamps already. */
export interface ThreadsResponse {
  threads: CommentThread[];
  comments: Comment[];
}
