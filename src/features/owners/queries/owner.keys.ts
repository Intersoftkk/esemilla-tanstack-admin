// #/features/owners/queries/owner.keys.ts

export const OWNER_KEYS = {
	all: ["owners"] as const,
	/** Keys for paginated owner lists. */
	lists: (params?: Record<string, unknown>) =>
		[...OWNER_KEYS.all, "lists", params ?? {}] as const,
	/** Key for a single (unpaginated) owner list. */
	list: (params?: Record<string, unknown>) =>
		[...OWNER_KEYS.all, "list", params ?? {}] as const,
	/** Base key for owner details. */
	details: () => [...OWNER_KEYS.all, "detail"] as const,
	/** Key for a single owner detail. */
	detail: (id: string | number) =>
		[...OWNER_KEYS.details(), String(id)] as const,
	/** Key for owner picker options. */
	options: () => [...OWNER_KEYS.all, "options"] as const,
};
