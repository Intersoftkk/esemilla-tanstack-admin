import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/security";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/security/")({
	head: () =>
		pageHead("Security", "Authentication policies, SSO and audit trail"),
	component: Index,
});
