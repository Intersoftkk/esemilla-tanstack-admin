// #/features/owners/index.tsx
import { Crown } from "lucide-react";

import { PageHeader } from "#/components/page-header.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard";
import { OwnersDialogs } from "#/features/owners/components/owners-dialogs.tsx";
import { OwnersPrimaryButtons } from "#/features/owners/components/owners-primary-buttons.tsx";
import { OwnersTable } from "#/features/owners/components/owners-table.tsx";
import OwnersProvider from "#/features/owners/context/owners-context.tsx";
import type { OwnerSearch } from "#/features/owners/schema/owners-search.schema.ts";
import type { NavigateFn } from "#/hooks/use-table-url-state";

interface OwnersPageProps {
	search: OwnerSearch;
	navigate: NavigateFn;
}

/** Owners page entry point. */
export default function OwnersPage({ search, navigate }: OwnersPageProps) {
	return (
		<OwnersProvider>
			<OwnersPageContent search={search} navigate={navigate} />
		</OwnersProvider>
	);
}

/** Page body rendered inside the owners' provider. */
function OwnersPageContent({ search, navigate }: OwnersPageProps) {
	return (
		<div className="space-y-6">
			<PageHeader
				title="Owners"
				description="Central owner profiles and the tenants they hold."
				icon={Crown}
				iconBgClassName="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-1 ring-primary/15"
				actions={
					<PermissionGuard
						permissions={[PLATFORM_PERMISSIONS.PlatformOwnerCreate]}
					>
						<OwnersPrimaryButtons />
					</PermissionGuard>
				}
			/>

			<OwnersTable search={search} navigate={navigate} />

			<OwnersDialogs />
		</div>
	);
}
