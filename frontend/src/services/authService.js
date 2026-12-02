import api from "./api";

export async function signup(payload) {
	const { data } = await api.post("/auth/signup", payload);
	return data;
}

export async function login(payload) {
	const { data } = await api.post("/auth/login", payload);
	return data;
}

export async function logout() {
	const { data } = await api.post("/auth/logout");
	return data;
}

export async function getMe() {
	const { data } = await api.get("/auth/me");
	return data;
}

export async function updateProfile(payload) {
	const { data } = await api.put("/auth/me", payload);
	return data;
}

export async function forgotPassword(email) {
	const { data } = await api.post("/auth/forgot-password", { email });
	return data;
}

export async function resetPassword(email, resetToken, newPassword) {
	const { data } = await api.post("/auth/reset-password", {
		email,
		resetToken,
		newPassword
	});
	return data;
}

