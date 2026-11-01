import type { TagsInputEvent } from "../types";

const REJECTION_TEXT = {
  duplicate: "already added",
  max: "limit reached",
  invalid: "not valid",
} as const;

/** Default live-region text for a change to a tags field ("react added"). */
export function formatTagsAnnouncement(event: TagsInputEvent): string {
  if (event.type === "added") return `${event.token} added`;
  if (event.type === "removed") return `${event.token} removed`;
  return `${event.token} not added: ${REJECTION_TEXT[event.reason]}`;
}
