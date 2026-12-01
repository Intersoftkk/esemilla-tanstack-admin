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
import { subscriptionStatusOptions } from "#/features/subscriptions/data/subscription.constant";
import {
	useCreateSubscriptionMutation,
	usePlansQuery,
	useTenantsQuery,
	useUpdateSubscriptionMutation,
} from "#/features/subscriptions/queries/subscription.queries.ts";
import {
	type SubscriptionFormData,
	subscriptionSchema,
	subscriptionStatusSchema,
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
			subscribableId: currentRow?.subscribableId
				? String(currentRow.subscribableId)
				: "",
			planId: currentRow?.planId ? String(currentRow.planId) : "",
			startsAt: toDateInput(currentRow?.startsAt),
			endsAt: toDateInput(currentRow?.endsAt),
			status: subscriptionStatusSchema.catch("draft").parse(currentRow?.status),
		},
	});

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

	const tenantOptions: Option[] = tenants?.map((tenant) => ({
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
							name="subscribableId"
							label="Tenant"
							options={tenantOptions}
							placeholder={
								tenantsLoading
									? "Loading..."
									: tenantsError
										? "Could not load tenants"
										: "Select tenant..."
							}
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<ComboboxField
							control={form.control as unknown as Control<any>}
							name="planId"
							label="Plan"
							options={planOptions}
							placeholder={
								plansLoading
									? "Loading..."
									: plansError
										? "Could not load plans"
										: "Select plan..."
							}
							required
						/>
					</div>

					<DateField
						control={form.control as unknown as Control<any>}
						name="startsAt"
						label="Start Date"
						required
					/>

					<DateField
						control={form.control as unknown as Control<any>}
						name="endsAt"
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
