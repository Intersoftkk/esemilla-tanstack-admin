// #/src/features/owners/data/owner.constant.ts
export const planStatusOptions = [
	{ label: "Draft", value: "draft" },
	{ label: "Active", value: "active" },
	{ label: "Completed", value: "completed" },
	{ label: "Archived", value: "archived" },
];

export const planActiveOptions = [
	{ label: "Active", value: "true" },
	{ label: "Inactive", value: "false" },
];

export const planPricingOptions = [
	{ label: "Free", value: "true" },
	{ label: "Paid", value: "false" },
];

export const billingPeriodOptions = [
	{ label: "Day", value: "day" },
	{ label: "Week", value: "week" },
	{ label: "Month", value: "month" },
	{ label: "Year", value: "year" },
];

export const billingIntervalOptions = [
	{ label: "Every 1", value: "1" },
	{ label: "Every 3", value: "3" },
	{ label: "Every 6", value: "6" },
	{ label: "Every 12", value: "12" },
];

export const planCurrencyOptions = [
	{ label: "USD", value: "USD" },
	{ label: "EUR", value: "EUR" },
	{ label: "GBP", value: "GBP" },
	{ label: "INR", value: "INR" },
	{ label: "AUD", value: "AUD" },
	{ label: "CAD", value: "CAD" },
];

export const planTrialDaysOptions = [
	{ label: "No trial (0d)", value: "0" },
	{ label: "7 days", value: "7" },
	{ label: "14 days", value: "14" },
	{ label: "30 days", value: "30" },
	{ label: "60 days", value: "60" },
	{ label: "90 days", value: "90" },
];
