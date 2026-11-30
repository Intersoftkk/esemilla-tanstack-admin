// #/features/owners/components/owners-bulk-actions.tsx

import type { Table } from "@tanstack/react-table";
import { CheckCircle2, CircleOff, Download, Trash2 } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "#/components/confirm-dialog.tsx";
import { DataTableBulkActions } from "#/components/datatable/data-table-bulk-actions.tsx";
import { Button } from "#/components/ui/button.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import type { ownersTableFeatures } from "#/features/owners/config/owners.config.ts";
import {
	useBulkUpdateOwnersMutation,
	useDeleteOwnersMutation,
} from "#/features/owners/queries/owner.queries.ts";
import type { OwnerFormData } from "#/features/owners/schema/owners-form.schema.ts";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";
import {
	downloadOwnersCsv,
	ownerRecordToFormData,
} from "#/features/owners/utils/owners.utils.ts";

interface OwnersBulkActionsProps {
	table: Table<typeof ownersTableFeatures, OwnerRecord>;
}

/** Floating bulk actions toolbar shown when owner rows are selected. */
export function OwnersBulkActions({ table }: OwnersBulkActionsProps) {
	const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
	const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

	const selectedOwners = (table
		.getSelectedRowModel?.()
		.rows.map((row) => row.original as OwnerRecord) ?? []) as OwnerRecord[];

	const selectedIds = selectedOwners.map((owner) => String(owner.id));
	const count = selectedOwners.length;
	const plural = count === 1 ? "owner" : "owners";

	const bulkUpdateMutation = useBulkUpdateOwnersMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeactivateConfirmOpen(false);
		},
	});

	const deleteMutation = useDeleteOwnersMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeleteConfirmOpen(false);
		},
	});

	const isBusy = bulkUpdateMutation.isPending || deleteMutation.isPending;

	const applyBulkPatch = (
		patch: Partial<OwnerFormData>,
		successMessage: string,
	) => {
		if (selectedOwners.length === 0) return;
		bulkUpdateMutation.mutate({
			items: selectedOwners.map((owner) => ({
				id: String(owner.id),
				payload: ownerRecordToFormData(owner, patch),
			})),
			successMessage,
		});
	};

	const handleExportSelected = () => {
		if (selectedOwners.length === 0) return;
		downloadOwnersCsv(selectedOwners);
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
				entityName="owner"
			>
				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformOwnerEdit]}>
					<Button
						variant="outline"
						size="sm"
						disabled={isBusy}
						onClick={() =>
							applyBulkPatch(
								{ status: "active" },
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
					permissions={[PLATFORM_PERMISSIONS.PlatformOwnerDelete]}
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
						{ status: "inactive" },
						`Deactivated ${count} ${plural}.`,
					)
				}
				isLoading={bulkUpdateMutation.isPending}
				disabled={count === 0}
				title="Deactivate selected owners"
				desc={`Are you sure you want to deactivate ${count} selected ${plural}? Deactivated owners cannot sign in until reactivated.`}
				confirmText="Deactivate selected"
			/>

			<ConfirmDialog
				open={deleteConfirmOpen}
				onOpenChange={setDeleteConfirmOpen}
				handleConfirm={() => deleteMutation.mutate(selectedIds)}
				isLoading={deleteMutation.isPending}
				disabled={selectedIds.length === 0}
				title="Delete selected owners"
				desc={`Are you sure you want to delete ${selectedIds.length} selected ${plural}? This cannot be undone.`}
				confirmText="Delete selected"
				destructive
			/>
		</>
	);
}
