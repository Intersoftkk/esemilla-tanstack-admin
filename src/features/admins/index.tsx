// #/features/admins/index.tsx
import { UserCog } from "lucide-react";

import { PageHeader } from "#/components/page-header.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard";
import { AdminsDialogs } from "#/features/admins/components/admins-dialogs.tsx";
import { AdminsPrimaryButtons } from "#/features/admins/components/admins-primary-buttons.tsx";
import { AdminsTable } from "#/features/admins/components/admins-table.tsx";
import AdminsProvider from "#/features/admins/context/admins-context.tsx";
import type { AdminSearch } from "#/features/admins/schema/admins-search.schema.ts";
import type { NavigateFn } from "#/hooks/use-table-url-state";

interface AdminsPageProps {
	search: AdminSearch;
	navigate: NavigateFn;
}

/** Admins page entry point. */
export default function AdminsPage({ search, navigate }: AdminsPageProps) {
	return (
		<AdminsProvider>
			<AdminsPageContent search={search} navigate={navigate} />
		</AdminsProvider>
	);
}

/** Page body rendered inside the admins provider. */
function AdminsPageContent({ search, navigate }: AdminsPageProps) {
	return (
		<div className="space-y-6">
			<PageHeader
				title="Admins"
				description="Central admin accounts and the roles that grant console access."
				icon={UserCog}
				iconBgClassName="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-1 ring-primary/15"
				actions={
					<PermissionGuard
						permissions={[PLATFORM_PERMISSIONS.PlatformAdminCreate]}
					>
						<AdminsPrimaryButtons />
					</PermissionGuard>
				}
			/>

			<AdminsTable search={search} navigate={navigate} />

			<AdminsDialogs />
		</div>
	);
}
