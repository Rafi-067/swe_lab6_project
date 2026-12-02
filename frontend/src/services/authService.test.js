import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
	default: {
		get: vi.fn(),
		post: vi.fn(),
		put: vi.fn()
	}
}));

import api from "./api";
import {
	forgotPassword,
	getMe,
	login,
	logout,
	resetPassword,
	signup,
	updateProfile
} from "./authService";

describe("authentication API service", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("sends signup and login payloads and returns response data", async () => {
		const signupPayload = { name: "Sam", email: "sam@example.test" };
		const loginPayload = { email: "sam@example.test", password: "secret" };
		api.post.mockResolvedValueOnce({ data: { id: "user-1" } });
		api.post.mockResolvedValueOnce({ data: { token: "token-1" } });

		await expect(signup(signupPayload)).resolves.toEqual({ id: "user-1" });
		await expect(login(loginPayload)).resolves.toEqual({ token: "token-1" });

		expect(api.post).toHaveBeenNthCalledWith(1, "/auth/signup", signupPayload);
		expect(api.post).toHaveBeenNthCalledWith(2, "/auth/login", loginPayload);
	});

	it("logs out and reads or updates the current profile", async () => {
		const profile = { id: "user-1", name: "Sam" };
		api.post.mockResolvedValueOnce({ data: { message: "Logged out" } });
		api.get.mockResolvedValueOnce({ data: profile });
		api.put.mockResolvedValueOnce({ data: { ...profile, name: "Sam Lee" } });

		await expect(logout()).resolves.toEqual({ message: "Logged out" });
		await expect(getMe()).resolves.toEqual(profile);
		await expect(updateProfile({ name: "Sam Lee" })).resolves.toEqual({
			...profile,
			name: "Sam Lee"
		});

		expect(api.post).toHaveBeenCalledWith("/auth/logout");
		expect(api.get).toHaveBeenCalledWith("/auth/me");
		expect(api.put).toHaveBeenCalledWith("/auth/me", { name: "Sam Lee" });
	});

	it("sends password recovery and reset requests", async () => {
		api.post.mockResolvedValue({ data: { message: "Request accepted" } });

		await expect(forgotPassword("sam@example.test")).resolves.toEqual({
			message: "Request accepted"
		});
		await expect(
			resetPassword("sam@example.test", "reset-1", "new-secret")
		).resolves.toEqual({ message: "Request accepted" });

		expect(api.post).toHaveBeenNthCalledWith(1, "/auth/forgot-password", {
			email: "sam@example.test"
		});
		expect(api.post).toHaveBeenNthCalledWith(2, "/auth/reset-password", {
			email: "sam@example.test",
			resetToken: "reset-1",
			newPassword: "new-secret"
		});
	});

	it("propagates API errors to the caller", async () => {
		const error = new Error("Request failed");
		api.post.mockRejectedValue(error);

		await expect(login({ email: "sam@example.test" })).rejects.toBe(error);
	});
});
