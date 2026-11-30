// #/features/subscriptions/components/dialogs/subscriptions-action-dialog.tsx

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CalendarRange, Edit, Loader, Plus } from "lucide-react";
import {
	type Control,
	Controller,
	type SubmitHandler,
	useForm,
} from "react-hook-form";
import { ComboboxField } from "#/components/fields/combobox-field.tsx";
import { DateField } from "#/components/fields/date-field.tsx";
import { InputField } from "#/components/fields/input-field.tsx";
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
import { Field, FieldError, FieldLabel } from "#/components/ui/field.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { subscriptionStatusOptions } from "#/features/subscriptions/data/subscription.constant";
import {
	useCreateSubscriptionMutation,
	useOwnersQuery,
	usePlansQuery,
	useTenantsQuery,
	useUpdateSubscriptionMutation,
} from "#/features/subscriptions/queries/subscription.queries.ts";
import {
	type SubscriptionFormData,
	subscriptionSchema,
} from "#/features/subscriptions/schema/subscriptions-form.schema.ts";
import type { SubscriptionRecord } from "#/features/subscriptions/types/subscriptions.type.ts";
import type { Option } from "#/types";

interface Props {
	currentRow?: SubscriptionRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

/** Converts an API date string into the value expected by DateField. */
function toDateInput(value?: string | null): string {
	return value ? value.slice(0, 10) : "";
}

/** Dialog for creating or editing a subscription. */
export function SubscriptionsActionDialog({
	currentRow,
	open,
	onOpenChange,
}: Props) {
	const isEditMode = Boolean(currentRow?.id);

	const form = useForm<SubscriptionFormData>({
		resolver: standardSchemaResolver(subscriptionSchema),
		defaultValues: {
			owner_id: currentRow?.owner_id ? String(currentRow.owner_id) : "",
			tenant_id: currentRow?.tenant_id ? String(currentRow.tenant_id) : "",
			plan_id: currentRow?.plan_id ? String(currentRow.plan_id) : "",
			name: currentRow?.name ?? "",
			description: currentRow?.description ?? "",
			start_date: toDateInput(currentRow?.start_date),
			end_date: toDateInput(currentRow?.end_date),
			status: currentRow?.status ?? "draft",
		},
	});

	const {
		data: owners = [],
		isLoading: ownersLoading,
		isError: ownersError,
	} = useOwnersQuery();

	const {
		data: tenants = [],
		isLoading: tenantsLoading,
		isError: tenantsError,
	} = useTenantsQuery();

	const {
		data: plans = [],
		isLoading: plansLoading,
		isError: plansError,
	} = usePlansQuery();

	const ownerOptions: Option[] = owners.map((owner) => ({
		value: String(owner.id),
		label: owner.name ?? `Owner ${owner.id}`,
	}));

	const tenantOptions: Option[] = tenants.map((tenant) => ({
		value: String(tenant.id),
		label: tenant.name ?? `Tenant ${tenant.id}`,
	}));

	const planOptions: Option[] = plans.map((plan) => ({
		value: String(plan.id),
		label: plan.name ?? `Plan ${plan.id}`,
	}));

	const closeDialog = () => {
		form.reset();
		onOpenChange(false);
	};

	const createMutation = useCreateSubscriptionMutation({
		onSuccess: closeDialog,
	});
	const updateMutation = useUpdateSubscriptionMutation({
		onSuccess: closeDialog,
	});
	const mutation = isEditMode ? updateMutation : createMutation;

	const onSubmit: SubmitHandler<SubscriptionFormData> = (data) => {
		if (isEditMode && currentRow?.id) {
			updateMutation.mutate({ id: currentRow.id, payload: data });
			return;
		}
		createMutation.mutate(data);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(state) => {
				if (!state) form.reset();
				onOpenChange(state);
			}}
		>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader className="text-left">
					<DialogTitle className="flex items-center gap-2">
						{isEditMode ? (
							<>
								<Edit className="h-5 w-5" />
								Edit Subscription
							</>
						) : (
							<>
								<CalendarRange className="h-5 w-5" />
								Add Subscription
							</>
						)}
					</DialogTitle>
					<DialogDescription>
						Fill out the subscription details below.
					</DialogDescription>
				</DialogHeader>

				<form
					id="subscriptions-form"
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid gap-6 p-1 sm:grid-cols-2"
				>
					<div className="sm:col-span-2">
						<ComboboxField
							control={form.control as unknown as Control<any>}
							name="owner_id"
							label="Owner"
							options={ownerOptions}
							placeholder={
								ownersLoading
									? "Loading..."
									: ownersError
										? "Could not load owners"
										: "Select owner..."
							}
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<ComboboxField
							control={form.control as unknown as Control<any>}
							name="tenant_id"
							label="Tenant"
							options={tenantOptions}
							placeholder={
								tenantsLoading
									? "Loading..."
									: tenantsError
										? "Could not load tenants"
										: "Select tenant..."
							}
						/>
					</div>

					<div className="sm:col-span-2">
						<ComboboxField
							control={form.control as unknown as Control<any>}
							name="plan_id"
							label="Plan"
							options={planOptions}
							placeholder={
								plansLoading
									? "Loading..."
									: plansError
										? "Could not load plans"
										: "Select plan..."
							}
						/>
					</div>

					<div className="sm:col-span-2">
						<InputField
							control={form.control}
							name="name"
							label="Subscription Name"
							placeholder="e.g. Mid-Year Review 2026"
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<Controller
							control={form.control}
							name="description"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid ? "true" : undefined}>
									<FieldLabel>Description</FieldLabel>
									<Textarea
										{...field}
										rows={3}
										value={field.value ?? ""}
										placeholder="Enter subscription description"
										aria-invalid={fieldState.invalid}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
					</div>

					<DateField
						control={form.control as unknown as Control<any>}
						name="start_date"
						label="Start Date"
						required
					/>

					<DateField
						control={form.control as unknown as Control<any>}
						name="end_date"
						label="End Date"
						required
					/>

					<div className="sm:col-span-2">
						<Controller
							control={form.control}
							name="status"
							render={({ field, fieldState }) => (
								<SelectField
									name="status"
									label="Status"
									options={subscriptionStatusOptions}
									value={field.value ?? ""}
									onChange={field.onChange}
									errors={fieldState.error ? [fieldState.error] : undefined}
									required
								/>
							)}
						/>
					</div>
				</form>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>

					<Button
						type="submit"
						form="subscriptions-form"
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
								Create Subscription
								<Plus className="ml-2 h-4 w-4" />
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
