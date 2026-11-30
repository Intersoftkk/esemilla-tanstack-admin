// #/src/features/owners/components/owners-bulk-actions.tsx

import type { Table } from "@tanstack/react-table";
import {
	CheckCircle2,
	ChevronDown,
	CircleOff,
	Download,
	Repeat,
	Tag,
	Trash2,
} from "lucide-react";
import { type ComponentProps, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "#/components/confirm-dialog.tsx";
import { DataTableBulkActions } from "#/components/datatable/data-table-bulk-actions.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import type { plansTableFeatures } from "#/features/plans/config/plans.config.ts";
import { billingPeriodOptions } from "#/features/plans/data/plan.constant.ts";
import {
	useBulkUpdatePlansMutation,
	useDeletePlansMutation,
} from "#/features/plans/queries/plan.queries.ts";
import type { PlanFormData } from "#/features/plans/schema/plans-form.schema.ts";
import type { PlanRecord } from "#/features/plans/types/plans.type.ts";
import {
	downloadPlansCsv,
	planRecordToFormData,
} from "#/features/plans/utils/plans.utils.ts";

interface PlansBulkActionsProps {
	table: Table<typeof plansTableFeatures, PlanRecord>;
}

/** Floating bulk actions toolbar shown when plan rows are selected. */
export function PlansBulkActions({ table }: PlansBulkActionsProps) {
	const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
	const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

	const selectedPlans = (table
		.getSelectedRowModel?.()
		.rows.map((row) => row.original as PlanRecord) ?? []) as PlanRecord[];

	const selectedIds = selectedPlans.map((plan) => String(plan.id));
	const count = selectedPlans.length;
	const plural = count === 1 ? "plan" : "plans";

	const bulkUpdateMutation = useBulkUpdatePlansMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeactivateConfirmOpen(false);
		},
	});

	const deleteMutation = useDeletePlansMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeleteConfirmOpen(false);
		},
	});

	const isBusy = bulkUpdateMutation.isPending || deleteMutation.isPending;

	const applyBulkPatch = (
		patch: Partial<PlanFormData>,
		successMessage: string,
	) => {
		if (selectedPlans.length === 0) return;
		bulkUpdateMutation.mutate({
			items: selectedPlans.map((plan) => ({
				id: String(plan.id),
				payload: planRecordToFormData(plan, patch),
			})),
			successMessage,
		});
	};

	const handleExportSelected = () => {
		if (selectedPlans.length === 0) return;
		downloadPlansCsv(selectedPlans);
		toast.success(`Exported ${count} selected ${plural}.`);
		table.resetRowSelection?.();
	};

	return (
		<>
			<DataTableBulkActions
				table={
					table as unknown as ComponentProps<
						typeof DataTableBulkActions
					>["table"]
				}
				entityName="plan"
			>
				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformPlanEdit]}>
					<Button
						variant="outline"
						size="sm"
						disabled={isBusy}
						onClick={() =>
							applyBulkPatch(
								{ is_active: true },
								`Activated ${count} ${plural}.`,
							)
						}
					>
						<CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
						Activate
					</Button>

					<Button
						variant="outline"
						size="sm"
						disabled={isBusy}
						onClick={() => setDeactivateConfirmOpen(true)}
					>
						<CircleOff className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
						Deactivate
					</Button>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm" disabled={isBusy}>
								<Repeat className="mr-1.5 h-3.5 w-3.5" />
								Billing period
								<ChevronDown className="ml-1 h-3.5 w-3.5 opacity-60" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="center" className="w-44">
							<DropdownMenuLabel className="text-xs">
								Set billing period
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							{billingPeriodOptions.map((option) => (
								<DropdownMenuItem
									key={option.value}
									onClick={() =>
										applyBulkPatch(
											{ billing_period: option.value },
											`Updated billing period to ${option.label.toLowerCase()} for ${count} ${plural}.`,
										)
									}
								>
									{option.label}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm" disabled={isBusy}>
								<Tag className="mr-1.5 h-3.5 w-3.5" />
								Pricing
								<ChevronDown className="ml-1 h-3.5 w-3.5 opacity-60" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="center" className="w-44">
							<DropdownMenuLabel className="text-xs">
								Set pricing type
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() =>
									applyBulkPatch(
										{ is_free: true, price: 0 },
										`Marked ${count} ${plural} as free.`,
									)
								}
							>
								Mark as free
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() =>
									applyBulkPatch(
										{ is_free: false },
										`Marked ${count} ${plural} as paid.`,
									)
								}
							>
								Mark as paid
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</PermissionGuard>

				<Button
					variant="outline"
					size="sm"
					disabled={isBusy || count === 0}
					onClick={handleExportSelected}
				>
					<Download className="mr-1.5 h-3.5 w-3.5" />
					Export
				</Button>

				<PermissionGuard
					permissions={[PLATFORM_PERMISSIONS.PlatformPlanDelete]}
				>
					<Button
						variant="destructive"
						size="sm"
						disabled={isBusy}
						onClick={() => setDeleteConfirmOpen(true)}
					>
						<Trash2 className="mr-1.5 h-3.5 w-3.5" />
						Delete
					</Button>
				</PermissionGuard>
			</DataTableBulkActions>

			<ConfirmDialog
				open={deactivateConfirmOpen}
				onOpenChange={setDeactivateConfirmOpen}
				handleConfirm={() =>
					applyBulkPatch(
						{ is_active: false },
						`Deactivated ${count} ${plural}.`,
					)
				}
				isLoading={bulkUpdateMutation.isPending}
				disabled={count === 0}
				title="Deactivate selected plans"
				desc={`Are you sure you want to deactivate ${count} selected ${plural}? Inactive plans cannot be chosen for new subscriptions until reactivated.`}
				confirmText="Deactivate selected"
			/>

			<ConfirmDialog
				open={deleteConfirmOpen}
				onOpenChange={setDeleteConfirmOpen}
				handleConfirm={() => deleteMutation.mutate(selectedIds)}
				isLoading={deleteMutation.isPending}
				disabled={selectedIds.length === 0}
				title="Delete selected plans"
				desc={`Are you sure you want to delete ${selectedIds.length} selected ${plural}? This cannot be undone.`}
				confirmText="Delete selected"
				destructive
			/>
		</>
	);
}
