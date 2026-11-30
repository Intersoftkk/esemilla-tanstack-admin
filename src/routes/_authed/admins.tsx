// #/routes/_authed/admins.tsx
import { createFileRoute } from "@tanstack/react-router";
import AdminsPage from "#/features/admins";
import { adminSearchSchema } from "#/features/admins/schema/admins-search.schema.ts";
import type { NavigateFn } from "#/hooks/use-table-url-state";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/admins")({
	head: () => pageHead("Admins", "Platform team members with console access."),
	validateSearch: adminSearchSchema,
	component: AdminsRoute,
});

/** Route component for the admins page. */
function AdminsRoute() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate() as unknown as NavigateFn;

	return <AdminsPage search={search} navigate={navigate} />;
}
