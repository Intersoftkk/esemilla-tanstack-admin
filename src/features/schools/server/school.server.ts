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

export async function fetchSchoolById(id: string): Promise<School> {
	const { data } = await api.get<School>(
		`/admin/tenants/${encodeURIComponent(id)}`,
		{ params: { include: "plan" } },
	);

	return data;
}

export async function createSchoolRequest(
	payload: OnboardSchoolPayload,
): Promise<School | null> {
	const { data } = await api.post<School | null>("/admin/tenants", payload);

	return data;
}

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

export async function deleteSchoolRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/tenants/${encodeURIComponent(id)}`);
	return { success: true };
}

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

export async function fetchSchoolPlans(): Promise<Plan[]> {
	const { data } = await api.get<Plan[]>("/plans");
	return data;
}
