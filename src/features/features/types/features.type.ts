// #/features/features/types/features.type.ts

/** A feature from the shared catalogue (`/admin/features`). */
export interface FeatureRecord {
	id: string;
	name: string;
	code?: string | null;
	description?: string | null;
}
