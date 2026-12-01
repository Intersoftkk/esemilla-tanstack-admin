import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/settings";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/settings")({
	head: () => pageHead("Settings"),
	component: Index,
});
