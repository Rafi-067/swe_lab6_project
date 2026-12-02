import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/useAuth";

function Signup() {
	const navigate = useNavigate();
	const { signup } = useAuth();

	const [form, setForm] = useState({
		name: "",
		email: "",
		password: "",
		address: "",
		phone: ""
	});
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange = (event) => {
		const { name, value } = event.target;
		setForm((current) => ({ ...current, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		try {
			await signup(form);
			navigate("/", { replace: true });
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
					<h1 className="text-2xl font-black tracking-tight text-slate-950">Create Account</h1>
					<p className="mt-1 text-sm text-slate-600">Sign up to place orders and track deliveries.</p>

					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<input
							name="name"
							placeholder="Full name"
							required
							value={form.name}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="email"
							type="email"
							placeholder="Email"
							required
							value={form.email}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="password"
							type="password"
							placeholder="Password"
							required
							value={form.password}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="address"
							placeholder="Address (optional)"
							value={form.address}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="phone"
							placeholder="Phone (optional)"
							value={form.phone}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>

						{error && <p className="text-sm text-red-600">{error}</p>}

						<button
							type="submit"
							disabled={isSubmitting}
							className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
						>
							{isSubmitting ? "Creating account..." : "Sign up"}
						</button>
					</form>

					<p className="mt-4 text-sm text-slate-600">
						Already have an account?{" "}
						<Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
							Login
						</Link>
					</p>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default Signup;
