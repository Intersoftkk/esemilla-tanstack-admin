// #/routes/_authed/tenants.tsx
import { createFileRoute } from "@tanstack/react-router";
import TenantsPage from "#/features/tenants/index.tsx";
import { tenantSearchSchema } from "#/features/tenants/schema/tenants-search.schema.ts";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/tenants")({
	head: () => pageHead("Tenants"),
	validateSearch: tenantSearchSchema,
	component: TenantsPage,
});
