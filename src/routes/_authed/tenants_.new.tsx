// #/routes/_authed/tenants_.new.tsx
import { createFileRoute } from "@tanstack/react-router";
import { Create } from "#/features/tenants/create.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/tenants_/new")({
	head: () => pageHead("Create a tenant"),
	component: Create,
});
