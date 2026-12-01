import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useForm } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "#/components/ui/button.tsx";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog.tsx";
import { Field, FieldError, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select.tsx";
import {
	tenantSchema,
	type TenantFormData,
} from "#/features/tenants/schema/tenant-form.schema.ts";
import {
	useCreateTenantMutation,
	useUpdateTenantMutation,
} from "#/features/tenants/queries/tenant.queries.ts";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";

export function TenantsActionDialog({
	tenant,
	open,
	onOpenChange,
}: {
	tenant?: TenantRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const edit = Boolean(tenant?.id);
	const form = useForm<TenantFormData>({
		resolver: standardSchemaResolver(tenantSchema),
		defaultValues: {
			name: tenant?.name ?? "",
			slug: tenant?.slug ?? "",
			status: ["pending", "active", "suspended", "archived"].includes(
				tenant?.status ?? "pending",
			)
				? ((tenant?.status as TenantFormData["status"] | undefined) ??
					"pending")
				: "pending",
			ownerId: tenant?.ownerId ?? "",
		},
	});
	const create = useCreateTenantMutation();
	const update = useUpdateTenantMutation();
	const busy = create.isPending || update.isPending;
	const submit = form.handleSubmit((values) => {
		const payload: import("#/features/tenants/types/tenants.type.ts").CreateTenantPayload =
			{
				...values,
				slug: values.slug || undefined,
				ownerId: values.ownerId || null,
			};
		const done = () => {
			form.reset();
			onOpenChange(false);
		};
		if (tenant?.id)
			update.mutate({ id: tenant.id, payload }, { onSuccess: done });
		else create.mutate(payload, { onSuccess: done });
	});
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{edit ? "Edit tenant" : "Create tenant"}</DialogTitle>
					<DialogDescription>
						Manage workspace details and status.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={submit} className="grid gap-4">
					<Controller
						control={form.control}
						name="name"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid}>
								<FieldLabel htmlFor="tenant-name">Name</FieldLabel>
								<Input
									{...field}
									id="tenant-name"
									placeholder="Tenant name"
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
						name="slug"
						render={({ field }) => (
							<Field>
								<FieldLabel htmlFor="tenant-slug">Slug</FieldLabel>
								<Input {...field} id="tenant-slug" placeholder="tenant-slug" />
							</Field>
						)}
					/>
					<Controller
						control={form.control}
						name="ownerId"
						render={({ field }) => (
							<Field>
								<FieldLabel htmlFor="tenant-owner">Owner ID</FieldLabel>
								<Input
									{...field}
									value={field.value ?? ""}
									id="tenant-owner"
									placeholder="Optional owner ID"
								/>
							</Field>
						)}
					/>
					<Controller
						control={form.control}
						name="status"
						render={({ field }) => (
							<Field>
								<FieldLabel>Status</FieldLabel>
								<Select value={field.value} onValueChange={field.onChange}>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{["pending", "active", "suspended", "archived"].map(
											(status) => (
												<SelectItem key={status} value={status}>
													{status}
												</SelectItem>
											),
										)}
									</SelectContent>
								</Select>
							</Field>
						)}
					/>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={busy}>
							{busy ? "Saving…" : edit ? "Save changes" : "Create tenant"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
