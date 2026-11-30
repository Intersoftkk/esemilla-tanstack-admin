// #/features/users/server/users.server.ts

import type { UserFormData } from "#/features/users/schema/users-form.schema.ts";
import type {
	CompanyOption,
	UserRecord,
} from "#/features/users/types/users.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated users using Spatie QueryBuilder query parameters.
 */
export async function fetchUsers(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<UserRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<UserRecord>>(`/users${qs}`);
	return data;
}

/**
 * Fetch a single user by ID with optional includes and sparse fields.
 */
export async function fetchUser(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<UserRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: UserRecord }>(
		`/users/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new user.
 */
export async function createUserRequest(
	payload: UserFormData,
): Promise<UserRecord> {
	const { data } = await api.post<{ data: UserRecord }>("/users", payload);
	return data.data;
}

/**
 * Update an existing user.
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
 * Delete a user.
 */
export async function deleteUserRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/users/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for user assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for users:", error);
		return [];
	}
}
