// #/features/users/server/users.server.ts

import type { UserFormData } from "#/features/users/schema/users-form.schema.ts";
import type { UsersListParams } from "#/features/users/schema/users-search.schema.ts";
import type { CompanyOption, UserRecord } from "#/features/users/types/users.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of users from the backend.
 */
export async function fetchUsers(
	params: UsersListParams,
): Promise<PaginatedResponse<UserRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<UserRecord>>(
		`/users${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single user by ID.
 */
export async function fetchUser(id: string): Promise<UserRecord> {
	const { data } = await api.get<{ data: UserRecord }>(
		`/users/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a user in the backend.
 */
export async function createUserRequest(
	payload: UserFormData,
): Promise<UserRecord> {
	const { data } = await api.post<{ data: UserRecord }>("/users", payload);
	return data.data;
}

/**
 * Updates an existing user in the backend.
 */
export async function updateUserRequest(
	id: string,
	payload: UserFormData,
): Promise<UserRecord> {
	const { data } = await api.put<{ data: UserRecord }>(
		`/users/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes a user from the backend.
 */
export async function deleteUserRequest(id: string): Promise<void> {
	await api.delete(`/users/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for user assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for users:", error);
		return [];
	}
}
