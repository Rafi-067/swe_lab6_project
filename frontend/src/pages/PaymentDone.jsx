import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function PaymentDone() {
	const location = useLocation();
	const [orderId] = useState(() => location.state?.orderId || `ORD-${Date.now()}`);
	const [showDetails, setShowDetails] = useState(false);

	useEffect(() => {
		setTimeout(() => setShowDetails(true), 500);
	}, []);

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-2xl px-4 pb-10 pt-20 sm:px-6 lg:px-8">
				<section className="space-y-6 text-center">
					{/* Success Animation */}
					<div
						className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 transition-all duration-500 ${
							showDetails ? "scale-100" : "scale-0"
						}`}
					>
						<span className="text-5xl">✓</span>
					</div>

					{/* Success Message */}
					<div className={`transition-all duration-500 ${showDetails ? "opacity-100" : "opacity-0"}`}>
						<h1 className="text-4xl font-black text-slate-950">Payment Successful!</h1>
						<p className="mt-2 text-lg text-slate-600">Your order has been confirmed and is being prepared</p>
					</div>

					{/* Order Details Card */}
					<article
						className={`mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg transition-all duration-500 ${
							showDetails ? "opacity-100" : "opacity-0"
						}`}
					>
						<div className="space-y-4">
							<div>
								<p className="text-xs font-semibold uppercase text-slate-500">Order ID</p>
								<p className="text-lg font-bold text-slate-900">{orderId}</p>
							</div>

							<div className="border-t border-b border-slate-200 py-4">
								<p className="text-xs font-semibold uppercase text-slate-500 mb-2">Payment Status</p>
								<div className="flex items-center gap-2">
									<span className="inline-block h-3 w-3 rounded-full bg-green-500"></span>
									<span className="text-sm font-semibold text-green-700">Payment Confirmed</span>
								</div>
							</div>

							<div>
								<p className="text-xs font-semibold uppercase text-slate-500">Next Step</p>
								<p className="text-sm text-slate-600">Your food is being prepared. Track your order below.</p>
							</div>
						</div>
					</article>

					{/* Action Buttons */}
					<div
						className={`flex flex-col gap-3 transition-all duration-500 ${
							showDetails ? "opacity-100" : "opacity-0"
						}`}
					>
						<Link
							to={`/delivery/${orderId}`}
							className="rounded-full bg-teal-700 px-8 py-3 text-center text-base font-semibold text-white transition hover:bg-teal-800"
						>
							Track Your Order
						</Link>
						<Link
							to="/"
							className="rounded-full border border-slate-200 bg-white px-8 py-3 text-center text-base font-semibold text-slate-700 transition hover:bg-slate-50"
						>
							Continue Shopping
						</Link>
					</div>
				</section>
			</main>
			<Footer />
		</>
	);
}

export default PaymentDone;
