import { createFileRoute } from "@tanstack/react-router";
import { Onboarding } from "#/features/schools/onboarding.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/schools_/new")({
	head: () => pageHead("Onboard a school"),
	component: Onboarding,
});
