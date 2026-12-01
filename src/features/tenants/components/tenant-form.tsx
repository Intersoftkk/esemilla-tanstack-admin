// #/features/tenants/components/tenant-form.tsx
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckCircle2, Loader, XCircle } from "lucide-react";
import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "#/components/ui/button.tsx";
import { Field, FieldError, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select.tsx";
import { useCheckTenantSlugMutation } from "#/features/tenants/queries/tenant.queries.ts";
import {
	type TenantFormData,
	tenantSchema,
} from "#/features/tenants/schema/tenant-form.schema.ts";
import {
	type CreateTenantPayload,
	TENANT_STATUSES,
	type TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";
import { tenantRecordToFormData } from "#/features/tenants/utils/tenant.utils.ts";

interface TenantFormProps {
	/** Existing tenant when editing; omit to create a new workspace. */
	tenant?: TenantRecord | null;
	submitLabel: string;
	busy?: boolean;
	onSubmit: (payload: CreateTenantPayload) => void;
}

/** Shared tenant details form used by the create page and detail settings. */
export function TenantForm({
	tenant,
	submitLabel,
	busy,
	onSubmit,
}: TenantFormProps) {
	const idPrefix = useId();
	const form = useForm<TenantFormData>({
		resolver: standardSchemaResolver(tenantSchema),
		defaultValues: tenant
			? tenantRecordToFormData(tenant)
			: { name: "", slug: "", status: "pending", ownerId: "" },
	});
	const slugCheck = useCheckTenantSlugMutation();

	const submit = form.handleSubmit((values) => {
		onSubmit({
			...values,
			slug: values.slug || undefined,
			ownerId: values.ownerId || null,
		});
	});

	const checkSlug = () => {
		const slug = form.getValues("slug")?.trim();
		if (!slug) return;
		slugCheck.mutate(slug);
	};

	return (
		<form onSubmit={submit} className="grid gap-4">
			<Controller
				control={form.control}
				name="name"
				render={({ field, fieldState }) => (
					<Field data-invalid={fieldState.invalid}>
						<FieldLabel htmlFor={`${idPrefix}-name`}>Name</FieldLabel>
						<Input
							{...field}
							id={`${idPrefix}-name`}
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
						<FieldLabel htmlFor={`${idPrefix}-slug`}>Slug</FieldLabel>
						<div className="flex gap-2">
							<Input
								{...field}
								id={`${idPrefix}-slug`}
								placeholder="tenant-slug"
								onChange={(event) => {
									field.onChange(event);
									slugCheck.reset();
								}}
							/>
							<Button
								type="button"
								variant="outline"
								onClick={checkSlug}
								disabled={slugCheck.isPending || !field.value?.trim()}
							>
								{slugCheck.isPending ? (
									<Loader className="h-4 w-4 animate-spin" />
								) : (
									"Check"
								)}
							</Button>
						</div>
						{slugCheck.data && (
							<p
								className={
									slugCheck.data.available
										? "flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400"
										: "flex items-center gap-1.5 text-xs text-destructive"
								}
							>
								{slugCheck.data.available ? (
									<>
										<CheckCircle2 className="h-3.5 w-3.5" />
										Slug is available.
									</>
								) : (
									<>
										<XCircle className="h-3.5 w-3.5" />
										Slug is taken.
										{slugCheck.data.suggestions.length > 0 &&
											` Try: ${slugCheck.data.suggestions.join(", ")}`}
									</>
								)}
							</p>
						)}
						{slugCheck.isError && (
							<p className="text-xs text-destructive">
								Could not check slug availability.
							</p>
						)}
					</Field>
				)}
			/>

			<Controller
				control={form.control}
				name="ownerId"
				render={({ field }) => (
					<Field>
						<FieldLabel htmlFor={`${idPrefix}-owner`}>Owner ID</FieldLabel>
						<Input
							{...field}
							value={field.value ?? ""}
							id={`${idPrefix}-owner`}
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
								{TENANT_STATUSES.map((status) => (
									<SelectItem key={status} value={status}>
										{status.charAt(0).toUpperCase() + status.slice(1)}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</Field>
				)}
			/>

			<div className="flex justify-end">
				<Button type="submit" disabled={busy}>
					{busy ? (
						<>
							Saving…
							<Loader className="ml-2 h-4 w-4 animate-spin" />
						</>
					) : (
						submitLabel
					)}
				</Button>
			</div>
		</form>
	);
}
