// #/features/schools/server/school.server.ts

import type {
	OnboardSchoolPayload,
	Plan,
	School,
	SchoolStatus,
	SlugAvailability,
	UpdateSchoolPayload,
} from "#/features/schools/types/schools.type.ts";
import { ApiError, api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated schools using Spatie QueryBuilder query parameters.
 */
export async function fetchPaginatedSchools(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<School>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<School>>(
		`/admin/tenants${qs}`,
	);
	return data;
}

/**
 * Fetch all schools (searchable / unpaginated) using Spatie QueryBuilder query parameters.
 */
export async function fetchSchools(
	params?: QueryBuilderInput,
): Promise<School[]> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<School[]>(`/admin/tenants${qs}`);
	return data;
}

/**
 * Fetch a single school by ID with optional includes and sparse fields.
 */
export async function fetchSchoolById(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<School> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: School }>(
		`/admin/tenants/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new school from the onboarding payload.
 */
export async function createSchoolRequest(
	payload: OnboardSchoolPayload,
): Promise<School> {
	const { data } = await api.post<{ data: School }>("/admin/tenants", payload);
	return data.data;
}

/**
 * Update an existing school.
 */
export async function updateSchoolRequest(
	id: string,
	payload: UpdateSchoolPayload,
): Promise<School> {
	const { data } = await api.put<{ data: School }>(
		`/admin/tenants/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Update the status of a school.
 */
export async function updateSchoolStatusRequest(
	id: string,
	status: SchoolStatus,
): Promise<School> {
	const { data } = await api.patch<{ data: School }>(
		`/admin/tenants/${encodeURIComponent(id)}/status`,
		{ status },
	);
	return data.data;
}

/**
 * Delete a school.
 */
export async function deleteSchoolRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/tenants/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Check whether a school slug is available.
 */
export async function checkSlugAvailability(
	slug: string,
): Promise<SlugAvailability> {
	try {
		const { data } = await api.get<SlugAvailability>(
			"/admin/tenants/slug-availability",
			{ params: { slug } },
		);
		return data;
	} catch (error) {
		if (
			error instanceof ApiError &&
			(error.status === 404 || error.status === 405)
		) {
			return { available: true, suggestions: [] };
		}
		throw error;
	}
}

/**
 * Fetch the plans available for school onboarding.
 */
export async function fetchSchoolPlans(): Promise<Plan[]> {
	const { data } = await api.get<Plan[]>("/plans");
	return data;
}
