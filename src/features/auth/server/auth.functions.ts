import { createServerFn } from "@tanstack/react-start";
import { changePasswordSchema } from "#/features/auth/schema/change-password.schema";
import { forgotPasswordSchema } from "#/features/auth/schema/forgot-password.schema";
import { otpSchema } from "#/features/auth/schema/otp.schema";
import { resetPasswordSchema } from "#/features/auth/schema/reset-password.schema";
import { signInSchema } from "#/features/auth/schema/sign-in.schema";
import {
	changePasswordRequest,
	fetchSession,
	forgotPasswordRequest,
	loginRequest,
	logoutRequest,
	resetPasswordRequest,
	sendOtpRequest,
	verifyOtpRequest,
} from "#/features/auth/server/auth.server";
import type { User } from "#/features/auth/types/user.type.ts";

/**
 * Returns the currently authenticated user session.
 */
export const getSessionFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<User | null> => {
		return await fetchSession();
	},
);

/**
 * Authenticates the user and starts a session.
 */
export const signInFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => signInSchema.parse(data))
	.handler(async ({ data }): Promise<User | null> => {
		const result = await loginRequest(data);
		return result.user;
	});

/**
 * Ends the current user session.
 */
export const signOutFn = createServerFn({ method: "POST" }).handler(
	async () => {
		return await logoutRequest();
	},
);

/**
 * Requests a password-reset link for the supplied email.
 */
export const forgotPasswordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => forgotPasswordSchema.parse(data))
	.handler(async ({ data }) => {
		return await forgotPasswordRequest(data);
	});

/**
 * Resets the user password using the supplied reset details.
 */
export const resetPasswordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => resetPasswordSchema.parse(data))
	.handler(async ({ data }) => {
		return await resetPasswordRequest(data);
	});

/**
 * Changes the authenticated user password.
 */
export const changePasswordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => changePasswordSchema.parse(data))
	.handler(async ({ data }) => {
		return await changePasswordRequest({
			current_password: data.currentPassword,
			password: data.newPassword,
			password_confirmation: data.confirmPassword,
		});
	});

/**
 * Sends a one-time verification code to the supplied email.
 */
export const sendOtpFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => otpSchema.pick({ email: true }).parse(data))
	.handler(async ({ data }) => {
		return await sendOtpRequest(data.email);
	});

/**
 * Verifies the one-time code for the supplied email.
 */
export const verifyOtpFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => otpSchema.parse(data))
	.handler(async ({ data }) => {
		return await verifyOtpRequest(data.email, data.otp);
	});
