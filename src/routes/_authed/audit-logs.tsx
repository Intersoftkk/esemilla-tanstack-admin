import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/audit-logs";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/audit-logs")({
	head: () =>
		pageHead("Audit Log", "Every platform action and who performed it."),
	component: Index,
});
