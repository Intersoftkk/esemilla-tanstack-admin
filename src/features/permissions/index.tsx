// #/features/permissions/role-permissions-page.tsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "#/components/page-header.tsx";
import { SelectField } from "#/components/fields/select-field.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Checkbox } from "#/components/ui/checkbox.tsx";
import { Field, FieldLabel } from "#/components/ui/field.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import {
	getRolePermissionsFn,
	syncRolePermissionsFn,
} from "#/features/permissions/server/role-permission.functions.ts";
import { getPermissionsFn } from "#/features/permissions/server/permission.functions.ts";
import { getRolesFn } from "#/features/permissions/server/role.functions.ts";
import {
	getUserPermissionsFn,
	syncUserPermissionsFn,
} from "#/features/permissions/server/user-permission.functions.ts";
import { getUsersFn } from "#/features/users/server/users.functions.ts";
import type { PermissionRecord } from "#/features/permissions/types/permissions.type.ts";

type AssignmentTarget = "role" | "user";

export default function RolePermissionsPage() {
	const queryClient = useQueryClient();
	const [targetType, setTargetType] = useState<AssignmentTarget | "">("");
	const [targetId, setTargetId] = useState("");
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

	const getRoles = useServerFn(getRolesFn);
	const getUsers = useServerFn(getUsersFn);
	const getPermissions = useServerFn(getPermissionsFn);
	const getRolePermissions = useServerFn(getRolePermissionsFn);
	const getUserPermissions = useServerFn(getUserPermissionsFn);
	const syncRolePermissions = useServerFn(syncRolePermissionsFn);
	const syncUserPermissions = useServerFn(syncUserPermissionsFn);

	const rolesQuery = useQuery({
		queryKey: ["permissions", "assignment-roles"],
		queryFn: () => getRoles({ data: {} }),
	});
	const usersQuery = useQuery({
		queryKey: ["permissions", "assignment-users"],
		queryFn: () =>
			getUsers({ data: { pagination: { pageIndex: 0, pageSize: 100 } } }),
		enabled: targetType === "user",
	});
	const permissionsQuery = useQuery({
		queryKey: ["permissions", "assignment-all"],
		queryFn: () => getPermissions({ data: {} }),
	});
	const rolePermissionsQuery = useQuery({
		queryKey: ["permissions", "assignment-role", targetId],
		queryFn: () => getRolePermissions({ data: { role_id: targetId } }),
		enabled: targetType === "role" && Boolean(targetId),
	});
	const userPermissionsQuery = useQuery({
		queryKey: ["permissions", "assignment-user", targetId],
		queryFn: () => getUserPermissions({ data: { user_id: targetId } }),
		enabled: targetType === "user" && Boolean(targetId),
	});

	const permissionGroups = permissionsQuery.data ?? {};
	const flatPermissions = useMemo(
		() =>
			Object.entries(permissionGroups).flatMap(([group, permissions]) =>
				permissions.map((permission) => ({ group, permission })),
			),
		[permissionGroups],
	);
	const assignedPermissions =
		targetType === "role"
			? rolePermissionsQuery.data
			: userPermissionsQuery.data;
	const assignedIds = useMemo(
		() =>
			new Set(
				(assignedPermissions ?? []).map((permission) => String(permission.id)),
			),
		[assignedPermissions],
	);

	useEffect(() => {
		setSelectedIds(assignedIds);
	}, [assignedIds]);

	const targetOptions =
		targetType === "role"
			? (rolesQuery.data ?? []).map((role) => ({
					id: role.id,
					name: role.name,
				}))
			: (usersQuery.data?.data ?? []).map((user) => ({
					id: user.id,
					name: user.name,
				}));

	const saveMutation = useMutation({
		mutationFn: async () => {
			if (!targetId || !targetType)
				throw new Error("Select a role or user first.");
			const permissions = [...selectedIds];
			if (targetType === "role") {
				return syncRolePermissions({
					data: { role_id: targetId, permissions },
				});
			}
			return syncUserPermissions({ data: { user_id: targetId, permissions } });
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ["permissions", "assignment-role", targetId],
			});
			await queryClient.invalidateQueries({
				queryKey: ["permissions", "assignment-user", targetId],
			});
			toast.success("Permissions assigned successfully.");
		},
		onError: (error) =>
			toast.error(
				error instanceof Error ? error.message : "Could not save permissions.",
			),
	});

	const isDirty =
		selectedIds.size !== assignedIds.size ||
		[...selectedIds].some((id) => !assignedIds.has(id));
	const assignmentLoading =
		(targetType === "role" && rolePermissionsQuery.isLoading) ||
		(targetType === "user" && userPermissionsQuery.isLoading);
	const assignmentPermission =
		targetType === "user"
			? PLATFORM_PERMISSIONS.PlatformUserPermissionAssign
			: PLATFORM_PERMISSIONS.PlatformRolePermissionAssign;

	const togglePermission = (permission: PermissionRecord, checked: boolean) => {
		const id = String(permission.id);
		setSelectedIds((previous) => {
			const next = new Set(previous);
			if (checked) next.add(id);
			else next.delete(id);
			return next;
		});
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="Role & User Permissions"
				description="Choose a role or user, then assign permissions from the available permission list."
				icon={ShieldCheck}
				iconBgClassName="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-1 ring-primary/15"
			/>

			<div className="grid gap-4 sm:grid-cols-2">
				<SelectField
					name="target_type"
					label="Assign permissions to"
					value={targetType}
					options={[
						{ value: "role", label: "Role" },
						{ value: "user", label: "User" },
					]}
					placeholder="Choose role or user"
					required
					onChange={(value) => {
						setTargetType(value as AssignmentTarget);
						setTargetId("");
						setSelectedIds(new Set());
					}}
				/>
				<SelectField
					name="target_id"
					label={targetType === "user" ? "User" : "Role"}
					value={targetId}
					options={targetOptions}
					placeholder={
						targetType ? `Select a ${targetType}` : "Choose a target type first"
					}
					required
					disabled={!targetType}
					isLoading={
						targetType === "role" ? rolesQuery.isLoading : usersQuery.isLoading
					}
					onChange={(value) => setTargetId(value)}
				/>
			</div>

			{permissionsQuery.isLoading ? (
				<div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
					Loading available permissions...
				</div>
			) : permissionsQuery.isError ? (
				<div
					role="alert"
					className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive"
				>
					{permissionsQuery.error instanceof Error
						? permissionsQuery.error.message
						: "Could not load permissions."}
				</div>
			) : (
				<div className="space-y-4">
					<div className="flex items-center justify-between gap-3">
						<p className="text-sm text-muted-foreground">
							{targetId
								? `${selectedIds.size} of ${flatPermissions.length} permissions selected`
								: "Select a role or user to manage assignments."}
						</p>
						<PermissionGuard permissions={[assignmentPermission]}>
							<Button
								type="button"
								disabled={
									!targetId ||
									!isDirty ||
									saveMutation.isPending ||
									assignmentLoading
								}
								onClick={() => saveMutation.mutate()}
							>
								{saveMutation.isPending ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Saving...
									</>
								) : (
									<>
										<Check className="mr-2 h-4 w-4" />
										Save assignments
									</>
								)}
							</Button>
						</PermissionGuard>
					</div>

					<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						{Object.entries(permissionGroups).map(([group, permissions]) => (
							<section key={group} className="rounded-lg border bg-card p-4">
								<h2 className="mb-3 font-semibold">{group}</h2>
								<div className="space-y-3">
									{permissions.map((permission) => {
										const id = String(permission.id);
										return (
											<Field
												key={id}
												className="flex flex-row items-start gap-3"
											>
												<Checkbox
													id={`permission-${id}`}
													checked={selectedIds.has(id)}
													disabled={
														!targetId ||
														assignmentLoading ||
														saveMutation.isPending
													}
													onCheckedChange={(checked) =>
														togglePermission(permission, checked === true)
													}
												/>
												<FieldLabel
													htmlFor={`permission-${id}`}
													className="font-normal"
												>
													<span className="block">{permission.name}</span>
													{permission.guard_name ? (
														<span className="text-xs text-muted-foreground">
															{permission.guard_name}
														</span>
													) : null}
												</FieldLabel>
											</Field>
										);
									})}
								</div>
							</section>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
