import { useState } from "react";

function PaymentModal({ total, onClose, onConfirm, isProcessingExternal = false }) {
	const [selectedPayment, setSelectedPayment] = useState("");

	const paymentMethods = [
		{
			id: "card",
			name: "Credit/Debit Card",
			icon: "💳",
			description: "Visa, Mastercard, RuPay"
		},
		{
			id: "upi",
			name: "UPI",
			icon: "📱",
			description: "Google Pay, PhonePe, Paytm"
		},
		{
			id: "netbanking",
			name: "Net Banking",
			icon: "🏦",
			description: "All major banks supported"
		},
		{
			id: "wallet",
			name: "Digital Wallet",
			icon: "👛",
			description: "Wallet, PayPal"
		}
	];

	const handlePayment = async () => {
		if (!selectedPayment || !onConfirm) return;
		await onConfirm(selectedPayment);
	};

	const isProcessing = isProcessingExternal;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="w-full max-w-md rounded-3xl bg-white shadow-2xl">
				{/* Header */}
				<div className="border-b border-slate-200 px-6 py-5">
					<h2 className="text-2xl font-bold text-slate-900">Select Payment Method</h2>
					<p className="mt-1 text-sm text-slate-600">Choose how you want to pay</p>
				</div>

				{/* Payment Methods */}
				<div className="space-y-3 px-6 py-5">
					{paymentMethods.map((method) => (
						<label
							key={method.id}
							className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-slate-200 p-4 transition hover:border-teal-300 hover:bg-teal-50"
							style={{
								borderColor: selectedPayment === method.id ? "#0d9488" : undefined,
								backgroundColor: selectedPayment === method.id ? "#f0fdfa" : undefined
							}}
						>
							<input
								type="radio"
								name="payment"
								value={method.id}
								checked={selectedPayment === method.id}
								onChange={(e) => setSelectedPayment(e.target.value)}
								className="h-5 w-5 cursor-pointer"
							/>
							<div className="flex-1">
								<div className="flex items-center gap-2">
									<span className="text-2xl">{method.icon}</span>
									<div>
										<p className="font-semibold text-slate-900">{method.name}</p>
										<p className="text-xs text-slate-500">{method.description}</p>
									</div>
								</div>
							</div>
						</label>
					))}
				</div>

				{/* Amount */}
				<div className="border-t border-slate-200 px-6 py-4">
					<div className="flex items-center justify-between">
						<span className="text-base font-semibold text-slate-700">Amount to Pay</span>
						<span className="text-2xl font-extrabold text-teal-700">${total.toFixed(2)}</span>
					</div>
				</div>

				{/* Actions */}
				<div className="flex gap-3 border-t border-slate-200 px-6 py-4">
					<button
						onClick={onClose}
						disabled={isProcessing}
						className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
					>
						Cancel
					</button>
					<button
						onClick={handlePayment}
						disabled={!selectedPayment || isProcessing}
						className="flex-1 rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
					>
						{isProcessing ? "Processing..." : "Pay Now"}
					</button>
				</div>
			</div>
		</div>
	);
}

export default PaymentModal;
