// #/routes/_authed/tenants_.new.tsx
import { createFileRoute } from "@tanstack/react-router";
import { TenantCreatePage } from "#/features/tenants/tenant-create-page.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/tenants_/new")({
	head: () => pageHead("Create a tenant"),
	component: TenantCreatePage,
});
