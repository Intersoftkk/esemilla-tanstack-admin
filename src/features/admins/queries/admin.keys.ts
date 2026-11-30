// #/features/admins/queries/admin.keys.ts

export const ADMIN_KEYS = {
	all: ["admins"] as const,
	/** Keys for paginated admin lists. */
	lists: (params?: Record<string, unknown>) =>
		[...ADMIN_KEYS.all, "lists", params ?? {}] as const,
	/** Key for a single (unpaginated) admin list. */
	list: (params?: Record<string, unknown>) =>
		[...ADMIN_KEYS.all, "list", params ?? {}] as const,
	/** Base key for admin details. */
	details: () => [...ADMIN_KEYS.all, "detail"] as const,
	/** Key for a single admin detail. */
	detail: (id: string | number) =>
		[...ADMIN_KEYS.details(), String(id)] as const,
};
