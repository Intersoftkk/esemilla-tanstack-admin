// #/features/tenants/components/tenant-detail-danger-zone.tsx
import {
	AlertTriangle,
	Archive,
	PauseCircle,
	PlayCircle,
	Trash2,
} from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "#/components/confirm-dialog.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card.tsx";
import {
	useDeleteTenantMutation,
	useUpdateTenantStatusMutation,
} from "#/features/tenants/queries/tenant.queries.ts";
import type {
	TenantRecord,
	TenantStatus,
} from "#/features/tenants/types/tenants.type.ts";

interface TenantDetailDangerZoneProps {
	tenant: TenantRecord;
	onDeleted: () => void;
}

export function TenantDetailDangerZone({
	tenant,
	onDeleted,
}: TenantDetailDangerZoneProps) {
	const [pendingStatus, setPendingStatus] = useState<TenantStatus | null>(null);
	const [deleteOpen, setDeleteOpen] = useState(false);

	const statusMutation = useUpdateTenantStatusMutation();
	const deleteMutation = useDeleteTenantMutation();

	return (
		<div className="space-y-4">
			<Card className="border-destructive/30 shadow-xs">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-base text-destructive">
						<AlertTriangle className="h-4 w-4" />
						Lifecycle & danger zone
					</CardTitle>
					<CardDescription>
						Control workspace availability or permanently remove this tenant.
					</CardDescription>
				</CardHeader>

				<CardContent className="divide-y p-0">
					{tenant.status !== "active" && (
						<div className="flex flex-wrap items-center justify-between gap-3 p-4">
							<div>
								<p className="text-sm font-medium">Activate workspace</p>
								<p className="text-xs text-muted-foreground">
									Allow users of this tenant to sign in immediately.
								</p>
							</div>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setPendingStatus("active")}
							>
								<PlayCircle className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
								Activate
							</Button>
						</div>
					)}

					{tenant.status !== "suspended" && (
						<div className="flex flex-wrap items-center justify-between gap-3 p-4">
							<div>
								<p className="text-sm font-medium">Suspend workspace access</p>
								<p className="text-xs text-muted-foreground">
									Temporarily lock logins while preserving all tenant data.
								</p>
							</div>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setPendingStatus("suspended")}
							>
								<PauseCircle className="mr-1.5 h-3.5 w-3.5 text-amber-600" />
								Suspend
							</Button>
						</div>
					)}

					{tenant.status !== "archived" && (
						<div className="flex flex-wrap items-center justify-between gap-3 p-4">
							<div>
								<p className="text-sm font-medium">Archive workspace</p>
								<p className="text-xs text-muted-foreground">
									Move to read-only archive and hide from active workspaces.
								</p>
							</div>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setPendingStatus("archived")}
							>
								<Archive className="mr-1.5 h-3.5 w-3.5" />
								Archive
							</Button>
						</div>
					)}

					<div className="flex flex-wrap items-center justify-between gap-3 p-4">
						<div>
							<p className="text-sm font-medium text-destructive">
								Delete tenant permanently
							</p>
							<p className="text-xs text-muted-foreground">
								Removes the workspace and its configuration.
							</p>
						</div>
						<Button
							variant="destructive"
							size="sm"
							onClick={() => setDeleteOpen(true)}
						>
							<Trash2 className="mr-1.5 h-3.5 w-3.5" />
							Delete tenant
						</Button>
					</div>
				</CardContent>
			</Card>

			<ConfirmDialog
				open={Boolean(pendingStatus)}
				onOpenChange={(open) => {
					if (!open) setPendingStatus(null);
				}}
				title={`Set tenant status to ${pendingStatus ?? ""}?`}
				desc={`This updates "${tenant.name}" immediately.`}
				confirmText="Confirm status change"
				destructive={
					pendingStatus === "suspended" || pendingStatus === "archived"
				}
				isLoading={statusMutation.isPending}
				handleConfirm={() => {
					if (!pendingStatus) return;
					statusMutation.mutate(
						{ id: tenant.id, status: pendingStatus },
						{ onSuccess: () => setPendingStatus(null) },
					);
				}}
			/>

			<ConfirmDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title="Delete tenant workspace?"
				desc={`"${tenant.name}" and its configuration will be permanently deleted. This action cannot be undone.`}
				confirmText="Delete permanently"
				destructive
				isLoading={deleteMutation.isPending}
				handleConfirm={() => {
					deleteMutation.mutate(tenant.id, {
						onSuccess: () => {
							setDeleteOpen(false);
							onDeleted();
						},
					});
				}}
			/>
		</div>
	);
}
