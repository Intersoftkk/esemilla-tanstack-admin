import { Building2 } from "lucide-react";
import { PageHeader } from "#/components/page-header.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import { Button } from "#/components/ui/button.tsx";
import { TenantsDialogs } from "#/features/tenants/components/tenants-dialogs.tsx";
import { TenantsTable } from "#/features/tenants/components/tenants-table.tsx";
import TenantsProvider, {
	useTenants,
} from "#/features/tenants/context/tenants-context.tsx";

export default function TenantsPage() {
	return (
		<TenantsProvider>
			<TenantsPageContent />
		</TenantsProvider>
	);
}

function TenantsPageContent() {
	const { setOpen, setCurrentRow } = useTenants();
	return (
		<div className="space-y-6">
			<PageHeader
				title="Tenants"
				description="Manage tenant workspaces and their access status."
				icon={Building2}
				iconBgClassName="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-1 ring-primary/15"
				actions={
					<PermissionGuard
						permissions={[PLATFORM_PERMISSIONS.PlatformTenantCreate]}
					>
						<Button
							onClick={() => {
								setCurrentRow(null);
								setOpen("add");
							}}
						>
							Create tenant
						</Button>
					</PermissionGuard>
				}
			/>
			<TenantsTable />
			<TenantsDialogs />
		</div>
	);
}
