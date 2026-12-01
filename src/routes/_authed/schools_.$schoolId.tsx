import { createFileRoute } from "@tanstack/react-router";
import { Detail } from "#/features/schools/detail.tsx";
import { pageHead } from "#/lib/head";

export const Route = createFileRoute("/_authed/schools_/$schoolId")({
	head: () => pageHead("School"),
	component: SchoolDetailRoute,
});

function SchoolDetailRoute() {
	const { schoolId } = Route.useParams();
	return <Detail schoolId={schoolId} />;
}
