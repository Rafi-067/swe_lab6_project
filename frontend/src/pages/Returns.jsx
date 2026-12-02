import { useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { createReturnRequest, fetchMyReturns } from "../services/returnService";
import { fetchMyOrders } from "../services/orderService";

function Returns() {
	const [orders, setOrders] = useState([]);
	const [returns, setReturns] = useState([]);
	const [selectedOrderId, setSelectedOrderId] = useState("");
	const [reason, setReason] = useState("");
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		Promise.all([fetchMyOrders(), fetchMyReturns()])
			.then(([ordersResponse, returnsResponse]) => {
				setOrders(ordersResponse.orders || []);
				setReturns(returnsResponse.returnRequests || []);
			})
			.catch((requestError) => {
				setError(requestError?.response?.data?.message || "Failed to load return data");
			});
	}, []);

	const handleSubmit = async (event) => {
		event.preventDefault();
		setMessage("");
		setError("");

		try {
			const response = await createReturnRequest({ orderId: selectedOrderId, reason });
			setReturns((current) => [response.returnRequest, ...current]);
			setReason("");
			setSelectedOrderId("");
			setMessage("Return request submitted.");
		} catch (requestError) {
			setError(requestError?.response?.data?.message || "Failed to create return request");
		}
	};

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<h1 className="text-3xl font-black tracking-tight text-slate-950">Returns</h1>
				<p className="mt-1 text-sm text-slate-600">Create and track your return requests.</p>

				<section className="mt-6 grid gap-6 lg:grid-cols-2">
					<article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
						<h2 className="text-lg font-bold text-slate-900">Create Return Request</h2>
						<form className="mt-4 space-y-3" onSubmit={handleSubmit}>
							<select
								value={selectedOrderId}
								onChange={(event) => setSelectedOrderId(event.target.value)}
								required
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
							>
								<option value="">Select an order</option>
								{orders.filter((order) => order.status === "DELIVERED").map((order) => (
									<option key={order.id} value={order.id}>
										{order.id} - ${Number(order.totalPrice).toFixed(2)}
									</option>
								))}
							</select>

							<textarea
								value={reason}
								onChange={(event) => setReason(event.target.value)}
								required
								rows={4}
								placeholder="Why do you want to return this order?"
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
							/>

							{message && <p className="text-sm text-green-700">{message}</p>}
							{error && <p className="text-sm text-red-600">{error}</p>}

							<button
								type="submit"
								className="w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
							>
								Submit request
							</button>
						</form>
					</article>

					<article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
						<h2 className="text-lg font-bold text-slate-900">My Return Requests</h2>

						<div className="mt-4 space-y-3">
							{returns.length === 0 ? (
								<p className="text-sm text-slate-600">No return requests yet.</p>
							) : (
								returns.map((item) => (
									<div key={item.id} className="rounded-xl border border-slate-200 p-3">
										<p className="text-xs font-semibold uppercase text-slate-500">Order</p>
										<p className="text-sm font-medium text-slate-900">{item.orderId}</p>
										<p className="mt-1 text-sm text-slate-600">{item.reason}</p>
										<p className="mt-2 text-xs font-semibold text-teal-700">Status: {item.status}</p>
									</div>
								))
							)}
						</div>
					</article>
				</section>
			</main>
			<Footer />
		</div>
	);
}

export default Returns;
