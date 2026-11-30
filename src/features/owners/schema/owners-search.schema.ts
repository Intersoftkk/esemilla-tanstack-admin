// #/features/owners/schema/owners-search.schema.ts
import { z } from "zod";

const stringArrayParam = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.catch([])
	.transform((val) => {
		const arr = Array.isArray(val) ? val : val ? [val] : [];
		return arr.map((s) => s.trim()).filter(Boolean);
	});

export const ownerSearchSchema = z.object({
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

	sort: stringArrayParam,
});

export type OwnerSearch = z.infer<typeof ownerSearchSchema>;

export type OwnerFilters = {
	search: string;
	status: string[];
};

export const EMPTY_OWNER_FILTERS: OwnerFilters = {
	search: "",
	status: [],
};

/** Checks whether any owner list filter is currently active. */
export function hasActiveOwnerFilters(filters: OwnerFilters): boolean {
	return Boolean(filters.search.trim() || filters.status.length);
}

/** Payload accepted by the owners list server function. */
export const ownersListParamsSchema = z.object({
	sorting: z.array(z.object({ id: z.string(), desc: z.boolean() })).optional(),
	filters: z
		.object({
			search: z.string().optional(),
			status: z.array(z.string()).optional(),
		})
		.optional(),
	pagination: z
		.object({ pageIndex: z.number(), pageSize: z.number() })
		.optional(),
});

export type OwnersListParams = z.infer<typeof ownersListParamsSchema>;
