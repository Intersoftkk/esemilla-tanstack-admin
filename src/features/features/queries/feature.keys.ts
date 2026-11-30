// #/features/features/queries/feature.keys.ts

export const FEATURE_KEYS = {
	all: ["features"] as const,
	/** Key for the feature catalogue list. */
	lists: () => [...FEATURE_KEYS.all, "list"] as const,
};
