import { createFileRoute } from "@tanstack/react-router";
import { Index } from "#/features/admins";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/admins")({
	head: () => pageHead("Admins", "Platform team members with console access."),
	component: Index,
});
