// #/features/owners/components/dialogs/owners-action-dialog.tsx

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Crown, Edit, Loader, Plus } from "lucide-react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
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
	Field,
	FieldError,
	FieldLabel,
} from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { ownerStatusOptions } from "#/features/owners/data/owner.constant.ts";
import {
	useCreateOwnerMutation,
	useUpdateOwnerMutation,
} from "#/features/owners/queries/owner.queries.ts";
import {
	type OwnerFormData,
	ownerSchema,
} from "#/features/owners/schema/owners-form.schema.ts";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";

interface Props {
	currentRow?: OwnerRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

/** Dialog for creating or editing an owner. */
export function OwnersActionDialog({ currentRow, open, onOpenChange }: Props) {
	const isEditMode = Boolean(currentRow?.id);

	const form = useForm<OwnerFormData>({
		resolver: standardSchemaResolver(ownerSchema),
		defaultValues: {
			name: currentRow?.name ?? "",
			email: currentRow?.email ?? "",
			phone: currentRow?.phone ?? "",
			status: currentRow?.status ? String(currentRow.status) : "active",
		},
	});

	const closeDialog = () => {
		form.reset();
		onOpenChange(false);
	};

	const createMutation = useCreateOwnerMutation({ onSuccess: closeDialog });
	const updateMutation = useUpdateOwnerMutation({ onSuccess: closeDialog });
	const mutation = isEditMode ? updateMutation : createMutation;

	const onSubmit: SubmitHandler<OwnerFormData> = (data) => {
		const payload: OwnerFormData = {
			...data,
			name: data.name.trim(),
			email: data.email?.trim() ? data.email.trim() : undefined,
			phone: data.phone?.trim() ? data.phone.trim() : undefined,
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
								Edit Owner
							</>
						) : (
							<>
								<Crown className="h-5 w-5" />
								Add Owner
							</>
						)}
					</DialogTitle>
					<DialogDescription>
						Fill out the owner details below.
					</DialogDescription>
				</DialogHeader>

				<form
					id="owners-form"
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid max-h-[70vh] gap-4 overflow-y-auto p-1 sm:grid-cols-2"
				>
					<Controller
						control={form.control}
						name="name"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="name">
									Owner Name
									<span className="ml-1 text-destructive">*</span>
								</FieldLabel>
								<Input
									{...field}
									id="name"
									placeholder="e.g. Jane Owner"
									aria-invalid={fieldState.invalid}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>

					<Controller
						control={form.control}
						name="status"
						render={({ field, fieldState }) => (
							<SelectField
								name="status"
								label="Status"
								options={ownerStatusOptions}
								value={field.value ?? "active"}
								onChange={field.onChange}
								errors={fieldState.error ? [fieldState.error] : undefined}
								required
							/>
						)}
					/>

					<Controller
						control={form.control}
						name="email"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="email">Email</FieldLabel>
								<Input
									{...field}
									id="email"
									type="email"
									placeholder="e.g. owner@example.com"
									aria-invalid={fieldState.invalid}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>

					<Controller
						control={form.control}
						name="phone"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="phone">Phone</FieldLabel>
								<Input
									{...field}
									id="phone"
									type="tel"
									placeholder="e.g. +91 98765 43210"
									aria-invalid={fieldState.invalid}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>
				</form>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>

					<Button type="submit" form="owners-form" disabled={mutation.isPending}>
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
								Create Owner
								<Plus className="ml-2 h-4 w-4" />
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
