import { z } from "zod";

import { TENANT_STATUSES } from "#/features/tenants/types/tenants.type.ts";

const stringArrayParam = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.catch([])
	.transform((value) => {
		const items = Array.isArray(value) ? value : value ? [value] : [];
		return items.map((item) => item.trim()).filter(Boolean);
	});

export const tenantSearchSchema = z.object({
	search: z
		.string()
		.optional()
		.catch("")
		.transform((value) => value?.trim() ?? ""),
	pageIndex: z.coerce
		.number()
		.int()
		.min(1)
		.optional()
		.catch(1)
		.transform((value) => value ?? 1),
	pageSize: z.coerce
		.number()
		.int()
		.min(1)
		.max(100)
		.optional()
		.catch(20)
		.transform((value) => value ?? 20),
	status: stringArrayParam,
});

export type TenantSearch = z.infer<typeof tenantSearchSchema>;

export type TenantFilters = {
	search: string;
	status: string[];
};

export const EMPTY_TENANT_FILTERS: TenantFilters = {
	search: "",
	status: [],
};

export const TENANT_LIST_PARAMS_SCHEMA = z.object({
	page: z.number().int().min(1).optional(),
	perPage: z.number().int().min(1).max(100).optional(),
	search: z.string().optional(),
	filters: z
		.record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
		.optional(),
});

export type TenantListParams = z.infer<typeof TENANT_LIST_PARAMS_SCHEMA>;

export function hasActiveTenantFilters(filters: TenantFilters): boolean {
	return Boolean(filters.search.trim() || filters.status.length);
}

export const tenantStatusFilterOptions = TENANT_STATUSES.map((status) => ({
	label: status.charAt(0).toUpperCase() + status.slice(1),
	value: status,
}));
