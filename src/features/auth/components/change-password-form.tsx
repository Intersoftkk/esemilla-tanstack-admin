import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, Loader, Lock } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { InputField } from "#/components/fields/input-field.tsx";
import { Button } from "#/components/ui/button";
import { PasswordStrength } from "#/features/auth/components/password-strength.tsx";
import {
	changePasswordSchema,
	type ChangePasswordFormData,
} from "#/features/auth/schema/change-password.schema";
import { changePasswordFn } from "#/features/auth/server/auth.functions";
import { cn } from "#/lib/utils";

const FIELDS = [
	{
		name: "currentPassword",
		label: "Current password",
		autoComplete: "current-password",
		serverKey: "current_password",
	},
	{
		name: "newPassword",
		label: "New password",
		autoComplete: "new-password",
		serverKey: "password",
	},
	{
		name: "confirmPassword",
		label: "Confirm new password",
		autoComplete: "new-password",
		serverKey: "password_confirmation",
	},
] as const;

type FieldName = (typeof FIELDS)[number]["name"];

export function ChangePasswordForm() {
	const changePassword = useServerFn(changePasswordFn);
	const [visible, setVisible] = useState<Record<FieldName, boolean>>({
		currentPassword: false,
		newPassword: false,
		confirmPassword: false,
	});
	const form = useForm<ChangePasswordFormData>({
		defaultValues: {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},
		resolver: zodResolver(changePasswordSchema),
	});
	const newPassword = useWatch({ control: form.control, name: "newPassword" });

	const onSubmit = form.handleSubmit(async (value) => {
		try {
			await changePassword({ data: value });
			toast.success("Password changed successfully.");
			form.reset();
		} catch (error: unknown) {
			const err = error as {
				message?: string;
				errors?: Record<string, string[]>;
			};
			for (const field of FIELDS) {
				const message = err.errors?.[field.serverKey]?.[0];
				if (message) {
					form.setError(field.name, { type: "server", message });
				}
			}
			form.setError("root.server", {
				type: "server",
				message: err.message || "Password change failed. Please try again.",
			});
		}
	});

	return (
		<form className="space-y-5" onSubmit={onSubmit}>
			{form.formState.errors.root?.server?.message ? (
				<div className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
					{form.formState.errors.root.server.message}
				</div>
			) : null}

			{FIELDS.map((field) => {
				const shown = visible[field.name];
				return (
					<div key={field.name} className="space-y-2">
						<InputField
							control={form.control}
							name={field.name}
							label={field.label}
							required
							type={shown ? "text" : "password"}
							autoComplete={field.autoComplete}
							placeholder="********"
							leftIcon={Lock}
							inputClassName="pr-10"
							rightElement={
								<button
									type="button"
									tabIndex={-1}
									className={cn(
										"absolute top-0 right-0 flex h-full items-center px-3 text-muted-foreground",
										"hover:text-foreground",
									)}
									aria-label={shown ? "Hide password" : "Show password"}
									onClick={() =>
										setVisible((previous) => ({
											...previous,
											[field.name]: !previous[field.name],
										}))
									}
								>
									{shown ? (
										<EyeOff className="h-4 w-4" aria-hidden="true" />
									) : (
										<Eye className="h-4 w-4" aria-hidden="true" />
									)}
								</button>
							}
						/>
						{field.name === "newPassword" ? (
							<PasswordStrength password={newPassword ?? ""} />
						) : null}
					</div>
				);
			})}

			<Button
				type="submit"
				className="w-full"
				disabled={form.formState.isSubmitting}
			>
				{form.formState.isSubmitting ? (
					<>
						<Loader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
						Changing password...
					</>
				) : (
					"Change password"
				)}
			</Button>
		</form>
	);
}
