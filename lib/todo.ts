/**
 * Marker for information that is not provided yet.
 * Every use of `TODO` inside data/ is listed by `npm run build` (scripts/check-todo.mjs;
 * STRICT_TODO=1 turns the warning into an error).
 */
export const TODO = "TODO" as const;

export type Todo = typeof TODO;

/** True when a value is still a placeholder. Components hide or disable those parts. */
export const isTodo = (value: unknown): value is Todo => value === TODO;
