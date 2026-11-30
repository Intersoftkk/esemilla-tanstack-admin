// #/features/tenants/queries/tenant.keys.ts

export const TENANT_KEYS = {
	all: ["tenants"] as const,
	/** Keys for paginated tenant lists. */
	lists: (params?: Record<string, unknown>) =>
		[...TENANT_KEYS.all, "lists", params ?? {}] as const,
	/** Base key for tenant details. */
	details: () => [...TENANT_KEYS.all, "detail"] as const,
	/** Key for a single tenant detail. */
	detail: (id: string | number) =>
		[...TENANT_KEYS.details(), String(id)] as const,
	/** Key for the tenant options used by assignment pickers. */
	options: () => [...TENANT_KEYS.all, "options"] as const,
};
