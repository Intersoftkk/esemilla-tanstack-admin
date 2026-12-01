import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/dashboard";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/dashboard")({
	head: () => pageHead("Dashboard"),
	component: Index,
});
