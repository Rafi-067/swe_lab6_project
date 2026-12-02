import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/useAuth";

function Profile() {
	const navigate = useNavigate();
	const { user, updateProfile, logout } = useAuth();
	const [form, setForm] = useState({
		name: user?.name || "",
		address: user?.address || "",
		phone: user?.phone || ""
	});
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	const handleChange = (event) => {
		setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setMessage("");
		setError("");
		setIsSaving(true);

		try {
			await updateProfile(form);
			setMessage("Profile updated successfully.");
		} catch (requestError) {
			setError(requestError?.response?.data?.message || "Failed to update profile");
		} finally {
			setIsSaving(false);
		}
	};

	const handleLogout = async () => {
		await logout();
		navigate("/login", { replace: true });
	};

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
					<h1 className="text-3xl font-black tracking-tight text-slate-950">Profile</h1>
					<p className="mt-1 text-sm text-slate-600">Manage your account details.</p>

					<div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
						<p><span className="font-semibold">Email:</span> {user?.email}</p>
					</div>

					<form className="mt-5 space-y-4" onSubmit={handleSubmit}>
						<input
							name="name"
							placeholder="Full name"
							value={form.name}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="address"
							placeholder="Address"
							value={form.address}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>
						<input
							name="phone"
							placeholder="Phone"
							value={form.phone}
							onChange={handleChange}
							className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
						/>

						{message && <p className="text-sm text-green-700">{message}</p>}
						{error && <p className="text-sm text-red-600">{error}</p>}

						<button
							type="submit"
							disabled={isSaving}
							className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
						>
							{isSaving ? "Saving..." : "Save changes"}
						</button>
					</form>

					<button
						type="button"
						onClick={handleLogout}
						className="mt-4 w-full rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
					>
						Logout
					</button>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default Profile;
