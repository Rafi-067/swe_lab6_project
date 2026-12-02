import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./themeContextInstance";
const STORAGE_KEY = "themePreference";

function getInitialTheme() {
	if (typeof window === "undefined") {
		return "system";
	}

	return localStorage.getItem(STORAGE_KEY) || "system";
}

function resolveTheme(theme) {
	if (theme !== "system") {
		return theme;
	}

	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }) {
	const [theme, setTheme] = useState(getInitialTheme);
	const [resolvedTheme, setResolvedTheme] = useState(() => {
		if (typeof window === "undefined") {
			return "light";
		}

		return resolveTheme(getInitialTheme());
	});

	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");

		function applyTheme(nextTheme) {
			const nextResolvedTheme = nextTheme === "system" ? (media.matches ? "dark" : "light") : nextTheme;
			document.documentElement.classList.toggle("dark", nextResolvedTheme === "dark");
			document.documentElement.dataset.theme = nextResolvedTheme;
			setResolvedTheme(nextResolvedTheme);
		}

		applyTheme(theme);

		if (theme === "system") {
			const handleChange = () => applyTheme("system");
			media.addEventListener("change", handleChange);
			return () => media.removeEventListener("change", handleChange);
		}
	}, [theme]);

	const updateTheme = useCallback((nextTheme) => {
		setTheme(nextTheme);

		if (nextTheme === "system") {
			localStorage.removeItem(STORAGE_KEY);
			return;
		}

		localStorage.setItem(STORAGE_KEY, nextTheme);
	}, []);

	const toggleTheme = useCallback(() => {
		updateTheme(resolvedTheme === "dark" ? "light" : "dark");
	}, [resolvedTheme, updateTheme]);

	const value = useMemo(
		() => ({
			theme,
			resolvedTheme,
			isDark: resolvedTheme === "dark",
			setTheme: updateTheme,
			toggleTheme
		}),
		[theme, resolvedTheme, updateTheme, toggleTheme]
	);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
