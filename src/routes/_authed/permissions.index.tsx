// #/routes/_authed/permissions.index.tsx
import { createFileRoute } from "@tanstack/react-router";

import RolePermissionsPage from "#/features/permissions/index.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/permissions/")({
	head: () => pageHead("Role Permissions"),
	component: () => <RolePermissionsPage />,
});
