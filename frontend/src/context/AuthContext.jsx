import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./authContextInstance";
import {
	getMe,
	login as loginRequest,
	logout as logoutRequest,
	signup as signupRequest,
	updateProfile as updateProfileRequest
} from "../services/authService";

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem("authToken")));

	useEffect(() => {
		const token = localStorage.getItem("authToken");

		if (!token) {
			return;
		}

		getMe()
			.then((response) => {
				setUser(response.user);
			})
			.catch(() => {
				localStorage.removeItem("authToken");
				setUser(null);
			})
			.finally(() => setIsLoading(false));
	}, []);

	const login = useCallback(async (credentials) => {
		const response = await loginRequest(credentials);
		localStorage.setItem("authToken", response.token);
		setUser(response.user);
		return response;
	}, []);

	const signup = useCallback(async (payload) => {
		const response = await signupRequest(payload);
		localStorage.setItem("authToken", response.token);
		setUser(response.user);
		return response;
	}, []);

	const logout = useCallback(async () => {
		try {
			await logoutRequest();
		} catch {
			// Ignore logout API errors and always clear local state.
		}

		localStorage.removeItem("authToken");
		setUser(null);
	}, []);

	const updateProfile = useCallback(async (payload) => {
		const response = await updateProfileRequest(payload);
		setUser(response.user);
		return response;
	}, []);

	const value = useMemo(
		() => ({
			user,
			isAuthenticated: Boolean(user),
			isLoading,
			login,
			signup,
			logout,
			updateProfile
		}),
		[user, isLoading, login, signup, logout, updateProfile]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
