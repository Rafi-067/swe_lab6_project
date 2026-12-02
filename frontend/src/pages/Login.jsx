import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/useAuth";

function Login() {
	const navigate = useNavigate();
	const location = useLocation();
	const { login } = useAuth();

	const [form, setForm] = useState({ email: "", password: "" });
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const redirectPath = location.state?.from?.pathname || "/";

	const handleChange = (event) => {
		setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		try {
			await login(form);
			navigate(redirectPath, { replace: true });
		} catch (requestError) {
			setError(
				requestError?.response?.data?.message ||
					requestError?.message ||
					"Unable to connect to the server"
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto flex w-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
				<section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
					<h1 className="text-2xl font-black tracking-tight text-slate-950">Login</h1>
					<p className="mt-1 text-sm text-slate-600">Access your account to place and track orders.</p>

					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<div>
							<label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
								Email
							</label>
							<input
								id="email"
								name="email"
								type="email"
								required
								value={form.email}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
							/>
						</div>

						<div>
							<div className="mb-1 flex items-center justify-between">
								<label htmlFor="password" className="block text-sm font-medium text-slate-700">
									Password
								</label>
								<Link to="/forgot-password" className="text-xs font-semibold text-teal-700 hover:text-teal-800">
									Forgot?
								</Link>
							</div>
							<input
								id="password"
								name="password"
								type="password"
								required
								value={form.password}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
							/>
						</div>

						{error && <p className="text-sm text-red-600">{error}</p>}

						<button
							type="submit"
							disabled={isSubmitting}
							className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
						>
							{isSubmitting ? "Signing in..." : "Login"}
						</button>
					</form>

					<p className="mt-4 text-sm text-slate-600">
						Don&apos;t have an account?{" "}
						<Link to="/signup" className="font-semibold text-teal-700 hover:text-teal-800">
							Create one
						</Link>
					</p>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default Login;
