import type {
	OnboardSchoolPayload,
	Plan,
	School,
	SchoolListFilters,
	SchoolStatus,
	SlugAvailability,
	UpdateSchoolPayload,
} from "#/features/schools/types/schools.type.ts";
import { ApiError, api } from "#/server/api.server.ts";

/**
 * Fetches schools from the backend with optional list filters.
 */
export async function fetchSchools(
	filters?: SchoolListFilters,
): Promise<School[]> {
	const { data } = await api.get<School[]>("/admin/tenants", {
		params: {
			include: "plan",
			per_page: 100,
			...(filters?.search ? { "filter[search]": filters.search } : {}),
			...(filters?.status ? { "filter[status]": filters.status } : {}),
		},
	});

	return data;
}

/**
 * Fetches a school by ID, including its plan relation.
 */
export async function fetchSchoolById(id: string): Promise<School> {
	const { data } = await api.get<School>(
		`/admin/tenants/${encodeURIComponent(id)}`,
		{ params: { include: "plan" } },
	);

	return data;
}

/**
 * Creates a school using the supplied onboarding payload.
 */
export async function createSchoolRequest(
	payload: OnboardSchoolPayload,
): Promise<School | null> {
	const { data } = await api.post<School | null>("/admin/tenants", payload);

	return data;
}

/**
 * Updates a school using its ID and submitted payload.
 */
export async function updateSchoolRequest(
	id: string,
	payload: UpdateSchoolPayload,
): Promise<School | null> {
	const { data } = await api.put<School | null>(
		`/admin/tenants/${encodeURIComponent(id)}`,
		payload,
	);
	return data;
}

/**
 * Updates the status of a school.
 */
export async function updateSchoolStatusRequest(
	id: string,
	status: SchoolStatus,
): Promise<School | null> {
	const { data } = await api.patch<School | null>(
		`/admin/tenants/${encodeURIComponent(id)}/status`,
		{ status },
	);
	return data;
}

/**
 * Deletes a school from the backend.
 */
export async function deleteSchoolRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/tenants/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Checks the backend for school slug availability.
 */
export async function checkSlugAvailability(
	slug: string,
): Promise<SlugAvailability> {
	try {
		const { data } = await api.get<SlugAvailability>(
			"/admin/tenants/slug-availability",
			{
				params: { slug },
			},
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
 * Fetches the plans available for school onboarding.
 */
export async function fetchSchoolPlans(): Promise<Plan[]> {
	const { data } = await api.get<Plan[]>("/plans");
	return data;
}
