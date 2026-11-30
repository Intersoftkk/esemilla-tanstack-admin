// #/src/features/owners/components/dialogs/owners-action-dialog.tsx

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CalendarRange, Edit, Loader, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { CurrencyField } from "#/components/fields/currency-field.tsx";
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
	FieldDescription,
	FieldError,
	FieldLabel,
} from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Switch } from "#/components/ui/switch.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { billingPeriodOptions } from "#/features/plans/data/plan.constant";
import {
	useCreatePlanMutation,
	useUpdatePlanMutation,
} from "#/features/plans/queries/plan.queries.ts";
import {
	type PlanFormData,
	planSchema,
} from "#/features/plans/schema/plans-form.schema.ts";
import type { PlanRecord } from "#/features/plans/types/plans.type.ts";

interface Props {
	currentRow?: PlanRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

/** Builds a URL-friendly slug from a plan name. */
function toSlug(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

/** Parses a nullable numeric value into a finite number, falling back to `fallback`. */
function toNumber(
	value: number | string | null | undefined,
	fallback: number,
): number {
	if (value === null || value === undefined || value === "") return fallback;
	const parsed = typeof value === "number" ? value : Number(value);
	return Number.isFinite(parsed) ? parsed : fallback;
}

/** Dialog for creating or editing a plan. */
export function PlansActionDialog({ currentRow, open, onOpenChange }: Props) {
	const isEditMode = Boolean(currentRow?.id);
	// The slug and sort order fields are only rendered on the edit page.
	// On create, the slug is auto-generated from the plan name.
	const [slugTouched, setSlugTouched] = useState(Boolean(currentRow?.slug));

	const form = useForm<PlanFormData>({
		resolver: standardSchemaResolver(planSchema),
		defaultValues: {
			name: currentRow?.name ?? "",
			slug: currentRow?.slug ?? "",
			description: currentRow?.description ?? "",
			price: toNumber(currentRow?.price, 0),
			currency: currentRow?.currency ?? "USD",
			is_free: Boolean(currentRow?.is_free),
			is_active:
				currentRow?.is_active !== null && currentRow?.is_active !== undefined
					? Boolean(currentRow.is_active)
					: true,
			billing_period: currentRow?.billing_period
				? String(currentRow.billing_period)
				: "month",
			billing_interval: toNumber(currentRow?.billing_interval, 1),
			trial_days: toNumber(currentRow?.trial_days, 0),
			grace_days: toNumber(currentRow?.grace_days, 0),
			sort_order: toNumber(currentRow?.sort_order, 0),
		},
	});

	const closeDialog = () => {
		form.reset();
		setSlugTouched(Boolean(currentRow?.slug));
		onOpenChange(false);
	};

	const createMutation = useCreatePlanMutation({ onSuccess: closeDialog });
	const updateMutation = useUpdatePlanMutation({ onSuccess: closeDialog });
	const mutation = isEditMode ? updateMutation : createMutation;

	const onSubmit: SubmitHandler<PlanFormData> = (data) => {
		const payload: PlanFormData = {
			...data,
			slug: data.slug?.trim() ? data.slug.trim() : undefined,
			currency: data.currency.toUpperCase(),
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
					setSlugTouched(Boolean(currentRow?.slug));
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
								Edit Plan
							</>
						) : (
							<>
								<CalendarRange className="h-5 w-5" />
								Add Plan
							</>
						)}
					</DialogTitle>
					<DialogDescription>
						Fill out the plan details below.
					</DialogDescription>
				</DialogHeader>

				<form
					id="plans-form"
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid max-h-[70vh] gap-4 overflow-y-auto p-1 sm:grid-cols-2"
				>
					<Controller
						control={form.control}
						name="name"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="name">
									Plan Name
									<span className="ml-1 text-destructive">*</span>
								</FieldLabel>
								<Input
									{...field}
									id="name"
									placeholder="e.g. Growth Plan"
									aria-invalid={fieldState.invalid}
									onChange={(event) => {
										const nextName = event.target.value;
										field.onChange(nextName);
										if (!isEditMode && !slugTouched) {
											form.setValue("slug", toSlug(nextName), {
												shouldValidate: Boolean(form.formState.submitCount),
											});
										}
									}}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>

					{isEditMode && (
						<Controller
							control={form.control}
							name="slug"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid ? "true" : undefined}>
									<FieldLabel htmlFor="slug">Slug</FieldLabel>
									<Input
										{...field}
										id="slug"
										placeholder="e.g. growth-plan"
										aria-invalid={fieldState.invalid}
										onChange={(event) => {
											setSlugTouched(true);
											field.onChange(event.target.value);
										}}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
					)}

					<div className="sm:col-span-2">
						<Controller
							control={form.control}
							name="description"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid ? "true" : undefined}>
									<FieldLabel htmlFor="description">Description</FieldLabel>
									<Textarea
										{...field}
										id="description"
										rows={3}
										value={field.value ?? ""}
										placeholder="Enter plan description"
										aria-invalid={fieldState.invalid}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
					</div>

					<Controller
						control={form.control}
						name="price"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="price">
									Price
									<span className="ml-1 text-destructive">*</span>
								</FieldLabel>
								<Input
									id="price"
									type="number"
									min={0}
									step="0.01"
									name={field.name}
									ref={field.ref}
									onBlur={field.onBlur}
									value={field.value ?? 0}
									onChange={(event) =>
										field.onChange(
											event.target.value === ""
												? 0
												: Number(event.target.value),
										)
									}
									aria-invalid={fieldState.invalid}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>

					<CurrencyField
						control={form.control}
						name="currency"
						label="Currency"
						placeholder="Select currency..."
						required
					/>

					<Controller
						control={form.control}
						name="billing_period"
						render={({ field, fieldState }) => (
							<SelectField
								name="billing_period"
								label="Billing Period"
								options={billingPeriodOptions}
								value={field.value ?? "month"}
								onChange={field.onChange}
								errors={fieldState.error ? [fieldState.error] : undefined}
								required
							/>
						)}
					/>

					<Controller
						control={form.control}
						name="billing_interval"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="billing_interval">
									Billing Interval
									<span className="ml-1 text-destructive">*</span>
								</FieldLabel>
								<Input
									id="billing_interval"
									type="number"
									min={1}
									step={1}
									name={field.name}
									ref={field.ref}
									onBlur={field.onBlur}
									value={field.value ?? 1}
									onChange={(event) =>
										field.onChange(
											event.target.value === ""
												? 1
												: Number(event.target.value),
										)
									}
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
						name="trial_days"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="trial_days">Trial Days</FieldLabel>
								<Input
									id="trial_days"
									type="number"
									min={0}
									step={1}
									name={field.name}
									ref={field.ref}
									onBlur={field.onBlur}
									value={field.value ?? 0}
									onChange={(event) =>
										field.onChange(
											event.target.value === ""
												? 0
												: Number(event.target.value),
										)
									}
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
						name="grace_days"
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid ? "true" : undefined}>
								<FieldLabel htmlFor="grace_days">Grace Days</FieldLabel>
								<Input
									id="grace_days"
									type="number"
									min={0}
									step={1}
									name={field.name}
									ref={field.ref}
									onBlur={field.onBlur}
									value={field.value ?? 0}
									onChange={(event) =>
										field.onChange(
											event.target.value === ""
												? 0
												: Number(event.target.value),
										)
									}
									aria-invalid={fieldState.invalid}
								/>
								{fieldState.error && (
									<FieldError>{fieldState.error.message}</FieldError>
								)}
							</Field>
						)}
					/>

					{isEditMode && (
						<div className="sm:col-span-2">
							<Controller
								control={form.control}
								name="sort_order"
								render={({ field, fieldState }) => (
									<Field data-invalid={fieldState.invalid ? "true" : undefined}>
										<FieldLabel htmlFor="sort_order">Sort Order</FieldLabel>
										<Input
											id="sort_order"
											type="number"
											min={0}
											step={1}
											name={field.name}
											ref={field.ref}
											onBlur={field.onBlur}
											value={field.value ?? 0}
											onChange={(event) =>
												field.onChange(
													event.target.value === ""
														? 0
														: Number(event.target.value),
												)
											}
											aria-invalid={fieldState.invalid}
										/>
										{fieldState.error && (
											<FieldError>{fieldState.error.message}</FieldError>
										)}
									</Field>
								)}
							/>
						</div>
					)}

					<Controller
						control={form.control}
						name="is_free"
						render={({ field }) => (
							<div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2">
								<div className="min-w-0 select-none">
									<FieldLabel htmlFor="is_free" className="leading-5">
										Free Plan
									</FieldLabel>
									<FieldDescription className="mt-0.5">
										Offer this plan at zero cost.
									</FieldDescription>
								</div>
								<Switch
									id="is_free"
									checked={Boolean(field.value)}
									onCheckedChange={field.onChange}
									aria-label="Free Plan"
								/>
							</div>
						)}
					/>

					<Controller
						control={form.control}
						name="is_active"
						render={({ field }) => (
							<div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2">
								<div className="min-w-0 select-none">
									<FieldLabel htmlFor="is_active" className="leading-5">
										Active
									</FieldLabel>
									<FieldDescription className="mt-0.5">
										Make this plan available for assignment.
									</FieldDescription>
								</div>
								<Switch
									id="is_active"
									checked={Boolean(field.value)}
									onCheckedChange={field.onChange}
									aria-label="Active"
								/>
							</div>
						)}
					/>
				</form>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>

					<Button type="submit" form="plans-form" disabled={mutation.isPending}>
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
								Create Plan
								<Plus className="ml-2 h-4 w-4" />
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
