// #/features/admins/components/admins-bulk-actions.tsx

import type { Table } from "@tanstack/react-table";
import { CheckCircle2, CircleOff, Download, Trash2 } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "#/components/confirm-dialog.tsx";
import { DataTableBulkActions } from "#/components/datatable/data-table-bulk-actions.tsx";
import { Button } from "#/components/ui/button.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import type { adminsTableFeatures } from "#/features/admins/config/admins.config.ts";
import {
	useBulkUpdateAdminsMutation,
	useDeleteAdminsMutation,
} from "#/features/admins/queries/admin.queries.ts";
import type { AdminFormData } from "#/features/admins/schema/admins-form.schema.ts";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import {
	adminRecordToFormData,
	downloadAdminsCsv,
} from "#/features/admins/utils/admins.utils.ts";

interface AdminsBulkActionsProps {
	table: Table<typeof adminsTableFeatures, AdminRecord>;
}

/** Floating bulk actions toolbar shown when admin rows are selected. */
export function AdminsBulkActions({ table }: AdminsBulkActionsProps) {
	const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
	const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

	const selectedAdmins = (table
		.getSelectedRowModel?.()
		.rows.map((row) => row.original as AdminRecord) ?? []) as AdminRecord[];

	const selectedIds = selectedAdmins.map((admin) => String(admin.id));
	const count = selectedAdmins.length;
	const plural = count === 1 ? "admin" : "admins";

	const bulkUpdateMutation = useBulkUpdateAdminsMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeactivateConfirmOpen(false);
		},
	});

	const deleteMutation = useDeleteAdminsMutation({
		onSuccess: () => {
			table.resetRowSelection?.();
			setDeleteConfirmOpen(false);
		},
	});

	const isBusy = bulkUpdateMutation.isPending || deleteMutation.isPending;

	const applyBulkPatch = (
		patch: Partial<AdminFormData>,
		successMessage: string,
	) => {
		if (selectedAdmins.length === 0) return;
		bulkUpdateMutation.mutate({
			items: selectedAdmins.map((admin) => ({
				id: String(admin.id),
				payload: adminRecordToFormData(admin, patch),
			})),
			successMessage,
		});
	};

	const handleExportSelected = () => {
		if (selectedAdmins.length === 0) return;
		downloadAdminsCsv(selectedAdmins);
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
				entityName="admin"
			>
				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformAdminEdit]}>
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
					permissions={[PLATFORM_PERMISSIONS.PlatformAdminDelete]}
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
				title="Deactivate selected admins"
				desc={`Are you sure you want to deactivate ${count} selected ${plural}? Deactivated admins cannot sign in to the console until reactivated.`}
				confirmText="Deactivate selected"
			/>

			<ConfirmDialog
				open={deleteConfirmOpen}
				onOpenChange={setDeleteConfirmOpen}
				handleConfirm={() => deleteMutation.mutate(selectedIds)}
				isLoading={deleteMutation.isPending}
				disabled={selectedIds.length === 0}
				title="Delete selected admins"
				desc={`Are you sure you want to delete ${selectedIds.length} selected ${plural}? This cannot be undone.`}
				confirmText="Delete selected"
				destructive
			/>
		</>
	);
}
