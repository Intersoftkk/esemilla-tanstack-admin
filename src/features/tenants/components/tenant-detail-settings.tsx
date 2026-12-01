// #/features/tenants/components/tenant-detail-settings.tsx
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card.tsx";
import { TenantForm } from "#/features/tenants/components/tenant-form.tsx";
import { useUpdateTenantMutation } from "#/features/tenants/queries/tenant.queries.ts";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";

export function TenantDetailSettings({ tenant }: { tenant: TenantRecord }) {
	const update = useUpdateTenantMutation();

	return (
		<Card className="max-w-2xl shadow-xs">
			<CardHeader>
				<CardTitle className="text-base">Workspace settings</CardTitle>
				<CardDescription>
					Update the tenant name, slug, owner, and access status.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<TenantForm
					key={tenant.id}
					tenant={tenant}
					submitLabel="Save changes"
					busy={update.isPending}
					onSubmit={(payload) => update.mutate({ id: tenant.id, payload })}
				/>
			</CardContent>
		</Card>
	);
}
