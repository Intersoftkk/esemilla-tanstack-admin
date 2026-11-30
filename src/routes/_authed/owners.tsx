// #/routes/_authed/owners.tsx
import { createFileRoute } from "@tanstack/react-router";
import OwnersPage from "#/features/owners";
import { ownerSearchSchema } from "#/features/owners/schema/owners-search.schema.ts";
import type { NavigateFn } from "#/hooks/use-table-url-state";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/owners")({
	head: () =>
		pageHead("Owners", "Central owner profiles and the tenants they hold."),
	validateSearch: ownerSearchSchema,
	component: OwnersRoute,
});

/** Route component for the owners page. */
function OwnersRoute() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate() as unknown as NavigateFn;

	return <OwnersPage search={search} navigate={navigate} />;
}
