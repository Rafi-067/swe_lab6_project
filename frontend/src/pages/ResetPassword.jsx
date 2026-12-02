import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { resetPassword } from "../services/authService";

function ResetPassword() {
	const navigate = useNavigate();
	const location = useLocation();
	const [form, setForm] = useState({
		email: location.state?.email || "",
		resetToken: location.state?.resetToken || "",
		newPassword: "",
		confirmPassword: ""
	});
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange = (event) => {
		setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setSuccess("");

		if (form.newPassword !== form.confirmPassword) {
			setError("Passwords do not match");
			return;
		}

		if (form.newPassword.length < 6) {
			setError("Password must be at least 6 characters");
			return;
		}

		setIsSubmitting(true);

		try {
			await resetPassword(form.email, form.resetToken, form.newPassword);
			setSuccess("Password reset successful! Redirecting to login...");
			setTimeout(() => {
				navigate("/login", { replace: true });
			}, 2000);
		} catch (requestError) {
			setError(
				requestError?.response?.data?.message ||
					requestError?.message ||
					"Unable to reset password"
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
					<h1 className="text-2xl font-black tracking-tight text-slate-950">Reset Password</h1>
					<p className="mt-1 text-sm text-slate-600">Enter your reset code and new password.</p>

					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<div>
							<label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
								Email
							</label>
							<input
								id="email"
								type="email"
								required
								name="email"
								value={form.email}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
								placeholder="your@email.com"
							/>
						</div>

						<div>
							<label htmlFor="resetToken" className="mb-1 block text-sm font-medium text-slate-700">
								Reset Code
							</label>
							<input
								id="resetToken"
								type="text"
								required
								name="resetToken"
								value={form.resetToken}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400 uppercase"
								placeholder="Enter reset code"
							/>
						</div>

						<div>
							<label htmlFor="newPassword" className="mb-1 block text-sm font-medium text-slate-700">
								New Password
							</label>
							<input
								id="newPassword"
								type="password"
								required
								name="newPassword"
								value={form.newPassword}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
								placeholder="At least 6 characters"
							/>
						</div>

						<div>
							<label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-slate-700">
								Confirm Password
							</label>
							<input
								id="confirmPassword"
								type="password"
								required
								name="confirmPassword"
								value={form.confirmPassword}
								onChange={handleChange}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
								placeholder="Confirm new password"
							/>
						</div>

						{error && <p className="text-sm text-red-600">{error}</p>}
						{success && <p className="text-sm text-green-600">{success}</p>}

						<button
							type="submit"
							disabled={isSubmitting}
							className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
						>
							{isSubmitting ? "Resetting..." : "Reset Password"}
						</button>
					</form>

					<p className="mt-4 text-sm text-slate-600">
						<Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
							Back to Login
						</Link>
					</p>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default ResetPassword;
