import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import { useTenants } from "#/features/tenants/context/tenants-context.tsx";
import { TenantsActionDialog } from "#/features/tenants/components/tenants-action-dialog.tsx";
import { useDeleteTenantMutation } from "#/features/tenants/queries/tenant.queries.ts";
import { Button } from "#/components/ui/button.tsx";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog.tsx";

export function TenantsDialogs() {
	const { open, setOpen, currentRow, setCurrentRow } = useTenants();
	const deletion = useDeleteTenantMutation();
	const close = () => {
		setOpen(null);
		setCurrentRow(null);
	};
	return (
		<>
			<TenantsActionDialog
				open={open === "add"}
				onOpenChange={(value) => setOpen(value ? "add" : null)}
			/>
			{currentRow && (
				<>
					<TenantsActionDialog
						key={`tenant-edit-${currentRow.id}`}
						tenant={currentRow}
						open={open === "edit"}
						onOpenChange={(value) => {
							if (!value) close();
						}}
					/>
					<Dialog
						open={open === "view"}
						onOpenChange={(value) => {
							if (!value) close();
						}}
					>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>{currentRow.name}</DialogTitle>
								<DialogDescription>Tenant workspace details</DialogDescription>
							</DialogHeader>
							<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
								<dt className="text-muted-foreground">ID</dt>
								<dd>{currentRow.id}</dd>
								<dt className="text-muted-foreground">Slug</dt>
								<dd>{currentRow.slug || "—"}</dd>
								<dt className="text-muted-foreground">Status</dt>
								<dd className="capitalize">{currentRow.status}</dd>
								<dt className="text-muted-foreground">Owner</dt>
								<dd>{currentRow.ownerId || "—"}</dd>
								<dt className="text-muted-foreground">Created</dt>
								<dd>
									{currentRow.createdAt
										? new Date(currentRow.createdAt).toLocaleString()
										: "—"}
								</dd>
							</dl>
							<DialogFooter>
								<Button variant="outline" onClick={close}>
									Close
								</Button>
								<PermissionGuard
									permissions={[PLATFORM_PERMISSIONS.PlatformTenantEdit]}
								>
									<Button onClick={() => setOpen("edit")}>Edit tenant</Button>
								</PermissionGuard>
							</DialogFooter>
						</DialogContent>
					</Dialog>
					<Dialog
						open={open === "delete"}
						onOpenChange={(value) => {
							if (!value) close();
						}}
					>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Delete tenant?</DialogTitle>
								<DialogDescription>
									This will permanently delete “{currentRow.name}”. This action
									cannot be undone.
								</DialogDescription>
							</DialogHeader>
							<DialogFooter>
								<Button variant="outline" onClick={close}>
									Cancel
								</Button>
								<Button
									variant="destructive"
									disabled={deletion.isPending}
									onClick={() =>
										deletion.mutate(currentRow.id, { onSuccess: close })
									}
								>
									{deletion.isPending ? "Deleting…" : "Delete tenant"}
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</>
			)}
		</>
	);
}
