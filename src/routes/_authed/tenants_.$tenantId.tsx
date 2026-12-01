// #/routes/_authed/tenants_.$tenantId.tsx
import { createFileRoute } from "@tanstack/react-router";
import { TenantDetailPage } from "#/features/tenants/tenant-detail-page.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/tenants_/$tenantId")({
	head: () => pageHead("Tenant"),
	component: TenantDetailRoute,
});

function TenantDetailRoute() {
	const { tenantId } = Route.useParams();
	return <TenantDetailPage tenantId={tenantId} />;
}
