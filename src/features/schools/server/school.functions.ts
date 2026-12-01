import { createServerFn } from "@tanstack/react-start";

import { schoolsListParamsSchema } from "#/features/schools/schema/schools-search.schema.ts";
import { toQueryBuilderInput } from "#/utils/query-builder.ts";
import {
	onboardSchoolPayloadSchema,
	schoolIdSchema,
	schoolListFiltersSchema,
	schoolStatusInputSchema,
	slugCheckSchema,
	updateSchoolInputSchema,
} from "#/features/schools/schema/school.schema.ts";
import {
	checkSlugAvailability,
	createSchoolRequest,
	deleteSchoolRequest,
	fetchSchoolById,
	fetchSchoolPlans,
	fetchPaginatedSchools,
	fetchSchools,
	updateSchoolRequest,
	updateSchoolStatusRequest,
} from "#/features/schools/server/school.server.ts";
import type {
	Plan,
	School,
	SlugAvailability,
} from "#/features/schools/types/schools.type.ts";

/** Fetches a paginated school list for the admin table. */
export const getPaginatedSchoolsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => schoolsListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) => {
		const params = toQueryBuilderInput(data);
		if (params.filters?.status === "all") delete params.filters.status;
		return fetchPaginatedSchools({ ...params, include: ["plan"] });
	});

/**
 * Fetches the school list with optional search and status filters.
 */
export const getSchoolsFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => schoolListFiltersSchema.parse(data ?? {}))
	.handler(async ({ data }): Promise<School[]> => {
		return await fetchSchools({
			include: ["plan"],
			perPage: 100,
			filters: {
				search: data.search,
				status: data.status,
			},
		});
	});

/**
 * Fetches one school by ID.
 */
export const getSchoolByIdFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => schoolIdSchema.parse(data))
	.handler(async ({ data: id }): Promise<School> => {
		return await fetchSchoolById(id, { include: ["plan"] });
	});

/**
 * Creates a school from the validated onboarding payload.
 */
export const createSchoolFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => onboardSchoolPayloadSchema.parse(data))
	.handler(async ({ data }): Promise<School | null> => {
		return await createSchoolRequest(data);
	});

/**
 * Updates a school using the validated ID and payload.
 */
export const updateSchoolFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateSchoolInputSchema.parse(data))
	.handler(async ({ data }): Promise<School | null> => {
		return await updateSchoolRequest(data.id, data.payload);
	});

/**
 * Updates the status of a school.
 */
export const updateSchoolStatusFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => schoolStatusInputSchema.parse(data))
	.handler(async ({ data }): Promise<School | null> => {
		return await updateSchoolStatusRequest(data.id, data.status);
	});

/**
 * Deletes the school identified by ID.
 */
export const deleteSchoolFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => schoolIdSchema.parse(data))
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return await deleteSchoolRequest(id);
	});

/**
 * Checks whether a school slug is available.
 */
export const checkSlugAvailabilityFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => slugCheckSchema.parse(data))
	.handler(async ({ data }): Promise<SlugAvailability> => {
		return await checkSlugAvailability(data.slug);
	});

/**
 * Fetches the plans available when setting up a school.
 */
export const getSchoolPlansFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<Plan[]> => {
		return await fetchSchoolPlans();
	},
);
