import { z } from "zod";

const stringArrayParam = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.catch([])
	.transform((value) => {
		const items = Array.isArray(value) ? value : value ? [value] : [];
		return items.map((item) => item.trim()).filter(Boolean);
	});

export const schoolsSearchSchema = z.object({
	search: z
		.string()
		.optional()
		.catch("")
		.transform((value) => value?.trim() ?? ""),
	status: z
		.enum(["all", "active", "pending", "suspended", "archived"])
		.optional()
		.catch("all")
		.transform((value) => value ?? "all"),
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
		.catch(10)
		.transform((value) => value ?? 10),
	sort: stringArrayParam,
});

export type SchoolsSearch = z.infer<typeof schoolsSearchSchema>;

export const schoolsListParamsSchema = z.object({
	sorting: z.array(z.object({ id: z.string(), desc: z.boolean() })).optional(),
	filters: z
		.object({ search: z.string().optional(), status: z.string().optional() })
		.optional(),
	pagination: z
		.object({
			pageIndex: z.number().int().min(0),
			pageSize: z.number().int().min(1).max(100),
		})
		.optional(),
});

export type SchoolsListParams = z.infer<typeof schoolsListParamsSchema>;
