import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/feature-usage";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/feature-usage")({
	head: () =>
		pageHead("Feature Usage", "Consumption of each plan feature per tenant."),
	component: Index,
});
