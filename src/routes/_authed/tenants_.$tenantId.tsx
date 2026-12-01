// #/routes/_authed/tenants_.$tenantId.tsx
import { createFileRoute } from "@tanstack/react-router";
import { Detail } from "#/features/tenants/detail.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/tenants_/$tenantId")({
	head: () => pageHead("Tenant"),
	component: TenantDetailRoute,
});

function TenantDetailRoute() {
	const { tenantId } = Route.useParams();
	return <Detail tenantId={tenantId} />;
}
