import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { forgotPassword } from "../services/authService";

function ForgotPassword() {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setSuccess("");
		setIsSubmitting(true);

		try {
			const response = await forgotPassword(email);
			setSuccess(response.message || "If your email exists, a reset code has been sent");
			setEmail("");
			// Optionally navigate to reset password page
			if (response.resetToken) {
				navigate("/reset-password", { state: { email, resetToken: response.resetToken } });
			}
		} catch (requestError) {
			setError(
				requestError?.response?.data?.message ||
					requestError?.message ||
					"Unable to process your request"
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
					<h1 className="text-2xl font-black tracking-tight text-slate-950">Forgot Password?</h1>
					<p className="mt-1 text-sm text-slate-600">Enter your email to receive a password reset code.</p>
					<p className="mt-1 text-xs text-slate-500">
						If you already have a reset code, you can go directly to the reset page.
					</p>

					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<div>
							<label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
								Email
							</label>
							<input
								id="email"
								type="email"
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
								placeholder="your@email.com"
							/>
						</div>

						{error && <p className="text-sm text-red-600">{error}</p>}
						{success && <p className="text-sm text-green-600">{success}</p>}

						<button
							type="submit"
							disabled={isSubmitting}
							className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
						>
							{isSubmitting ? "Sending..." : "Send Reset Code"}
						</button>
					</form>

					<p className="mt-4 text-sm text-slate-600">
						Remember your password?{" "}
						<Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
							Login
						</Link>
					</p>
					<p className="mt-2 text-sm text-slate-600">
						Already have a code?{" "}
						<Link to="/reset-password" className="font-semibold text-teal-700 hover:text-teal-800">
							Reset Password
						</Link>
					</p>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default ForgotPassword;
