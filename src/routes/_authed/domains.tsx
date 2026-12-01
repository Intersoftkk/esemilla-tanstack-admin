import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/domains";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/domains")({
	head: () => pageHead("Domains", "Custom hostnames attached to tenants."),
	component: Index,
});
