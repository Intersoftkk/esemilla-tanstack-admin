// #/features/admins/schema/admins-search.schema.ts
import { z } from "zod";

const stringArrayParam = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.catch([])
	.transform((val) => {
		const arr = Array.isArray(val) ? val : val ? [val] : [];
		return arr.map((s) => s.trim()).filter(Boolean);
	});

export const adminSearchSchema = z.object({
	search: z
		.string()
		.optional()
		.catch("")
		.transform((s) => (s ?? "").trim()),

	pageIndex: z.coerce
		.number()
		.optional()
		.catch(1)
		.transform((n) => n ?? 1),
	pageSize: z.coerce
		.number()
		.optional()
		.catch(10)
		.transform((n) => n ?? 10),

	status: stringArrayParam,
	roles: stringArrayParam,

	sort: stringArrayParam,
});

export type AdminSearch = z.infer<typeof adminSearchSchema>;

export type AdminFilters = {
	search: string;
	status: string[];
	roles: string[];
};

export const EMPTY_ADMIN_FILTERS: AdminFilters = {
	search: "",
	status: [],
	roles: [],
};

/** Checks whether any admin list filter is currently active. */
export function hasActiveAdminFilters(filters: AdminFilters): boolean {
	return Boolean(
		filters.search.trim() || filters.status.length || filters.roles.length,
	);
}

/** Payload accepted by the admins list server function. */
export const adminsListParamsSchema = z.object({
	sorting: z.array(z.object({ id: z.string(), desc: z.boolean() })).optional(),
	filters: z
		.object({
			search: z.string().optional(),
			status: z.array(z.string()).optional(),
			roles: z.array(z.string()).optional(),
		})
		.optional(),
	pagination: z
		.object({ pageIndex: z.number(), pageSize: z.number() })
		.optional(),
});

export type AdminsListParams = z.infer<typeof adminsListParamsSchema>;
