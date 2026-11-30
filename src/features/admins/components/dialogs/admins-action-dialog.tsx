// #/features/admins/components/dialogs/admins-action-dialog.tsx

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Edit, Loader, Plus, UserCog } from "lucide-react";
import { Controller, type Control, type SubmitHandler, useForm } from "react-hook-form";
import { InputField } from "#/components/fields/input-field.tsx";
import { MultiSelectField } from "#/components/fields/multi-select-field.tsx";
import { SelectField } from "#/components/fields/select-field.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog.tsx";
import {
	adminRoleOptions,
	adminStatusOptions,
} from "#/features/admins/data/admin.constant.ts";
import {
	useCreateAdminMutation,
	useUpdateAdminMutation,
} from "#/features/admins/queries/admin.queries.ts";
import {
	type AdminFormData,
	adminSchema,
} from "#/features/admins/schema/admins-form.schema.ts";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";

interface Props {
	currentRow?: AdminRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

/**
 * Dialog for creating or editing an admin account.
 *
 * `lastLoginAt` is derived and read-only, so it never appears in the form.
 */
export function AdminsActionDialog({ currentRow, open, onOpenChange }: Props) {
	const isEditMode = Boolean(currentRow?.id);

	const form = useForm<AdminFormData>({
		resolver: standardSchemaResolver(adminSchema),
		defaultValues: {
			name: currentRow?.name ?? "",
			email: currentRow?.email ?? "",
			status: currentRow?.status ? String(currentRow.status) : "active",
			roles: currentRow?.roles ? [...currentRow.roles] : [],
		},
	});

	const closeDialog = () => {
		form.reset();
		onOpenChange(false);
	};

	const createMutation = useCreateAdminMutation({ onSuccess: closeDialog });
	const updateMutation = useUpdateAdminMutation({ onSuccess: closeDialog });
	const mutation = isEditMode ? updateMutation : createMutation;

	const onSubmit: SubmitHandler<AdminFormData> = (data) => {
		const payload: AdminFormData = {
			...data,
			name: data.name.trim(),
			email: data.email?.trim() ? data.email.trim() : undefined,
			roles: data.roles ?? [],
		};
		if (isEditMode && currentRow?.id) {
			updateMutation.mutate({ id: currentRow.id, payload });
			return;
		}
		createMutation.mutate(payload);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(state) => {
				if (!state) {
					form.reset();
				}
				onOpenChange(state);
			}}
		>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader className="text-left">
					<DialogTitle className="flex items-center gap-2">
						{isEditMode ? (
							<>
								<Edit className="h-5 w-5" />
								Edit Admin
							</>
						) : (
							<>
								<UserCog className="h-5 w-5" />
								Add Admin
							</>
						)}
					</DialogTitle>
					<DialogDescription>
						Fill out the admin details below.
					</DialogDescription>
				</DialogHeader>

				<form
					id="admins-form"
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid max-h-[70vh] gap-4 overflow-y-auto p-1 sm:grid-cols-2"
				>
					<InputField
						control={form.control}
						name="name"
						label="Admin Name"
						placeholder="e.g. Jane Admin"
						required
					/>

					<InputField
						control={form.control}
						name="email"
						label="Email"
						type="email"
						placeholder="e.g. admin@example.com"
					/>

					<Controller
						control={form.control}
						name="status"
						render={({ field, fieldState }) => (
							<SelectField
								name="status"
								label="Status"
								options={adminStatusOptions}
								value={field.value ?? "active"}
								onChange={field.onChange}
								errors={fieldState.error ? [fieldState.error] : undefined}
								required
							/>
						)}
					/>

					<MultiSelectField
						name="roles"
						control={form.control as unknown as Control<any>}
						label="Roles"
						description="Roles decide which console areas this admin can reach."
						options={adminRoleOptions}
						placeholder="Select roles"
					/>
				</form>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>

					<Button
						type="submit"
						form="admins-form"
						disabled={mutation.isPending}
					>
						{mutation.isPending ? (
							<>
								Saving...
								<Loader className="ml-2 h-4 w-4 animate-spin" />
							</>
						) : isEditMode ? (
							<>
								Save Changes
								<Edit className="ml-2 h-4 w-4" />
							</>
						) : (
							<>
								Create Admin
								<Plus className="ml-2 h-4 w-4" />
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
